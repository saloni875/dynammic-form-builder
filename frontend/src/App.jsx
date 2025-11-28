// import Dashboard from "./pages/Dashboard";

// function App() {
//   return <Dashboard />;
// }

// export default App;


import { useState } from "react";
import { fetchBases } from "./api/airtable";

function App() {
  const [token, setToken] = useState("");
  const [bases, setBases] = useState([]);

  async function handleFetch() {
    try {
      const res = await fetchBases(token);
      setBases(res.bases);
    } catch (err) {
      alert("Error: " + err.message);
    }
  }

  return (
    <div style={{ padding: "20px" }}>
      <h1>Airtable Test Dashboard</h1>

      <input
        type="text"
        placeholder="Enter PAT Token"
        value={token}
        onChange={(e) => setToken(e.target.value)}
        style={{ width: "350px", padding: "8px" }}
      />

      <button onClick={handleFetch} style={{ padding: "8px", marginLeft: "10px" }}>
        Fetch Bases
      </button>

      <h3>Your Bases:</h3>

      <ul>
        {bases.map((b) => (
          <li key={b.id}>
            {b.name} — <strong>{b.permissionLevel}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;