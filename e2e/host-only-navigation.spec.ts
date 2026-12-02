import { test, expect, expectHealthyPage, waitForHydration } from "./fixtures";
import { MOCK_USERS, mockFirebaseAuth } from "./support/mock-auth";

/**
 * #750: the UI never offers a host area to an account that the middleware
 * would rewrite to /403, and a guest who reaches one is told why.
 */

const HOST_ONLY = ["Hotels", "New Hotel", "My apartments", "New Apartment"];

async function login(
  page: import("@playwright/test").Page,
  user: { email: string; password: string },
) {
  const form = page.locator("form");
  await waitForHydration(form);
  await expect(form).toHaveAttribute("data-hydrated", "true");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Login", exact: true }).click();
}

const sidebar = (page: import("@playwright/test").Page) =>
  page.getByRole("navigation", { name: "Dashboard" });

// Firebase persists the session in the browser after login; leaving the page
// before that would load the next page signed out.
const waitForSignedIn = (page: import("@playwright/test").Page) =>
  expect(
    page.getByRole("button", { name: /^Account menu for / }),
  ).toBeVisible();

test.describe("Host-only navigation", () => {
  test.beforeEach(async ({ page }) => {
    await mockFirebaseAuth(page);
  });

  test("a guest sees no host links and is told why host areas are closed", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/login?redirect=/dashboard/escrow-dashboard");
    await login(page, MOCK_USERS.guest);
    await expect(page).toHaveURL(/\/dashboard\/escrow-dashboard$/);

    if (!isMobile) {
      // Wait for the roles to load before checking what is absent.
      await expect(
        sidebar(page).getByRole("link", { name: /^Profile/ }),
      ).toBeVisible();
      for (const label of HOST_ONLY) {
        await expect(
          sidebar(page).getByRole("link", { name: new RegExp(`^${label}`) }),
        ).toHaveCount(0);
      }
    }

    await waitForSignedIn(page);
    await page.goto("/rent");
    await expect(
      page.getByRole("link", { name: "Go to dashboard", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Switch to host view", exact: true }),
    ).toHaveCount(0);

    // "List your property" leads a guest to the host explanation, not a bare 403.
    await page.goto("/dashboard/apartments/new");
    await expect(
      page.getByRole("heading", { name: "This area is for hosts" }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/dashboard\/apartments\/new$/);
    await page.getByRole("link", { name: "How to get a host account" }).click();
    await expect(
      page.getByRole("heading", { name: "Get a host account" }),
    ).toBeVisible();
    await expectHealthyPage(page);
  });

  test("a host sees every host link and the host view label", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/login?redirect=/dashboard/escrow-dashboard");
    await login(page, MOCK_USERS.host);
    await expect(page).toHaveURL(/\/dashboard\/escrow-dashboard$/);

    if (!isMobile) {
      for (const label of HOST_ONLY) {
        await expect(
          sidebar(page).getByRole("link", { name: new RegExp(`^${label}`) }),
        ).toBeVisible();
      }
    }

    await waitForSignedIn(page);
    await page.goto("/rent");
    await expect(
      page.getByRole("link", { name: "Switch to host view", exact: true }),
    ).toBeVisible();
    await expectHealthyPage(page);
  });
});
