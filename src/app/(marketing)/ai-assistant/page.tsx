import type { Metadata } from "next";
import { AiAssistantLanding } from "@/features/agent-payments";

export const metadata: Metadata = {
  title: "Book with your AI assistant | SafeTrust",
  description:
    "Let your AI assistant search, hold and book a SafeTrust stay. See what each step costs and how your deposit stays protected in escrow until check-in.",
};

export default function AiAssistantPage() {
  return <AiAssistantLanding />;
}
