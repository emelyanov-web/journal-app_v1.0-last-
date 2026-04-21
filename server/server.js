const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

// 🔌 подключение к PostgreSQL
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "journal_db",
  password: "1234",
  port: 5432,
});

// 👉 получить оценки
app.get("/grades", async (req, res) => {
  const result = await pool.query("SELECT * FROM grades");
  res.json(result.rows);
});

// 👉 добавить оценку
app.post("/grades", async (req, res) => {
  const { subject, grade, attendance } = req.body;

  await pool.query(
    "INSERT INTO grades (subject, grade, attendance) VALUES ($1, $2, $3)",
    [subject, grade, attendance],
  );

  res.json({ message: "Added" });
});

app.listen(5000, () => {
  console.log("Server started on http://localhost:5000");
});
