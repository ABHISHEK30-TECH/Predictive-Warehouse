export type UserRole =
  | "Super Admin" // NEW
  | "Vendor" // NEW
  | "Customer" // NEW
  | "Admin"
  | "Warehouse Manager"
  | "Inventory Staff" // CHANGED: three new roles added
  | "Content Manager" // NEW
  | "HR Manager"; // NEW

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
}

export interface Warehouse {
  _id: string;
  name: string;
  code: string;
  location: string;
  capacity: number;
  active: boolean;
}

export interface Supplier {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  approved: boolean;
  active: boolean;
  leadTimeDays: number;
  reliabilityScore: number;
  supportedCategories: string[];
  rating: number;
  notes?: string;
  userId?: LinkedLogin | string; // NEW: the vendor's login (populated in the admin vendor list)
  approvedBy?: string; // NEW
  approvedAt?: string; // NEW
}

export interface Product {
  _id: string;
  name: string;
  sku: string;
  description: string;
  category: string;
  currentStock: number;
  minimumStock: number;
  reorderPoint: number;
  safetyStock: number;
  unitPrice: number;
  warehouseId?: Warehouse | string;
  supplierIds?: Supplier[] | string[];
  averageDailyDemand: number;
  leadTimeDays: number;
  status: "In Stock" | "Low Stock" | "Critical Stockout Risk";
  unitOfMeasure: string;
  stockoutRisk?: StockoutRisk;
}

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface StockoutRisk {
  _id: string;
  productId: Product | string;
  currentStock: number;
  averageDailyDemand: number;
  leadTimeDays: number;
  safetyStock: number;
  reorderPoint: number;
  estimatedStockoutDate: string;
  daysUntilStockout: number;
  riskLevel: RiskLevel;
  recommendedReorderQuantity: number;
  riskExplanation: string;
  replenishmentDeadline: string;
  calculatedAt: string;
}

export interface DailyPrediction {
  date: string;
  predictedQuantity: number;
  seasonalFactor: number;
  dayOfWeek: number;
}

export interface Forecast {
  _id: string;
  productId: Product | string;
  forecastDate: string;
  horizonDays: 7 | 30 | 90;
  method: "MOVING_AVERAGE" | "SEASONAL";
  baselineDemand: number;
  seasonalAdjustment: number;
  predictedDemand: number;
  historicalWindowDays: number;
  confidenceScore: number;
  isBaselineFallback: boolean;
  dailyPredictions: DailyPrediction[];
}

export type POStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "SUBMITTED"
  | "PARTIALLY_RECEIVED"
  | "RECEIVED"
  | "CANCELLED";

export interface POItem {
  productId: Product | string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface ApprovalLog {
  _id: string;
  purchaseOrderId: string;
  action: string;
  performedBy: User;
  comments?: string;
  previousStatus?: string;
  newStatus?: string;
  timestamp: string;
  metadata?: any;
}

export interface PurchaseOrder {
  _id: string;
  purchaseOrderNumber: string;
  supplierId: Supplier;
  items: POItem[];
  totalAmount: number;
  status: POStatus;
  createdBy: User;
  approvedBy?: User;
  approvedAt?: string;
  rejectedBy?: User;
  rejectedAt?: string;
  rejectionReason?: string;
  submittedAt?: string;
  supplierSubmissionRef?: string;
  supplierStatus?: string; // kept as string: old orders may hold free text
  supplierRespondedAt?: string; // NEW
  shippedAt?: string; // NEW
  trackingRef?: string; // NEW
  vendorNote?: string; // NEW
  expectedDeliveryDate: string;
  notes?: string;
  isAutoRecommended: boolean;
  createdAt: string;
  updatedAt: string;
  auditLogs?: ApprovalLog[];
}

export interface InventoryMovement {
  _id: string;
  productId: Product;
  warehouseId: Warehouse;
  movementType: "INBOUND" | "OUTBOUND" | "ADJUSTMENT" | "RETURN";
  quantity: number;
  previousStock: number;
  newStock: number;
  timestamp: string;
  reference: string;
  notes?: string;
  performedBy?: User;
}

export interface DashboardStats {
  kpis: {
    totalProducts: number;
    totalInventoryValue: number;
    lowStockProducts: number;
    predictedStockouts: number;
    criticalStockouts: number;
    pendingPurchaseOrders: number;
    activeSuppliers: number;
  };
  inventoryHealth: {
    healthy: number;
    warning: number;
    critical: number;
  };
  recentMovements: InventoryMovement[];
  recentPurchaseOrders: PurchaseOrder[];
  topRisks: StockoutRisk[];
  sampleForecasts: Forecast[];
}

export interface AlertItem {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  message: string;
  date: string;
  actionUrl: string;
  actionText: string;
}

/* ------------------------------------------------------------------ */
/* NEW: types for the Super Admin, Vendor and Customer panels          */
/* ------------------------------------------------------------------ */

export interface Pagination {
  total: number;
  page: number;
  pages: number;
  limit: number;
}

export type AccountStatus = "Active" | "Pending" | "Suspended";

// A login account as it appears inside other records (populated by the backend)
export interface LinkedLogin {
  _id: string;
  name: string;
  email: string;
  status: AccountStatus;
}

// A user as listed in the Super Admin panel (never contains the password)
export interface ManagedUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  department: string;
  createdAt: string;
}

