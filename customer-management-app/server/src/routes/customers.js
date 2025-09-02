import express from "express";
import { db, run, all, get } from "../db.js";
import { customerSchema, validate } from "../validators.js";

const router = express.Router();

// Create customer
router.post("/", async (req, res, next) => {
  try {
    const data = validate(customerSchema, req.body);
    // enforce unique phone (db has unique, but friendlier message)
    const exists = await get(db, "SELECT id FROM customers WHERE phone_number = ?", [data.phone_number]);
    if (exists) {
      const err = new Error("Phone number already exists");
      err.status = 409;
      throw err;
    }
    const { id } = await run(db, `
      INSERT INTO customers (first_name, last_name, phone_number, email, account_type)
      VALUES (?, ?, ?, ?, ?)
    `, [data.first_name, data.last_name, data.phone_number, data.email || null, data.account_type || 'standard']);
    const customer = await get(db, "SELECT * FROM customers WHERE id = ?", [id]);
    res.status(201).json({ message: "Customer created", data: customer });
  } catch (e) { next(e); }
});

// List customers with search/filter/pagination/sort
router.get("/", async (req, res, next) => {
  try {
    const {
      q, city, state, pin,
      page = 1, pageSize = 10,
      sortBy = "id", sortDir = "asc"
    } = req.query;

    const allowedSort = ["id", "first_name", "last_name", "phone_number"];
    const dir = (""+sortDir).toLowerCase() === "desc" ? "DESC" : "ASC";
    const sort = allowedSort.includes(sortBy) ? sortBy : "id";

    const where = [];
    const params = [];

    if (q) {
      where.push("(first_name LIKE ? OR last_name LIKE ? OR phone_number LIKE ? OR email LIKE ?)");
      params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
    }
    if (city) {
      where.push("EXISTS (SELECT 1 FROM addresses a WHERE a.customer_id = c.id AND a.city LIKE ?)");
      params.push(`%${city}%`);
    }
    if (state) {
      where.push("EXISTS (SELECT 1 FROM addresses a2 WHERE a2.customer_id = c.id AND a2.state LIKE ?)");
      params.push(`%${state}%`);
    }
    if (pin) {
      where.push("EXISTS (SELECT 1 FROM addresses a3 WHERE a3.customer_id = c.id AND a3.pin_code LIKE ?)");
      params.push(`%${pin}%`);
    }

    const whereSQL = where.length ? "WHERE "+ where.join(" AND ") : "";
    const p = Math.max(1, parseInt(page));
    const ps = Math.min(100, Math.max(1, parseInt(pageSize)));
    const offset = (p - 1) * ps;

    const totalRow = await get(db, `SELECT COUNT(*) as count FROM customers c ${whereSQL}`, params);
    const rows = await all(db, `
      SELECT c.*,
        (SELECT COUNT(*) FROM addresses a WHERE a.customer_id = c.id) as address_count
      FROM customers c
      ${whereSQL}
      ORDER BY ${sort} ${dir}
      LIMIT ? OFFSET ?
    `, params.concat([ps, offset]));

    res.json({
      message: "success",
      data: rows,
      meta: { page: p, pageSize: ps, total: totalRow.count, pages: Math.ceil(totalRow.count / ps) }
    });
  } catch (e) { next(e); }
});

// Read single customer (with addresses)
router.get("/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const customer = await get(db, "SELECT * FROM customers WHERE id = ?", [id]);
    if (!customer) {
      const err = new Error("Customer not found");
      err.status = 404; throw err;
    }
    const addresses = await all(db, "SELECT * FROM addresses WHERE customer_id = ? ORDER BY id DESC", [id]);
    res.json({ message: "success", data: { ...customer, addresses } });
  } catch (e) { next(e); }
});

// Update customer
router.put("/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const payload = req.body;
    // allow partial update but validate known fields
    const fields = ["first_name", "last_name", "phone_number", "email", "account_type", "only_one_address"];
    const sets = [];
    const params = [];
    for (const key of fields) {
      if (payload[key] !== undefined) {
        sets.push(`${key} = ?`);
        params.push(payload[key]);
      }
    }
    if (!sets.length) {
      const err = new Error("No valid fields to update");
      err.status = 400; throw err;
    }
    params.push(id);
    await run(db, `UPDATE customers SET ${sets.join(", ")} WHERE id = ?`, params);
    const customer = await get(db, "SELECT * FROM customers WHERE id = ?", [id]);
    res.json({ message: "Customer updated", data: customer });
  } catch (e) { next(e); }
});

// Delete customer (check linked transactions? here we check addresses only)
router.delete("/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    // In a real system, we'd check linked orders/payments; we simulate by confirming exists
    const customer = await get(db, "SELECT id FROM customers WHERE id = ?", [id]);
    if (!customer) { const err = new Error("Customer not found"); err.status=404; throw err; }
    await run(db, "DELETE FROM customers WHERE id = ?", [id]);
    res.json({ message: "Customer deleted" });
  } catch (e) { next(e); }
});

// Mark "only one address" based on current address count
router.post("/:id/only-one-address/recalculate", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const countRow = await get(db, "SELECT COUNT(*) as c FROM addresses WHERE customer_id = ?", [id]);
    const flag = countRow?.c === 1 ? 1 : 0;
    await run(db, "UPDATE customers SET only_one_address = ? WHERE id = ?", [flag, id]);
    const customer = await get(db, "SELECT * FROM customers WHERE id = ?", [id]);
    res.json({ message: "Flag updated", data: customer });
  } catch (e) { next(e); }
});

export default router;
