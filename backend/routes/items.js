
const express = require("express");
const { db } = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

// CREATE ITEM
router.post("/", async (req, res) => {
    try {
        const {
            type,
            title,
            description,
            category,
            location,
            item_date
        } = req.body;

        if (!type || !title || !category || !location) {
            return res.status(400).json({
                success: false,
                message: "Type, title, category and location are required"
            });
        }

        if (!["LOST", "FOUND", "LEND"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid item type"
            });
        }

        const result = await db.query(
            `INSERT INTO items
            (user_id, type, title, description, category, location, item_date)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [
                req.user.id,
                type,
                title,
                description || "",
                category,
                location,
                item_date || null
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Item posted successfully",
            item: result.rows[0]
        });

    } catch (error) {
        console.error("Create item error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// GET ALL OPEN ITEMS
router.get("/", async (req, res) => {
    try {
        const { type, search } = req.query;

        let query = `
            SELECT items.*, users.name AS posted_by
            FROM items
            JOIN users ON items.user_id = users.id
            WHERE items.status = 'OPEN'
        `;

        const values = [];

        if (type) {
            values.push(type);
            query += ` AND items.type = $${values.length}`;
        }

        if (search) {
            values.push(`%${search}%`);
            query += ` AND (
                items.title ILIKE $${values.length}
                OR items.category ILIKE $${values.length}
                OR items.description ILIKE $${values.length}
                OR items.location ILIKE $${values.length}
            )`;
        }

        query += " ORDER BY items.created_at DESC";

        const result = await db.query(query, values);

        return res.json({
            success: true,
            items: result.rows
        });

    } catch (error) {
        console.error("Get items error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// GET MY ITEMS
router.get("/my-items", async (req, res) => {
    try {
        const result = await db.query(
            `SELECT * FROM items
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [req.user.id]
        );

        return res.json({
            success: true,
            items: result.rows
        });

    } catch (error) {
        console.error("Get my items error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// GET ONE ITEM
router.get("/:id", async (req, res) => {
    try {
        const result = await db.query(
            `SELECT items.*, users.name AS posted_by
             FROM items
             JOIN users ON items.user_id = users.id
             WHERE items.id = $1`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        return res.json({
            success: true,
            item: result.rows[0]
        });

    } catch (error) {
        console.error("Get item error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// UPDATE ITEM
router.put("/:id", async (req, res) => {
    try {
        const {
            type,
            title,
            description,
            category,
            location,
            item_date,
            status
        } = req.body;

        const existing = await db.query(
            "SELECT * FROM items WHERE id = $1",
            [req.params.id]
        );

        if (existing.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        if (Number(existing.rows[0].user_id) !== Number(req.user.id)) {
    return res.status(403).json({
        success: false,
        message: "You cannot update this item"
    });
}

        if (type && !["LOST", "FOUND", "LEND"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid item type"
            });
        }

        if (status && !["OPEN", "CLOSED"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid item status"
            });
        }

        const result = await db.query(
            `UPDATE items SET
                type = COALESCE($1, type),
                title = COALESCE($2, title),
                description = COALESCE($3, description),
                category = COALESCE($4, category),
                location = COALESCE($5, location),
                item_date = COALESCE($6, item_date),
                status = COALESCE($7, status)
             WHERE id = $8
             RETURNING *`,
            [
                type,
                title,
                description,
                category,
                location,
                item_date,
                status,
                req.params.id
            ]
        );

        return res.json({
            success: true,
            message: "Item updated successfully",
            item: result.rows[0]
        });

    } catch (error) {
        console.error("Update item error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// DELETE ITEM
router.delete("/:id", async (req, res) => {
    try {
        const result = await db.query(
            `DELETE FROM items
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [req.params.id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Item not found or you are not allowed to delete it"
            });
        }

        return res.json({
            success: true,
            message: "Item deleted successfully"
        });

    } catch (error) {
        console.error("Delete item error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

module.exports = router;
