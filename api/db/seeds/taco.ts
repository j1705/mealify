import { readFile } from "node:fs/promises";
import { TACO_CSV_PATH, parseTacoCsv } from "../taco/tacoCsv";
import importTacoFoods from "./importTacoFoods";
import runSeed from "./runSeed";

runSeed(async (repository, clock) => {
  const foods = parseTacoCsv(await readFile(TACO_CSV_PATH, "utf8"));
  return importTacoFoods(repository, clock, foods);
});
