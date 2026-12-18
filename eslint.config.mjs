import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

// In flat config a later block's "no-restricted-syntax" replaces an earlier
// one for the files both match, so every block that sets it for runtime src
// files must list all of these guards.
const SRC_SYNTAX_GUARDS = [
  {
    selector:
      "MemberExpression[object.object.name='process'][object.property.name='env']",
    message: "Read environment variables through the validated config module.",
  },
  {
    selector: "ImportDeclaration[source.value=/^@\\/server(\\/.*)?$/]",
    message:
      "Server-only modules may only be imported by API routes or src/server/.",
  },
  {
    selector:
      "Literal[value=/(bg|text|border|ring|fill|stroke)-\\[#[0-9a-fA-F]{3,8}\\]/]",
    message:
      "Use a design token (bg-primary, text-muted-foreground, …) instead of a hex colour.",
  },
];

const SKY_BLUE_PATTERN =
  "/\\b(?:[a-z:-]*:)?(?:bg|text|border|ring|from|to|via)-(?:sky|blue)-\\d{2,3}/";
const SKY_BLUE_MESSAGE =
  "Use theme tokens (primary, accent, info…) instead of sky/blue utilities.";
const SKY_BLUE_GUARDS = [
  { selector: `Literal[value=${SKY_BLUE_PATTERN}]`, message: SKY_BLUE_MESSAGE },
  {
    selector: `TemplateElement[value.raw=${SKY_BLUE_PATTERN}]`,
    message: SKY_BLUE_MESSAGE,
  },
];

const NEUTRAL_PATTERN =
  "/\\b(?:[a-z:-]*:)?(?:text|bg|border)-(?:gray|slate|zinc|neutral)-\\d{2,3}/";
const NEUTRAL_MESSAGE =
  "Use theme tokens (foreground, muted-foreground, card, muted, accent, border) instead of neutral utilities.";
const NEUTRAL_GUARDS = [
  { selector: `Literal[value=${NEUTRAL_PATTERN}]`, message: NEUTRAL_MESSAGE },
  {
    selector: `TemplateElement[value.raw=${NEUTRAL_PATTERN}]`,
    message: NEUTRAL_MESSAGE,
  },
];

// Features consumed only through their index.ts. `help` is left out: its server
// content and Markdown renderer must stay out of the client /rent bundle that
// imports RentHelpPanel from its index.
const FEATURES_BEHIND_INDEX = [
  "account",
  "agent-payments",
  "apartments",
  "auth",
  "bookings",
  "dashboard",
  "escrow",
  "listings",
  "location",
  "messages",
];

const featureBoundary = (feature) => ({
  target: ["./src/!(features|test)/**/*", `./src/features/!(${feature})/**/*`],
  from: [`./src/features/${feature}/**/*`],
  // Glob exceptions are matched against the absolute import path.
  except: [`**/src/features/${feature}/index.@(ts|tsx)`],
  message: `Import ${feature} code from @/features/${feature} (its index.ts).`,
});

