import Clock from "../../src/application/clock/Clock";
import ItemRepository from "../../src/application/repository/ItemRepository";
import SystemClock from "../../src/infra/clock/SystemClock";
import { readDatabaseConfig } from "../../src/infra/database/DatabaseConfig";
import { PgPromiseAdapter } from "../../src/infra/database/DatabaseConnection";
import ItemRepositoryDatabase from "../../src/infra/repositoryDatabase/item/ItemRepositoryDatabase";
import { RegisteredItems } from "./registerItems";

type Seed = (repository: ItemRepository, clock: Clock) => Promise<RegisteredItems>;

export default function runSeed(seed: Seed) {
  runOnDatabase(seed).catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}

async function runOnDatabase(seed: Seed) {
  const connection = new PgPromiseAdapter(readDatabaseConfig());
  try {
    const { created, skipped } = await seed(
      new ItemRepositoryDatabase(connection),
      new SystemClock(),
    );
    for (const name of created) console.log(`created: ${name}`);
    console.log(`\n${created.length} created, ${skipped.length} already registered.`);
  } finally {
    await connection.close();
  }
}
