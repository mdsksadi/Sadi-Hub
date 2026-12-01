import type { Metadata } from "next";
import { ArrowLeft, LogIn } from "lucide-react";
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
        <Button asChild variant="ghost" size="sm">
          <Link href="/blog">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to blog
          </Link>
        </Button>
        <div className="mt-4">
          <p className="text-primary mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
            Writer account
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Writer sign in
          </h1>
          <p className="text-muted-foreground mt-2">
            Sign in to write drafts and submit posts for review.
          </p>
        </div>
      </header>
      <Card className="overflow-hidden">
        <CardHeader className="border-border/60 from-primary/5 border-b bg-gradient-to-r to-transparent">
          <div className="flex items-center gap-3">
            <span className="bg-primary/10 text-primary grid h-10 w-10 place-items-center rounded-xl">
              <LogIn className="h-4 w-4" />
            </span>
            <CardTitle>Your account</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-5">
          <WriterLoginForm reason={reason} />
        </CardContent>
      </Card>
    </div>
  );
}
