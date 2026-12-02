import { NAV_ITEMS, canSee, hasHostAccess, isActive } from "./nav-items";

const activeLabels = (pathname: string) =>
  NAV_ITEMS.filter((item) => isActive(pathname, item)).map((i) => i.label);

describe("isActive", () => {
  it.each([
    ["/dashboard/apartments", ["My apartments"]],
    ["/dashboard/apartments/abc123/edit", ["My apartments"]],
    ["/dashboard/apartments/new", ["New Apartment"]],
    ["/dashboard/hotels/123/edit", ["Hotels"]],
  ])("selects exactly the expected item on %s", (pathname, expected) => {
    expect(activeLabels(pathname)).toEqual(expected);
  });

  it.each([
    "/dashboard/apartments/offers",
    "/dashboard/apartments/abc123/offers",
    "/dashboard/apartments/abc123/offers/",
  ])("leaves the main sidebar neutral on the offers route %s", (pathname) => {
    expect(activeLabels(pathname)).toEqual([]);
  });

  it("never selects more than one item for any known route", () => {
    for (const { href } of NAV_ITEMS) {
      expect(activeLabels(href)).toHaveLength(1);
    }
  });
});

describe("canSee and hasHostAccess (#750)", () => {
  const hostOnly = NAV_ITEMS.filter((item) => item.roles);

  it("marks exactly the four host areas as host-only", () => {
    expect(hostOnly.map((item) => item.href)).toEqual([
      "/dashboard/hotels",
      "/dashboard/hotels/new",
      "/dashboard/apartments",
      "/dashboard/apartments/new",
    ]);
  });

  it.each([
    ["guest", ["guest"], false],
    ["host", ["guest", "host"], true],
    ["admin", ["admin"], true],
    ["loading", null, false],
  ] as const)("a %s sees host-only items: %s", (_, roles, expected) => {
    for (const item of hostOnly) expect(canSee(item, roles)).toBe(expected);
    expect(hasHostAccess(roles)).toBe(expected);
  });

  it("shows unrestricted items to everyone, even while loading", () => {
    const profile = NAV_ITEMS.find(
      (item) => item.href === "/dashboard/profile",
    )!;
    expect(canSee(profile, null)).toBe(true);
    expect(canSee(profile, ["guest"])).toBe(true);
  });
});
