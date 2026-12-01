import type { Metadata } from "next";
import { ArrowLeft, UserRound } from "lucide-react";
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
          <Button asChild variant="ghost" size="sm">
            <Link href="/blog/write">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to your posts
            </Link>
          </Button>
          <p className="text-primary mt-4 mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
            Writer account
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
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

      <Card className="overflow-hidden">
        <CardHeader className="border-border/60 from-primary/5 border-b bg-gradient-to-r to-transparent">
          <div className="flex items-center gap-3">
            <span className="bg-primary/10 text-primary grid h-10 w-10 place-items-center rounded-xl">
              <UserRound className="h-4 w-4" />
            </span>
            <CardTitle>Profile</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {avatar && (
            <Image
              src={avatar}
              alt={`${member.displayName}'s photo`}
              width={96}
              height={96}
              unoptimized
              className="ring-primary/15 shadow-primary/10 h-24 w-24 rounded-full object-cover shadow-lg ring-4"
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
