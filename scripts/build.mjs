// The page is static, so its Content-Security-Policy allows every inline script and style by its hash. The hashes are
// only known after a build, and the headers are fixed during one: build again until the headers match the pages.
import { execSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

const out = ".next/server/";

const hashes = (tag) => {
  const found = new Set();
  for (const file of readdirSync(out, { recursive: true }).filter((name) => name.endsWith(".html")))
    for (const [, code] of readFileSync(out + file, "utf8").matchAll(new RegExp(`<${tag}(?![^>]* src=)[^>]*>(.+?)</${tag}>`, "gs")))
      found.add(`'sha256-${createHash("sha256").update(code).digest("base64")}'`);
  return [...found].sort().join(" ");
};

const BUILD_ID = randomUUID(); // the scripts hold it, so it has to stay the same from one round to the next
let policy = { CSP_SCRIPTS: "", CSP_STYLES: "" };

for (let round = 1; round <= 4; round++) {
  execSync("next build", { stdio: "inherit", env: { ...process.env, ...policy, BUILD_ID } });
  const built = { CSP_SCRIPTS: hashes("script"), CSP_STYLES: hashes("style") };
  if (built.CSP_SCRIPTS && JSON.stringify(built) === JSON.stringify(policy)) process.exit();
  policy = built;
}
throw new Error("The inline scripts change with every build, so no Content-Security-Policy fits them.");
