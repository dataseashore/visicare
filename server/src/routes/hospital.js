import express from "express";
import { query } from "../db.js";

const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const { rows } = await query("SELECT * FROM hospitals LIMIT 1");
    const h = rows?.[0] || {};

    res.json({
      id: h.id,
      name: h.name || "Visicare Eye Hospital",
      address: h.address || "",
      emergency_phone: h.emergency_phone || "+91 97810 33279"
    });
  } catch (e) {
    console.error("GET /hospital failed:", e);
    res.status(500).json({ error: "Failed to load hospital" });
  }
});

export default router;
