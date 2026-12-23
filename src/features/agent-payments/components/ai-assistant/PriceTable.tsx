import { DemoBadge } from "@/components/ui/demo-badge";
import { AGENT_PRICES } from "../../data/demo";
import { formatUsdc } from "../../model/format";

/** Price table for every agent step, read from the demo data. */
export function PriceTable() {
  return (
    <section aria-labelledby="agent-prices-heading" className="mt-14 sm:mt-20">
      <div className="flex flex-wrap items-center gap-2">
        <h2
          id="agent-prices-heading"
          className="text-2xl font-semibold tracking-tight text-foreground"
        >
          What each step costs
        </h2>
        <DemoBadge />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        The assistant pays the small fees. You approve the deposit.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Agent step prices in USDC</caption>
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th scope="col" className="py-2 pr-4 font-medium">
                Step
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                Price
              </th>
              <th scope="col" className="py-2 font-medium">
                Who pays
              </th>
            </tr>
          </thead>
          <tbody>
            {AGENT_PRICES.map((price) => (
              <tr
                key={price.kind}
                className="border-b border-border last:border-0"
              >
                <th
                  scope="row"
                  className="py-3 pr-4 font-medium text-foreground"
                >
                  {price.step}
                </th>
                <td className="py-3 pr-4 text-foreground">
                  {price.fee ? formatUsdc(price.fee) : price.priceText}
                </td>
                <td className="py-3 text-muted-foreground">{price.payer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
