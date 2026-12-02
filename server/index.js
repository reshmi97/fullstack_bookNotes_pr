import express from "express";
import pg from "pg";
import cors from "cors";
import env from "dotenv";
env.config();

if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL is required. Add your Neon connection string to server/.env.");
}

const allowedOrigins = new Set(
        (process.env.CLIENT_ORIGINS || "")
                .split(",")
                .map((origin) => origin.trim().replace(/\/+$/, ""))
                .filter(Boolean)
);

if (allowedOrigins.size === 0) {
        throw new Error("CLIENT_ORIGINS is required. Add your Vercel site origin to server/.env.");
}

const db = new pg.Pool({
        connectionString: process.env.DATABASE_URL,
});

db.on("error", (error) => {
        console.error("Unexpected PostgreSQL pool error:", error);
});

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({
        origin: (origin, callback) => {
                if (!origin || allowedOrigins.has(origin)) {
                        return callback(null, true);
                }
                return callback(null, false);
        },
        maxAge: 600,
}));
app.use(express.static("public"));
app.use(express.json());

app.get("/health", async (req, res) => {
        try {
                await db.query("SELECT 1");
                res.status(200).json({ status: "ok" });
        } catch (error) {
                console.error("Health check failed:", error);
                res.status(503).json({ status: "database unavailable" });
        }
});

app.get("/allnotes", async (req, res) => {
        try{
                const result = await db.query("SELECT * FROM data ORDER BY rating DESC;");
                res.json(result.rows);
        } catch (error) {
                console.error("Failed to fetch notes:", error);
                res.status(500).json({ error: "Failed to fetch notes." });
        }
});

app.get("/read/:id", async (req, res) => {
        const id = Number.parseInt(req.params.id, 10);
        if (!Number.isInteger(id)) {
                return res.status(400).json({ error: "Invalid book ID." });
        }

        try {
                const result = await db.query("SELECT * FROM data WHERE id = $1;", [id]);
                if (result.rowCount === 0) {
                        return res.status(404).json({ error: "Book not found." });
                }
                res.json(result.rows[0]);
        } catch (error) {
                console.error("Failed to fetch book:", error);
                res.status(500).json({ error: "Failed to fetch book." });
        }
});

app.patch("/update", async (req, res) => {
        const id = Number.parseInt(req.body.id, 10);
        if (!Number.isInteger(id)) {
                return res.status(400).json({ error: "A valid book ID is required." });
        }

        const valueOrNull = (value) => value === undefined || value === null || value === "" ? null : value;
        const rating = valueOrNull(req.body.rating);
        if (rating !== null && !Number.isInteger(Number(rating))) {
                return res.status(400).json({ error: "Rating must be an integer." });
        }

        try {
                const result = await db.query(
                        `UPDATE data
                         SET bookname = COALESCE($1, bookname),
                             dateofread = COALESCE($2, dateofread),
                             rating = COALESCE($3, rating),
                             bookauthor = COALESCE($4, bookauthor),
                             summary = COALESCE($5, summary),
                             notes = COALESCE($6, notes),
                             isbn = COALESCE($7, isbn)
                         WHERE id = $8
                         RETURNING *;`,
                        [
                                valueOrNull(req.body.bookname),
                                valueOrNull(req.body.dateofread),
                                rating === null ? null : Number(rating),
                                valueOrNull(req.body.bookauthor),
                                valueOrNull(req.body.summary),
                                valueOrNull(req.body.notes),
                                valueOrNull(req.body.isbn),
                                id,
                        ]
                );
                if (result.rowCount === 0) {
                        return res.status(404).json({ error: "Book not found." });
                }
                res.json(result.rows[0]);
        } catch (error) {
                console.error("Failed to update book:", error);
                res.status(500).json({ error: "Failed to update book." });
        }
});

app.post("/add", async (req, res) => {
        if (req.body.rating === undefined || req.body.rating === "") {
                return res.status(400).json({ error: "A numeric rating is required." });
        }
        const rating = Number(req.body.rating);
        if (!Number.isInteger(rating)) {
                return res.status(400).json({ error: "An integer rating is required." });
        }

        try {
                const result = await db.query(
                        `INSERT INTO data (bookname, dateofread, bookauthor, summary, notes, isbn, rating)
                         VALUES ($1, $2, $3, $4, $5, $6, $7)
                         RETURNING *;`,
                        [
                                req.body.bookname || null,
                                req.body.dateofread || null,
                                req.body.bookauthor || null,
                                req.body.summary || null,
                                req.body.notes || null,
                                req.body.isbn || null,
                                rating,
                        ]
                );
                res.status(201).json(result.rows[0]);
        } catch (error) {
                console.error("Failed to add book:", error);
                res.status(500).json({ error: "Failed to add book." });
        }
});

app.delete("/delete/:id", async (req, res) => {
        const id = Number.parseInt(req.params.id, 10);
        if (!Number.isInteger(id)) {
                return res.status(400).json({ error: "Invalid book ID." });
        }

        try {
                const result = await db.query("DELETE FROM data WHERE id = $1 RETURNING id;", [id]);
                if (result.rowCount === 0) {
                        return res.status(404).json({ error: "Book not found." });
                }
                res.json({ deleted: true });
        } catch (error) {
                console.error("Failed to delete book:", error);
                res.status(500).json({ error: "Failed to delete book." });
        }
});

async function startServer() {
        try {
                await db.query(`CREATE TABLE IF NOT EXISTS data (
                        id SERIAL PRIMARY KEY,
                        bookname TEXT,
                        dateofread TEXT,
                        rating INTEGER,
                        bookauthor TEXT,
                        summary TEXT,
                        notes TEXT,
                        isbn TEXT
                );`);
                app.listen(port, () => {
                        console.log(`Book Notes API is listening on port ${port}.`);
                });
        } catch (error) {
                console.error("Could not initialize the database:", error);
                process.exit(1);
        }
}

startServer();

