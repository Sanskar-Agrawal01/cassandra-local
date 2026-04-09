require("dotenv").config();
const { port } = require("./config/env");
const { client, connectWithRetry, ensureSchema } = require("./config/database");
const { createServer } = require("./app");

const { server } = createServer();

async function start() {
  try {
    await connectWithRetry();
    await ensureSchema();
    server.listen(port, () => {
      console.log(`Backend listening on port ${port}`);
    });
  } catch (error) {
    console.error("Startup failed:", error);
    process.exit(1);
  }
}

start();

process.on("SIGINT", async () => {
  await client.shutdown();
  process.exit(0);
});
