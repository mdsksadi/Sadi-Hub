import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false },
};

type Props = { searchParams: Promise<{ reason?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { reason } = await searchParams;
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden="true"
        className="bg-primary/10 absolute -top-24 -right-20 h-80 w-80 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl"
      />
      <div className="relative w-full max-w-md space-y-6">
        <Brand tagline="Private access" className="justify-center" />
        <Card className="w-full">
          <CardHeader className="text-center">
            <span className="bg-primary/10 text-primary mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <CardTitle as="h1" className="text-2xl">
              Admin sign in
            </CardTitle>
            <p className="text-muted-foreground text-sm">
              Single-owner access. MFA is required.
            </p>
          </CardHeader>
          <CardContent>
            <LoginForm reason={reason} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
