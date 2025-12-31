import { useState } from "react";
import { useSelector } from "react-redux";
import { api } from "../services/api";

export default function UserManagement() {
  const { token } = useSelector(state => state.auth);

  const [newUser, setNewUser] = useState({
    name: "",
    login: "",
    password: "",
    role: "admin",
  });
  const [userMsg, setUserMsg] = useState("");

  const [newStagiaire, setNewStagiaire] = useState({
    nom: "",
    prenom: "",
    classe: "",
    promotion: "",
    login: "",
    password: "",
  });
  const [stagiaireMsg, setStagiaireMsg] = useState("");

  const handleCreateUser = async e => {
    e.preventDefault();
    setUserMsg("");
    try {
      await api(token).post("/auth/register", newUser);
      setUserMsg("Utilisateur créé avec succès.");
      setNewUser({ name: "", login: "", password: "", role: "admin" });
    } catch (err) {
      setUserMsg(
        err.response?.data?.message ||
        "Erreur lors de la création de l'utilisateur"
      );
    }
  };

  const handleCreateStagiaire = async e => {
    e.preventDefault();
    setStagiaireMsg("");
    try {
      await api(token).post("/stagiaires", newStagiaire);
      setStagiaireMsg("Stagiaire créé avec succès.");
      setNewStagiaire({
        nom: "",
        prenom: "",
        classe: "",
        promotion: "",
        login: "",
        password: "",
      });
    } catch (err) {
      setStagiaireMsg(
        err.response?.data?.message ||
        "Erreur lors de la création du stagiaire"
      );
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-4">Gestion des utilisateurs</h3>

      {/* Ajout utilisateur */}
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Ajouter un utilisateur</h5>
          {userMsg && (
            <div className="alert alert-info py-2 my-2" role="alert">
              {userMsg}
            </div>
          )}
          <form onSubmit={handleCreateUser}>
            <div className="row g-2 mb-2">
              <div className="col-md-4">
                <input
                  className="form-control"
                  placeholder="Nom complet"
                  value={newUser.name}
                  onChange={e =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                />
              </div>
              <div className="col-md-4">
                <input
                  className="form-control"
                  placeholder="Login"
                  value={newUser.login}
                  onChange={e =>
                    setNewUser({ ...newUser, login: e.target.value })
                  }
                />
              </div>
              <div className="col-md-4">
                <input
                  type="password"
                  className="form-control"
                  placeholder="Mot de passe"
                  value={newUser.password}
                  onChange={e =>
                    setNewUser({ ...newUser, password: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="row g-2 align-items-center">
              <div className="col-md-4">
                <select
                  className="form-select"
                  value={newUser.role}
                  onChange={e =>
                    setNewUser({ ...newUser, role: e.target.value })
                  }
                >
                  <option value="admin">Admin</option>
                  <option value="stagiaire">Stagiaire</option>
                </select>
              </div>
              <div className="col-md-8 text-end">
                <button className="btn btn-primary">Créer l'utilisateur</button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Ajout stagiaire complet */}
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Ajouter un stagiaire (fiche complète)</h5>
          {stagiaireMsg && (
            <div className="alert alert-info py-2 my-2" role="alert">
              {stagiaireMsg}
            </div>
          )}
          <form onSubmit={handleCreateStagiaire}>
            <div className="row g-2 mb-2">
              <div className="col-md-3">
                <input
                  className="form-control"
                  placeholder="Nom"
                  value={newStagiaire.nom}
                  onChange={e =>
                    setNewStagiaire({ ...newStagiaire, nom: e.target.value })
                  }
                />
              </div>
              <div className="col-md-3">
                <input
                  className="form-control"
                  placeholder="Prénom"
                  value={newStagiaire.prenom}
                  onChange={e =>
                    setNewStagiaire({ ...newStagiaire, prenom: e.target.value })
                  }
                />
              </div>
              <div className="col-md-3">
                <input
                  className="form-control"
                  placeholder="Classe"
                  value={newStagiaire.classe}
                  onChange={e =>
                    setNewStagiaire({ ...newStagiaire, classe: e.target.value })
                  }
                />
              </div>
              <div className="col-md-3">
                <input
                  className="form-control"
                  placeholder="Promotion"
                  value={newStagiaire.promotion}
                  onChange={e =>
                    setNewStagiaire({ ...newStagiaire, promotion: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="row g-2">
              <div className="col-md-4">
                <input
                  className="form-control"
                  placeholder="Login"
                  value={newStagiaire.login}
                  onChange={e =>
                    setNewStagiaire({ ...newStagiaire, login: e.target.value })
                  }
                />
              </div>
              <div className="col-md-4">
                <input
                  type="password"
                  className="form-control"
                  placeholder="Mot de passe"
                  value={newStagiaire.password}
                  onChange={e =>
                    setNewStagiaire({ ...newStagiaire, password: e.target.value })
                  }
                />
              </div>
              <div className="col-md-4 text-end">
                <button className="btn btn-success">Créer le stagiaire</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
