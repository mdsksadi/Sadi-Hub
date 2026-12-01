import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getMember } from "@/lib/auth/member";
import { WriterSignupForm } from "./signup-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Become a writer",
  description:
    "Create a writer account to submit posts to Sadi Hub for review.",
};

export default async function WriterSignupPage() {
  const member = await getMember();
  if (member) {
    redirect(member.role === "owner" ? "/admin/blog" : "/blog/write");
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <header>
        <Button asChild variant="outline" size="sm">
          <Link href="/blog">← Back to blog</Link>
        </Button>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">
          Write for Sadi Hub
        </h1>
        <p className="text-muted-foreground mt-2">
          Create an account to write posts under your own name and photo. Every
          submission is reviewed before it appears on the public blog.
        </p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Create your account</CardTitle>
        </CardHeader>
        <CardContent>
          <WriterSignupForm />
        </CardContent>
      </Card>
    </div>
  );
}
