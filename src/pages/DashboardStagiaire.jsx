import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { api } from "../services/api";
import Table from "react-bootstrap/Table";
import Badge from "react-bootstrap/Badge";

export default function DashboardStagiaire() {
  const { token } = useSelector(state => state.auth);
  const [absences, setAbsences] = useState([]);

  useEffect(() => {
    api(token).get("/absences/mine")
      .then(res => setAbsences(res.data));
  }, [token]);

  const badge = statut => {
    if (statut === "Present") return "success";
    if (statut === "Absence") return "danger";
    if (statut === "Retard") return "warning";
    return "secondary";
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-3">📅 Mes absences</h3>

      <Table striped bordered>
        <thead className="table-dark">
          <tr>
            <th>Dates</th>
            <th>Motif</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          {absences.map(a => (
            <tr key={a._id}>
              <td>
                {new Date(a.dateDebut).toLocaleDateString()} →{" "}
                {new Date(a.dateFin).toLocaleDateString()}
              </td>
              <td>{a.motif}</td>
              <td>
                <Badge bg={badge(a.statut)}>
                  {a.statut}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
