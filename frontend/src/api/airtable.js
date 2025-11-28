export async function fetchBases(token) {
  const res = await fetch("http://localhost:4000/api/airtable/bases", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ token })
  });

  if (!res.ok) {
    throw new Error("Invalid token or request failed");
  }

  return await res.json();
}