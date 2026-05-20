import { currentUser } from "@/constants/mockData";
import { getSupabaseServerClient } from "@/services/supabaseAdmin";

export type AuthContext = {
  userId: string;
  email?: string;
  source: "supabase" | "local";
};

export async function getOptionalAuthContext(request: Request): Promise<AuthContext | null> {
  const supabase = getSupabaseServerClient();
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

  if (!supabase) {
    return {
      userId: currentUser.id,
      email: "demo@sporla.app",
      source: "local"
    };
  }

  if (!token) {
    return null;
  }

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return null;
  }

  return {
    userId: data.user.id,
    email: data.user.email ?? undefined,
    source: "supabase"
  };
}

export async function requireAuthContext(request: Request) {
  const context = await getOptionalAuthContext(request);

  if (!context) {
    throw new Error("UNAUTHORIZED");
  }

  return context;
}
