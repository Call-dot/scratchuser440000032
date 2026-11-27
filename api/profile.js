export default async function handler(req, res) {
  const username = "440000032";
  const base = `https://api.scratch.mit.edu/users/${encodeURIComponent(username)}`;

  try {
    const [userRes, projRes] = await Promise.all([
      fetch(base, { headers: { "User-Agent": "scratch-profile-page" } }),
      fetch(`${base}/projects/?limit=10`, { headers: { "User-Agent": "scratch-profile-page" } })
    ]);

    if (!userRes.ok) return res.status(userRes.status).json({ error: `User HTTP ${userRes.status}` });
    if (!projRes.ok) return res.status(projRes.status).json({ error: `Projects HTTP ${projRes.status}` });

    const user = await userRes.json();
    const projects = await projRes.json();

    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate");
    res.status(200).json({ user, projects });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
