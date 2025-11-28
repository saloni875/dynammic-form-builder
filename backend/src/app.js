
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import tokenAuthRoutes from "./routes/tokenAuth.routes.js";
import formsRoutes from "./routes/forms.routes.js";

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());

// Routes
app.use("/api/auth", tokenAuthRoutes);
app.use("/api/forms", formsRoutes);

export default app;
