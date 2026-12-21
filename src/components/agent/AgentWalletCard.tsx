"use client";

import { Check, Copy, ExternalLink, Wallet } from "lucide-react";
import { useState } from "react";
import { STELLAR_NETWORK_NAME } from "@/lib/stellar/network";
import { NetworkChip } from "./NetworkChip";

const agentWalletAddress =
  "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

export function AgentWalletCard() {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const explorerNetwork =
    STELLAR_NETWORK_NAME === "mainnet" ? "public" : "testnet";
  const shortAddress = `${agentWalletAddress.slice(0, 6)}...${agentWalletAddress.slice(-4)}`;

  const copyAddress = async () => {
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(agentWalletAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      setCopied(false);
      setCopyError(true);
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
          aria-label={
            copied ? "Agent wallet address copied" : "Copy agent wallet address"
          }
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {copied ? (
            <Check aria-hidden="true" className="h-4 w-4 text-green-600" />
          ) : (
            <Copy aria-hidden="true" className="h-4 w-4" />
          )}
        </button>
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? "Agent wallet address copied" : ""}
        </span>
      </div>
      {copyError && (
        <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
          Copy failed. Select the full address below.
        </p>
      )}
      {copyError && (
        <code className="mt-2 block max-w-full select-text break-all rounded bg-muted p-2 font-mono text-xs">
          {agentWalletAddress}
        </code>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <NetworkChip network={explorerNetwork} />
        <a
          href={`https://stellar.expert/explorer/${explorerNetwork}/account/${agentWalletAddress}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
        >
          View on Stellar Expert
          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
