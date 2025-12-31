import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { api } from "../services/api";

export default function AddUser() {
  const { token } = useSelector(state => state.auth);

  const [newUser, setNewUser] = useState({
    name: "",
    login: "",
    password: "",
    role: "admin",
  });
  const [userMsg, setUserMsg] = useState("");
  const [users, setUsers] = useState([]);
  const [searchUser, setSearchUser] = useState("");
   const [editingId, setEditingId] = useState("");
   const [editValues, setEditValues] = useState({
    name: "",
    login: "",
  });

  useEffect(() => {
    if (!token) return;
    api(token)
      .get("/auth/users")
      .then(res => setUsers(res.data))
      .catch(() => {});
  }, [token, userMsg]);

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

  const startEdit = u => {
    setEditingId(u._id);
    setEditValues({
      name: u.name || "",
      login: u.login || "",
    });
  };

  const cancelEdit = () => {
    setEditingId("");
    setEditValues({ name: "", login: "" });
  };

  const handleUpdateUser = async id => {
    try {
      await api(token).put(`/auth/users/${id}`, editValues);
      setUserMsg("Utilisateur modifié avec succès.");
      cancelEdit();
    } catch (err) {
      setUserMsg(
        err.response?.data?.message ||
        "Erreur lors de la modification de l'utilisateur"
      );
    }
  };

  const handleDeleteUser = async id => {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    try {
      await api(token).delete(`/auth/users/${id}`);
      setUserMsg("Utilisateur supprimé avec succès.");
      if (editingId === id) {
        cancelEdit();
      }
    } catch (err) {
      setUserMsg(
        err.response?.data?.message ||
        "Erreur lors de la suppression de l'utilisateur"
      );
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-4">Ajouter un utilisateur</h3>
      <div className="card">
        <div className="card-body">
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
              <div className="col-md-12 text-end">
                <button className="btn btn-primary">Créer l'utilisateur (rôle admin)</button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <h4 className="mt-4 mb-2">Liste des utilisateurs</h4>
      <div className="mb-2">
        <input
          className="form-control"
          placeholder="Rechercher (nom, login, rôle)"
          value={searchUser}
          onChange={e => setSearchUser(e.target.value)}
        />
      </div>
      <div className="table-responsive">
        <table className="table table-striped table-bordered">
          <thead className="table-light">
            <tr>
              <th>Nom</th>
              <th>Login</th>
              <th>Rôle</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users
              .filter(u => {
                const q = searchUser.toLowerCase();
                if (!q) return true;
                return (
                  (u.name || "").toLowerCase().includes(q) ||
                  (u.login || "").toLowerCase().includes(q) ||
                  (u.role || "").toLowerCase().includes(q)
                );
              })
              .map(u => (
                <tr key={u._id}>
                  <td>
                    {editingId === u._id ? (
                      <input
                        className="form-control form-control-sm"
                        value={editValues.name}
                        onChange={e =>
                          setEditValues({
                            ...editValues,
                            name: e.target.value,
                          })
                        }
                      />
                    ) : (
                      u.name
                    )}
                  </td>
                  <td>
                    {editingId === u._id ? (
                      <input
                        className="form-control form-control-sm"
                        value={editValues.login}
                        onChange={e =>
                          setEditValues({
                            ...editValues,
                            login: e.target.value,
                          })
                        }
                      />
                    ) : (
                      u.login
                    )}
                  </td>
                  <td>{u.role}</td>
                  <td className="text-nowrap">
                    {editingId === u._id ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary me-1"
                          onClick={() => handleUpdateUser(u._id)}
                        >
                          Enregistrer
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={cancelEdit}
                        >
                          Annuler
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary me-1"
                          onClick={() => startEdit(u)}
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteUser(u._id)}
                        >
                          Supprimer
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
