import { MessageSquare, Search, ShieldCheck } from "lucide-react";

const STEPS = [
  {
    Icon: MessageSquare,
    title: "Ask",
    text: "You tell your assistant what you need.",
  },
  {
    Icon: Search,
    title: "It searches and holds",
    text: "It pays small fees in USDC to check availability and hold a room.",
  },
  {
    Icon: ShieldCheck,
    title: "You approve the deposit",
    text: "You approve the deposit on SafeTrust, and the money waits in escrow.",
  },
] as const;

/** Three-step explanation of how an assistant books a stay. */
export function HowItWorks() {
  return (
    <section aria-labelledby="agent-how-heading" className="mt-14 sm:mt-20">
      <h2
        id="agent-how-heading"
        className="text-2xl font-semibold tracking-tight text-foreground"
      >
        How it works
      </h2>
      <ol className="mt-6 grid gap-4 sm:grid-cols-3">
        {STEPS.map(({ Icon, title, text }) => (
          <li
            key={title}
            className="rounded-2xl border border-border bg-card p-5 text-card-foreground"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-3 font-semibold text-foreground">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
