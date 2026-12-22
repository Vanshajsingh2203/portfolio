/* =========================================================
   Shared helpers for the alternate designs (/os, /glass, /cinematic).
   Content still comes from js/data.js.
   ========================================================= */
(() => {
  "use strict";
  const D = window.PORTFOLIO;
  // data.js uses paths relative to the site root; make them absolute for sub-pages.
  ["avatar", "resume", "resumePreview"].forEach((k) => {
    if (D[k] && !/^(https?:)?\//.test(D[k])) D[k] = "/" + D[k];
  });

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const gh = `https://github.com/${D.github}`;
  const CAT = { data: "Data Engineering", analytics: "Analytics", ml: "ML / AI", web: "Backend" };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  async function sendContact(form) {
    const fd = new FormData(form);
    if (String(fd.get("_gotcha") || "").trim()) return { ok: true, msg: "Thanks!" };
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const message = String(fd.get("message") || "").trim();
    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, msg: "Please add your name, a valid email and a message." };
    }
    if (D.formspreeId) {
      try {
        const r = await fetch(`https://formspree.io/f/${D.formspreeId}`, { method: "POST", body: fd, headers: { Accept: "application/json" } });
        if (r.ok) { form.reset(); return { ok: true, msg: "Thanks! Your message is on its way. I'll reply soon." }; }
      } catch (e) { /* fall through */ }
      return { ok: false, msg: "Couldn't send right now. Please reach me on LinkedIn." };
    }
    if (D.email) {
      location.href = `mailto:${D.email}?subject=${encodeURIComponent("Portfolio: message from " + name)}&body=${encodeURIComponent(message + "\n\n" + name + " · " + email)}`;
      return { ok: true, msg: "Opening your email app…" };
    }
    return { ok: false, msg: "The form isn't connected yet. Please message me on LinkedIn for now." };
  }

  // Floating "compare designs" switcher (bottom-left).
  function switcher() {
    const here = location.pathname.replace(/\/+$/, "") || "/";
    const links = [["/", "Original"], ["/os", "Portfolio OS"], ["/glass", "Spatial Glass"], ["/cinematic", "Cinematic"], ["/compare", "Compare all"]];
    const el = document.createElement("div");
    el.className = "vsb-switch";
    el.innerHTML = `
      <button type="button" class="vsb-switch-btn" aria-expanded="false" aria-controls="vsbSwitchMenu">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
        <span>Designs</span>
      </button>
      <nav class="vsb-switch-menu" id="vsbSwitchMenu" hidden>
        ${links.map(([href, label]) => `<a href="${href}"${href === here ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
      </nav>`;
    const css = document.createElement("style");
    css.textContent = `
      .vsb-switch{position:fixed;left:16px;bottom:16px;z-index:2147483000;font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif}
      .vsb-switch-btn{display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(15,18,28,.78);color:#fff;cursor:pointer;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 10px 30px -10px rgba(0,0,0,.6);font:inherit}
      .vsb-switch-btn:hover{background:rgba(15,18,28,.92)}
      .vsb-switch-btn:focus-visible,.vsb-switch-menu a:focus-visible{outline:2px solid #7CF2C9;outline-offset:2px}
      .vsb-switch-menu{position:absolute;left:0;bottom:calc(100% + 8px);display:flex;flex-direction:column;min-width:170px;padding:6px;border-radius:14px;background:rgba(15,18,28,.94);border:1px solid rgba(255,255,255,.16);box-shadow:0 20px 40px -12px rgba(0,0,0,.6)}
      .vsb-switch-menu[hidden]{display:none}
      .vsb-switch-menu a{color:#E8ECF4;text-decoration:none;padding:9px 12px;border-radius:9px}
      .vsb-switch-menu a:hover{background:rgba(255,255,255,.1)}
      .vsb-switch-menu a[aria-current]{color:#0B1020;background:#7CF2C9}
      @media print{.vsb-switch{display:none}}`;
    document.head.appendChild(css);
    document.body.appendChild(el);
    const btn = el.querySelector("button"), menu = el.querySelector("nav");
    const set = (open) => { menu.hidden = !open; btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", (e) => { e.stopPropagation(); set(menu.hidden); });
    document.addEventListener("click", (e) => { if (!el.contains(e.target)) set(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { set(false); btn.focus(); } });
  }

  window.VSB = { D, esc, gh, CAT, reduce, sendContact, repoUrl: (r) => `${gh}/${r}` };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", switcher);
  else switcher();
})();
