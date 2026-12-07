import { auth } from "@/auth";
import { getEnv } from "@/lib/env";
import { canModerateContent } from "@/lib/roles";
import type { Role } from "@/lib/roles";

export async function getSessionUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return {
    id: session.user.id,
    role: (session.user.role ?? "customer") as Role,
    name: session.user.name ?? "SIAN User",
  };
}

export async function requireModerator() {
  const user = await getSessionUser();
  const demoMode = getEnv().SIAN_DEMO_MODE;
  if (user && canModerateContent(user.role)) return user;
  if (demoMode) return user ?? { id: "demo_admin", role: "cx_manager" as Role, name: "Demo Admin" };
  return null;
}

export function canSubmitReviewWithoutAuth(): boolean {
  return getEnv().SIAN_DEMO_MODE;
}