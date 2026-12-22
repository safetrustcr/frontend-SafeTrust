import { render, screen } from "@testing-library/react";
import { AutomatedEventMessage } from "./AutomatedEventMessage";

const message = {
  id: "1",
  body: "Milestone approved",
  created_at: "2026-01-15T00:00:00.000Z",
};

describe("AutomatedEventMessage", () => {
  it("uses the info token for approved milestones", () => {
    const { container } = render(
      <AutomatedEventMessage
        message={{ ...message, event_type: "milestone_approved" }}
      />,
    );

    expect(container.firstChild).toHaveClass("bg-info/10", "border-info/20");
    expect(container.querySelector("svg")).toHaveClass("text-info");
  });

  it.each([
    {
      eventType: "agent_hold_placed",
      body: "Your assistant held Villa Arenal Vista until 14:45",
      surfaceClasses: ["bg-info/10", "border-info/20"],
      iconClass: "text-info",
    },
    {
      eventType: "agent_booking_created",
      body: "Your assistant booked Villa Arenal Vista",
      surfaceClasses: ["bg-info/10", "border-info/20"],
      iconClass: "text-info",
    },
    {
      eventType: "agent_deposit_approved",
      body: "Your assistant approved the deposit",
      surfaceClasses: ["bg-success/10", "border-success/20"],
      iconClass: "text-success",
    },
    {
      eventType: "agent_deposit_declined",
      body: "Your assistant declined the deposit",
      surfaceClasses: ["bg-muted", "border-border"],
      iconClass: "text-muted-foreground",
    },
  ])(
    "uses the expected tokens for $eventType",
    ({ eventType, body, surfaceClasses, iconClass }) => {
      const { container } = render(
        <AutomatedEventMessage
          message={{ ...message, body, event_type: eventType }}
        />,
      );

      expect(container.firstChild).toHaveClass(...surfaceClasses);
      expect(container.querySelector("svg")).toHaveClass(iconClass);
      expect(screen.getByText(body)).toHaveClass("text-foreground");
    },
  );

  it("keeps its text on theme tokens", () => {
    render(
      <AutomatedEventMessage message={{ ...message, event_type: null }} />,
    );

    expect(screen.getByText("Milestone approved")).toHaveClass(
      "text-foreground",
    );
  });

  it("falls back to the neutral style for unknown events", () => {
    const { container } = render(
      <AutomatedEventMessage message={{ ...message, event_type: "unknown" }} />,
    );

    expect(container.firstChild).toHaveClass("bg-muted", "border-border");
  });
});
