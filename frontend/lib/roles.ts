import { UserRole } from "../types";

// Mirrors the backend lists in middleware/auth.ts
export const ADMIN_ROLES: UserRole[] = ["Super Admin", "Admin"];
export const INTERNAL_ROLES: UserRole[] = [
  ...ADMIN_ROLES,
  "Warehouse Manager",
  "Inventory Staff",
];
// NEW: the admin department's website tools
export const CMS_ROLES: UserRole[] = [
  ...ADMIN_ROLES,
  "Content Manager",
  "HR Manager",
];

// Where each role lands after login
export function getHomePath(role: UserRole): string {
  switch (role) {
    case "Super Admin":
      return "/admin";
    case "Content Manager": // NEW
    case "HR Manager": // NEW
      return "/cms";
    case "Vendor":
      return "/vendor";
    case "Customer":
      return "/customer";
    default:
      return "/dashboard";
  }
}

export type Area = "admin" | "cms" | "vendor" | "customer" | "internal"; // CHANGED

function inArea(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(base + "/");
}

export function getArea(pathname: string): Area {
  if (inArea(pathname, "/admin")) return "admin";
  if (inArea(pathname, "/cms")) return "cms"; // NEW
  if (inArea(pathname, "/vendor")) return "vendor";
  if (inArea(pathname, "/customer")) return "customer";
  return "internal";
}

// A convenience for the user: the real protection is in the backend
export function canAccessArea(role: UserRole, area: Area): boolean {
  switch (area) {
    case "admin":
      return ADMIN_ROLES.includes(role);
    case "cms": // NEW
      return CMS_ROLES.includes(role);
    case "vendor":
      return role === "Vendor";
    case "customer":
      return role === "Customer";
    default:
      return INTERNAL_ROLES.includes(role);
  }
}