// Shown once after the Super Admin creates a login or resets a password
export interface TempCredentials {
  email: string;
  temporaryPassword: string;
}

export interface AdminOverview {
  customers: {
    newRequests: number;
    contacted: number;
    active: number;
    suspended: number;
  };
  vendors: {
    total: number;
    approvedAndActive: number;
    pendingApproval: number;
    suspended: number;
  };
  ordersAwaitingVendor: number;
  pendingUsers?: number; // NEW: accounts waiting for approval
  usersByRole: { role: UserRole; count: number }[];
}

// ---- Customers (onboarding requests) ----
export type CustomerStatus = "new" | "contacted" | "active" | "suspended";

// A company as the Super Admin sees it. "role" is the contact person's job title.
export interface CustomerCompany {
  _id: string;
  companyName: string;
  industry: string;
  warehouses: number;
  country: string;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  skuCount: string;
  reorderPolicy: string;
  status: CustomerStatus;
  userId?: LinkedLogin | string;
  activatedAt?: string;
  createdAt: string;
}

// The company as the customer sees it ("role" is renamed to "jobTitle" by the API)
export interface CustomerProfile {
  _id: string;
  companyName: string;
  industry: string;
  warehouses: number;
  country: string;
  fullName: string;
  email: string;
  phone?: string;
  jobTitle: string;
  skuCount: string;
  reorderPolicy: string;
  status: CustomerStatus;
  activatedAt?: string;
  createdAt: string;
}

export interface CustomerOverview {
  company: CustomerProfile;
  supportRequests: { open: number; inProgress: number; resolved: number };
}

// ---- Support requests ----
export type SupportStatus = "open" | "in_progress" | "resolved";
export type SupportCategory =
  | "General"
  | "Billing"
  | "Technical"
  | "Onboarding";

export interface SupportRequest {
  _id: string;
  subject: string;
  message: string;
  category: SupportCategory;
  status: SupportStatus;
  adminResponse?: string;
  respondedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

// The same record as the Super Admin sees it (company and sender are filled in)
export interface AdminSupportRequest extends SupportRequest {
  customerId: {
    _id: string;
    companyName: string;
    email: string;
    status?: CustomerStatus;
  };
  createdBy: { _id: string; name: string; email: string };
}

// ---- Vendor panel ----
export type SupplierResponseStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "SHIPPED";

// A purchase order as the vendor sees it (no internal fields)
export interface VendorOrder {
  _id: string;
  purchaseOrderNumber: string;
  items: POItem[];
  totalAmount: number;
  status: POStatus;
  supplierStatus: SupplierResponseStatus;
  supplierRespondedAt?: string;
  shippedAt?: string;
  trackingRef?: string;
  vendorNote?: string;
  expectedDeliveryDate: string;
  submittedAt?: string;
  supplierSubmissionRef?: string;
  createdAt: string;
}

export interface VendorOverview {
  awaitingResponse: number;
  toShip: number;
  inTransit: number;
  rejected: number;
  received: number;
}

export interface VendorProfile {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  leadTimeDays: number;
  supportedCategories: string[];
  reliabilityScore: number;
  rating: number;
  approved: boolean;
  active: boolean;
  approvedAt?: string;
}
