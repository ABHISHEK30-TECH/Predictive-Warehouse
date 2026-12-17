import { Request, Response, NextFunction } from "express";
import { verifyToken, JwtPayload } from "../utils/jwt.js";
import { User, UserRole } from "../models/User.js";
import { Supplier } from "../models/Supplier.js";
import OnboardingRequest from "../models/OnboardingRequest.js";

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
  supplierId?: string; // set by requireActiveAccount for Vendor users
  customerId?: string; // set by requireActiveAccount for Customer users
}

// One place that defines "who counts as an admin".
// After every old Admin account was moved to Super Admin, remove "Admin" here.
export const ADMIN_ROLES: UserRole[] = ["Super Admin", "Admin"];

// Everyone who works inside the warehouse system (vendors and customers are not included)
export const INTERNAL_ROLES: UserRole[] = [
  ...ADMIN_ROLES,
  "Warehouse Manager",
  "Inventory Staff",
];

// The admin department's website tools (they cannot open warehouse data or the user admin pages)
export const CONTENT_ROLES: UserRole[] = [...ADMIN_ROLES, "Content Manager"];
export const HR_ROLES: UserRole[] = [...ADMIN_ROLES, "HR Manager"];
export const CMS_ROLES: UserRole[] = [...ADMIN_ROLES, "Content Manager", "HR Manager"];

export function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Access denied. Authorization token required in Bearer format.",
    });
    return;
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (err: any) {
    res.status(401).json({
      success: false,
      message: "Invalid, expired, or malformed authentication token.",
    });
  }
}

export function authorizeRoles(...allowedRoles: UserRole[]) {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required before role verification.",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Forbidden: User role '${req.user.role}' lacks permissions for this operation. Requires one of: [${allowedRoles.join(", ")}].`,
      });
      return;
    }

    next();
  };
}

// For /vendor and /customer routes (after authenticate + authorizeRoles).
// It also sets req.supplierId or req.customerId from the database.
export async function requireActiveAccount(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      res
        .status(401)
        .json({ success: false, message: "Authentication required." });
      return;
    }

    const user = await User.findById(req.user.id).select(
      "role status supplierId customerId",
    );
    if (!user) {
      res
        .status(401)
        .json({ success: false, message: "This account no longer exists." });
      return;
    }

    if (user.role !== req.user.role) {
      res
        .status(401)
        .json({
          success: false,
          message: "Your permissions have changed. Please log in again.",
        });
      return;
    }

    const status = user.status ?? "Active";
    if (status !== "Active") {
      res.status(403).json({
        success: false,
        code: "ACCOUNT_INACTIVE",
        message:
          status === "Pending"
            ? "Your account is waiting for approval."
            : "Your account has been suspended. Please contact support.",
      });
      return;
    }

    if (user.role === "Vendor") {
      const supplier = user.supplierId
        ? await Supplier.findById(user.supplierId).select("approved active")
        : null;
      if (!supplier || !supplier.approved || !supplier.active) {
        res.status(403).json({
          success: false,
          code: "ACCOUNT_INACTIVE",
          message: "Your vendor profile is not approved or is inactive.",
        });
        return;
      }
      req.supplierId = String(supplier._id);
    }

    if (user.role === "Customer") {
      const customer = user.customerId
        ? await OnboardingRequest.findById(user.customerId).select("status")
        : null;
      if (!customer || customer.status !== "active") {
        res.status(403).json({
          success: false,
          code: "ACCOUNT_INACTIVE",
          message: "Your company account is not active.",
        });
        return;
      }
      req.customerId = String(customer._id);
    }

    next();
  } catch (err) {
    next(err);
  }
}

// For /admin and the warehouse routes. It compares the token with the database, so a suspended account,
// or an account whose role was changed, loses access at the next request.
export async function requireCurrentAccount(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      res
        .status(401)
        .json({ success: false, message: "Authentication required." });
      return;
    }

    const user = await User.findById(req.user.id).select("role status");
    if (!user) {
      res
        .status(401)
        .json({ success: false, message: "This account no longer exists." });
      return;
    }

    if (user.role !== req.user.role) {
      res
        .status(401)
        .json({
          success: false,
          message: "Your permissions have changed. Please log in again.",
        });
      return;
    }

    // Old accounts that were created before the status field existed count as active
    const status = user.status ?? "Active";
    if (status !== "Active") {
      res.status(403).json({
        success: false,
        code: "ACCOUNT_INACTIVE",
        message:
          status === "Pending"
            ? "Your account is waiting for approval."
            : "Your account has been suspended. Please contact support.",
      });
      return;
    }

    next();
  } catch (err) {
    next(err);
  }
}
