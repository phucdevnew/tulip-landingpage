// Runs before `npm run dev` and `npm run build`. Tailwind CSS 4 needs the Node
// major in .nvmrc (older Node cannot require() its ES modules), and a dev
// server started on older Node leaves failed CSS results in Turbopack's cache
// (.next/dev) that persist after switching. Stop early with a clear message.
import { readFileSync } from "node:fs";

const wanted = Number.parseInt(
  readFileSync(new URL("../.nvmrc", import.meta.url), "utf8").trim(),
  10,
);
const current = Number.parseInt(process.versions.node, 10);

if (current < wanted) {
  console.error(
    `\nThis project needs Node ${wanted}, but this terminal is using Node ${process.versions.node}.\n` +
      "Run `nvm use` (or open a new terminal in the project), then try again.\n" +
      "If the dev server already ran on the old Node, also delete .next/dev.\n",
  );
  process.exit(1);
}
