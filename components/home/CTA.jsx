"use client";

import { Button } from "@/components/ui/button";
import { SignInButton } from "@clerk/nextjs";

export default function CTA() {
  return (
    <section className="px-6 py-20 text-center border-t">
      <h2 className="text-3xl font-bold">Start managing your projects today</h2>

      <p className="text-muted-foreground mt-4">
        Join thousands of developers and teams.
      </p>

      <div className="mt-6">
        <SignInButton mode="modal">
          <Button size="lg">Get Started Free</Button>
        </SignInButton>
      </div>
    </section>
  );
}
