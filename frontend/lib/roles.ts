import { UserRole } from "../types";

// Mirrors the backend lists in middleware/auth.ts
export const ADMIN_ROLES: UserRole[] = ["Super Admin", "Admin"];
export const INTERNAL_ROLES: UserRole[] = [
  ...ADMIN_ROLES,
  "Warehouse Manager",
  "Inventory Staff",
];

// Where each role lands after login
export function getHomePath(role: UserRole): string {
  switch (role) {
    case "Super Admin":
      return "/admin";
    case "Vendor":
      return "/vendor";
    case "Customer":
      return "/customer";
    default:
      // Admin (legacy), Warehouse Manager and Inventory Staff keep the current dashboard
      return "/dashboard";
  }
}

export type Area = "admin" | "vendor" | "customer" | "internal";

function inArea(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(base + "/");
}

// Which area of the website a URL belongs to
export function getArea(pathname: string): Area {
  if (inArea(pathname, "/admin")) return "admin";
  if (inArea(pathname, "/vendor")) return "vendor";
  if (inArea(pathname, "/customer")) return "customer";
  return "internal";
}

// Which roles may open which area (a convenience for the user: the real protection is in the backend)
export function canAccessArea(role: UserRole, area: Area): boolean {
  switch (area) {
    case "admin":
      return ADMIN_ROLES.includes(role);
    case "vendor":
      return role === "Vendor";
    case "customer":
      return role === "Customer";
    default:
      return INTERNAL_ROLES.includes(role);
  }
}
