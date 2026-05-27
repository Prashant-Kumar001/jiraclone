"use server";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UserButton, SignInButton, Show } from "@clerk/nextjs";
import UserMenu from "./user-menu";
import { checkUser } from "@/lib/check-user";
import UserLoader from "./user-loader";

export default async function Header() {
  await checkUser();

  return (
    <header className="border-b bg-background">
      <div className="flex h-14 items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-semibold text-lg">
            JiraClone
          </Link>

          <nav className="hidden md:flex gap-4 text-sm text-muted-foreground">
            <Link href="/onboarding">Onboarding</Link>
            {/* <Link href="/projects">Projects</Link> */}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Show when={"signed-out"}>
            <SignInButton mode="modal">
              <Button variant="outline">Sign In</Button>
            </SignInButton>
          </Show>

          <Show when={"signed-in"}>
            <Link href="/project/create?id=new">
              <Button  variant="destructive">Create Project</Button>
            </Link>
            <UserMenu />
          </Show>
        </div>
      </div>
      <UserLoader />
    </header>
  );
}
