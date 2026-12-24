import { ProcessStepper } from "@/features/escrow";
import {
  AGENT_EXAMPLE_CHECKS,
  getAgentExampleTotalUsdc,
  getAgentPriceFee,
} from "../../data/demo";
import { formatUsdc, sumUsdc } from "../../model/format";

const SCENARIO = "Find a villa near Arenal for 3 nights";

const checksSubtotal = sumUsdc(
  Array<string>(AGENT_EXAMPLE_CHECKS).fill(getAgentPriceFee("property_check")),
);

const AGENT_STEPS: Array<{
  title: string;
  detail: string;
  fee: string | null;
}> = [
  {
    title: "Ask your assistant",
    detail: `“${SCENARIO}”`,
    fee: null,
  },
  {
    title: `Check ${AGENT_EXAMPLE_CHECKS} properties`,
    detail:
      "A small fee per property confirms availability and the live price.",
    fee: checksSubtotal,
  },
  {
    title: "Hold the room",
    detail: "The room is held for 15 minutes while you decide.",
    fee: getAgentPriceFee("hold"),
  },
  {
    title: "Pay the booking fee",
    detail: "Charged when the assistant completes the booking.",
    fee: getAgentPriceFee("booking_fee"),
  },
];

/**
 * Costa Rica worked example: the assistant's steps as a static list, then the
 * escrow half of the flow rendered with the shared `ProcessStepper`.
 */
export function Example() {
  return (
    <section aria-labelledby="agent-example-heading" className="mt-14 sm:mt-20">
      <h2
        id="agent-example-heading"
        className="text-2xl font-semibold tracking-tight text-foreground"
      >
        A worked example
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {SCENARIO}. The assistant does the searching; you keep control of the
        deposit.
      </p>

      <ol className="mt-6 space-y-3">
        {AGENT_STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground"
          >
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-foreground">{step.title}</p>
                <span className="text-sm text-muted-foreground">
                  {step.fee ? formatUsdc(step.fee) : "Free"}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {step.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 rounded-2xl border border-border bg-card p-5 text-card-foreground">
        <p className="mb-4 text-sm text-muted-foreground">
          Then you approve the deposit and it stays in escrow until check-in.
        </p>
        <ProcessStepper
          status="funded"
          stepDetails={{
            created: {
              title: "You approve the deposit",
              description: "You approve the deposit on SafeTrust.",
              actor: "You",
            },
            funded: {
              title: "Deposit in escrow",
              description:
                "The deposit is locked in the Stellar escrow until check-in.",
              actor: "SafeTrust escrow",
            },
          }}
        />
        <p className="mt-4 font-semibold text-foreground">
          Total fees: {formatUsdc(getAgentExampleTotalUsdc())}
        </p>
      </div>
    </section>
  );
}
