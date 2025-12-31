import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { api } from "../services/api";
import Badge from "react-bootstrap/Badge";
import Table from "react-bootstrap/Table";

export default function GestionAbsenceAdmin() {
  const { token } = useSelector(state => state.auth);
  const [absences, setAbsences] = useState([]);
  const [stagiaires, setStagiaires] = useState([]);
  const [selectedStagiaireId, setSelectedStagiaireId] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [edit, setEdit] = useState({
    dateDebut: "",
    dateFin: "",
    motif: "",
    statut: "Present",
  });
  const [justificatifFile, setJustificatifFile] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) return;
    api(token)
      .get("/absences")
      .then(res => setAbsences(res.data))
      .catch(() => {});

    api(token)
      .get("/stagiaires")
      .then(res => setStagiaires(res.data))
      .catch(() => {});
  }, [token, message]);

  const badge = statut => {
    if (statut === "Present") return "success";
    if (statut === "Absence") return "danger";
    if (statut === "Retard") return "warning";
    return "secondary";
  };

  const handleUpdate = async e => {
    e.preventDefault();
    if (!selectedStagiaireId) {
      setMessage("Veuillez sélectionner un stagiaire.");
      return;
    }
    const stagiaire = stagiaires.find(s => s._id === selectedStagiaireId);
    if (!stagiaire || !stagiaire.user?._id) {
      setMessage("Stagiaire introuvable (utilisateur lié manquant).");
      return;
    }

    if (!edit.dateDebut || !edit.dateFin) {
      setMessage("Veuillez saisir les dates de début et de fin.");
      return;
    }

    if (new Date(edit.dateFin) < new Date(edit.dateDebut)) {
      setMessage(
        "La date de fin ne peut pas être antérieure à la date de début."
      );
      return;
    }

    if (
      (edit.statut === "Absence" || edit.statut === "Retard") &&
      !edit.motif.trim()
    ) {
      setMessage(
        "Veuillez renseigner le motif pour une absence ou un retard."
      );
      return;
    }
    try {
      const formData = new FormData();
      formData.append("dateDebut", edit.dateDebut);
      formData.append("dateFin", edit.dateFin);
      formData.append("motif", edit.motif);
      formData.append("statut", edit.statut);
      formData.append("userId", stagiaire.user._id);
      if (justificatifFile) {
        formData.append("justificatif", justificatifFile);
      }

      const { data } = await api(token).post("/absences/admin", formData);
      setAbsences([...absences, data]);
      setSelectedId("");
      setEdit({
        dateDebut: "",
        dateFin: "",
        motif: "",
        statut: "Present",
      });
      setJustificatifFile(null);
      setMessage("Nouvelle absence ajoutée avec succès.");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          "Erreur lors de la mise à jour de l'absence"
      );
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-3">Gestion des absences</h3>

      {message && (
        <div className="alert alert-info py-2 my-2" role="alert">
          {message}
        </div>
      )}

      <form className="card mb-4" onSubmit={handleUpdate}>
        <div className="card-body row g-3 align-items-end">
          <div className="col-md-3">
            <label className="form-label">Stagiaire</label>
            <select
              className="form-select"
              value={selectedStagiaireId}
              onChange={e => {
                const id = e.target.value;
                setSelectedStagiaireId(id);
                setMessage("");

                if (!id) {
                  setSelectedId("");
                  setEdit({
                    dateDebut: "",
                    dateFin: "",
                    motif: "",
                    statut: "Present",
                  });
                  setJustificatifFile(null);
                  return;
                }

                const stagiaire = stagiaires.find(s => s._id === id);
                const firstAbsence = stagiaire
                  ? absences.find(
                      a => a.user?._id === stagiaire.user?._id
                    )
                  : null;

                if (firstAbsence) {
                  setSelectedId(firstAbsence._id);
                  setEdit({
                    dateDebut: firstAbsence.dateDebut
                      ? firstAbsence.dateDebut.slice(0, 10)
                      : "",
                    dateFin: firstAbsence.dateFin
                      ? firstAbsence.dateFin.slice(0, 10)
                      : "",
                    motif: firstAbsence.motif || "",
                    statut: firstAbsence.statut,
                  });
                  setJustificatifFile(null);
                } else {
                  setSelectedId("");
                  setEdit({
                    dateDebut: "",
                    dateFin: "",
                    motif: "",
                    statut: "Present",
                  });
                  setJustificatifFile(null);
                }
              }}
            >
              <option value="">-- Sélectionner un stagiaire --</option>
              {stagiaires.map(s => (
                <option key={s._id} value={s._id}>
                  {`${s.prenom || ""} ${s.nom || ""} (${s.classe || ""} - ${
                    s.promotion || ""
                  })`} - {s.user?.login}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-5">
            <label className="form-label d-block">Date de début / fin</label>
            <div className="d-flex gap-2">
              <input
                type="date"
                className="form-control"
                value={edit.dateDebut}
                onChange={e => setEdit({ ...edit, dateDebut: e.target.value })}
              />
              <input
                type="date"
                className="form-control"
                value={edit.dateFin}
                min={edit.dateDebut || ""}
                onChange={e => setEdit({ ...edit, dateFin: e.target.value })}
              />
            </div>
          </div>
          <div className="col-md-4">
            <label className="form-label">Nouveau statut</label>
            <select
              className="form-select"
              value={edit.statut}
              onChange={e => setEdit({ ...edit, statut: e.target.value })}
            >
              <option value="Present">Présent</option>
              <option value="Absence">Absence</option>
              <option value="Retard">Retard</option>
            </select>
          </div>
          <div className="col-12 mt-3">
            <label className="form-label">Motif</label>
            <textarea
              className="form-control"
              rows="2"
              value={edit.motif}
              placeholder="Ex : Maladie, rendez-vous médical, retard de transport..."
              onChange={e => setEdit({ ...edit, motif: e.target.value })}
            />
          </div>
          <div className="col-12 mt-3">
            <label className="form-label">Justificatif (optionnel)</label>
            <input
              type="file"
              className="form-control"
              onChange={e => setJustificatifFile(e.target.files[0] || null)}
            />
            <small className="text-muted">
              Vous pouvez joindre un fichier PDF ou une image (certificat, convocation, etc.).
            </small>
          </div>
          <div className="col-12 mt-3 text-end">
            <button
              className="btn btn-primary"
              disabled={!selectedStagiaireId}
            >
              Ajouter une absence
            </button>
          </div>
        </div>
      </form>

      <Table striped bordered hover>
        <thead className="table-dark">
          <tr>
            <th></th>
            <th>Stagiaire</th>
            <th>Dates</th>
            <th>Motif</th>
            <th>Justificatif</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          {absences.map(a => (
            <tr key={a._id}>
              <td>
                <input
                  type="radio"
                  name="selectedAbsence"
                  checked={selectedId === a._id}
                  onChange={() => {
                    setSelectedId(a._id);
                    const stagiaireForUser = stagiaires.find(
                      s => s.user?._id === a.user?._id
                    );
                    setSelectedStagiaireId(stagiaireForUser?._id || "");
                    setJustificatifFile(null);
                    setEdit({
                      dateDebut: a.dateDebut ? a.dateDebut.slice(0, 10) : "",
                      dateFin: a.dateFin ? a.dateFin.slice(0, 10) : "",
                      motif: a.motif || "",
                      statut: a.statut,
                    });
                    setMessage("");
                  }}
                />
              </td>
              <td>
                {(() => {
                  const stagiaireForUser = stagiaires.find(
                    s => s.user?._id === a.user?._id
                  );
                  if (stagiaireForUser) {
                    return `${stagiaireForUser.prenom || ""} ${
                      stagiaireForUser.nom || ""
                    }`;
                  }
                  return a.user?.name || "";
                })()}
              </td>
              <td>
                {new Date(a.dateDebut).toLocaleDateString()} 
                {" → "}
                {new Date(a.dateFin).toLocaleDateString()}
              </td>
              <td>{a.motif}</td>
              <td>
                {a.justificatif && (
                  <a
                    href={`http://localhost:5000/uploads/${a.justificatif}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Voir
                  </a>
                )}
              </td>
              <td>
                <Badge bg={badge(a.statut)}>{a.statut}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
