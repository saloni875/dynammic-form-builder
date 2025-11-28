// src/routes/forms.routes.js
import express from "express";
import mongoose from "mongoose";
import axios from "axios";
import User from "../models/User.js";

const router = express.Router();

/* ============================
   FORM MODEL
=============================== */
const FormSchema = new mongoose.Schema({
  ownerUserId: String,
  airtableBaseId: String,
  airtableTableId: String,
  title: String,
  questions: Array, // { key, label, type, required, conditionalRules }
  createdAt: { type: Date, default: Date.now }
});
const Form = mongoose.models.Form || mongoose.model("Form", FormSchema);

/* ============================
   RESPONSES MODEL
=============================== */
const ResponseSchema = new mongoose.Schema({
  formId: String,
  airtableRecordId: String,
  answers: Object,
  status: { type: String, default: "saved" },
  createdAt: { type: Date, default: Date.now }
});
const Response = mongoose.models.Response || mongoose.model("Response", ResponseSchema);

/* ============================
   1. CREATE FORM SCHEMA
=============================== */
router.post("/", async (req, res) => {
  try {
    const form = await Form.create(req.body);
    return res.json({ ok: true, form });
  } catch (err) {
    console.error("Create form error:", err.message);
    return res.status(500).json({ error: "Failed to create form" });
  }
});

/* ============================
   2. GET FORM BY ID
=============================== */
router.get("/:formId", async (req, res) => {
  try {
    const form = await Form.findById(req.params.formId);
    if (!form) return res.status(404).json({ error: "Form not found" });
    return res.json({ ok: true, form });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch form" });
  }
});

/* ============================
   3. SUBMIT A RESPONSE
=============================== */
router.post("/:formId/submit", async (req, res) => {
  try {
    const formId = req.params.formId;
    const { answers, userId } = req.body;

    const form = await Form.findById(formId);
    if (!form) return res.status(404).json({ error: "Form not found" });

    const user = await User.findById(userId);
    if (!user) return res.status(400).json({ error: "User not found" });

    // Save to MongoDB first
    const responseDoc = await Response.create({
      formId,
      answers,
      status: "saved"
    });

    // Push to Airtable
    try {
      const record = await axios.post(
        `https://api.airtable.com/v0/${form.airtableBaseId}/${form.airtableTableId}`,
        { fields: answers },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
            "Content-Type": "application/json"
          }
        }
      );
      responseDoc.airtableRecordId = record.data.id;
      responseDoc.status = "synced";
      await responseDoc.save();
    } catch (err) {
      console.log("Airtable push failed:", err.response?.data || err.message);
    }

    return res.json({ ok: true, response: responseDoc });

  } catch (err) {
    console.error("Submit response error:", err.message);
    return res.status(500).json({ error: "Failed to submit" });
  }
});

/* ============================
   4. LIST RESPONSES
=============================== */
router.get("/:formId/responses", async (req, res) => {
  try {
    const docs = await Response.find({ formId: req.params.formId })
      .sort({ createdAt: -1 });
    return res.json({ ok: true, responses: docs });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch responses" });
  }
});

export default router;
