"use client";

import { useState } from "react";
import { Check, Copy, Info } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/ui/demo-badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { DEMO_AGENT_WALLET, DEMO_SPENDING_LIMITS } from "../data/demo";
import {
  validateLimits,
  type LimitsErrors,
  type LimitsField,
  type LimitsValues,
} from "../model/validateLimits";

const FIELDS: Array<{
  name: LimitsField;
  label: string;
  help: string;
}> = [
  {
    name: "maxPerCall",
    label: "Maximum per call",
    help: "The most your assistant can pay for one search, hold or fee.",
  },
  {
    name: "sessionBudget",
    label: "Session budget",
    help: "The most it can spend on fees in one booking session.",
  },
  {
    name: "maxDeposit",
    label: "Maximum deposit",
    help: "Deposits above this are refused, even if you approve them.",
  },
];

function demoValues(): LimitsValues {
  return {
    maxPerCall: DEMO_SPENDING_LIMITS.maxPerCall,
    sessionBudget: DEMO_SPENDING_LIMITS.sessionBudget,
    maxDeposit: DEMO_SPENDING_LIMITS.maxDeposit,
  };
}

function shortAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

export function SpendingLimitsForm() {
  const [values, setValues] = useState<LimitsValues>(demoValues);
  const [savedValues, setSavedValues] = useState<LimitsValues>(demoValues);
  const [copied, setCopied] = useState(false);

  const errors: LimitsErrors = validateLimits(values);
  const hasErrors = Object.keys(errors).length > 0;
  const hasChanges = FIELDS.some(
    ({ name }) => values[name] !== savedValues[name],
  );

  const handleChange =
    (field: LimitsField) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextValue = event.target.value;
      setValues((current) => ({ ...current, [field]: nextValue }));
    };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (hasErrors || !hasChanges) return;

    setSavedValues({ ...values });
    toast.success("Limits saved (demo)");
  };

  const handleReset = () => {
    setValues(demoValues());
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(DEMO_AGENT_WALLET.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy the wallet address.");
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full max-w-2xl">
      <header className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          AI assistant <DemoBadge />
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Spending limits for your AI assistant
        </p>
      </header>

      <div className="space-y-6 rounded-lg border border-border bg-card p-6 shadow-sm">
        <div
          role="note"
          className="flex gap-3 rounded-lg border border-info/30 bg-info/10 p-4 text-sm text-foreground"
        >
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Deposits always need your approval. These limits stop your assistant
            before it asks.
          </p>
        </div>

        <div className="space-y-5">
          {FIELDS.map(({ name, label, help }) => {
            const error = errors[name];
            const helpId = `${name}-help`;
            const errorId = `${name}-error`;

            return (
              <div key={name} className="space-y-1.5">
                <Label htmlFor={name} className="block">
                  {label}
                </Label>
                <div className="relative">
                  <Input
                    id={name}
                    name={name}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={values[name]}
                    onChange={handleChange(name)}
                    required
                    aria-required="true"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${helpId} ${errorId}` : helpId}
                    className={cn(
                      "pr-14 text-foreground",
                      error &&
                        "border-destructive focus-visible:ring-destructive",
                    )}
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
                    USDC
                  </span>
                </div>
                <p id={helpId} className="text-xs text-muted-foreground">
                  {help}
                </p>
                {error && (
                  <p
                    id={errorId}
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    {error}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-lg border border-border p-4">
          <p className="text-sm font-medium">Agent wallet</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="font-mono text-sm text-muted-foreground">
              {shortAddress(DEMO_AGENT_WALLET.address)}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy agent wallet address"
              className="rounded p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {copied ? (
                <Check aria-hidden="true" className="h-4 w-4 text-success" />
              ) : (
                <Copy aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
            <span role="status" className="sr-only">
              {copied ? "Address copied" : ""}
            </span>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button type="submit" disabled={hasErrors || !hasChanges}>
            Save
          </Button>
        </div>
      </div>
    </form>
  );
}

export default SpendingLimitsForm;
