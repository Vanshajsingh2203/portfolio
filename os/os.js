/* ===================== VanshajOS ===================== */
(() => {
  "use strict";
  const { D, esc, gh, CAT, reduce, sendContact, repoUrl } = window.VSB;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const isMobile = () => window.matchMedia("(max-width: 760px)").matches;

  /* ---------- icons ---------- */
  const PATHS = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    folder: '<path d="M3 6h7l2 2h9v11H3z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    file: '<path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5"/><path d="M9 13h8M9 17h6"/>',
    terminal: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 9l3 3-3 3M12 15h5"/>',
    mail: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 7l10 7 10-7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>'
  };
  const svg = (name, stroke = "currentColor", fill = "none", sw = 1.6) =>
    `<svg viewBox="0 0 24 24" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;

  const CAT_COLOR = { data: "#FFD23F", analytics: "#7CF2C9", ml: "#FF9EC7", web: "#A5B4FC" };
  const slug = (p) => p.repo.toLowerCase().replace(/_/g, "-");

  /* ---------- app registry ---------- */
  const APPS = {
    about: { title: "about_me.txt", label: "about_me.txt", icon: "user", color: "#FFFFFF", dock: "#FFFFFF", dockStroke: "#1D3A8A", w: 620, h: 560, render: renderAbout },
    projects: { title: "~/projects", label: "projects", icon: "folder", color: "#FFD23F", dock: "#FFD23F", w: 680, h: 470, render: renderProjects },
    skills: { title: "skills.csv", label: "skills.csv", icon: "chart", color: "#7CF2C9", dock: "#7CF2C9", w: 600, h: 480, render: renderSkills },
    resume: { title: "resume.pdf · Preview", label: "resume.pdf", icon: "file", color: "#FFFFFF", dock: "#FFFFFF", dockStroke: "#B42318", w: 600, h: 680, render: renderResume },
    journey: { title: "journey.log", label: "journey.log", icon: "clock", color: "#A5B4FC", dock: "#A5B4FC", w: 580, h: 520, render: renderJourney },
    terminal: { title: "Terminal: vanshaj@os", label: "Terminal", icon: "terminal", color: "#FFFFFF", dock: "#0B1020", dockStroke: "#7CF2C9", w: 680, h: 440, dark: true, render: renderTerminal },
    contact: { title: "contact.app", label: "contact.app", icon: "mail", color: "#FF9EC7", dock: "#FF7A59", dockStroke: "#FFFFFF", w: 480, h: 600, render: renderContact }
  };
  const ORDER = ["about", "projects", "skills", "resume", "journey", "terminal", "contact"];

  /* ---------- window manager ---------- */
  const layer = $("#windows");
  const wins = new Map(); // id -> element
  let z = 10, cascade = 0;

  function focusWin(el) {
    $$(".win.active").forEach((w) => w.classList.remove("active"));
    el.classList.add("active");
    el.style.zIndex = ++z;
  }

  function bounds() {
    const r = layer.getBoundingClientRect();
    return { w: r.width, h: r.height };
  }

  function openWin(id, opts = {}) {
    if (wins.has(id)) {
      const el = wins.get(id);
      el.classList.remove("min");
      focusWin(el);
      if (!isMobile()) el.focus({ preventScroll: true });
      syncDock();
      return el;
    }
    const app = APPS[id] || opts;
    const b = bounds();
    const w = Math.min(app.w || 560, b.w - 24);
    const h = Math.min(app.h || 460, b.h - 110);
    let x = opts.x ?? Math.round((b.w - w) / 2 + (cascade % 6) * 26 - 60);
    let y = opts.y ?? Math.round(30 + (cascade % 6) * 26);
    cascade++;
    x = Math.max(8, Math.min(x, b.w - w - 8));
    y = Math.max(8, Math.min(y, b.h - h - 96));

    const el = document.createElement("section");
    el.className = "win" + (app.dark ? " dark" : "");
    el.tabIndex = -1;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", app.title);
    el.dataset.id = id;
    Object.assign(el.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
    el.innerHTML = `
      <header class="win-bar">
        <div class="lights">
          <button type="button" class="l-close" aria-label="Close ${esc(app.title)}"></button>
          <button type="button" class="l-min" aria-label="Minimize"></button>
          <button type="button" class="l-max" aria-label="Maximize"></button>
        </div>
        <span class="win-title">${esc(app.title)}</span>
      </header>
      <div class="win-body"></div>`;
    layer.appendChild(el);
    wins.set(id, el);
    (app.render || opts.render)($(".win-body", el), el);

    el.addEventListener("pointerdown", () => focusWin(el));
    $(".l-close", el).addEventListener("click", () => closeWin(id));
    $(".l-min", el).addEventListener("click", () => { el.classList.add("min"); el.classList.remove("active"); syncDock(); });
    $(".l-max", el).addEventListener("click", () => el.classList.toggle("max"));
    $(".win-bar", el).addEventListener("dblclick", (e) => { if (!e.target.closest("button")) el.classList.toggle("max"); });
    drag(el);
    focusWin(el);
    if (!isMobile()) el.focus({ preventScroll: true });
    syncDock();
    return el;
  }

  function closeWin(id) {
    const el = wins.get(id);
    if (!el) return;
    wins.delete(id);
    const done = () => { el.remove(); syncDock(); const top = [...wins.values()].filter((w) => !w.classList.contains("min")).sort((a, b) => b.style.zIndex - a.style.zIndex)[0]; if (top) focusWin(top); };
    if (reduce) return done();
    el.classList.add("closing");
    el.addEventListener("animationend", done, { once: true });
  }

  function drag(el) {
    const bar = $(".win-bar", el);
    let sx, sy, ox, oy, dragging = false;
    bar.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button") || isMobile() || el.classList.contains("max") || e.button !== 0) return;
      dragging = true; sx = e.clientX; sy = e.clientY; ox = el.offsetLeft; oy = el.offsetTop;
      bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const b = bounds();
      const nx = Math.max(-el.offsetWidth + 120, Math.min(b.w - 120, ox + e.clientX - sx));
      const ny = Math.max(0, Math.min(b.h - 48, oy + e.clientY - sy));
      el.style.left = nx + "px"; el.style.top = ny + "px";
    });
    const stop = () => { dragging = false; };
    bar.addEventListener("pointerup", stop);
    bar.addEventListener("pointercancel", stop);
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (document.querySelector(".vsb-switch-menu:not([hidden])")) return;
    const active = $(".win.active");
    if (active && (active.contains(document.activeElement) || document.activeElement === document.body)) closeWin(active.dataset.id);
  });

  /* ---------- desktop, dock, menubar ---------- */
  function buildDesktop() {
    const icons = $("#icons");
    icons.innerHTML = ORDER.map((id) => {
      const a = APPS[id];
      return `<button type="button" class="icon" data-open="${id}">${svg(a.icon, a.color)}<span>${esc(a.label)}</span></button>`;
    }).join("") +
      `<a class="icon" href="${esc(D.linkedin)}" target="_blank" rel="noopener">${svg("linkedin", "#FFFFFF")}<span>LinkedIn</span></a>` +
      `<a class="icon" href="${gh}" target="_blank" rel="noopener">${svg("github", "#FFFFFF")}<span>GitHub</span></a>`;

    $("#dock").innerHTML = ORDER.map((id) => {
      const a = APPS[id];
      return `<button type="button" class="dock-item" data-open="${id}" data-dock="${id}" style="background:${a.dock}" aria-label="${esc(a.label)}">${svg(a.icon, a.dockStroke || "#1A2233", "none", 1.9)}<span class="tip">${esc(a.label)}</span></button>`;
    }).join("") +
      `<span class="dock-sep" aria-hidden="true"></span>` +
      `<a class="dock-item" href="${esc(D.linkedin)}" target="_blank" rel="noopener" style="background:#0A66C2" aria-label="LinkedIn">${svg("linkedin", "#FFFFFF", "none", 1.9)}<span class="tip">LinkedIn ↗</span></a>` +
      `<a class="dock-item" href="${gh}" target="_blank" rel="noopener" style="background:#24292F" aria-label="GitHub">${svg("github", "#FFFFFF", "none", 1.9)}<span class="tip">GitHub ↗</span></a>`;

    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-open]");
      if (t) openWin(t.dataset.open);
    });

    // gentle dock magnification
    const dock = $("#dock");
    if (!reduce) {
      dock.addEventListener("pointermove", (e) => {
        $$(".dock-item", dock).forEach((it) => {
          const r = it.getBoundingClientRect();
          const d = Math.abs(e.clientX - (r.left + r.width / 2));
          const s = 1 + Math.max(0, 1 - d / 140) * 0.35;
          it.style.transform = `scale(${s.toFixed(3)})`;
        });
      });
      dock.addEventListener("pointerleave", () => $$(".dock-item", dock).forEach((it) => (it.style.transform = "")));
    }
  }

  function syncDock() {
    $$("[data-dock]").forEach((b) => b.classList.toggle("running", wins.has(b.dataset.dock) || (b.dataset.dock === "projects" && [...wins.keys()].some((k) => k.startsWith("p:")))));
  }

  function clock() {
    const el = $("#clock");
    const tick = () => {
      const d = new Date();
      el.textContent = d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }) + "  " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
      el.dateTime = d.toISOString();
    };
    tick(); setInterval(tick, 15000);
  }

  function pipeWidget() {
    const stages = $$(".pipe-stages li"), count = $("#pipeCount");
    if (!stages.length) return;
    let i = 0, n = 0;
    const step = () => {
      stages.forEach((s, k) => s.classList.toggle("on", k === i));
      i = (i + 1) % stages.length;
      n += 1200 + Math.floor(Math.random() * 900);
      count.textContent = n.toLocaleString();
    };
    step();
    if (!reduce) setInterval(step, 900);
  }

  /* ---------- apps ---------- */
  function renderAbout(body) {
    const exp = (D.experience || [])[0], edu = (D.education || [])[0];
    body.innerHTML = `
      <div class="about">
        <img class="about-photo" src="${esc(D.avatar)}" alt="Portrait of ${esc(D.name)}" width="170" height="200">
        <div>
          <h2>${esc(D.name)}</h2>
          <p class="about-lead">B.Tech CSE '26, JUET. Passionate about data engineering, analytics and data science. ${exp ? `Former ${esc(exp.role)} at ${esc(exp.company)}.` : ""}</p>
          <div class="btns">
            <button type="button" class="btn" data-open="resume">Open résumé</button>
            <a class="btn ghost" href="${esc(D.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>
            <a class="btn ghost" href="${gh}" target="_blank" rel="noopener">GitHub ↗</a>
          </div>
        </div>
        <div class="about-text">${D.about.map((p) => `<p>${p}</p>`).join("")}</div>
        <div class="cards2">
          ${exp ? `<div class="mini"><small>Experience</small><b>${esc(exp.role)}, ${esc(exp.company)}</b><span>${esc(exp.period)}</span><br>${esc(exp.highlight)}</div>` : ""}
          ${edu ? `<div class="mini"><small>Education</small><b>${esc(edu.degree)}</b><span>${esc(edu.institute)} · ${esc(edu.period)}</span></div>` : ""}
        </div>
      </div>`;
  }

  function renderProjects(body) {
    const cats = [["all", "All projects", "#1D3A8A"], ...Object.entries(CAT).map(([k, v]) => [k, v, CAT_COLOR[k]])];
    const count = (k) => (k === "all" ? D.projects.length : D.projects.filter((p) => p.category === k).length);
    body.innerHTML = `
      <div class="finder">
        <div class="side" role="group" aria-label="Filter projects">
          <small>Favourites</small>
          ${cats.map(([k, label, c], i) => `<button type="button" data-cat="${k}" aria-pressed="${i === 0}"><i style="background:${c}"></i>${esc(label)}<em>${count(k)}</em></button>`).join("")}
        </div>
        <div class="finder-main">
          <div class="finder-path"><span class="fp">~/projects</span><span class="fc"></span></div>
          <div class="folders"></div>
        </div>
      </div>`;
    const grid = $(".folders", body);
    const show = (k) => {
      const list = D.projects.map((p, i) => ({ p, i })).filter(({ p }) => k === "all" || p.category === k);
      grid.innerHTML = list.map(({ p, i }) => `
        <button type="button" class="folder" data-proj="${i}" title="${esc(p.title)}">
          ${svg("folder", "#1A2233", CAT_COLOR[p.category], 1.2)}
          <b>${esc(slug(p))}</b><span>${esc(p.tags.slice(0, 2).join(" · "))}</span>
        </button>`).join("");
      $(".fp", body).textContent = k === "all" ? "~/projects" : `~/projects/${CAT[k].toLowerCase().replace(/[^a-z]+/g, "-")}`;
      $(".fc", body).textContent = `${list.length} item${list.length === 1 ? "" : "s"}`;
    };
    show("all");
    $(".side", body).addEventListener("click", (e) => {
      const b = e.target.closest("[data-cat]");
      if (!b) return;
      $$("[data-cat]", body).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      show(b.dataset.cat);
    });
    grid.addEventListener("click", (e) => {
      const f = e.target.closest("[data-proj]");
      if (f) openProject(+f.dataset.proj);
    });
  }

  function openProject(i) {
    const p = D.projects[i];
    openWin("p:" + i, {
      title: `README.md · ${slug(p)}`, w: 560, h: 480,
      x: undefined, y: undefined,
      render(body) {
        body.innerHTML = `
          <article class="proj">
            <span class="chip" style="background:${CAT_COLOR[p.category]}">${esc(CAT[p.category])}</span>
            <h2>${esc(p.title)}</h2>
            <p>${esc(p.desc)}</p>
            <div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
            <div class="btns">
              <a class="btn" href="${repoUrl(p.repo)}" target="_blank" rel="noopener">${svg("github", "#FFFFFF")} View on GitHub ↗</a>
              <button type="button" class="btn ghost" data-q="${esc(p.repo)}">Query in Terminal</button>
            </div>
          </article>`;
        $("[data-q]", body).addEventListener("click", () => runInTerminal(`SELECT * FROM projects WHERE repo = '${p.repo}';`));
        $(".btn svg", body).style.cssText = "width:15px;height:15px";
      }
    });
  }

  function renderSkills(body) {
    const rows = D.skills.flatMap((g) => g.items.map((s) => ({ s, c: g.title })));
    const tones = ["#FFF2CC", "#DDF7EC", "#FFE3EF", "#E4E8FF", "#E6F0FF", "#F1E8FF"];
    const tone = Object.fromEntries(D.skills.map((g, i) => [g.title, tones[i % tones.length]]));
    body.innerHTML = `
      <div class="sheet">
        <div class="sheet-tools">
          <input type="search" placeholder="Filter skills…" aria-label="Filter skills">
          <select aria-label="Category"><option value="">All categories</option>${D.skills.map((g) => `<option>${esc(g.title)}</option>`).join("")}</select>
        </div>
        <div class="sheet-wrap"><table><thead><tr><th scope="col">#</th><th scope="col">skill</th><th scope="col">category</th></tr></thead><tbody></tbody></table></div>
        <div class="sheet-foot"><span class="cnt"></span><span>Click a row to find projects that use it</span></div>
      </div>`;
    const tb = $("tbody", body), q = $("input", body), sel = $("select", body);
    const draw = () => {
      const f = q.value.trim().toLowerCase(), c = sel.value;
      const list = rows.filter((r) => (!c || r.c === c) && (!f || r.s.toLowerCase().includes(f) || r.c.toLowerCase().includes(f)));
      tb.innerHTML = list.map((r, i) => `<tr data-skill="${esc(r.s)}" tabindex="0"><td>${i + 1}</td><td>${esc(r.s)}</td><td><span class="cat" style="background:${tone[r.c]}">${esc(r.c)}</span></td></tr>`).join("");
      $(".cnt", body).textContent = `${list.length} of ${rows.length} rows`;
    };
    draw();
    q.addEventListener("input", draw);
    sel.addEventListener("change", draw);
    const pick = (tr) => runInTerminal(`SELECT title FROM projects WHERE stack LIKE '%${skillTerm(tr.dataset.skill)}%';`);
    tb.addEventListener("click", (e) => { const tr = e.target.closest("tr"); if (tr) pick(tr); });
    tb.addEventListener("keydown", (e) => { if (e.key === "Enter") { const tr = e.target.closest("tr"); if (tr) pick(tr); } });
  }

  function skillTerm(skill) {
    const stack = D.projects.map((p) => p.tags.join(", ").toLowerCase());
    const cands = [skill, skill.split(/\s*[/(]\s*/)[0], (skill.match(/\(([^)]+)\)/) || [])[1]].filter(Boolean).map((s) => s.trim());
    return (cands.find((c) => stack.some((s) => s.includes(c.toLowerCase()))) || cands[0]).replace(/'/g, "");
  }

  function renderResume(body) {
    const file = D.resume.split("/").pop();
    body.innerHTML = `
      <div class="preview">
        <div class="preview-tools">
          <span>${esc(file)}${D.resumeUpdated ? ` · updated ${esc(D.resumeUpdated)}` : ""}</span>
          <a class="btn" href="${esc(D.resume)}" download>Download</a>
          <a class="btn ghost" href="${esc(D.resume)}" target="_blank" rel="noopener">Open PDF ↗</a>
          <a class="btn ghost" href="${esc(D.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>
        </div>
        <div class="preview-page"><img src="${esc(D.resumePreview)}" alt="Preview of ${esc(D.name)}'s résumé" loading="lazy"></div>
      </div>`;
  }

  function renderJourney(body) {
    body.innerHTML = `<div class="log"><ol>${(D.timeline || []).map((t) => `
      <li><time>[${esc(t.date)}]</time><div><b>${esc(t.title)}</b><em>@ ${esc(t.place)}</em><p>${esc(t.text)}</p></div></li>`).join("")}</ol></div>`;
  }

  function renderContact(body) {
    body.innerHTML = `
      <form class="contact" novalidate>
        <h2>Say hello</h2>
        <p>Hiring for a data role, or want to talk about a project? Send a message.</p>
        <label>Name<input name="name" autocomplete="name" required></label>
        <label>Email<input name="email" type="email" autocomplete="email" required></label>
        <label>Message<textarea name="message" required></textarea></label>
        <input class="hp" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="btns" style="margin-top:0">
          <button class="btn" type="submit">Send message</button>
          <a class="btn ghost" href="${esc(D.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>
        </div>
        <p class="status" role="status"></p>
      </form>`;
    const form = $("form", body), st = $(".status", body);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      st.className = "status"; st.textContent = "Sending…";
      const r = await sendContact(form);
      st.className = "status " + (r.ok ? "ok" : "bad"); st.textContent = r.msg;
    });
  }

  /* ---------- terminal ---------- */
  let term = null;
  function renderTerminal(body) {
    body.innerHTML = `
      <div class="term">
        <div class="term-out" aria-live="polite"></div>
        <form class="term-line"><label for="termIn">vanshaj@os:~$</label><input id="termIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Terminal command"></form>
      </div>`;
    const box = $(".term", body), out = $(".term-out", body), input = $("input", body), form = $("form", body);
    const hist = [];
    let h = -1;
    const print = (html, cls = "") => {
      const d = document.createElement(cls === "tbl" ? "pre" : "div");
      if (cls) d.className = cls;
      d.innerHTML = html;
      out.appendChild(d);
      box.scrollTop = box.scrollHeight;
    };
    const run = (raw) => {
      const cmd = raw.trim();
      print(`<span class="ps">vanshaj@os:~$</span> ${esc(cmd)}`);
      if (!cmd) return;
      hist.unshift(cmd); h = -1;
      exec(cmd, print, out);
    };
    form.addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") { if (h < hist.length - 1) input.value = hist[++h]; e.preventDefault(); }
      else if (e.key === "ArrowDown") { h = Math.max(-1, h - 1); input.value = h < 0 ? "" : hist[h]; e.preventDefault(); }
      else if (e.key === "Tab") {
        const v = input.value.trim().toLowerCase();
        const m = v && Object.keys(COMMANDS).filter((c) => c.startsWith(v));
        if (m && m.length === 1) { input.value = m[0] + " "; e.preventDefault(); }
        else if (m && m.length > 1) { print(m.join("   "), "dim"); e.preventDefault(); }
      } else if (e.key === "l" && e.ctrlKey) { out.innerHTML = ""; e.preventDefault(); }
    });
    box.addEventListener("click", () => { if (!window.getSelection().toString()) input.focus(); });
    print(`<b>VanshajOS terminal</b> <span class="dim">(type <code>help</code>, or try a SQL query)</span>`);
    print(`<span class="dim">e.g.</span> <code>SELECT title FROM projects WHERE domain = 'ml_ai';</code>`);
    term = { run, input };
    setTimeout(() => input.focus({ preventScroll: true }), 60);
  }

  function runInTerminal(cmd) {
    openWin("terminal");
    const go = () => { term.input.value = ""; term.run(cmd); };
    term ? go() : setTimeout(go, 50);
  }

  function asciiTable(headers, rows) {
    const cut = (v) => { const s = String(v ?? "NULL"); return s.length > 46 ? s.slice(0, 45) + "…" : s; };
    const cells = [headers.map(cut), ...rows.map((r) => r.map(cut))];
    const w = headers.map((_, i) => Math.max(...cells.map((r) => r[i].length)));
    const line = "+" + w.map((n) => "-".repeat(n + 2)).join("+") + "+";
    const fmt = (r) => "| " + r.map((c, i) => c.padEnd(w[i])).join(" | ") + " |";
    return [line, fmt(cells[0]), line, ...cells.slice(1).map(fmt), line].join("\n");
  }

  const strip = (h) => h.replace(/<[^>]+>/g, "");
  const SQL_START = /^(select|show|describe|desc|hire|drop|delete|insert|update|alter|truncate|create)\b/i;

  const COMMANDS = {
    help: () => [
      "<b>Commands</b>",
      "  <code>whoami</code>        who is this?",
      "  <code>about</code>         the longer version",
      "  <code>ls</code> [projects] list files",
      "  <code>cat</code> &lt;file&gt;    read about_me.txt, skills.csv or journey.log",
      "  <code>open</code> &lt;app&gt;    about, projects, skills, resume, journey, contact",
      "  <code>projects</code>      list projects · <code>project</code> &lt;n&gt; opens one",
      "  <code>skills</code>        skills by domain",
      "  <code>experience</code>    internship details",
      "  <code>neofetch</code>      system info",
      "  <code>linkedin</code> · <code>github</code> · <code>resume</code> · <code>contact</code>",
      "  <code>clear</code>         clear the screen",
      "<b>SQL</b>  any <code>SELECT</code>, <code>SHOW TABLES</code>, <code>DESCRIBE projects</code> …",
      "      tables: projects, skills, experience, education, contact",
      "<span class=\"dim\">Psst: there is a command for recruiters. It starts with 'h' and isn't help.</span>"
    ].join("\n"),
    whoami: () => `<b>${esc(D.name)}</b>\nB.Tech CSE '26 · Jaypee University of Engineering and Technology\nPassionate about <span class="y">data engineering</span>, <span class="p">analytics</span> and <span class="l">data science</span>.`,
    about: () => D.about.map((p) => esc(strip(p))).join("\n\n"),
    ls: (a) => a[0] && /proj/.test(a[0])
      ? D.projects.map((p) => `<span style="color:${CAT_COLOR[p.category]}">${esc(slug(p))}/</span>`).join("\n")
      : `<span class="l">about_me.txt</span>  <span class="y">projects/</span>  <span class="ps">skills.csv</span>  resume.pdf  journey.log  <span class="p">contact.app</span>`,
    cat: (a) => {
      const f = (a[0] || "").toLowerCase();
      if (f.startsWith("about")) return COMMANDS.about();
      if (f.startsWith("skills")) return "skill,category\n" + D.skills.flatMap((g) => g.items.map((s) => `${esc(s)},${esc(g.title)}`)).join("\n");
      if (f.startsWith("journey")) return (D.timeline || []).map((t) => `<span class="y">[${esc(t.date)}]</span> ${esc(t.title)} <span class="dim">@ ${esc(t.place)}</span>`).join("\n");
      if (f.startsWith("resume")) { openWin("resume"); return "resume.pdf is a binary file. Opened it in Preview instead."; }
      return f ? `<span class="err">cat: ${esc(f)}: No such file</span>` : "usage: cat &lt;file&gt;";
    },
    open: (a) => {
      const n = (a[0] || "").toLowerCase().replace(/\.(txt|csv|pdf|log|app)$/, "").replace(/^~?\/?/, "");
      if (APPS[n]) { openWin(n); return `Opening ${esc(APPS[n].label)}…`; }
      const i = D.projects.findIndex((p) => slug(p) === n.replace(/^projects\//, ""));
      if (i >= 0) { openProject(i); return `Opening ${esc(slug(D.projects[i]))}…`; }
      return n ? `<span class="err">open: ${esc(n)}: not found</span>` : "usage: open &lt;app&gt;";
    },
    projects: () => D.projects.map((p, i) => `<span class="dim">${String(i + 1).padStart(2)}</span>  <span style="color:${CAT_COLOR[p.category]}">●</span> ${esc(p.title)} <span class="dim">(${esc(CAT[p.category])})</span>`).join("\n") + `\n<span class="dim">Type</span> <code>project 1</code> <span class="dim">to open one.</span>`,
    project: (a) => {
      const i = parseInt(a[0], 10) - 1;
      if (D.projects[i]) { openProject(i); return `Opening ${esc(D.projects[i].title)}…`; }
      return `usage: project &lt;1-${D.projects.length}&gt;`;
    },
    skills: () => D.skills.map((g) => `<span class="y">${esc(g.title.padEnd(18))}</span> ${esc(g.items.join(", "))}`).join("\n"),
    experience: () => (D.experience || []).map((x) => `<b>${esc(x.role)}</b>, ${esc(x.company)} <span class="dim">(${esc(x.period)})</span>\n${esc(x.highlight)}\n<span class="dim">stack:</span> ${esc(x.stack)}`).join("\n\n"),
    education: () => (D.education || []).map((x) => `<b>${esc(x.degree)}</b>\n${esc(x.institute)} <span class="dim">(${esc(x.period)})</span>`).join("\n"),
    neofetch: () => {
      const art = [" __      __ ", " \\ \\    / / ", "  \\ \\  / /  ", "   \\ \\/ /   ", "    \\__/    "];
      const info = [
        `<b>vanshaj</b>@<b>os</b>`,
        `<span class="y">OS</span>       VanshajOS 2026`,
        `<span class="y">Degree</span>   B.Tech CSE, JUET`,
        `<span class="y">Focus</span>    Data Eng · Analytics · DS`,
        `<span class="y">Projects</span> ${D.projects.length}`,
        `<span class="y">Shell</span>    vsh + SQL`,
        `<span class="y">Status</span>   <span class="ps">open to data roles</span>`
      ];
      return info.map((l, i) => `<span class="ps">${esc((art[i] || "").padEnd(13))}</span>   ${l}`).join("\n");
    },
    resume: () => { openWin("resume"); return "Opening resume.pdf…"; },
    contact: () => { openWin("contact"); return "Opening contact.app…"; },
    linkedin: () => { window.open(D.linkedin, "_blank", "noopener"); return "Opening LinkedIn in a new tab…"; },
    github: () => { window.open(gh, "_blank", "noopener"); return "Opening GitHub in a new tab…"; },
    date: () => esc(new Date().toString()),
    echo: (a) => esc(a.join(" ")),
    sudo: () => `<span class="err">vanshaj is not in the sudoers file. This incident will be reported to the hiring manager.</span>`,
    exit: () => { setTimeout(() => closeWin("terminal"), 150); return "logout"; },
    hire: () => hire(),
    sql: (a) => null
  };

  function hire() {
    setTimeout(() => openWin("contact"), 900);
    return [
      `<span class="y">★ ★ ★  OFFER PIPELINE STARTED  ★ ★ ★</span>`,
      `[<span class="ps">ok</span>] candidate: ${esc(D.name)}`,
      `[<span class="ps">ok</span>] skills check: data engineering, analytics, data science`,
      `[<span class="ps">ok</span>] enthusiasm: very high`,
      `Opening contact.app so you can say hello…`
    ].join("\n");
  }

  function exec(cmd, print, out) {
    if (/^clear$/i.test(cmd)) { out.innerHTML = ""; return; }
    let sql = null;
    if (/^sql\s+/i.test(cmd)) sql = cmd.replace(/^sql\s+/i, "");
    else if (SQL_START.test(cmd) && !/^hire$/i.test(cmd)) sql = cmd;
    if (sql) {
      const engine = window.portfolioSQL;
      if (!engine) return print("SQL engine not loaded.", "err");
      try {
        const r = engine.execute(sql.replace(/^desc\b/i, "DESCRIBE"));
        if (r.kind === "table") {
          if (!r.rows.length) return print("Empty set", "dim");
          print(esc(asciiTable(r.headers, r.rows)), "tbl");
          print(`${r.rows.length} row${r.rows.length === 1 ? "" : "s"} in set`, "dim");
        } else if (r.kind === "hire") print(hire());
        else print(r.html, r.tone === "warn" ? "err" : "");
      } catch (e) {
        print(`ERROR: ${esc(e.message)}`, "err");
      }
      return;
    }
    const [name, ...args] = cmd.split(/\s+/);
    const fn = COMMANDS[name.toLowerCase()];
    if (!fn || name.toLowerCase() === "sql") return print(`<span class="err">command not found: ${esc(name)}</span>. Type <code>help</code>.`);
    const res = fn(args);
    if (res != null) print(res);
  }

  /* ---------- boot ---------- */
  function boot(done) {
    const el = $("#boot");
    const skip = reduce || window.top !== window || sessionStorage.getItem("vsbos-booted");
    if (skip) { el.remove(); return done(); }
    sessionStorage.setItem("vsbos-booted", "1");
    const skills = D.skills.reduce((n, g) => n + g.items.length, 0);
    const lines = [
      "VanshajOS 2026 (data edition)",
      `Mounting ~/projects ............ <span class="ok">${D.projects.length} items</span>`,
      `Loading skills.csv ............. <span class="ok">${skills} rows</span>`,
      "Starting pipeline daemon ....... <span class=\"ok\">ok</span>",
      "Warming up SQL engine .......... <span class=\"ok\">ok</span>",
      "Welcome, visitor."
    ];
    const log = $(".boot-log", el), bar = $(".boot-bar i", el);
    let i = 0, finished = false;
    const finish = () => {
      if (finished) return; finished = true;
      el.classList.add("done");
      setTimeout(() => el.remove(), 600);
      done();
    };
    const t = setInterval(() => {
      if (i < lines.length) { log.innerHTML += (i ? "\n" : "") + lines[i]; bar.style.width = ((i + 1) / lines.length) * 100 + "%"; i++; }
      else { clearInterval(t); setTimeout(finish, 250); }
    }, 230);
    const skipNow = () => { clearInterval(t); finish(); };
    el.addEventListener("click", skipNow, { once: true });
    window.addEventListener("keydown", skipNow, { once: true });
  }

  /* ---------- start ---------- */
  buildDesktop();
  clock();
  pipeWidget();
  boot(() => {
    if (isMobile()) return;
    const b = bounds();
    const left = Math.round($("#icons").getBoundingClientRect().right) + 20;
    openWin("about", { x: Math.max(left, Math.round(b.w * 0.1)), y: 24 });
    if (b.w > 1000 && b.h > 640) {
      const widgets = b.w > 1100 ? 300 : 0;
      openWin("projects", { x: Math.max(left + 200, Math.min(Math.round(b.w * 0.44), b.w - APPS.projects.w - widgets)), y: Math.round(b.h * 0.36) });
    }
  });
})();
