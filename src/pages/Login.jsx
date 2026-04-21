import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-md w-80">
        <h2 className="text-2xl font-bold mb-6 text-center">Вход в систему</h2>

        <input
          type="text"
          placeholder="Логин"
          className="w-full mb-4 p-2 border rounded-lg"
        />

        <input
          type="password"
          placeholder="Пароль"
          className="w-full mb-6 p-2 border rounded-lg"
        />

        <button
          onClick={() => navigate("/dashboard")}
          className="w-full bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600"
        >
          Войти
        </button>
      </div>
    </div>
  );
}

export default Login;
