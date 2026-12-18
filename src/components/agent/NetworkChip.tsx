interface NetworkChipProps {
  network: "public" | "testnet";
}

export function NetworkChip({ network }: NetworkChipProps) {
  return (
    <span className="inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium">
      Stellar {network === "public" ? "Mainnet" : "Testnet"}
    </span>
  );
}
