// server/src/initdb.js
import fs from "fs";
import path from "path";
import url from "url";
import { query } from "./db.js";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const schemaPath = path.resolve(__dirname, "../sql/schema.sql");

async function main() {
  try {
    const sql = fs.readFileSync(schemaPath, "utf8");
    await query(sql);
    console.log("✅ Database initialized from schema.sql");
    process.exit(0);
  } catch (err) {
    console.error("❌ Failed to initialize DB:", err.message);
    process.exit(1);
  }
}

main();
