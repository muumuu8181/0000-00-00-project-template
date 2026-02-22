import { SqliteServer } from "./server.js";

const dbPath = process.env.SQLITE_DB_PATH || ":memory:";

async function main() {
  const server = new SqliteServer(dbPath);

  process.on("SIGINT", async () => {
    await server.close();
    process.exit(0);
  });

  await server.run();
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
