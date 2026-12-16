import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#ece8df] px-4 py-12 text-[#13211c]">
      <div className="w-full max-w-md rounded-[26px] border border-[var(--line)] bg-[#faf8f3] p-8 text-center shadow-[0_18px_60px_rgba(19,33,28,0.12)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#e4dfd3] text-[#13211c]">
          <Compass className="h-5 w-5" />
        </div>
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#68726c]">
          404 · Route Not Found
        </p>
        <h1 className="mt-2 font-serif-editorial text-2xl font-medium text-[#13211c]">
          Page unavailable
        </h1>
        <p className="mt-2 text-sm text-[#68726c]">
          The requested Corporate Mobility route does not exist or belongs to another workspace.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button asChild>
            <Link href="/login">Return to Sign In</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">Workspace Home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
