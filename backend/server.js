
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { initDatabase } = require("./database");

const authRoutes = require("./routes/auth");
const itemRoutes = require("./routes/items");
console.log("Auth Routes:", typeof authRoutes);
console.log("Item Routes:", typeof itemRoutes);
const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to CampusFind API!",
        status: "Server is running"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "CampusFind backend is working!"
    });
});

async function startServer() {
    try {
        await initDatabase();

        app.listen(PORT, "0.0.0.0", () => {
            console.log("CampusFind Backend Started!");
            console.log(`Port: ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

startServer();
