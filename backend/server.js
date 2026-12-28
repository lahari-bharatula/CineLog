import "dotenv/config";
import app from "./app.js";

const required = ["JWT_SECRET", "DATABASE_URL", "TMDB_ACCESS_TOKEN"];
for (const key of required) {
    if (!process.env[key]) {
        console.error(`FATAL: ${key} is not set`);
        process.exit(1);
    }
}

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

function shutdown(signal) {
    console.log(`${signal} received, shutting down...`);
    server.close(() => {
        console.log("Server closed");
        process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));