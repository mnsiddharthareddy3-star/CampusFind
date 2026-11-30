
const { Pool } = require("pg");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

pool.on("connect", () => {
    console.log("CampusFind PostgreSQL connected!");
});

pool.on("error", (err) => {
    console.error("Unexpected database error:", err);
});

// Initialize database tables
async function initDatabase() {
    try {
        // USERS TABLE
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                name VARCHAR(150) NOT NULL,
                roll_no VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role VARCHAR(30) DEFAULT 'STUDENT',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // ITEMS TABLE
        await pool.query(`
            CREATE TABLE IF NOT EXISTS items (
                id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id),
                type VARCHAR(20) NOT NULL
                    CHECK (type IN ('LOST', 'FOUND', 'LEND')),
                title VARCHAR(255) NOT NULL,
                description TEXT,
                category VARCHAR(100) NOT NULL,
                location VARCHAR(255) NOT NULL,
                item_date TEXT,
                image TEXT,
                security_q TEXT,
                security_answer_hash TEXT,
                status VARCHAR(20) DEFAULT 'OPEN',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // CLAIMS TABLE
        await pool.query(`
            CREATE TABLE IF NOT EXISTS claims (
                id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                item_id INTEGER NOT NULL REFERENCES items(id),
                claimer_id INTEGER NOT NULL REFERENCES users(id),
                answer_hash TEXT,
                status VARCHAR(30) DEFAULT 'PENDING',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // PEER EXCHANGE REQUESTS TABLE
        await pool.query(`
            CREATE TABLE IF NOT EXISTS exchange_requests (
                id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                item_id INTEGER NOT NULL REFERENCES items(id),
                requester_id INTEGER NOT NULL REFERENCES users(id),
                start_date TEXT,
                end_date TEXT,
                message TEXT,
                status VARCHAR(30) DEFAULT 'PENDING',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log("All CampusFind PostgreSQL tables created successfully!");

    } catch (error) {
        console.error("Database initialization failed:", error);
        throw error;
    }
}

module.exports = {
    db: pool,
    pool,
    initDatabase
};
