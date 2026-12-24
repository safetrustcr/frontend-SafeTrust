import { validateAmount, validateLimits } from "./validateLimits";

const validLimits = {
  maxPerCall: "0.10",
  sessionBudget: "0.15",
  maxDeposit: "200.00",
};

describe("validateLimits", () => {
  it("accepts the demo limits", () => {
    expect(validateLimits(validLimits)).toEqual({});
  });

  it("accepts 0.0000001 (USDC precision)", () => {
    expect(validateAmount("0.0000001")).toBeUndefined();
    expect(
      validateLimits({
        maxPerCall: "0.0000001",
        sessionBudget: "0.0000001",
        maxDeposit: "0.0000001",
      }),
    ).toEqual({});
  });

  it("rejects 0.00000001 (too many decimals)", () => {
    expect(
      validateLimits({ ...validLimits, maxPerCall: "0.00000001" }),
    ).toEqual({
      maxPerCall: "Use at most 7 decimals.",
    });
  });

  it("rejects negative numbers", () => {
    expect(validateLimits({ ...validLimits, sessionBudget: "-1" })).toEqual({
      sessionBudget: "Use numbers only.",
    });
  });

  it("rejects letters", () => {
    expect(validateLimits({ ...validLimits, maxDeposit: "abc" })).toEqual({
      maxDeposit: "Use numbers only.",
    });
  });

  it("rejects zero and empty values", () => {
    expect(validateLimits({ ...validLimits, maxDeposit: "0.0000000" })).toEqual(
      {
        maxDeposit: "Enter an amount greater than 0.",
      },
    );
    expect(validateLimits({ ...validLimits, maxDeposit: "" })).toEqual({
      maxDeposit: "Enter an amount.",
    });
  });

  it("rejects a per-call value above the session budget", () => {
    expect(
      validateLimits({
        ...validLimits,
        maxPerCall: "0.20",
        sessionBudget: "0.15",
      }),
    ).toEqual({
      maxPerCall:
        "Maximum per call must not be greater than the session budget.",
    });
  });
});
