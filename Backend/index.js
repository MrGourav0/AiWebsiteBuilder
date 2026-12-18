import express from "express";
import dotenv from "dotenv";
dotenv.config();
import cors from "cors";
import cookieparser from "cookie-parser";
import Databaseconnect from "./config/db.js";
import auth from "./routes/Auth.js";
import sabdata from "./routes/User.js";
import websiteRoutes from "./routes/website.js";

const PRODUCTION_FRONTEND_URL = "https://ai-website-builder-coral-two.vercel.app";

const normalizeOrigin = (url) => (url || "").trim().replace(/\/+$/, "");

const buildAllowedOrigins = () => {
  const configured = (process.env.FRONTEND_URL || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

  const localOrigins =
    process.env.NODE_ENV === "production"
      ? []
      : ["http://localhost:5173", "http://localhost:3000"];

  return new Set([
    ...localOrigins,
    PRODUCTION_FRONTEND_URL,
    ...configured,
  ]);
};

const allowedOrigins = buildAllowedOrigins();

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests without an Origin header (e.g., Render health checks, curl)
    if (!origin) {
      return callback(null, true);
    }
    if (allowedOrigins.has(normalizeOrigin(origin))) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};

const app = express();
app.set("trust proxy", 1);
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieparser());

app.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "AI Website Builder API",
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    uptime: Math.floor(process.uptime()),
  });
});

app.use("/auth", auth);
app.use("/user", sabdata);
app.use("/website", websiteRoutes);

app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err?.message || err);
  res.status(err?.status || 500).json({
    message: "Internal server error",
    success: false,
  });
});

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await Databaseconnect();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server listening on http://0.0.0.0:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server due to database connection failure.");
    process.exit(1);
  }
};

startServer();
