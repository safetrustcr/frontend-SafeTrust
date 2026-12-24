import Link from "next/link";
import { Button } from "@/components/ui/button";
import DestinationCarousel from "@/components/home/DestinationCarousel";
import Header from "@/components/layouts/Header";
import {
  HomeMotion,
  HomeMotionSection,
  HomeMotionItem,
} from "@/components/home/HomeMotion";
import { HomeSkyline } from "@/components/home/HomeSkyline";
import { SupportedBy } from "@/components/home/SupportedBy";
import { HomeFooter } from "@/components/home/HomeFooter";
import { HomeSteps } from "@/components/home/HomeSteps";
import { WhatYouNeed } from "@/components/home/WhatYouNeed";
import { HomeFaq } from "@/components/home/HomeFaq";

export default function Page() {
  return (
    <>
      <Header />
      <HomeMotion>
        <main className="home-page flex min-h-dvh flex-col">
          <HomeMotionSection
            revealOnScroll={false}
            className="relative isolate overflow-hidden px-4 pb-16 pt-12 text-center sm:pb-20 sm:pt-14"
          >
            <div aria-hidden="true" className="home-streaks" />
            <HomeSkyline />
            <div className="home-glass home-hero-glass mx-auto max-w-5xl rounded-2xl px-6 py-10 sm:px-10 sm:py-12">
              <div className="mx-auto max-w-3xl space-y-6">
                <HomeMotionItem>
                  <h1 className="home-ink text-4xl font-extrabold tracking-tight sm:text-5xl">
                    Book direct. Your payment waits in escrow.
                  </h1>
                </HomeMotionItem>
                <HomeMotionItem>
                  <p className="text-lg text-muted-foreground">
                    Your payment is held in an escrow on Stellar, not by the
                    host, until your stay is approved.
                  </p>
                </HomeMotionItem>
                <HomeMotionItem className="flex flex-col justify-center gap-4 sm:flex-row">
                  <Button asChild size="lg" className="home-cta-glass">
                    <Link
                      className="motion-safe:transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98]"
                      href="/rent"
                    >
                      Find a place
                    </Link>
                  </Button>
                  <Button asChild size="lg" className="home-cta-orange">
                    <Link
                      className="motion-safe:transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98]"
                      href="/login?redirect=/dashboard/apartments/new"
                    >
                      List your property
                    </Link>
                  </Button>
                </HomeMotionItem>
              </div>
            </div>
          </HomeMotionSection>

          <HomeMotionSection className="px-4 py-12">
            <HomeMotionItem>
              <DestinationCarousel />
            </HomeMotionItem>
          </HomeMotionSection>

          <HomeMotionSection>
            <HomeMotionItem>
              <SupportedBy />
            </HomeMotionItem>
          </HomeMotionSection>

          <HomeSteps />
          <WhatYouNeed />

          <HomeMotionSection>
            <HomeMotionItem>
              <HomeFaq />
            </HomeMotionItem>
          </HomeMotionSection>
        </main>
        <HomeFooter />
      </HomeMotion>
    </>
  );
}
