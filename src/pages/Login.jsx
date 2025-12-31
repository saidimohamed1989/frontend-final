import { useState } from "react";
import { useDispatch } from "react-redux";
import axios from "axios";
import { loginSuccess } from "../redux/authSlice";

export default function Login() {
  const dispatch = useDispatch();
  const [error, setError] = useState("");

  const login = async e => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          login: e.target.login.value,
          password: e.target.password.value,
        }
      );
      dispatch(loginSuccess(data));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Erreur lors de la connexion"
      );
    }
  };

  return (
    <div className="container mt-5 col-md-4">
      <h3 className="text-center mb-3">Connexion</h3>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={login}>
        <input
          name="login"
          className="form-control mb-2"
          placeholder="Login"
        />
        <input
          name="password"
          type="password"
          className="form-control mb-3"
          placeholder="Mot de passe"
        />
        <button className="btn btn-primary w-100">Login</button>
      </form>
    </div>
  );
}
