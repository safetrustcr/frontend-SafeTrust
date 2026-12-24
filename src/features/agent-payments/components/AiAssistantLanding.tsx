import Header from "@/components/layouts/Header";
import { HomeFooter } from "@/components/home/HomeFooter";
import { PageContainer } from "@/components/layouts/PageContainer";
import { Hero } from "./ai-assistant/Hero";
import { HowItWorks } from "./ai-assistant/HowItWorks";
import { PriceTable } from "./ai-assistant/PriceTable";
import { Example } from "./ai-assistant/Example";
import { Safety } from "./ai-assistant/Safety";
import { FAQ } from "./ai-assistant/FAQ";

/**
 * Public "Book with your AI assistant" page (issue #815). No login required,
 * styled like the other guest pages, and read-only: there is no chat input or
 * chat bubble anywhere on it.
 */
export function AiAssistantLanding() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <PageContainer className="py-12 sm:py-16">
        <Hero />
        <HowItWorks />
        <PriceTable />
        <Example />
        <Safety />
        <FAQ />
      </PageContainer>
      <HomeFooter />
    </div>
  );
}
