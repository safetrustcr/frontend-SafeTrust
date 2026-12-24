import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Hero for the public "Book with your AI assistant" page. */
export function Hero() {
  return (
    <section className="mx-auto max-w-3xl text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        Agent payments
      </span>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Book with your AI assistant
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
        Ask your assistant to find and reserve a stay. You approve the deposit,
        and it stays in escrow until check-in.
      </p>
      <div className="mt-6">
        <Button asChild variant="outline" size="lg">
          <Link href="/rent">Browse stays</Link>
        </Button>
      </div>
    </section>
  );
}
