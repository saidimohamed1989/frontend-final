import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { api } from "../services/api";

export default function AddStagiaire() {
  const { token } = useSelector(state => state.auth);

  const [newStagiaire, setNewStagiaire] = useState({
    nom: "",
    prenom: "",
    classe: "",
    promotion: "",
  });
  const [stagiaireMsg, setStagiaireMsg] = useState("");
  const [stagiaires, setStagiaires] = useState([]);
  const [searchStagiaire, setSearchStagiaire] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editValues, setEditValues] = useState({
    nom: "",
    prenom: "",
    classe: "",
    promotion: "",
  });

  useEffect(() => {
    if (!token) return;
    api(token)
      .get("/stagiaires")
      .then(res => setStagiaires(res.data))
      .catch(() => {});
  }, [token, stagiaireMsg]);

  const handleCreateStagiaire = async e => {
    e.preventDefault();
    setStagiaireMsg("");
    try {
      const baseLogin = `${newStagiaire.prenom}.${newStagiaire.nom}`
        .toLowerCase()
        .replace(/\s+/g, "");
      const generatedPassword = "stagiaire123";

      await api(token).post("/stagiaires", {
        ...newStagiaire,
        login: baseLogin,
        password: generatedPassword,
      });

      setStagiaireMsg(
        `Stagiaire créé avec succès. Login: ${baseLogin}, Mot de passe: ${generatedPassword}`
      );
      setNewStagiaire({
        nom: "",
        prenom: "",
        classe: "",
        promotion: "",
      });
    } catch (err) {
      setStagiaireMsg(
        err.response?.data?.message ||
        "Erreur lors de la création du stagiaire"
      );
    }
  };

  const startEdit = s => {
    setEditingId(s._id);
    setEditValues({
      nom: s.nom || "",
      prenom: s.prenom || "",
      classe: s.classe || "",
      promotion: s.promotion || "",
    });
  };

  const cancelEdit = () => {
    setEditingId("");
    setEditValues({ nom: "", prenom: "", classe: "", promotion: "" });
  };

  const handleUpdateStagiaire = async id => {
    try {
      await api(token).put(`/stagiaires/${id}`, editValues);
      setStagiaireMsg("Stagiaire modifié avec succès.");
      cancelEdit();
    } catch (err) {
      setStagiaireMsg(
        err.response?.data?.message ||
        "Erreur lors de la modification du stagiaire"
      );
    }
  };

  const handleDeleteStagiaire = async id => {
    if (!window.confirm("Supprimer ce stagiaire ?")) return;
    try {
      await api(token).delete(`/stagiaires/${id}`);
      setStagiaireMsg("Stagiaire supprimé avec succès.");
      if (editingId === id) {
        cancelEdit();
      }
    } catch (err) {
      setStagiaireMsg(
        err.response?.data?.message ||
        "Erreur lors de la suppression du stagiaire"
      );
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-4">Ajouter un stagiaire</h3>
      <div className="card">
        <div className="card-body">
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
                <select
                  className="form-select"
                  value={newStagiaire.classe}
                  onChange={e =>
                    setNewStagiaire({ ...newStagiaire, classe: e.target.value })
                  }
                >
                  <option value="">Choisir une classe</option>
                  <option value="TDI1">TDI1</option>
                  <option value="TDI2">TDI2</option>
                  <option value="TSGE1">TSGE1</option>
                  <option value="TSGE2">TSGE2</option>
                </select>
              </div>
              <div className="col-md-3">
                <select
                  className="form-select"
                  value={newStagiaire.promotion}
                  onChange={e =>
                    setNewStagiaire({ ...newStagiaire, promotion: e.target.value })
                  }
                >
                  <option value="">Choisir une promotion</option>
                  <option value="2023-2024">2023-2024</option>
                  <option value="2024-2025">2024-2025</option>
                  <option value="2025-2026">2025-2026</option>
                </select>
              </div>
            </div>
            <div className="row g-2">
              <div className="col-md-12 text-end">
                <button className="btn btn-success">Créer le stagiaire</button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <h4 className="mt-4 mb-2">Liste des stagiaires</h4>
      <div className="mb-2">
        <input
          className="form-control"
          placeholder="Rechercher (nom, prénom, classe, promotion, login)"
          value={searchStagiaire}
          onChange={e => setSearchStagiaire(e.target.value)}
        />
      </div>
      <div className="table-responsive">
        <table className="table table-striped table-bordered">
          <thead className="table-light">
            <tr>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Classe</th>
              <th>Promotion</th>
              <th>Login</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {stagiaires
              .filter(s => {
                const q = searchStagiaire.toLowerCase();
                if (!q) return true;
                return (
                  (s.nom || "").toLowerCase().includes(q) ||
                  (s.prenom || "").toLowerCase().includes(q) ||
                  (s.classe || "").toLowerCase().includes(q) ||
                  (s.promotion || "").toLowerCase().includes(q) ||
                  (s.user?.login || "").toLowerCase().includes(q)
                );
              })
              .map(s => (
                <tr key={s._id}>
                  <td>
                    {editingId === s._id ? (
                      <input
                        className="form-control form-control-sm"
                        value={editValues.nom}
                        onChange={e =>
                          setEditValues({ ...editValues, nom: e.target.value })
                        }
                      />
                    ) : (
                      s.nom
                    )}
                  </td>
                  <td>
                    {editingId === s._id ? (
                      <input
                        className="form-control form-control-sm"
                        value={editValues.prenom}
                        onChange={e =>
                          setEditValues({
                            ...editValues,
                            prenom: e.target.value,
                          })
                        }
                      />
                    ) : (
                      s.prenom
                    )}
                  </td>
                  <td>
                    {editingId === s._id ? (
                      <input
                        className="form-control form-control-sm"
                        value={editValues.classe}
                        onChange={e =>
                          setEditValues({
                            ...editValues,
                            classe: e.target.value,
                          })
                        }
                      />
                    ) : (
                      s.classe
                    )}
                  </td>
                  <td>
                    {editingId === s._id ? (
                      <input
                        className="form-control form-control-sm"
                        value={editValues.promotion}
                        onChange={e =>
                          setEditValues({
                            ...editValues,
                            promotion: e.target.value,
                          })
                        }
                      />
                    ) : (
                      s.promotion
                    )}
                  </td>
                  <td>{s.user?.login}</td>
                  <td className="text-nowrap">
                    {editingId === s._id ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary me-1"
                          onClick={() => handleUpdateStagiaire(s._id)}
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
                          onClick={() => startEdit(s)}
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteStagiaire(s._id)}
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
