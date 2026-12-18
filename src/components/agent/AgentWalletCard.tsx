"use client";

import { Check, Copy, ExternalLink, Wallet } from "lucide-react";
import { useState } from "react";
import { NetworkChip } from "./NetworkChip";

const agentWalletAddress =
  "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

export function AgentWalletCard() {
  const [copied, setCopied] = useState(false);
  const shortAddress = `${agentWalletAddress.slice(0, 6)}...${agentWalletAddress.slice(-4)}`;

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(agentWalletAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy agent wallet address:", error);
    }
  };

  return (
    <section className="min-w-0 rounded-xl border bg-card p-5">
      <div className="flex items-center gap-2">
        <Wallet aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
        <h2 className="font-semibold">Agent wallet</h2>
      </div>
      <div className="mt-4 flex min-w-0 flex-wrap items-center gap-2">
        <code className="max-w-full break-all font-mono text-sm">
          {shortAddress}
        </code>
        <button
          type="button"
          onClick={copyAddress}
          aria-label="Copy agent wallet address"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {copied ? (
            <Check aria-hidden="true" className="h-4 w-4 text-green-600" />
          ) : (
            <Copy aria-hidden="true" className="h-4 w-4" />
          )}
        </button>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <NetworkChip network="public" />
        <a
          href={`https://stellar.expert/explorer/public/account/${agentWalletAddress}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline dark:text-blue-400"
        >
          View on Stellar Expert
          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
