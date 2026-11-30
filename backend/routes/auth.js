
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { db } = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from .env");
}

// REGISTER API
router.post("/register", async (req, res) => {
    try {
        const { name, roll_no, email, password } = req.body;

        if (!name || !roll_no || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const password_hash = await bcrypt.hash(password, 10);

        const result = await db.query(
            `INSERT INTO users
             (name, roll_no, email, password_hash)
             VALUES ($1, $2, $3, $4)
             RETURNING id`,
            [
                name.trim(),
                roll_no.trim(),
                email.trim().toLowerCase(),
                password_hash
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            userId: result.rows[0].id
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        if (error.code === "23505") {
            return res.status(400).json({
                success: false,
                message: "Email or roll number already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// LOGIN API
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const result = await db.query(
            "SELECT * FROM users WHERE email = $1",
            [email.trim().toLowerCase()]
        );

        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const validPassword = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            },
            JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                roll_no: user.roll_no,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});


// PROTECTED PROFILE API
router.get("/profile", authMiddleware, async (req, res) => {
    try {
        const result = await db.query(
            `SELECT id, name, roll_no, email, role
             FROM users
             WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.json({
            success: true,
            message: "Profile fetched successfully",
            user: result.rows[0]
        });

    } catch (error) {
        console.error("Profile error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});
module.exports = router;