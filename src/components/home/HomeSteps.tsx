"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import {
  HomeMotionItem,
  HomeMotionSection,
  HomeMotionStep,
} from "@/components/home/HomeMotion";

type Audience = "guest" | "host";
type Step = {
  title: string;
  description: string;
  comingSoon?: boolean;
};

const guestSteps: Step[] = [
  {
    title: "Book",
    description: "Choose a stay and see the full total.",
  },
  {
    title: "Pay into escrow",
    description: "The host can't take the money alone.",
  },
  {
    title: "Approve your stay",
    description:
      "The host is paid after you approve. If something goes wrong, a dispute resolver reviews the case first.",
    comingSoon: true,
  },
];

const hostSteps: Step[] = [
  {
    title: "Get a host account",
    description:
      "Every account starts as a guest. Ask the SafeTrust team for the host role.",
  },
  {
    title: "List your place",
    description: "Add your property from your dashboard.",
  },
  {
    title: "Get paid from escrow",
    description: "You're paid once the stay is approved.",
    comingSoon: true,
  },
];

export function HomeSteps() {
  const [audience, setAudience] = useState<Audience>("guest");
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    let nextAudience: Audience;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        nextAudience = audience === "guest" ? "host" : "guest";
        break;
      case "ArrowLeft":
      case "ArrowUp":
        nextAudience = audience === "host" ? "guest" : "host";
        break;
      case "Home":
        nextAudience = "guest";
        break;
      case "End":
        nextAudience = "host";
        break;
      default:
        return;
    }

    event.preventDefault();
    setAudience(nextAudience);
    optionRefs.current[nextAudience === "guest" ? 0 : 1]?.focus();
  };

  const renderSteps = (
    steps: readonly Step[],
    role: Audience,
    guideHref: string,
    guideLabel: string,
  ) => (
    <div id={`home-${role}-steps`} hidden={audience !== role}>
      <ol
        aria-label={`${role === "guest" ? "Guest" : "Host"} steps`}
        className="grid gap-6 sm:grid-cols-3"
      >
        {steps.map((step, index) => (
          <HomeMotionStep
            key={step.title}
            className="home-glass rounded-2xl p-6"
          >
            <span className="text-sm font-semibold text-muted-foreground">
              Step {index + 1}
            </span>
            <h3 className="home-ink mt-2 text-lg font-semibold">
              {step.title}
              {step.comingSoon && (
                <span className="ml-1 text-sm font-medium text-muted-foreground">
                  (Coming soon)
                </span>
              )}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {step.description}
            </p>
          </HomeMotionStep>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        <Link
          href={guideHref}
          className="inline-flex min-h-11 items-center rounded-md font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {guideLabel} &rarr;
        </Link>
        <Link
          href="/help/escrow-explained"
          className="inline-flex min-h-11 items-center rounded-md font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          How escrow payments work &rarr;
        </Link>
      </div>
    </div>
  );

  return (
    <HomeMotionSection className="px-4 py-16">
      <div className="mx-auto max-w-5xl">
        <HomeMotionItem>
          <h2
            id="home-steps-heading"
            className="home-ink mb-6 text-center text-3xl font-bold"
          >
            How escrow protects you
          </h2>
        </HomeMotionItem>
        <div
          role="radiogroup"
          aria-labelledby="home-steps-heading"
          className="mb-8 flex justify-center"
        >
          <div className="inline-flex rounded-full border border-border bg-background/70 p-1 shadow-sm backdrop-blur">
            {(["guest", "host"] as const).map((role, index) => (
              <button
                key={role}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                type="button"
                role="radio"
                aria-checked={audience === role}
                aria-controls={`home-${role}-steps`}
                tabIndex={audience === role ? 0 : -1}
                onClick={() => setAudience(role)}
                onKeyDown={handleKeyDown}
                className={`min-h-11 rounded-full px-5 text-sm font-semibold motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                  audience === role
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                I&apos;m a {role}
              </button>
            ))}
          </div>
        </div>

        {renderSteps(
          guestSteps,
          "guest",
          "/help/guest-guide",
          "Read the guest guide",
        )}
        {renderSteps(
          hostSteps,
          "host",
          "/help/host-guide",
          "Read the host guide",
        )}
      </div>
    </HomeMotionSection>
  );
}
