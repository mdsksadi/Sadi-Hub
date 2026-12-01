import type { Metadata } from "next";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireOwner } from "@/lib/auth/owner";
import { getOwnerProfile } from "@/lib/data/portfolio";
import { PUBLIC_BUCKET, publicObjectUrl } from "@/lib/supabase/storage";
import { ProfileForms } from "./profile-forms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Profile",
  robots: { index: false },
};

export default async function AdminProfilePage() {
  const owner = await requireOwner();
  const profile = await getOwnerProfile(owner.userId);
  const avatar = publicObjectUrl(PUBLIC_BUCKET, profile?.avatar_path ?? null);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground mt-2">
          Public biographical information and files.
        </p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Current photo</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-5">
          {avatar ? (
            <Image
              src={avatar}
              alt={`${profile?.display_name ?? "Owner"}'s avatar`}
              width={128}
              height={128}
              unoptimized
              className="ring-border h-32 w-32 rounded-full object-cover ring-2"
            />
          ) : (
            <p className="text-muted-foreground text-sm">
              No photo uploaded yet. The blog uses a letter avatar until you
              upload one.
            </p>
          )}
          <p className="text-muted-foreground max-w-sm text-sm">
            Use “Upload avatar” below to replace this photo. It appears on your
            home page, blog bylines and author cards.
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Edit profile</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfileForms profile={profile} />
        </CardContent>
      </Card>
    </div>
  );
}
