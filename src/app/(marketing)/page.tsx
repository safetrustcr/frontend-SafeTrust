import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DestinationCarousel from "@/components/home/DestinationCarousel";
import Header from "@/components/layouts/Header";
import {
  HomeMotion,
  HomeMotionSection,
  HomeMotionItem,
  HomeMotionStep,
} from "@/components/home/HomeMotion";
import { HomeSkyline } from "@/components/home/HomeSkyline";
import { SupportedBy } from "@/components/home/SupportedBy";
import { HomeFooter } from "@/components/home/HomeFooter";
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

          <HomeMotionSection className="px-4 py-16">
            <div className="mx-auto max-w-5xl">
              <HomeMotionItem>
                <h2 className="home-ink mb-8 text-center text-3xl font-bold">
                  How escrow protects you
                </h2>
              </HomeMotionItem>
              <ol className="grid gap-6 sm:grid-cols-3">
                <HomeMotionStep className="home-glass rounded-2xl p-6">
                  <span className="text-sm font-semibold text-muted-foreground">
                    Step 1
                  </span>
                  <h3 className="home-ink mt-2 text-lg font-semibold">Book</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Choose a stay and see the full total before you pay.
                  </p>
                </HomeMotionStep>
                <HomeMotionStep className="home-glass rounded-2xl p-6">
                  <span className="text-sm font-semibold text-muted-foreground">
                    Step 2
                  </span>
                  <h3 className="home-ink mt-2 text-lg font-semibold">
                    Pay into escrow
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Your payment goes into an escrow on Stellar. The host
                    can&apos;t take it alone.
                  </p>
                </HomeMotionStep>
                <HomeMotionStep className="home-glass rounded-2xl p-6">
                  <span className="text-sm font-semibold text-muted-foreground">
                    Step 3
                  </span>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <h3 className="home-ink text-lg font-semibold">
                      Approve your stay
                      <span className="sr-only">, coming soon</span>
                    </h3>
                    <Badge variant="secondary" aria-hidden="true">
                      Coming soon
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    The host is paid once the stay is approved. If something
                    goes wrong, a dispute resolver reviews the case first.
                  </p>
                </HomeMotionStep>
              </ol>
              <HomeMotionItem className="mt-8 text-center">
                <Link
                  href="/help/escrow-explained"
                  className="home-ink inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
                >
                  How escrow payments work →
                </Link>
              </HomeMotionItem>
            </div>
          </HomeMotionSection>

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
