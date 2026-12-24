import type { SpendingLimits } from "./types";

export type LimitsField = "maxPerCall" | "sessionBudget" | "maxDeposit";
export type LimitsValues = Pick<SpendingLimits, LimitsField>;
export type LimitsErrors = Partial<Record<LimitsField, string>>;

const AMOUNT_PATTERN = /^\d+(?:\.\d+)?$/;
const MAX_DECIMALS = 7;

/** Converts a validated USDC decimal string to integer units (1e-7) as digits. */
function toUnits(value: string): string {
  const [whole, fraction = ""] = value.split(".");
  const digits = `${whole}${fraction.padEnd(MAX_DECIMALS, "0")}`.replace(
    /^0+/,
    "",
  );
  return digits === "" ? "0" : digits;
}

function isGreaterThan(left: string, right: string): boolean {
  if (left.length !== right.length) return left.length > right.length;
  return left > right;
}

export function validateAmount(value: string): string | undefined {
  if (value.trim() === "") {
    return "Enter an amount.";
  }

  if (!AMOUNT_PATTERN.test(value)) {
    return "Use numbers only.";
  }

  const [, fraction = ""] = value.split(".");
  if (fraction.length > MAX_DECIMALS) {
    return "Use at most 7 decimals.";
  }

  if (toUnits(value) === "0") {
    return "Enter an amount greater than 0.";
  }

  return undefined;
}

export function validateLimits(values: LimitsValues): LimitsErrors {
  const errors: LimitsErrors = {};

  const amountError = validateAmount(values.maxPerCall);
  if (amountError) errors.maxPerCall = amountError;

  const budgetError = validateAmount(values.sessionBudget);
  if (budgetError) errors.sessionBudget = budgetError;

  const depositError = validateAmount(values.maxDeposit);
  if (depositError) errors.maxDeposit = depositError;

  if (
    !errors.maxPerCall &&
    !errors.sessionBudget &&
    isGreaterThan(toUnits(values.maxPerCall), toUnits(values.sessionBudget))
  ) {
    errors.maxPerCall =
      "Maximum per call must not be greater than the session budget.";
  }

  return errors;
}
