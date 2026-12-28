import { writeFile } from "node:fs/promises";
import { readSheet } from "read-excel-file/node";
import convertTacoRows from "./convertTacoRows";
import { TacoCell } from "./parseTacoRow";
import { TACO_CSV_PATH, toTacoCsv } from "./tacoCsv";

async function main(sheetPath: string | undefined) {
  if (!sheetPath) throw new Error("Usage: npm run taco:convert -- <path to the TACO .xlsx>");
  const rows = (await readSheet(sheetPath)) as TacoCell[][];
  const { foods, discarded } = convertTacoRows(rows);
  await writeFile(TACO_CSV_PATH, toTacoCsv(foods));
  for (const { code, name, missing } of discarded)
    console.log(`discarded: #${code} ${name} (no ${missing.join(", ")})`);
  console.log(`\n${foods.length} converted, ${discarded.length} discarded.`);
}

main(process.argv[2]).catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
