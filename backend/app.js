import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import movieRoutes from "./routes/movie.routes.js";
import tmdbRoutes from "./routes/tmdb.routes.js";
import userRoutes from "./routes/user.routes.js";
import listRoutes from "./routes/list.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true
}));

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/tmdb", tmdbRoutes);
app.use("/api/users", userRoutes);
app.use("/api/lists", listRoutes);

app.get("/", (req, res) => {
    res.send("API is running");
});

app.use(errorHandler);

export default app;
