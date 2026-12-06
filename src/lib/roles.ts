export const ROLES = [
  "super_admin",
  "manufacturer_admin",
  "product_manager",
  "marketing_manager",
  "cx_manager",
  "distributor",
  "customer",
  "anonymous",
] as const;

export type Role = (typeof ROLES)[number];

const ADMIN_ROLES: Role[] = [
  "super_admin",
  "manufacturer_admin",
  "product_manager",
  "marketing_manager",
  "cx_manager",
];

export function isAdminRole(role: Role | null | undefined): boolean {
  return role != null && ADMIN_ROLES.includes(role);
}

export function canManageCampaigns(role: Role | null | undefined): boolean {
  return (
    role === "super_admin" ||
    role === "manufacturer_admin" ||
    role === "marketing_manager"
  );
}

export function canModerateContent(role: Role | null | undefined): boolean {
  return (
    role === "super_admin" ||
    role === "manufacturer_admin" ||
    role === "cx_manager"
  );
}

export function canAccessExecutiveDashboard(
  role: Role | null | undefined,
): boolean {
  return isAdminRole(role);
}