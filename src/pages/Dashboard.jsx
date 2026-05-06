import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function Dashboard() {
  const [grades, setGrades] = useState([]);
  const [students, setStudents] = useState([]);

  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [attendance, setAttendance] = useState("✔");
  const [selectedStudent, setSelectedStudent] = useState("");

  const [filter, setFilter] = useState(""); // 🔥 фильтр

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // 📊 средний балл
  const average =
    grades.length > 0
      ? (
          grades.reduce((sum, g) => sum + Number(g.grade), 0) / grades.length
        ).toFixed(2)
      : 0;

  // 🔎 фильтрация
  const filteredGrades = grades.filter((g) =>
    filter ? g.subject === filter : true,
  );

  // =======================
  // 🔒 Проверка авторизации
  // =======================
  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    fetchGrades();

    if (role === "teacher") {
      axios
        .get("http://localhost:5000/students", {
          headers: { Authorization: token },
        })
        .then((res) => setStudents(res.data));
    }
  }, []);

  // =======================
  // 📥 Получить оценки
  // =======================
  const fetchGrades = () => {
    axios
      .get("http://localhost:5000/grades", {
        headers: { Authorization: token },
      })
      .then((res) => setGrades(res.data))
      .catch(() => {
        alert("Ошибка загрузки");
        logout();
      });
  };

  // =======================
  // ➕ Добавить
  // =======================
  const addGrade = () => {
    if (!subject || !grade || !selectedStudent) {
      alert("Заполни все поля");
      return;
    }

    axios
      .post(
        "http://localhost:5000/grades",
        {
          subject,
          grade,
          attendance,
          student_id: selectedStudent,
        },
        {
          headers: { Authorization: token },
        },
      )
      .then(() => {
        fetchGrades();
        setSubject("");
        setGrade("");
        setSelectedStudent("");
      });
  };

  // =======================
  // ❌ Удалить
  // =======================
  const deleteGrade = (id) => {
    axios
      .delete(`http://localhost:5000/grades/${id}`, {
        headers: { Authorization: token },
      })
      .then(() => fetchGrades());
  };

  // =======================
  // ✏️ Редактировать
  // =======================
  const editGrade = (item) => {
    const newSubject = prompt("Предмет:", item.subject);
    const newGrade = prompt("Оценка:", item.grade);
    const newAttendance = prompt("Посещаемость:", item.attendance);

    if (!newSubject || !newGrade) return;

    axios
      .put(
        `http://localhost:5000/grades/${item.id}`,
        {
          subject: newSubject,
          grade: newGrade,
          attendance: newAttendance,
        },
        {
          headers: { Authorization: token },
        },
      )
      .then(() => fetchGrades());
  };

  // =======================
  // 🚪 Выход
  // =======================
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  };

  return (
    <div className="flex">
      <Sidebar />

      <div className="p-6 w-full bg-gray-100 min-h-screen">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-3xl font-bold">Электронный журнал</h2>

            {/* 🎭 РОЛЬ */}
            <p className="text-gray-600">
              {role === "teacher" ? "Режим преподавателя" : "Мои оценки"}
            </p>
          </div>

          <button
            onClick={logout}
            className="bg-red-500 text-white px-4 py-2 rounded"
          >
            Выйти
          </button>
        </div>

        {/* 📊 средний балл */}
        <div className="mb-4">
          <p className="text-lg">
            Средний балл: <b>{average}</b>
          </p>
        </div>

        {/* 🔎 фильтр */}
        <div className="mb-4">
          <select
            onChange={(e) => setFilter(e.target.value)}
            className="border p-2 rounded"
          >
            <option value="">Все предметы</option>
            <option value="Python">Python</option>
            <option value="1C">1C</option>
          </select>
        </div>

        {/* ======================= */}
        {/* ФОРМА */}
        {/* ======================= */}
        {role === "teacher" && (
          <div className="bg-white p-4 rounded-2xl shadow mb-6">
            <h3 className="text-xl mb-4">Добавить оценку</h3>

            <div className="flex gap-3 mb-3 flex-wrap">
              <input
                type="text"
                placeholder="Предмет"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="border p-2 rounded"
              />

              <input
                type="number"
                placeholder="Оценка"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="border p-2 rounded w-32"
              />

              <select
                value={attendance}
                onChange={(e) => setAttendance(e.target.value)}
                className="border p-2 rounded"
              >
                <option value="✔">✔</option>
                <option value="✖">✖</option>
              </select>

              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="border p-2 rounded"
              >
                <option value="">Студент</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.username}
                  </option>
                ))}
              </select>

              <button
                onClick={addGrade}
                className="bg-blue-500 text-white px-4 rounded"
              >
                Добавить
              </button>
            </div>
          </div>
        )}

        {/* ======================= */}
        {/* ТАБЛИЦА */}
        {/* ======================= */}
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-200">
              <tr>
                {role === "teacher" && <th className="p-3">Студент</th>}
                <th className="p-3">Предмет</th>
                <th className="p-3">Оценка</th>
                <th className="p-3">Посещаемость</th>
                {role === "teacher" && <th className="p-3">Действия</th>}
              </tr>
            </thead>

            <tbody>
              {filteredGrades.map((item) => (
                <tr key={item.id} className="border-b">
                  {role === "teacher" && (
                    <td className="p-3">{item.student_name}</td>
                  )}

                  <td className="p-3">{item.subject}</td>

                  {/* 🎨 ЦВЕТ ОЦЕНКИ */}
                  <td
                    className="p-3 font-bold"
                    style={{
                      color:
                        item.grade >= 4
                          ? "green"
                          : item.grade === 3
                            ? "orange"
                            : "red",
                    }}
                  >
                    {item.grade}
                  </td>

                  <td className="p-3">{item.attendance}</td>

                  {role === "teacher" && (
                    <td className="p-3 flex gap-2">
                      <button
                        onClick={() => editGrade(item)}
                        className="bg-yellow-400 px-2 rounded"
                      >
                        ✏️
                      </button>

                      <button
                        onClick={() => deleteGrade(item.id)}
                        className="bg-red-500 text-white px-2 rounded"
                      >
                        🗑
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
