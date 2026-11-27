const ID_RE = /^\d{1,10}$/;
const HEADERS = { "User-Agent": "scratch-profile-page" };

export default async function handler(req, res) {
  const id = String(req.query.id || "");

  if (!ID_RE.test(id)) {
    return res.status(400).json({ error: "Invalid studio ID (numbers only)." });
  }

  const base = `https://api.scratch.mit.edu/studios/${id}`;

  try {
    const [infoRes, projRes] = await Promise.all([
      fetch(base, { headers: HEADERS }),
      fetch(`${base}/projects/?limit=20`, { headers: HEADERS })
    ]);

    if (infoRes.status === 404) return res.status(404).json({ error: "Studio not found." });
    if (!infoRes.ok) return res.status(infoRes.status).json({ error: `Scratch returned HTTP ${infoRes.status}` });
    if (!projRes.ok) return res.status(projRes.status).json({ error: `Projects: Scratch returned HTTP ${projRes.status}` });

    const studio = await infoRes.json();
    const projects = await projRes.json();

    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate");
    return res.status(200).json({ studio, projects });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
