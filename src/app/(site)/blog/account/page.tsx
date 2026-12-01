import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireWriter } from "@/lib/auth/member";
import { PUBLIC_BUCKET, publicObjectUrl } from "@/lib/supabase/storage";
import { signOut } from "../login/actions";
import { WriterAccountForms } from "./account-forms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Writer account",
  robots: { index: false },
};

export default async function WriterAccountPage() {
  const member = await requireWriter();
  const avatar = publicObjectUrl(PUBLIC_BUCKET, member.profile.avatar_path);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Button asChild variant="outline" size="sm">
            <Link href="/blog/write">← Back to your posts</Link>
          </Button>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Account &amp; photo
          </h1>
          <p className="text-muted-foreground mt-2">
            Your name and photo are shown on every published post you write.
          </p>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="outline">
            Sign out
          </Button>
        </form>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {avatar && (
            <Image
              src={avatar}
              alt={`${member.displayName}'s photo`}
              width={96}
              height={96}
              unoptimized
              className="ring-border h-24 w-24 rounded-full object-cover ring-2"
            />
          )}
          <p className="text-muted-foreground text-sm">
            Signed in as {member.email}
          </p>
          <WriterAccountForms
            displayName={member.displayName}
            headline={member.profile.headline}
            bioMd={member.profile.bio_md}
          />
        </CardContent>
      </Card>
    </div>
  );
}
