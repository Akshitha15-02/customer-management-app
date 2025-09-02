import express from "express";
import { db, run, all, get } from "../db.js";
import { addressSchema, validate } from "../validators.js";

const router = express.Router();

// Add a new address for a customer
router.post("/customers/:id/addresses", async (req, res, next) => {
  try {
    const customer_id = parseInt(req.params.id);
    const data = validate(addressSchema, { ...req.body, customer_id });
    const { id } = await run(db, `
      INSERT INTO addresses (customer_id, address_details, city, state, pin_code, is_active)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [data.customer_id, data.address_details, data.city, data.state, data.pin_code, data.is_active ? 1 : 1]);
    // recalc only_one_address
    const cnt = await get(db, "SELECT COUNT(*) as c FROM addresses WHERE customer_id = ?", [customer_id]);
    await run(db, "UPDATE customers SET only_one_address = ? WHERE id = ?", [cnt.c === 1 ? 1 : 0, customer_id]);
    const address = await get(db, "SELECT * FROM addresses WHERE id = ?", [id]);
    res.status(201).json({ message: "Address added", data: address });
  } catch (e) { next(e); }
});

// Get all addresses for a customer
router.get("/customers/:id/addresses", async (req, res, next) => {
  try {
    const customer_id = parseInt(req.params.id);
    const rows = await all(db, "SELECT * FROM addresses WHERE customer_id = ? ORDER BY id DESC", [customer_id]);
    res.json({ message: "success", data: rows });
  } catch (e) { next(e); }
});

// Update a specific address
router.put("/addresses/:addressId", async (req, res, next) => {
  try {
    const id = parseInt(req.params.addressId);
    const payload = req.body;
    const fields = ["address_details", "city", "state", "pin_code", "is_active"];
    const sets = [];
    const params = [];
    for (const key of fields) {
      if (payload[key] !== undefined) {
        sets.push(`${key} = ?`);
        if (key === "is_active") params.push(payload[key] ? 1 : 0);
        else params.push(payload[key]);
      }
    }
    if (!sets.length) {
      const err = new Error("No valid fields to update");
      err.status = 400; throw err;
    }
    params.push(id);
    await run(db, `UPDATE addresses SET ${sets.join(", ")} WHERE id = ?`, params);
    const address = await get(db, "SELECT * FROM addresses WHERE id = ?", [id]);
    res.json({ message: "Address updated", data: address });
  } catch (e) { next(e); }
});

// Delete a specific address
router.delete("/addresses/:addressId", async (req, res, next) => {
  try {
    const id = parseInt(req.params.addressId);
    const row = await get(db, "SELECT * FROM addresses WHERE id = ?", [id]);
    if (!row) { const err = new Error("Address not found"); err.status=404; throw err; }
    await run(db, "DELETE FROM addresses WHERE id = ?", [id]);
    // recalc only_one_address
    await run(db, "UPDATE customers SET only_one_address = (SELECT CASE WHEN COUNT(*)=1 THEN 1 ELSE 0 END FROM addresses WHERE customer_id = ?) WHERE id = ?", [row.customer_id, row.customer_id]);
    res.json({ message: "Address deleted" });
  } catch (e) { next(e); }
});

// Search customers who have multiple addresses
router.get("/search/multiple-addresses", async (req, res, next) => {
  try {
    const rows = await all(db, `
      SELECT c.id as customer_id, c.first_name, c.last_name, COUNT(a.id) as address_count
      FROM customers c
      JOIN addresses a ON a.customer_id = c.id
      GROUP BY c.id
      HAVING COUNT(a.id) > 1
      ORDER BY address_count DESC
    `);
    res.json({ message: "success", data: rows });
  } catch (e) { next(e); }
});

export default router;
