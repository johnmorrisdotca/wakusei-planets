// After tsc: writes dist/revisions.json, each body's current revision and its history. Run by `pnpm build`.
import { readFileSync, writeFileSync } from "node:fs";

import { readLedger, shippedText } from "./revisions.mjs";

const version = JSON.parse(readFileSync("package.json", "utf8")).version;
writeFileSync("dist/revisions.json", shippedText(readLedger(), version));
