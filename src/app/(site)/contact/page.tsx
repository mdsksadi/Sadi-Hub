import type { Metadata } from "next";
import { MessageSquare, Sparkles } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="border-border/60 bg-card/60 relative overflow-hidden rounded-3xl border p-6 shadow-[0_28px_70px_-48px_rgba(15,23,42,0.55)] sm:p-8">
        <div
          aria-hidden="true"
          className="bg-primary/10 absolute -top-24 -right-20 h-64 w-64 rounded-full blur-3xl"
        />
        <div className="relative">
          <p className="text-primary mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
            Say hello
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Let&apos;s start a conversation
          </h1>
          <p className="text-muted-foreground mt-2 max-w-xl">
            Have a question, an idea or a project in mind? Send a note and
            I&apos;ll get back to you.
          </p>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-[0.85fr_1.15fr]">
        <Card className="from-card via-card to-primary/5 bg-gradient-to-br">
          <CardHeader>
            <span className="bg-primary/10 text-primary mb-3 grid h-10 w-10 place-items-center rounded-xl">
              <MessageSquare className="h-4 w-4" />
            </span>
            <CardTitle className="text-xl">Write a message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground text-sm">
              Tell me a little about what you&apos;re working on. The form sends
              your message straight to my inbox.
            </p>
            <div className="border-border/70 flex items-start gap-3 border-t pt-4 text-sm">
              <Sparkles className="text-primary mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-muted-foreground">
                Whether it&apos;s a collaboration, feedback on the blog, or a
                quick question — I&apos;d love to hear from you.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Send a note</CardTitle>
          </CardHeader>
          <CardContent>
            <ContactForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
