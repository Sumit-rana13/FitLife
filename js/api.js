// js/api.js
(() => {
  // Agar path "api/..." nahi hai to auto-prefix karega.
  const resolve = (p) => {
    if (/^https?:\/\//i.test(p) || p.startsWith('/')) return p;
    return p.startsWith('api/') ? p : `api/${p}`;
  };

  async function core(method, path, body) {
    // const opts = { method, credentials: "same-origin", headers: {} };
    const opts = { method, credentials: "same-origin", headers: {}, cache: "no-store" };
    if (body !== undefined) {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
    const r = await fetch(resolve(path), opts);
    const isJson = (r.headers.get("content-type") || "").includes("application/json");
    const data = isJson ? await r.json() : null;

    if (!r.ok || (data && data.ok === false)) {
      const msg = (data && (data.error || data.message)) || `${r.status} ${r.statusText}`;
      throw new Error(msg);
    }
    return data ?? { ok: r.ok };
  }

  async function apiGet(p)    { return core("GET",    p); }
  async function apiPost(p,b) { return core("POST",   p, b); }
  async function apiPatch(p,b){ return core("PATCH",  p, b); }
  async function apiDelete(p) { return core("DELETE", p); }

  async function fetchMe() {
    try { const j = await apiGet("api/me.php"); return j.user || null; }
    catch { return null; }
  }

  async function requireAuth() {
    const me = await fetchMe();
    if (!me) {
      const next = encodeURIComponent(location.pathname + location.search);
      location.href = `login.html?next=${next}`;
      return null;
    }
    return me;
  }

  async function logout() {
    try { await apiPost("api/logout.php"); }
    finally { location.href = "login.html"; }
  }

  // expose
  window.apiGet = apiGet;
  window.apiPost = apiPost;
  window.apiPatch = apiPatch;
  window.apiDelete = apiDelete;
  window.fetchMe = fetchMe;
  window.requireAuth = requireAuth;
  window.logout = logout;
})();



// --- Auth UI toggle for header ---
async function refreshAuthUI() {
  const me = await fetchMe();

  const elLogin  = document.getElementById("link-login");
  const elSignup = document.getElementById("link-signup");
  const elLogout = document.getElementById("btn-logout");
  const elUser   = document.getElementById("nav-user");
  const elName   = document.getElementById("nav-name");

  if (me) {
    if (elUser)  elUser.style.display = "";
    if (elName)  elName.textContent = (me.full_name || me.email || "").split(" ")[0];
    if (elLogout) {
      elLogout.style.display = "";
      elLogout.onclick = (e) => { e.preventDefault(); logout(); };
    }
    if (elLogin)  elLogin.style.display = "none";
    if (elSignup) elSignup.style.display = "none";
  } else {
    if (elUser)   elUser.style.display = "none";
    if (elLogout) elLogout.style.display = "none";
    if (elLogin)  elLogin.style.display = "";
    if (elSignup) elSignup.style.display = "";
  }
}

document.addEventListener("DOMContentLoaded", refreshAuthUI);
document.addEventListener("partials:loaded", refreshAuthUI);

