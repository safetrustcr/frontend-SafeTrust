import type { PaymentProtocol } from "./types";

interface ProtocolChipProps {
  protocol: PaymentProtocol;
}

export function ProtocolChip({ protocol }: ProtocolChipProps) {
  return (
    <span className="inline-flex rounded-full border px-2 py-0.5 text-xs font-medium">
      {protocol}
    </span>
  );
}
