import { Lock, UserCheck, Wallet } from "lucide-react";

const POINTS = [
  {
    Icon: Wallet,
    title: "The assistant has its own spending limit",
    text: "You set the most it can spend, so small fees stay small.",
  },
  {
    Icon: UserCheck,
    title: "Deposits always need your approval",
    text: "The assistant can hold a room, but only you can approve the deposit.",
  },
  {
    Icon: Lock,
    title: "Escrow releases money only after check-in",
    text: "The deposit stays locked until you check in, then it is released.",
  },
] as const;

/** Three short safety guarantees for booking through an assistant. */
export function Safety() {
  return (
    <section aria-labelledby="agent-safety-heading" className="mt-14 sm:mt-20">
      <h2
        id="agent-safety-heading"
        className="text-2xl font-semibold tracking-tight text-foreground"
      >
        Built to stay safe
      </h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {POINTS.map(({ Icon, title, text }) => (
          <li
            key={title}
            className="flex gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground"
          >
            <Icon
              className="mt-0.5 h-5 w-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div>
              <p className="font-medium text-foreground">{title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
