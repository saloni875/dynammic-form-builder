// src/routes/tokenAuth.routes.js
import express from "express";
import axios from "axios";
import User from "../models/User.js";

const router = express.Router();

/**
 * POST /api/auth/token-login
 * Body: { token: "<AIRTABLE_PERSONAL_ACCESS_TOKEN>" }
 */
router.post("/token-login", async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: "Token is required" });
    }

    // Validate token by calling Airtable Meta API
    const metaRes = await axios.get("https://api.airtable.com/v0/meta/bases", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const bases = metaRes.data?.bases || [];

    // Create a fake user ID using first 8 chars of token
    const fakeUserId = `user_${token.slice(0, 8)}`;

    const userData = {
      airtableUserId: fakeUserId,
      token,
      profile: { bases },
      tokenSavedAt: new Date(),
    };

    // Save user OR update existing
    const user = await User.findOneAndUpdate(
      { airtableUserId: fakeUserId },
      userData,
      { new: true, upsert: true }
    );

    return res.json({
      ok: true,
      userId: user._id,
      bases: bases,
    });

  } catch (err) {
    console.error("Token login error:", err.response?.data || err.message);
    return res.status(400).json({ error: "Invalid Airtable token" });
  }
});

/**
 * GET /api/auth/bases/:userId
 * Fetch bases using saved token
 */
router.get("/bases/:userId", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);

    if (!user || !user.token) {
      return res.status(404).json({ error: "User or token not found" });
    }

    const metaRes = await axios.get("https://api.airtable.com/v0/meta/bases", {
      headers: { Authorization: `Bearer ${user.token}` },
    });

    return res.json({
      ok: true,
      bases: metaRes.data.bases || [],
    });

  } catch (err) {
    console.error("Fetch bases error:", err.response?.data || err.message);
    return res.status(500).json({ error: "Failed to fetch bases" });
  }
});

export default router;
