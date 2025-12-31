import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import Login from "./pages/Login";
import DashboardAdmin from "./pages/DashboardAdmin";
import DashboardStagiaire from "./pages/DashboardStagiaire";
import AddUser from "./pages/AddUser";
import AddStagiaire from "./pages/AddStagiaire";
import GestionAbsenceAdmin from "./pages/GestionAbsenceAdmin";
import { logout } from "./redux/authSlice";

function App() {
  const { user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const [adminView, setAdminView] = useState("dashboard");

  if (!user) return <Login />;

  if (user.role === "admin") {
    return (
      <div>
        <nav className="navbar navbar-expand navbar-light bg-light px-3">
          <span className="navbar-brand mb-0 h5 d-flex align-items-center">
            <img
              src="/img/icon.png"
              alt="Logo"
              style={{ height: "30px", marginRight: "8px" }}
            />
            Espace admin
          </span>
          <div className="navbar-nav me-auto">
            <button
              className={`btn btn-link nav-link ${adminView === "dashboard" ? "fw-bold" : ""}`}
              onClick={() => setAdminView("dashboard")}
            >
              globale absences
            </button>
            <button
              className={`btn btn-link nav-link ${adminView === "gestionAbsence" ? "fw-bold" : ""}`}
              onClick={() => setAdminView("gestionAbsence")}
            >
              Gestion absence
            </button>
            <button
              className={`btn btn-link nav-link ${adminView === "addUser" ? "fw-bold" : ""}`}
              onClick={() => setAdminView("addUser")}
            >
              Ajout utilisateur
            </button>
            <button
              className={`btn btn-link nav-link ${adminView === "addStagiaire" ? "fw-bold" : ""}`}
              onClick={() => setAdminView("addStagiaire")}
            >
              Ajout stagiaire
            </button>
          </div>
          <button
            className="btn btn-outline-danger btn-sm ms-auto"
            onClick={() => dispatch(logout())}
          >
            Déconnexion
          </button>
        </nav>
        {adminView === "dashboard" && <DashboardAdmin />}
        {adminView === "gestionAbsence" && <GestionAbsenceAdmin />}
        {adminView === "addUser" && <AddUser />}
        {adminView === "addStagiaire" && <AddStagiaire />}
      </div>
    );
  }

  // Vue stagiaire : uniquement la consultation de ses absences
  return (
    <div>
      <nav className="navbar navbar-expand navbar-light bg-light px-3">
        <span className="navbar-brand mb-0 h5 d-flex align-items-center">
          <img
            src="/img/icon.png"
            alt="Logo"
            style={{ height: "30px", marginRight: "8px" }}
          />
          Espace stagiaire
        </span>
        <button
          className="btn btn-outline-danger btn-sm ms-auto"
          onClick={() => dispatch(logout())}
        >
          Déconnexion
        </button>
      </nav>
      <DashboardStagiaire />
    </div>
  );
}

export default App;
