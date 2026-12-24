import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "Do I need a crypto wallet?",
    answer:
      "No. SafeTrust creates a wallet for your assistant when you sign up, and it spends from its own limited budget. You only need to approve the deposit.",
  },
  {
    question: "What is x402?",
    answer:
      "x402 is an open payment standard that lets an assistant pay small USDC fees for things like checking availability. SafeTrust supports it so agents pay per request instead of a subscription.",
  },
  {
    question: "What if the assistant makes a mistake?",
    answer:
      "Small fees are capped by the spending limit you set, and the deposit never moves without your approval. If something looks wrong, you can decline and the host is not paid.",
  },
];

/**
 * Frequently asked questions, using native `<details>`/`<summary>` so no
 * accordion dependency is added (the repo has none).
 */
export function FAQ() {
  return (
    <section aria-labelledby="agent-faq-heading" className="mt-14 sm:mt-20">
      <h2
        id="agent-faq-heading"
        className="text-2xl font-semibold tracking-tight text-foreground"
      >
        Frequently asked questions
      </h2>
      <div className="mt-6 space-y-3">
        {FAQS.map(({ question, answer }) => (
          <details
            key={question}
            className="group rounded-2xl border border-border bg-card p-4 text-card-foreground"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-foreground marker:content-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {question}
              <ChevronDown
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
              />
            </summary>
            <p className="mt-2 text-sm text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
