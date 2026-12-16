export type UserRole = "admin" | "seller" | "buyer";

export function getUserRole(user: unknown): UserRole | null {
  if (!user || typeof user !== "object") return null;
  const role = (user as { role?: unknown }).role;
  return role === "admin" || role === "seller" || role === "buyer" ? role : null;
}

export function getDashboardPath(role: UserRole | null) {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "seller":
      return "/dashboard/seller";
    case "buyer":
      return "/dashboard/buyer";
    default:
      return null;
  }
}

export function getPostAuthPath(role: UserRole | null, requestedPath?: string | null) {
  const dashboardPath = getDashboardPath(role);
  const isSafeInternalPath =
    typeof requestedPath === "string" &&
    requestedPath.startsWith("/") &&
    !requestedPath.startsWith("//");

  if (isSafeInternalPath && requestedPath !== "/login" && requestedPath !== "/register") {
    return requestedPath;
  }

  return dashboardPath || "/";
}

