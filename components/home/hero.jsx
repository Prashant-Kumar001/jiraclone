"use client";

import { Button } from "@/components/ui/button";
import { SignInButton, Show } from "@clerk/nextjs";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="py-20 text-center px-6">
      <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
        Manage your projects like Jira 🚀
      </h1>

      <p className="mt-6 text-muted-foreground max-w-2xl mx-auto">
        A modern project management tool built with Next.js. Fast, simple, and
        powerful for teams of all sizes.
      </p>

      <div className="mt-8 flex justify-center gap-4">
        <Show when={'signed-out'}>
          <SignInButton mode="modal">
            <Button size="lg">Get Started</Button>
          </SignInButton>
        </Show>

        <Show when={'signed-in'}>
          <Link href="/dashboard">
            <Button size="lg">Go to Dashboard</Button>
          </Link>
        </Show>
      </div>
    </section>
  );
}
