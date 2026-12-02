"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Heart,
  MapPin,
  Bed,
  PawPrint,
  Bath,
  MessageCircle,
  LayoutDashboard,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  HotelHeader,
  listListings,
  useSaveStay,
  WishlistAnnouncer,
  ListingPrice,
  ListingLocation,
  useListingResults,
  listingHref,
} from "@/features/listings";
import { PageContainer } from "@/components/layouts/PageContainer";
import { GUEST_MESSAGES_HREF } from "@/features/messages";
import { EmptyState } from "@/components/ui/empty-state";
import { GeolocationProvider } from "@/providers/GeolocationProvider";
import { DashboardLinkLabel } from "@/components/navigation/DashboardLinkLabel";

const SELECTED_ID_PATTERN = /^[A-Za-z0-9_-]{1,32}$/;

function GuestSuggestionsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramsString = searchParams.toString();
  const results = useListingResults(listListings());
  const { isSaved, toggleSaved, announcement, hydrated } = useSaveStay();

  const requestedId = searchParams.get("selected");
  const validRequestedId =
    requestedId && SELECTED_ID_PATTERN.test(requestedId) ? requestedId : null;
  const selected =
    results.find((listing) => listing.id === validRequestedId) ??
    results[0] ??
    null;
  // Same entry point as every other "Message host": /new resolves the
  // listing to the signed-in guest's own thread (startConversation).
  const messageHostHref = selected
    ? `${GUEST_MESSAGES_HREF}/new?listing=${encodeURIComponent(selected.id)}`
    : null;

  const selectListing = (id: string) => {
    if (!SELECTED_ID_PATTERN.test(id)) return;
    const query = new URLSearchParams(paramsString);
    query.set("selected", id);
    router.push(`/guest/suggestions?${query.toString()}`, {
      scroll: false,
    });
  };

  const criteria = [...searchParams.entries()]
    .filter(([key]) => key !== "selected" && key !== "view")
    .map(([key, value]) => `${key}: ${value}`)
    .join(", ");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <WishlistAnnouncer message={announcement} />
      {/* Standalone header */}
      <HotelHeader listingSearchParams={paramsString} />

      <PageContainer width="wide" className="py-6">
        <nav
          aria-label="Listing views"
          className="mb-6 grid grid-cols-2 gap-2 sm:flex sm:justify-between"
        >
          <Button
            asChild
            variant="outline"
            className="min-h-11 h-auto whitespace-normal text-center gap-2 px-3 py-2 text-xs sm:text-sm"
          >
            <Link
              href={listingHref("/rent", new URLSearchParams(paramsString))}
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
              Browse rentals
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="min-h-11 h-auto whitespace-normal text-center gap-2 px-3 py-2 text-xs sm:text-sm"
          >
            <Link href="/dashboard/escrow-dashboard">
              <LayoutDashboard
                aria-hidden="true"
                className="h-4 w-4 shrink-0"
              />
              <DashboardLinkLabel />
            </Link>
          </Button>
        </nav>
        <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-[240px_minmax(0,1fr)_260px] lg:gap-6 xl:grid-cols-[280px_minmax(0,1fr)_260px]">
          {/* ── Left: Suggestions sidebar ── */}
          <aside className="min-w-0 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-foreground">Suggestions</h2>
              <p className="text-sm text-muted-foreground">
                {results.length} {results.length === 1 ? "unit" : "units"}{" "}
                available
              </p>
              <Link
                href={listingHref("/rent", new URLSearchParams(paramsString))}
                className="text-sm text-primary hover:text-primary/80
                           font-medium underline hover:no-underline"
              >
                Browse all →
              </Link>
            </div>

            <ul
              aria-label="Suggested stays"
              className="scrollbar-soft m-0 flex list-none gap-3 overflow-x-auto p-0 pb-2 lg:block lg:max-h-[75dvh] lg:space-y-3 lg:overflow-y-auto lg:pr-1"
            >
              {results.map((apt) => (
                <li
                  key={apt.id}
                  className={cn(
                    "relative flex w-72 shrink-0 items-start gap-2 rounded-xl border p-3 transition-colors lg:w-full",
                    selected?.id === apt.id
                      ? "border-primary bg-accent"
                      : "border-border hover:bg-accent",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        typeof window.matchMedia === "function" &&
                        window.matchMedia("(max-width: 1023px)").matches
                      ) {
                        router.push(
                          listingHref(
                            `/rent/${apt.id}`,
                            new URLSearchParams(paramsString),
                          ),
                        );
                      } else {
                        selectListing(apt.id);
                      }
                    }}
                    aria-pressed={selected?.id === apt.id}
                    aria-label={`Select ${apt.name}`}
                    className="flex min-w-0 flex-1 items-start gap-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {/* Thumbnail */}
                    <div
                      className="relative w-16 h-16 rounded-lg
                                    overflow-hidden shrink-0 bg-muted"
                    >
                      <Image
                        src={apt.images[0]}
                        alt={apt.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-start justify-between gap-1">
                        <p
                          className="text-sm font-semibold
                                      text-foreground
                                      line-clamp-2 leading-tight"
                        >
                          {apt.name}
                        </p>
                      </div>
                      <p
                        className="text-xs text-muted-foreground
                                    truncate"
                      >
                        {apt.address}
                      </p>
                      <div
                        className="flex flex-wrap items-center gap-x-2 gap-y-1
                                      text-xs text-muted-foreground"
                      >
                        <span>{apt.bedrooms}bd</span>
                        <span>·</span>
                        {apt.petFriendly && (
                          <>
                            <span>pet friendly</span>
                            <span>·</span>
                          </>
                        )}
                        <span>{apt.bathrooms} ba</span>
                        <ListingPrice
                          amount={apt.price}
                          size="sm"
                          className="ml-auto"
                        />
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSaved(apt.id)}
                    aria-pressed={hydrated ? isSaved(apt.id) : undefined}
                    aria-label={
                      hydrated && isSaved(apt.id)
                        ? `Remove ${apt.name} from Wishlists`
                        : `Save ${apt.name} to Wishlists`
                    }
                    className="relative z-10 shrink-0 rounded-full p-1 focus-visible:ring-2 focus-visible:ring-ring mt-0.5"
                  >
                    <Heart
                      aria-hidden="true"
                      className={cn(
                        "h-4 w-4 transition-colors",
                        !hydrated
                          ? "text-muted-foreground"
                          : isSaved(apt.id)
                            ? "fill-red-500 text-red-500"
                            : "text-muted-foreground hover:text-red-400",
                      )}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          {/* ── Center: Main image + details ── */}
          {selected ? (
            <>
              <main className="min-w-0 space-y-4">
                {/* Main image */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted sm:aspect-[16/10]">
                  <Image
                    src={selected.images[0]}
                    alt={selected.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 767px) 100vw, (max-width: 1279px) 65vw, 700px"
                    priority
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                  {selected.promoted && (
                    <span
                      className="absolute bottom-4 left-4 inline-flex
                                 items-center gap-1 rounded-lg
                                 bg-primary px-3 py-1.5 text-xs font-semibold
                                 text-primary-foreground shadow-md"
                    >
                      Promoted
                    </span>
                  )}
                </div>

                <div
                  role="group"
                  aria-label="More photos"
                  className="flex gap-2 overflow-x-auto lg:hidden"
                >
                  {selected.images.slice(1).map((image, index) => (
                    <div
                      key={image}
                      className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-muted"
                    >
                      <Image
                        src={image}
                        alt={`${selected.name} photo ${index + 2}`}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>

                {/* Title & price */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h1 className="text-xl font-bold text-foreground">
                      {selected.name}
                    </h1>
                    <p className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <MapPin className="h-4 w-4 shrink-0" />
                      {selected.address}
                    </p>
                  </div>
                  <div className="shrink-0 sm:text-right">
                    <ListingPrice amount={selected.price} size="md" />
                  </div>
                </div>

                {/* Badges / specs */}
                <div
                  className="flex flex-wrap items-center gap-4 py-3
                            border-y border-border
                            text-sm text-muted-foreground"
                >
                  <span className="flex items-center gap-1.5">
                    <Bed className="h-4 w-4 text-primary" />
                    {selected.bedrooms} Bedrooms
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1.5">
                    <Bath className="h-4 w-4 text-primary" />
                    {selected.bathrooms} Bathrooms
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1.5">
                    <PawPrint className="h-4 w-4 text-primary" />
                    {selected.petFriendly ? "Pet friendly" : "No pets"}
                  </span>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground">
                    About this place
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selected.description}
                  </p>
                </div>
                <div className="border-t border-border pt-4">
                  <ListingLocation listing={selected} />
                </div>
              </main>

              {/* ── Right: Booking / Escrow Box ── */}
              <aside className="min-w-0 space-y-4">
                <div
                  className="rounded-2xl border border-border bg-card
                            p-4 shadow-sm space-y-4 sm:p-5 xl:sticky xl:top-6"
                >
                  <div>
                    <ListingPrice amount={selected.price} size="md" />
                  </div>

                  <div
                    className="space-y-2 text-xs text-muted-foreground pb-2 border-b
                              border-border"
                  >
                    <div className="flex justify-between">
                      <span>Security deposit</span>
                      <span className="font-medium text-foreground">
                        ${(selected.price * 2).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Smart escrow protection</span>
                      <span className="font-medium text-green-700 dark:text-green-400">
                        Included
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        listingHref(
                          `/rent/${selected.id}/book`,
                          new URLSearchParams(paramsString),
                        ),
                      )
                    }
                    className="w-full rounded-xl bg-primary py-3 text-center
                           text-sm font-semibold text-primary-foreground shadow-lg
                           shadow-primary/20 hover:bg-primary/90
                           transition-colors"
                  >
                    Book with Escrow
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        listingHref(
                          `/rent/${selected.id}`,
                          new URLSearchParams(paramsString),
                        ),
                      )
                    }
                    className="w-full rounded-xl border border-border py-2.5 text-center text-sm
                           font-medium text-foreground
                           hover:bg-accent
                           transition-colors"
                  >
                    View full details
                  </button>

                  {messageHostHref && (
                    <button
                      type="button"
                      onClick={() => router.push(messageHostHref)}
                      className="flex w-full items-center justify-center gap-2
                             rounded-xl border border-primary py-2.5 text-sm
                             font-semibold text-primary hover:bg-accent
                             transition-colors"
                    >
                      <MessageCircle aria-hidden="true" className="h-4 w-4" />
                      Message host
                    </button>
                  )}
                </div>
              </aside>
            </>
          ) : (
            <main className="min-w-0">
              <EmptyState
                title="No places match this search"
                description={
                  criteria
                    ? `No rentals match ${criteria}. Clear your search to see all available places.`
                    : "No rentals are available right now."
                }
                action={
                  <Button
                    variant="outline"
                    onClick={() => router.replace("/guest/suggestions")}
                  >
                    Clear search
                  </Button>
                }
              />
            </main>
          )}
        </div>
      </PageContainer>
    </div>
  );
}

export default function GuestSuggestionsPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-background" />}>
      <GeolocationProvider>
        <GuestSuggestionsContent />
      </GeolocationProvider>
    </Suspense>
  );
}
