import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getMember } from "@/lib/auth/member";
import { WriterLoginForm } from "./login-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Writer sign in",
  robots: { index: false },
};

export default async function WriterLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const member = await getMember();
  if (member) {
    redirect(member.role === "owner" ? "/admin/blog" : "/blog/write");
  }
  const { reason } = await searchParams;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <header>
        <Button asChild variant="outline" size="sm">
          <Link href="/blog">← Back to blog</Link>
        </Button>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">
          Writer sign in
        </h1>
        <p className="text-muted-foreground mt-2">
          Sign in to write drafts and submit posts for review.
        </p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Your account</CardTitle>
        </CardHeader>
        <CardContent>
          <WriterLoginForm reason={reason} />
        </CardContent>
      </Card>
    </div>
  );
}
