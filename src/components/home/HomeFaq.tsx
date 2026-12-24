import Link from "next/link";
import { isMainnetNetwork } from "@/lib/stellar/is-mainnet";

const LINK_CLASS =
  "font-semibold text-primary underline underline-offset-4 hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm";

const DETAILS_CLASS =
  "group home-glass rounded-2xl px-5 py-1 [&_summary]:list-none [&_summary::-webkit-details-marker]:hidden";

const SUMMARY_CLASS =
  "flex min-h-11 cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md";

export function HomeFaq() {
  const mainnet = isMainnetNetwork();

  return (
    <section aria-labelledby="home-faq-heading" className="px-4 py-16">
      <div className="mx-auto max-w-3xl">
        <h2
          id="home-faq-heading"
          className="home-ink mb-8 text-center text-3xl font-bold"
        >
          Frequently asked questions
        </h2>
        <div className="space-y-4">
          <details className={DETAILS_CLASS}>
            <summary className={SUMMARY_CLASS}>
              Who holds my money?
              <span
                aria-hidden="true"
                className="shrink-0 text-muted-foreground transition-transform group-open:rotate-45 motion-reduce:transition-none"
              >
                +
              </span>
            </summary>
            <p className="pb-4 text-sm leading-6 text-muted-foreground">
              An escrow contract on Stellar holds it, not the host and not
              SafeTrust.{" "}
              <Link href="/help/escrow-explained" className={LINK_CLASS}>
                How escrow payments work
              </Link>
            </p>
          </details>

          <details className={DETAILS_CLASS}>
            <summary className={SUMMARY_CLASS}>
              What if something goes wrong?
              <span
                aria-hidden="true"
                className="shrink-0 text-muted-foreground transition-transform group-open:rotate-45 motion-reduce:transition-none"
              >
                +
              </span>
            </summary>
            <p className="pb-4 text-sm leading-6 text-muted-foreground">
              A dispute resolver reviews the case before any money moves.{" "}
              <Link href="/help/troubleshooting" className={LINK_CLASS}>
                Troubleshooting
              </Link>
            </p>
          </details>

          <details className={DETAILS_CLASS}>
            <summary className={SUMMARY_CLASS}>
              Is this real money?
              <span
                aria-hidden="true"
                className="shrink-0 text-muted-foreground transition-transform group-open:rotate-45 motion-reduce:transition-none"
              >
                +
              </span>
            </summary>
            <p className="pb-4 text-sm leading-6 text-muted-foreground">
              {mainnet
                ? "Yes. Payments use real USDC on the Stellar mainnet."
                : "No. This demo uses test money only."}
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
