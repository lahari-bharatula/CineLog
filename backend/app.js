import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

import authRoutes from "./routes/auth.routes.js";
import movieRoutes from "./routes/movie.routes.js";
import tmdbRoutes from "./routes/tmdb.routes.js";
import userRoutes from "./routes/user.routes.js";
import listRoutes from "./routes/list.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet());

app.use(cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true
}));

app.use(express.json({ limit: "1mb" }));

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later" },
});

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later" },
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/movies", apiLimiter, movieRoutes);
app.use("/api/tmdb", apiLimiter, tmdbRoutes);
app.use("/api/users", apiLimiter, userRoutes);
app.use("/api/lists", apiLimiter, listRoutes);

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.use(errorHandler);

export default app;
