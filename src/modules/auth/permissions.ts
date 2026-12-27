import type { AdminRole, PermissionAction } from "@/generated/prisma/client";

export type AdminAction =
  | "read"
  | "create"
  | "update"
  | "delete"
  | "publish"
  | "export"
  | "manage"
  | "assign"
  | "approve_client";

export type AdminResource =
  | "dashboard"
  | "pages"
  | "services"
  | "portfolio"
  | "gallery"
  | "invitations"
  | "invitation_templates"
  | "invitation_orders"
  | "blog"
  | "inquiries"
  | "testimonials"
  | "languages"
  | "users"
  | "seo"
  | "settings"
  | "audit";

export interface PermissionSubject {
  id?: string;
  role?: AdminRole | string | null;
  isActive?: boolean | null;
}

export const ROLE_DEFINITIONS: Array<{
  key: AdminRole;
  name: string;
  description: string;
}> = [
  {
    key: "SUPER_ADMIN",
    name: "Super Administrator",
    description: "Full access across all modules, users, roles, and settings.",
  },
  {
    key: "CONTENT_ADMIN",
    name: "Content Administrator",
    description:
      "Manages pages, services, blog/resources, testimonials, translations, SEO, and invitation templates.",
  },
  {
    key: "PORTFOLIO_MANAGER",
    name: "Portfolio Manager",
    description:
      "Manages portfolio projects, client permission approvals, and the media gallery.",
  },
  {
    key: "INQUIRY_MANAGER",
    name: "Inquiry Manager",
    description:
      "Manages client inquiries, assignments, exports, invitation orders, and client invitations.",
  },
];

const ALL_ACTIONS: AdminAction[] = [
  "read",
  "create",
  "update",
  "delete",
  "publish",
  "export",
  "manage",
  "assign",
  "approve_client",
];

const CRUD_PUBLISH: AdminAction[] = [
  "read",
  "create",
  "update",
  "delete",
  "publish",
];

export const ROLE_MATRIX: Record<
  AdminRole,
  Partial<Record<AdminResource, AdminAction[]>>
> = {
  SUPER_ADMIN: {
    dashboard: ["read"],
    pages: ALL_ACTIONS,
    services: ALL_ACTIONS,
    portfolio: ALL_ACTIONS,
    gallery: ALL_ACTIONS,
    invitations: ALL_ACTIONS,
    invitation_templates: ALL_ACTIONS,
    invitation_orders: ALL_ACTIONS,
    blog: ALL_ACTIONS,
    inquiries: ALL_ACTIONS,
    testimonials: ALL_ACTIONS,
    languages: ALL_ACTIONS,
    users: ALL_ACTIONS,
    seo: ALL_ACTIONS,
    settings: ALL_ACTIONS,
    audit: ["read", "export"],
  },
  CONTENT_ADMIN: {
    dashboard: ["read"],
    pages: CRUD_PUBLISH,
    services: CRUD_PUBLISH,
    gallery: ["read", "create", "update"],
    blog: CRUD_PUBLISH,
    testimonials: CRUD_PUBLISH,
    languages: ["read", "update"],
    seo: ["read", "update"],
    invitations: ["read", "create", "update", "publish", "export"],
    invitation_templates: CRUD_PUBLISH,
  },
  PORTFOLIO_MANAGER: {
    dashboard: ["read"],
    portfolio: [...CRUD_PUBLISH, "approve_client"],
    gallery: ["read", "create", "update", "delete", "approve_client"],
  },
  INQUIRY_MANAGER: {
    dashboard: ["read"],
    inquiries: ["read", "create", "update", "assign", "export"],
    invitations: ["read", "create", "update", "publish", "export"],
    invitation_orders: ["read", "update", "assign", "export"],
  },
};

export function toPermissionAction(
  action: AdminAction | PermissionAction
): PermissionAction {
  switch (String(action).toLowerCase()) {
    case "create":
      return "CREATE";
    case "read":
      return "READ";
    case "update":
    case "manage":
      return "UPDATE";
    case "publish":
      return "PUBLISH";
    case "delete":
      return "DELETE";
    case "assign":
      return "ASSIGN";
    case "export":
      return "EXPORT";
    case "approve_client":
      return "APPROVE_CLIENT";
    default:
      return "READ";
  }
}

export function fromPermissionAction(
  action: AdminAction | PermissionAction
): AdminAction {
  switch (String(action).toUpperCase()) {
    case "CREATE":
      return "create";
    case "READ":
      return "read";
    case "UPDATE":
      return "update";
    case "PUBLISH":
      return "publish";
    case "DELETE":
      return "delete";
    case "ASSIGN":
      return "assign";
    case "EXPORT":
      return "export";
    case "APPROVE_CLIENT":
      return "approve_client";
    default:
      return action as AdminAction;
  }
}

/**
 * Role-based authorization check. Denies by default.
 */
export function can(
  user: PermissionSubject | null | undefined,
  action: AdminAction,
  resource: AdminResource
): boolean {
  if (!user || user.isActive === false || !user.role) {
    return false;
  }

  const rolePermissions = ROLE_MATRIX[user.role as AdminRole];
  if (!rolePermissions) {
    return false;
  }

  const allowedActions = rolePermissions[resource];
  if (!allowedActions) {
    return false;
  }

  return allowedActions.includes(action);
}

/**
 * Maps an admin path (e.g., `/admin/users/new`) to its governing RBAC resource.
 */
export function resourceForAdminPath(pathname: string): AdminResource {
  const parts = pathname
    .replace(/^\/admin\/?/, "")
    .split("/")
    .filter(Boolean);
  const first = parts[0] || "";
  const second = parts[1] || "";

  switch (first) {
    case "":
      return "dashboard";
    case "super-admin":
    case "users":
    case "roles":
    case "permissions":
      return "users";
    case "content-admin":
    case "pages":
    case "team":
    case "import":
      return "pages";
    case "services":
      return "services";
    case "portfolio-manager":
    case "portfolio":
      return "portfolio";
    case "gallery":
      return "gallery";
    case "invitations":
      if (second === "orders") return "invitation_orders";
      if (second === "templates") return "invitation_templates";
      return "invitations";
    case "blog":
      return "blog";
    case "inquiry-manager":
    case "inquiries":
      return "inquiries";
    case "testimonials":
      return "testimonials";
    case "languages":
      return "languages";
    case "seo":
      return "seo";
    case "launch-readiness":
    case "settings":
      return "settings";
    case "audit":
      return "audit";
    default:
      return "dashboard";
  }
}
