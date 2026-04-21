import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";

function Dashboard() {
  const [grades, setGrades] = useState([]);
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [attendance, setAttendance] = useState("✔");

  // загрузка данных
  useEffect(() => {
    fetchGrades();
  }, []);

  const fetchGrades = () => {
    axios
      .get("http://localhost:5000/grades")
      .then((res) => setGrades(res.data));
  };

  // добавление оценки
  const addGrade = () => {
    const newGrade = { subject, grade, attendance };

    axios.post("http://localhost:5000/grades", newGrade).then(() => {
      fetchGrades();
      setSubject("");
      setGrade("");
    });
  };

  return (
    <div className="flex">
      <Sidebar />

      <div className="p-6 w-full bg-gray-100 min-h-screen">
        <h2 className="text-3xl font-bold mb-6">Электронный журнал</h2>

        {/* 🔥 Форма */}
        <div className="bg-white p-4 rounded-2xl shadow mb-6">
          <h3 className="text-xl mb-4">Добавить оценку</h3>

          <div className="flex gap-3 mb-3">
            <input
              type="text"
              placeholder="Предмет"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="border p-2 rounded w-full"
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

            <button
              onClick={addGrade}
              className="bg-blue-500 text-white px-4 rounded hover:bg-blue-600"
            >
              Добавить
            </button>
          </div>
        </div>

        {/* 📊 Таблица */}
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-200">
              <tr>
                <th className="p-3">Предмет</th>
                <th className="p-3">Оценка</th>
                <th className="p-3">Посещаемость</th>
              </tr>
            </thead>

            <tbody>
              {grades.map((item, index) => (
                <tr key={index} className="border-b">
                  <td className="p-3">{item.subject}</td>
                  <td className="p-3">{item.grade}</td>
                  <td className="p-3">{item.attendance}</td>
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
