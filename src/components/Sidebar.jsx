import { Link } from "react-router-dom";

function Sidebar() {
  return (
    <div className="w-64 h-screen bg-gray-900 text-white p-5">
      <h2 className="text-2xl font-bold mb-8">Журнал</h2>

      <nav className="flex flex-col gap-4">
        <Link to="/dashboard" className="hover:text-gray-300">
          📊 Журнал
        </Link>

        <Link to="/profile" className="hover:text-gray-300">
          👤 Профиль
        </Link>

        <Link to="/" className="hover:text-gray-300">
          🚪 Выход
        </Link>
      </nav>
    </div>
  );
}

export default Sidebar;
