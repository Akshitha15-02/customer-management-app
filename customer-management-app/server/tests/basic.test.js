import assert from "node:assert/strict";
import test from "node:test";
import { db, initDb, run, get } from "../src/db.js";

await initDb();

test("create customer + read", async () => {
  const { id } = await run(db, `INSERT INTO customers (first_name,last_name,phone_number) VALUES (?,?,?)`,
    ["Test","User", "9999999999"]);
  const row = await get(db, "SELECT * FROM customers WHERE id = ?", [id]);
  assert.equal(row.first_name, "Test");
});
