import "dotenv/config";
import app from "./app.js";

if (!process.env.JWT_SECRET) {
    console.error("FATAL: JWT_SECRET is not set");
    process.exit(1);
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});