const eslintConfig = [
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "coverage/**",
      "next-env.d.ts",
      "src/graphql/generated/**",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript", "prettier"),
  {
    files: ["jest.config.js", "scripts/**/*.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },
  // Global module boundary escape prevention: relative imports escaping modules are banned
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/test", "@/test/**"],
              message:
                "Shared test helpers may only be imported by tests and other test helpers.",
            },
            {
              group: ["../../../*"],
              message: "Use the @/ alias.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.tsx"],
    ignores: [
      // Provider brand marks keep their own colours.
      "src/features/listings/components/room/ShareButton.tsx",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "Literal[value=/(bg|text|border|ring|fill|stroke)-\\[#[0-9a-fA-F]{3,8}\\]/]",
          message:
            "Use a design token (bg-primary, text-muted-foreground, …) instead of a hex colour.",
        },
        {
          selector:
            "Literal[value=/\\b(?:[a-z:-]*:)?(?:bg|text|border|ring|from|to|via)-(?:sky|blue)-\\d{2,3}/]",
          message:
            "Use theme tokens (primary, accent, info…) instead of sky/blue utilities.",
        },
        ...NEUTRAL_GUARDS,
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/test", "@/test/**"],
              message:
                "Shared test helpers may only be imported by tests and other test helpers.",
            },
            {
              group: ["@/lib/mockData*", "@/lib/demo*"],
              message:
                "Direct mock/demo data imports are restricted to explicit legacy pages.",
            },
            {
              group: ["../../../*"],
              message: "Use the @/ alias.",
            },
          ],
        },
      ],
    },
  },
  // components/ui: pure presentational (see docs/ARCHITECTURE.md)
  {
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/test", "@/test/**"],
              message:
                "Shared test helpers may only be imported by tests and other test helpers.",
            },
            {
              group: [
                "@/features/*",
                "@/hooks/*",
                "@/providers/*",
                "@/server/*",
                "@/lib/mockData*",
                "@/lib/demo*",
              ],
              message:
                "components/ui must stay presentational (see docs/ARCHITECTURE.md).",
            },
            {
              group: ["../../../*"],
              message: "Use the @/ alias.",
            },
          ],
        },
      ],
    },
  },
  // features: no deep imports into other features, never server/ or app/
  {
    files: ["src/features/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/test", "@/test/**"],
              message:
                "Shared test helpers may only be imported by tests and other test helpers.",
            },
            {
              group: ["@/features/*/*"],
              message: "Import another feature through its index.ts.",
            },
            {
              group: ["@/server/*", "@/app/*"],
              message: "Features cannot reach server/ or app/.",
            },
            {
              group: ["../../../*"],
              message: "Use the @/ alias.",
            },
          ],
        },
      ],
    },
  },
  // lib: framework-free, shared library
  {
    files: ["src/lib/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/test", "@/test/**"],
              message:
                "Shared test helpers may only be imported by tests and other test helpers.",
            },
            {
              group: ["@/features/*", "@/components/*", "@/server/*"],
              message: "lib/ is shared and must not depend on features or UI.",
            },
            {
              group: ["../../../*"],
              message: "Use the @/ alias.",
            },
          ],
        },
      ],
    },
  },
  // Temporary allowlist: ThemeToggle uses useTheme hook.
  // Follow-up issue FE-54 will relocate or refactor theme providers/hooks.
  {
    files: ["src/components/ui/ThemeToggle.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/test", "@/test/**"],
              message:
                "Shared test helpers may only be imported by tests and other test helpers.",
            },
          ],
        },
      ],
    },
  },
  // Temporary allowlist for legacy lib/ files importing components.
  // Each entry is tracked by a follow-up architecture migration issue:
  // - FE-48 / FE-54: wallet kit and wallet status migration to features/auth or server/
  // - FE-50: demo data and mock offers consolidation into features
  // - FE-58: co-located unit test migrations
  {
    files: [
      "src/lib/stellar/wallet-status.ts",
      "src/lib/stellar/wallet-status.test.ts",
      "src/lib/stellar/wallet-kit.ts",
      "src/lib/demo/index.ts",
      "src/lib/format.test.ts",
      "src/lib/mockData/offers.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/test", "@/test/**"],
              message:
                "Shared test helpers may only be imported by tests and other test helpers.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/hooks/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/test", "@/test/**"],
              message:
                "Shared test helpers may only be imported by tests and other test helpers.",
            },
          ],
        },
      ],
    },
  },
  {
    // Explicit legacy/demo pages may consume demo/mock data directly. Dynamic
    // route segments escape their brackets
    // (\\[id\\]) because a bare [id] is a minimatch character class and never
    // matches a literal "[id]" path segment.
    files: [
      "src/app/(app)/dashboard/escrow-dashboard/RoleEscrowDashboardPage.tsx",
      "src/app/(app)/dashboard/escrow/\\[id\\]/page.tsx",
      "src/app/(app)/dashboard/favorites/page.tsx",
      "src/app/(checkout)/rent/\\[id\\]/escrow/\\[escrowId\\]/page.tsx",
      "src/components/dashboard/WishlistCard.tsx",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/test", "@/test/**"],
              message:
                "Shared test helpers may only be imported by tests and other test helpers.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["**/*.test.{ts,tsx}", "src/test/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": "off",
    },
  },
  {
    files: ["**/*.{ts,tsx,js,mjs}"],
    // Tests and test fixtures set process.env deliberately. Runtime config
    // belongs in config/, server-only modules, framework config, or instrumentation.
    ignores: [
      "src/config/**",
      "src/server/**",
      "next.config.ts",
      "instrumentation.ts",
      "src/instrumentation*.ts",
      "**/*.test.{ts,tsx}",
      "**/*.spec.{ts,tsx}",
      "**/testing/**",
      "src/test/**",
      "jest.setup.ts",
      "playwright.config.ts",
      "e2e/**",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "MemberExpression[object.object.name='process'][object.property.name='env']",
          message:
            "Read environment variables through the validated config module.",
        },
        {
          selector:
            "Literal[value=/(bg|text|border|ring|fill|stroke)-\\[#[0-9a-fA-F]{3,8}\\]/]",
          message:
            "Use a design token (bg-primary, text-muted-foreground, …) instead of a hex colour.",
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: [
      "src/app/api/**",
      "src/server/**",
      "src/config/**",
      "src/instrumentation*.ts",
      "**/*.test.{ts,tsx}",
      "**/*.spec.{ts,tsx}",
      "**/testing/**",
      "src/test/**",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...SRC_SYNTAX_GUARDS,
        ...SKY_BLUE_GUARDS,
        ...NEUTRAL_GUARDS,
      ],
    },
  },
  {
    // Provider brand marks keep their own colours.
    files: ["src/features/listings/components/room/ShareButton.tsx"],
    rules: {
      "no-restricted-syntax": ["error", ...SRC_SYNTAX_GUARDS],
    },
  },
  {
    // Vendored UI components and tw-blocks are out of scope for neutral tokens.
    files: [
      "src/components/ui/**/*.{ts,tsx}",
      "src/components/tw-blocks/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...SRC_SYNTAX_GUARDS,
        ...SKY_BLUE_GUARDS,
      ],
    },
  },
  {
    files: [
      "src/**/*.test.{ts,tsx}",
      "src/**/*.spec.{ts,tsx}",
      "src/**/testing/**/*.{ts,tsx}",
    ],
    ignores: ["src/app/api/**", "src/server/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "ImportDeclaration[source.value=/^@\\/server(\\/.*)?$/]",
          message:
            "Server-only modules may only be imported by API routes or src/server/.",
        },
        {
          selector:
            "Literal[value=/(bg|text|border|ring|fill|stroke)-\\[#[0-9a-fA-F]{3,8}\\]/]",
          message:
            "Use a design token (bg-primary, text-muted-foreground, …) instead of a hex colour.",
        },
      ],
    },
  },
  {
    files: ["src/config/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "ImportDeclaration[source.value=/^@\\/server(\\/.*)?$/]",
          message:
            "Server-only modules may only be imported by API routes or src/server/.",
        },
      ],
    },
  },
  {
    files: ["instrumentation.ts", "src/instrumentation*.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "ImportDeclaration[source.value=/^@\\/server(\\/.*)?$/]",
          message:
            "Server-only modules may only be imported by API routes or src/server/.",
        },
      ],
    },
  },
  {
    // FE-51/FE-52: features are consumed through their index.ts. The escrow
    // feature alone wraps the vendored Trustless Work escrow blocks. A separate
    // rule from no-restricted-imports, so later blocks cannot override it.
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            ...FEATURES_BEHIND_INDEX.map(featureBoundary),
            {
              target: [
                "./src/!(components|features|test)/**/*",
                "./src/components/!(tw-blocks)/**/*",
                "./src/features/!(escrow)/**/*",
              ],
              from: ["./src/components/tw-blocks/escrows/**/*"],
              message:
                "Only src/features/escrow may use the Trustless Work escrow blocks.",
            },
          ],
        },
      ],
    },
  },
];

export default eslintConfig;
