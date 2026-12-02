// Flags patterns used to hide malicious code in pull requests.
//
// CI runs the copy of this script from the PR's *base* commit (see
// .github/workflows/security.yml), so a PR cannot weaken the scan that checks
// it. Changes to this file take effect only after they are reviewed and merged.
//
// Usage: node scripts/check-suspicious-code.mjs <base-sha> [summary-file]
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const HIDDEN_UNICODE = /[\u202A-\u202E\u2066-\u2069\u200B-\u200D\uFEFF]/u;
const MAX_LINE = 500;
const SOURCE = /\.[cm]?[jt]sx?$/;
// Other text files where a hidden character or a very long line is suspicious.
const TEXT = /(\.json|\.ya?ml|\.sh|\.css|\.html|\.npmrc|\.env\.example)$/;
const LONG_LINE_EXEMPT = /(^|\/)package-lock\.json$/;
const DYNAMIC_CODE = [
  /\beval\s*\(/gu,
  /\b(?:new\s+)?Function\s*\(/gu,
  /require\s*\(\s*["'](?:node:)?vm["']\s*\)/gu,
];
const PROCESS_SPAWN = /\bchild_process\b/gu;
// A long base64 run on the same line as a decoder or eval.
const ENCODED_PAYLOAD =
  /^(?=.*\b(?:atob|Buffer\.from|eval)\b).*[A-Za-z0-9+/]{200,}/u;

// Files a maintainer must read closely: they run at install, build, commit or
// in CI, or they change what the checks do.
const SENSITIVE = [
  /^\.github\//,
  /^scripts\//,
  /^\.husky\//,
  /^package\.json$/,
  /^\.npmrc$/,
  /^[^/]+\.config\.[cm]?[jt]s$/,
];

// This file spawns git, so it may name the process module.
const SELF = "scripts/check-suspicious-code.mjs";

/** Findings for one changed file, as `file:line: reason` strings. */
export function scanFile(file, contents) {
  const findings = [];
  if (!SOURCE.test(file) && !TEXT.test(file)) return findings;

  contents.split(/\r?\n/).forEach((line, index) => {
    const at = `${file}:${index + 1}`;
    if (HIDDEN_UNICODE.test(line))
      findings.push(`${at}: hidden Unicode control`);
    if (line.length > MAX_LINE && !LONG_LINE_EXEMPT.test(file)) {
      findings.push(`${at}: line exceeds ${MAX_LINE} characters`);
    }
    if (ENCODED_PAYLOAD.test(line)) findings.push(`${at}: encoded payload`);
  });

  if (SOURCE.test(file)) {
    const patterns =
      file === SELF ? DYNAMIC_CODE : [...DYNAMIC_CODE, PROCESS_SPAWN];
    for (const pattern of patterns) {
      for (const match of contents.matchAll(pattern)) {
        const line = contents.slice(0, match.index).split(/\r?\n/).length;
        findings.push(`${file}:${line}: dangerous dynamic-code pattern`);
      }
    }
  }
  return findings;
}

/** Whether a change to this file needs a maintainer's close review. */
export function isSensitive(file) {
  return SENSITIVE.some((pattern) => pattern.test(file));
}

function main() {
  const [base, summaryFile] = process.argv.slice(2);
  if (!base || !/^[0-9a-f]{40}$/.test(base)) {
    throw new Error("Expected a full base commit SHA");
  }
  const files = execFileSync(
    "git",
    ["diff", "--diff-filter=d", "--name-only", "-z", `${base}...HEAD`],
    { encoding: "utf8" },
  )
    .split("\0")
    .filter(Boolean);

  const findings = files
    .filter((file) => existsSync(file))
    .flatMap((file) => scanFile(file, readFileSync(file, "utf8")));

  const sensitive = files.filter(isSensitive);
  for (const file of sensitive) {
    console.log(
      `::warning file=${file}::Sensitive file changed; review closely`,
    );
  }
  if (sensitive.length && summaryFile) {
    appendFileSync(
      summaryFile,
      `### ⚠️ Sensitive files changed\n\nRead these closely before merging:\n\n${sensitive
        .map((file) => `- \`${file}\``)
        .join("\n")}\n`,
    );
  }

  if (findings.length) {
    console.error(findings.join("\n"));
    process.exitCode = 1;
  } else {
    console.log(
      `Scanned ${files.length} changed files; no suspicious patterns found.`,
    );
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main();
}
