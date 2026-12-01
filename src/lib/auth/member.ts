import { redirect } from "next/navigation";
import { getVerifiedClaims } from "@/lib/auth/claims";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "../../../types/supabase";

export type MemberContext = {
  userId: string;
  email: string;
  displayName: string;
  role: Profile["role"];
  profile: Profile;
};

/**
 * Resolves the signed-in profile. Guests have no profile row until the app
 * calls ensure_writer_profile(), which only ever creates their own writer row.
 */
export async function getMember(
  mutable = false,
): Promise<MemberContext | null> {
  const claims = await getVerifiedClaims();
  if (!claims?.sub || claims.role !== "authenticated") return null;

  const supabase = await createClient(mutable);
  if (!supabase) return null;

  let { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", claims.sub)
    .maybeSingle();

  if (!profile) {
    const role = await supabase.rpc("ensure_writer_profile", {
      p_display_name: null,
    });
    if (role.error || !role.data) return null;

    const retry = await supabase
      .from("profiles")
      .select("*")
      .eq("id", claims.sub)
      .maybeSingle();
    profile = retry.data;
  }

  if (!profile || profile.status !== "active") return null;
  if (profile.role !== "owner" && profile.role !== "writer") return null;

  return {
    userId: profile.id,
    email: profile.email,
    displayName: profile.display_name,
    role: profile.role,
    profile,
  };
}

export async function requireWriter(mutable = false): Promise<MemberContext> {
  const member = await getMember(mutable);
  if (!member) redirect("/blog/login?reason=unauthorized");
  if (member.role === "owner") redirect("/admin/blog");
  return member;
}

export async function requireMember(mutable = false): Promise<MemberContext> {
  const member = await getMember(mutable);
  if (!member) redirect("/blog/login?reason=unauthorized");
  return member;
}
