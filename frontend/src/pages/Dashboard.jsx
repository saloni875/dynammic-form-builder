import { useState } from "react";
import { getBases } from "../api/airtable";

function Dashboard() {
  const [token, setToken] = useState("");
  const [bases, setBases] = useState([]);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");
    try {
      const data = await getBases(token);
      setBases(data.bases);
    } catch (err) {
      setError("Invalid token or server error");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Airtable Test Dashboard</h2>

      <input
        type="text"
        placeholder="Enter PAT Token"
        value={token}
        onChange={(e) => setToken(e.target.value)}
        style={{ width: "400px", padding: "8px" }}
      />

      <button onClick={handleSubmit} style={{ marginLeft: "10px" }}>
        Fetch Bases
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div style={{ marginTop: "20px" }}>
        <h3>Your Bases:</h3>
        <ul>
          {bases.map((b) => (
            <li key={b.id}>{b.name}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Dashboard;
