const ScratchUI = (() => {
  const $ = (id) => document.getElementById(id);

  function fmtDate(iso) {
    return iso ? new Date(iso).toLocaleDateString(undefined, {
      year: "numeric", month: "long", day: "numeric"
    }) : "";
  }

  function showStatus(msg, isError = false) {
    const el = $("status");
    el.textContent = msg;
    el.classList.toggle("error", isError);
    el.hidden = false;
    if ($("profile")) $("profile").hidden = true;
  }

  function render(user, projects) {
    $("avatar").src = `https://uploads.scratch.mit.edu/get_image/user/${user.id}_90x90.png`;
    $("username").textContent = user.username;
    $("joined").textContent = user.history?.joined ? `Joined ${fmtDate(user.history.joined)}` : "";
    $("country").textContent = user.profile?.country || "";
    $("link").href = `https://scratch.mit.edu/users/${user.username}/`;

    if ($("status-text")) $("status-text").textContent = user.profile?.status || "No status set.";
    if ($("bio")) $("bio").textContent = user.profile?.bio || "No bio set.";

    const list = $("projects");
    if (list) {
      list.innerHTML = "";
      if (!projects.length) {
        list.innerHTML = '<li class="muted">No shared projects.</li>';
      } else {
        for (const p of projects) {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = `https://scratch.mit.edu/projects/${p.id}/`;
          a.target = "_blank";
          a.rel = "noopener";
          a.textContent = p.title;
          const meta = document.createElement("div");
          meta.className = "muted";
          meta.textContent = `Shared ${fmtDate(p.history?.shared)}`;
          li.append(a, meta);
          list.append(li);
        }
      }
    }

    $("status").hidden = true;
    $("profile").hidden = false;
  }

  async function load(username) {
    showStatus("Loading profile…");
    try {
      const res = await fetch(`/api/profile?username=${encodeURIComponent(username)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      render(data.user, data.projects);
    } catch (err) {
      showStatus(`Could not load profile. ${err.message}`, true);
    }
  }

  return { load, showStatus };
})();
