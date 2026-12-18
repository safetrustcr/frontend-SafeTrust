"use client";

import { useParams } from "next/navigation";
import { EscrowStatusView } from "@/features/escrow";
import { getListing } from "@/features/listings";

export default function RentalEscrowReferencePage() {
  const { id, escrowId } = useParams<{ id: string; escrowId: string }>();
  const listing = id ? getListing(id) : undefined;

  return (
    <EscrowStatusView
      rentalId={id || "1"}
      escrowId={escrowId || "demo-escrow"}
      listing={
        listing ? { name: listing.name, image: listing.images[0] } : undefined
      }
    />
  );
}
