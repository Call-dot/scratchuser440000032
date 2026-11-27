const USERNAME_RE = /^[A-Za-z0-9_-]{3,20}$/;
const HEADERS = { "User-Agent": "scratch-profile-page" };

export default async function handler(req, res) {
  const username = String(req.query.username || "440000032");

  if (!USERNAME_RE.test(username)) {
    return res.status(400).json({ error: "Invalid username (3-20 letters, numbers, - or _)." });
  }

  const base = `https://api.scratch.mit.edu/users/${encodeURIComponent(username)}`;

  try {
    const [userRes, projRes] = await Promise.all([
      fetch(base, { headers: HEADERS }),
      fetch(`${base}/projects/?limit=10`, { headers: HEADERS })
    ]);

    if (userRes.status === 404) return res.status(404).json({ error: "User not found." });
    if (!userRes.ok) return res.status(userRes.status).json({ error: `Scratch returned HTTP ${userRes.status}` });
    if (!projRes.ok) return res.status(projRes.status).json({ error: `Projects: Scratch returned HTTP ${projRes.status}` });

    const user = await userRes.json();
    const projects = await projRes.json();

    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate");
    return res.status(200).json({ user, projects });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
