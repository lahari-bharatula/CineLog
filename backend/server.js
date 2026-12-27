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

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});