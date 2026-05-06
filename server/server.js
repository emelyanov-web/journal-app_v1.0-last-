const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const SECRET_KEY = "super_secret_key";

const app = express();
app.use(cors());
app.use(express.json());

// 🔌 PostgreSQL
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "journal_db",
  password: "1234",
  port: 5432,
});

// =======================
// 🔐 JWT
// =======================
function authenticateToken(req, res, next) {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ error: "Нет токена" });

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ error: "Неверный токен" });
    req.user = user; // { id, username, role }
    next();
  });
}

function requireTeacher(req, res, next) {
  if (req.user.role !== "teacher") {
    return res.status(403).json({ error: "Доступ только для преподавателя" });
  }
  next();
}

// =======================
// 📥 Получить оценки
// =======================
app.get("/grades", authenticateToken, async (req, res) => {
  try {
    let result;

    if (req.user.role === "teacher") {
      // преподаватель видит ВСЕ оценки + имя студента
      result = await pool.query(`
        SELECT g.*, u.username AS student_name
        FROM grades g
        JOIN users u ON g.student_id = u.id
        ORDER BY g.id DESC
      `);
    } else {
      // студент видит только СВОИ оценки
      result = await pool.query(
        `SELECT * FROM grades WHERE student_id = $1 ORDER BY id DESC`,
        [req.user.id],
      );
    }

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Ошибка получения оценок" });
  }
});

// =======================
// ➕ Добавить оценку (teacher)
// =======================
app.post("/grades", authenticateToken, requireTeacher, async (req, res) => {
  const { subject, grade, attendance, student_id } = req.body;

  if (!student_id) {
    return res.status(400).json({ error: "Не выбран студент" });
  }

  try {
    await pool.query(
      `INSERT INTO grades (subject, grade, attendance, student_id, teacher_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [subject, grade, attendance, student_id, req.user.id],
    );

    res.json({ message: "Added" });
  } catch (err) {
    res.status(500).json({ error: "Ошибка добавления" });
  }
});

// =======================
// ❌ Удалить (teacher)
// =======================
app.delete(
  "/grades/:id",
  authenticateToken,
  requireTeacher,
  async (req, res) => {
    const { id } = req.params;

    try {
      await pool.query(`DELETE FROM grades WHERE id = $1 AND teacher_id = $2`, [
        id,
        req.user.id,
      ]);

      res.json({ message: "Deleted" });
    } catch (err) {
      res.status(500).json({ error: "Ошибка удаления" });
    }
  },
);

// =======================
// ✏️ Обновить (teacher)
// =======================
app.put("/grades/:id", authenticateToken, requireTeacher, async (req, res) => {
  const { id } = req.params;
  const { subject, grade, attendance } = req.body;

  try {
    await pool.query(
      `UPDATE grades
       SET subject=$1, grade=$2, attendance=$3
       WHERE id=$4 AND teacher_id=$5`,
      [subject, grade, attendance, id, req.user.id],
    );

    res.json({ message: "Updated" });
  } catch (err) {
    res.status(500).json({ error: "Ошибка обновления" });
  }
});

// =======================
// 📋 Получить список студентов (teacher)
// =======================
app.get("/students", authenticateToken, requireTeacher, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, username FROM users WHERE role = 'student' ORDER BY id`,
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Ошибка получения студентов" });
  }
});

// =======================
// 📝 Регистрация
// =======================
app.post("/register", async (req, res) => {
  const { username, password, role } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (username, password, role)
       VALUES ($1, $2, $3)
       RETURNING id, username, role`,
      [username, hashedPassword, role || "student"],
    );

    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      return res.status(400).json({
        error: "Пользователь с таким именем уже существует",
      });
    }
    console.log(err);
    res.status(500).json({ error: "Ошибка регистрации" });
  }
});

// =======================
// 🔑 Логин
// =======================
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const result = await pool.query("SELECT * FROM users WHERE username = $1", [
      username,
    ]);

    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Пользователь не найден" });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Неверный пароль" });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      SECRET_KEY,
      { expiresIn: "1h" },
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: "Ошибка входа" });
  }
});

app.listen(5000, () => {
  console.log("Server started on http://localhost:5000");
});
