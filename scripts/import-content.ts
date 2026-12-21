import fs from "node:fs/promises";
import path from "node:path";
import {
  importContentBatch,
  parseCsvToObjects,
  type ImportEntityType,
} from "../src/modules/content/bulk-import";

async function main() {
  const args = process.argv.slice(2);
  const typeArg = args.find((a) => a.startsWith("--type="))?.split("=")[1] as
    ImportEntityType | undefined;
  const fileArg = args.find((a) => a.startsWith("--file="))?.split("=")[1];
  const dryRun = args.includes("--dry-run");

  if (!typeArg || !fileArg) {
    console.error(
      "Usage: pnpm tsx scripts/import-content.ts --type=<services|blog|portfolio> --file=<path> [--dry-run]"
    );
    process.exit(1);
  }

  const raw = await fs.readFile(path.resolve(fileArg), "utf8");
  const items = fileArg.endsWith(".csv")
    ? parseCsvToObjects(raw)
    : (JSON.parse(raw) as unknown[]);

  const result = await importContentBatch({
    entityType: typeArg,
    items,
    dryRun,
  });

  console.log(JSON.stringify(result, null, 2));
  if (result.errors.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
