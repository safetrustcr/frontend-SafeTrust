import { formatUsdc, shortAddress, stellarExpertTxUrl } from "./format";

describe("formatUsdc", () => {
  it("keeps sub-cent precision instead of rounding to two decimals", () => {
    expect(formatUsdc("0.005")).toBe("0.005 USDC");
    expect(formatUsdc("0.0000001")).toBe("0.0000001 USDC");
  });

  it("pads whole and short decimal amounts to at least two decimals", () => {
    expect(formatUsdc("0.1")).toBe("0.10 USDC");
    expect(formatUsdc("45")).toBe("45.00 USDC");
    expect(formatUsdc("150.00")).toBe("150.00 USDC");
  });

  it("trims insignificant trailing zeros and normalizes signs", () => {
    expect(formatUsdc("1.2300")).toBe("1.23 USDC");
    expect(formatUsdc("001.5")).toBe("1.50 USDC");
    expect(formatUsdc("-0.005")).toBe("-0.005 USDC");
    expect(formatUsdc("-0.00")).toBe("0.00 USDC");
  });

  it("rejects amounts that are not decimal strings", () => {
    expect(() => formatUsdc("")).toThrow(RangeError);
    expect(() => formatUsdc("not-a-number")).toThrow(RangeError);
  });
});

describe("stellarExpertTxUrl", () => {
  it("links testnet transactions on stellar.expert", () => {
    expect(stellarExpertTxUrl("abc123", "stellar:testnet")).toBe(
      "https://stellar.expert/explorer/testnet/tx/abc123",
    );
  });

  it("links pubnet transactions on stellar.expert", () => {
    expect(stellarExpertTxUrl("abc123", "stellar:pubnet")).toBe(
      "https://stellar.expert/explorer/public/tx/abc123",
    );
  });
});

describe("shortAddress", () => {
  it("keeps the first and last four characters of a Stellar address", () => {
    expect(
      shortAddress("GB5Z7CE4Z6PERXJQQ5HNVQ3TP3ZGLP6SEI3QE3KHFNWZDHC5VWKVZX7X"),
    ).toBe("GB5Z...ZX7X");
  });

  it("leaves short addresses unchanged", () => {
    expect(shortAddress("GABC123")).toBe("GABC123");
  });
});
