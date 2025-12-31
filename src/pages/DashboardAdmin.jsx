import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { api } from "../services/api";
import Badge from "react-bootstrap/Badge";
import Button from "react-bootstrap/Button";
import Table from "react-bootstrap/Table";

export default function DashboardAdmin() {
  const { token } = useSelector(state => state.auth);
  const [absences, setAbsences] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState("tous");

  useEffect(() => {
    api(token).get("/absences")
      .then(res => setAbsences(res.data));
  }, [token]);

  const updateStatus = (id, statut) => {
    api(token).put(`/absences/${id}`, { statut })
      .then(res => {
        setAbsences(absences.map(a =>
          a._id === id ? res.data : a
        ));
      });
  };

  const deleteAbsence = id => {
    if (!window.confirm("Supprimer cette absence ?")) return;
    api(token).delete(`/absences/${id}`)
      .then(() => {
        setAbsences(absences.filter(a => a._id !== id));
      });
  };

  const badge = statut => {
    if (statut === "Present") return "success";
    if (statut === "Absence") return "danger";
    if (statut === "Retard") return "warning";
    return "secondary";
  };

  const total = absences.length;
  const presents = absences.filter(a => a.statut === "Present").length;
  const absents = absences.filter(a => a.statut === "Absence").length;
  const retards = absences.filter(a => a.statut === "Retard").length;

  const filtered = absences.filter(a => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      (a.user?.name || "").toLowerCase().includes(q) ||
      (a.motif || "").toLowerCase().includes(q);

    const matchStatut =
      filterStatut === "tous" || a.statut === filterStatut;

    return matchSearch && matchStatut;
  });

  return (
    <div className="container mt-4">
      <h3 className="mb-3">📊 Dashboard Admin</h3>

      <div className="row mb-3">
        <div className="col-md-6 mb-2">
          <input
            className="form-control"
            placeholder="Rechercher (stagiaire ou motif)"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-3 mb-2">
          <select
            className="form-select"
            value={filterStatut}
            onChange={e => setFilterStatut(e.target.value)}
          >
            <option value="tous">Tous les statuts</option>
            <option value="Present">Présent</option>
            <option value="Absence">Absence</option>
            <option value="Retard">Retard</option>
          </select>
        </div>
      </div>

<div className="row mb-4">
  <div className="col">
    <div className="alert alert-primary">Total : {total}</div>
  </div>
  <div className="col">
    <div className="alert alert-success">Présents : {presents}</div>
  </div>
  <div className="col">
    <div className="alert alert-danger">Absents : {absents}</div>
  </div>
  <div className="col">
    <div className="alert alert-warning">Retards : {retards}</div>
  </div>
</div>

      <Table striped bordered hover>
        <thead className="table-dark">
          <tr>
            <th>Stagiaire</th>
            <th>Dates</th>
            <th>Motif</th>
            <th>Justificatif</th>
            <th>Statut</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(a => (
            <tr key={a._id}>
              <td>{a.user?.name}</td>
              <td>
                {new Date(a.dateDebut).toLocaleDateString()} →{" "}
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
                <Badge bg={badge(a.statut)}>
                  {a.statut}
                </Badge>
              </td>
              <td>
                <Button
                  size="sm"
                  className="me-2"
                  variant="success"
                  onClick={() => updateStatus(a._id, "Present")}
                >
                  ✔
                </Button>
                <Button
                  size="sm"
                  variant="warning"
                  onClick={() => updateStatus(a._id, "Absence")}
                >
                  ✖
                 </Button>
                 <Button
                  size="sm"
                  className="ms-1"
                  variant="danger"
                  onClick={() => deleteAbsence(a._id)}
                 >
                  Supprimer
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
