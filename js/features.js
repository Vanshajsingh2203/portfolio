/* =========================================================
   Signature features:
   1. "Query me": an in-browser SQL console over the portfolio
   2. Skill galaxy: a draggable 3D sphere of skills
   3. Decoding section headings
   4. 30-second recruiter view
   ========================================================= */
(() => {
  "use strict";
  const D = window.PORTFOLIO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toast = (msg, type = "ok") => {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg; t.className = `toast show ${type}`;
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 4000);
  };

  /* ================= 1. SQL console ================= */
  const DOMAIN = { data: "data_engineering", analytics: "analytics", ml: "ml_ai", web: "web" };
  const ghUrl = `https://github.com/${D.github}`;

  const TABLES = {
    projects: {
      cols: ["id", "title", "domain", "stack", "repo"],
      types: ["INT", "VARCHAR", "VARCHAR", "TEXT", "VARCHAR"],
      rows: D.projects.map((p, i) => ({ id: i + 1, title: p.title, domain: DOMAIN[p.category] || p.category, stack: p.tags.join(", "), repo: p.repo }))
    },
    skills: {
      cols: ["skill", "category"],
      types: ["VARCHAR", "VARCHAR"],
      rows: D.skills.flatMap((g) => g.items.map((s) => ({ skill: s, category: g.title })))
    },
    experience: {
      cols: ["role", "company", "period", "stack", "highlight"],
      types: ["VARCHAR", "VARCHAR", "VARCHAR", "TEXT", "TEXT"],
      rows: D.experience || []
    },
    education: {
      cols: ["degree", "institute", "period"],
      types: ["VARCHAR", "VARCHAR", "VARCHAR"],
      rows: D.education || []
    },
    contact: {
      cols: ["channel", "value"],
      types: ["VARCHAR", "VARCHAR"],
      rows: [
        { channel: "github", value: ghUrl },
        ...(D.linkedin ? [{ channel: "linkedin", value: D.linkedin }] : []),
        ...(D.email ? [{ channel: "email", value: D.email }] : []),
        ...(D.resume ? [{ channel: "resume", value: new URL(D.resume, location.href).href }] : [])
      ]
    }
  };

  class SqlError extends Error {}

  function tokenize(sql) {
    const re = /\s*(?:(\d+(?:\.\d+)?)|'((?:[^']|'')*)'|"([^"]*)"|(<=|>=|<>|!=|=|<|>|\*|,|\(|\)|;)|([A-Za-z_][\w.]*))/y;
    const out = [];
    re.lastIndex = 0;
    while (re.lastIndex < sql.length) {
      const start = re.lastIndex;
      if (!sql.slice(start).trim()) break;
      const m = re.exec(sql);
      if (!m) throw new SqlError(`syntax error near '${sql.slice(start).trim().slice(0, 14)}'`);
      if (m[1] !== undefined) out.push({ t: "num", v: +m[1] });
      else if (m[2] !== undefined) out.push({ t: "str", v: m[2].replace(/''/g, "'") });
      else if (m[3] !== undefined) out.push({ t: "str", v: m[3] });
      else if (m[4] !== undefined) out.push({ t: "op", v: m[4] });
      else out.push({ t: "id", v: m[5], u: m[5].toUpperCase() });
    }
    return out;
  }

  function parse(tokens) {
    let i = 0;
    const peek = () => tokens[i];
    const isKw = (k) => peek() && peek().t === "id" && peek().u === k;
    const eatKw = (k) => (isKw(k) ? (i++, true) : false);
    const isOp = (o) => peek() && peek().t === "op" && peek().v === o;
    const eatOp = (o) => (isOp(o) ? (i++, true) : false);
    const fail = (msg) => {
      const t = peek();
      throw new SqlError(`${msg}${t ? ` near '${t.v}'` : " at end of query"}`);
    };
    const needKw = (k) => { if (!eatKw(k)) fail(`expected ${k}`); };
    const ident = (what) => {
      const t = peek();
      if (!t || t.t !== "id") fail(`expected ${what}`);
      i++;
      return t.v;
    };
    const value = () => {
      const t = peek();
      if (!t || (t.t !== "str" && t.t !== "num")) fail("expected a value like 'text' or 42");
      i++;
      return t.v;
    };
    const done = () => { eatOp(";"); if (i < tokens.length) fail("unexpected input"); };

    const parseOr = () => { let l = parseAnd(); while (eatKw("OR")) l = { op: "or", l, r: parseAnd() }; return l; };
    const parseAnd = () => { let l = parseNot(); while (eatKw("AND")) l = { op: "and", l, r: parseNot() }; return l; };
    const parseNot = () => (eatKw("NOT") ? { op: "not", e: parseNot() } : parsePrimary());
    const parsePrimary = () => {
      if (eatOp("(")) { const e = parseOr(); if (!eatOp(")")) fail("expected )"); return e; }
      const col = ident("a column name");
      const neg = eatKw("NOT");
      const wrap = (e) => (neg ? { op: "not", e } : e);
      if (eatKw("LIKE")) return wrap({ op: "like", col, v: value() });
      if (eatKw("IN")) {
        if (!eatOp("(")) fail("expected (");
        const vs = [];
        do vs.push(value()); while (eatOp(","));
        if (!eatOp(")")) fail("expected )");
        return wrap({ op: "in", col, vs });
      }
      if (neg) fail("expected LIKE or IN after NOT");
      const t = peek();
      if (!t || t.t !== "op" || !["=", "!=", "<>", "<", ">", "<=", ">="].includes(t.v)) fail("expected a comparison (=, !=, LIKE, IN …)");
      i++;
      return { op: t.v, col, v: value() };
    };

    if (!tokens.length) fail("empty query");
    if (eatKw("HELP")) { done(); return { type: "help" }; }
    if (eatKw("SHOW")) { needKw("TABLES"); done(); return { type: "show" }; }
    if (eatKw("DESCRIBE") || eatKw("DESC")) { const table = ident("a table name"); done(); return { type: "describe", table }; }
    if (eatKw("HIRE")) { if (peek() && peek().t === "id") i++; done(); return { type: "hire" }; }
    for (const k of ["DROP", "DELETE", "UPDATE", "INSERT", "ALTER", "TRUNCATE", "CREATE", "GRANT"]) if (isKw(k)) return { type: "readonly", kw: k };

    needKw("SELECT");
    const cols = [];
    if (eatOp("*")) cols.push({ star: true });
    else {
      do {
        if (eatKw("COUNT")) {
          if (!eatOp("(")) fail("expected (");
          if (!eatOp("*")) ident("a column name");
          if (!eatOp(")")) fail("expected )");
          cols.push({ count: true, as: eatKw("AS") ? ident("an alias") : "count" });
        } else {
          const name = ident("a column name");
          cols.push({ name, as: eatKw("AS") ? ident("an alias") : name });
        }
      } while (eatOp(","));
    }
    needKw("FROM");
    const table = ident("a table name");
    let where = null, group = null, order = null, limit = null;
    if (eatKw("WHERE")) where = parseOr();
    if (eatKw("GROUP")) { needKw("BY"); group = ident("a column name"); }
    if (eatKw("ORDER")) {
      needKw("BY");
      const col = ident("a column name");
      let desc = false;
      if (eatKw("DESC")) desc = true; else eatKw("ASC");
      order = { col, desc };
    }
    if (eatKw("LIMIT")) { const t = peek(); if (!t || t.t !== "num") fail("expected a number"); i++; limit = t.v; }
    done();
    return { type: "select", cols, table, where, group, order, limit };
  }

  const norm = (v) => (typeof v === "string" ? v.toLowerCase() : v);
  const cmp = (a, b) => { a = norm(a); b = norm(b); return a < b ? -1 : a > b ? 1 : 0; };
  const getTable = (name) => {
    const T = TABLES[String(name).toLowerCase()];
    if (!T) throw new SqlError(`table '${name}' doesn't exist. Try SHOW TABLES;`);
    return T;
  };
  const colKey = (T, col, table) => {
    const key = T.cols.find((k) => k.toLowerCase() === String(col).toLowerCase());
    if (!key) throw new SqlError(`unknown column '${col}' in ${table}. Try DESCRIBE ${table};`);
    return key;
  };

  function test(e, row, T, table) {
    switch (e.op) {
      case "or": return test(e.l, row, T, table) || test(e.r, row, T, table);
      case "and": return test(e.l, row, T, table) && test(e.r, row, T, table);
      case "not": return !test(e.e, row, T, table);
      case "like": {
        const pattern = String(e.v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".");
        return new RegExp(`^${pattern}$`, "is").test(String(row[colKey(T, e.col, table)]));
      }
      case "in": { const v = norm(row[colKey(T, e.col, table)]); return e.vs.some((x) => norm(x) === v); }
      default: {
        const c = cmp(row[colKey(T, e.col, table)], e.v);
        return { "=": c === 0, "!=": c !== 0, "<>": c !== 0, "<": c < 0, ">": c > 0, "<=": c <= 0, ">=": c >= 0 }[e.op];
      }
    }
  }

  function runSelect(q) {
    const T = getTable(q.table);
    const rows = T.rows.filter((r) => !q.where || test(q.where, r, T, q.table));
    let headers, out;
    if (q.group) {
      const gk = colKey(T, q.group, q.table);
      const groups = new Map();
      rows.forEach((r) => groups.set(r[gk], (groups.get(r[gk]) || 0) + 1));
      headers = q.cols.map((c) => {
        if (c.star) throw new SqlError("SELECT * can't be used with GROUP BY");
        if (!c.count && colKey(T, c.name, q.table) !== gk) throw new SqlError(`'${c.name}' must appear in GROUP BY`);
        return c.as;
      });
      out = [...groups].map(([k, n]) => q.cols.map((c) => (c.count ? n : k)));
    } else if (q.cols.some((c) => c.count)) {
      if (q.cols.some((c) => !c.count)) throw new SqlError("mixing COUNT(*) with columns needs GROUP BY");
      headers = q.cols.map((c) => c.as);
      out = [q.cols.map(() => rows.length)];
    } else if (q.cols[0].star) {
      headers = T.cols;
      out = rows.map((r) => T.cols.map((c) => r[c]));
    } else {
      const keys = q.cols.map((c) => colKey(T, c.name, q.table));
      headers = q.cols.map((c) => c.as);
      out = rows.map((r) => keys.map((k) => r[k]));
    }
    if (q.order) {
      const idx = headers.findIndex((h) => h.toLowerCase() === q.order.col.toLowerCase());
      if (idx === -1) throw new SqlError(`ORDER BY '${q.order.col}' must be one of the selected columns`);
      out.sort((a, b) => cmp(a[idx], b[idx]) * (q.order.desc ? -1 : 1));
    }
    if (q.limit != null) out = out.slice(0, q.limit);
    return { headers, rows: out };
  }

  function execute(sql) {
    const q = parse(tokenize(sql));
    switch (q.type) {
      case "help":
        return { kind: "msg", html: "Tables: <b>projects</b>, <b>skills</b>, <b>experience</b>, <b>education</b>, <b>contact</b>.<br>Supports <code>SELECT … FROM … WHERE … (=, !=, &lt;, &gt;, LIKE, IN, AND, OR, NOT) GROUP BY … ORDER BY … LIMIT …</code>, <code>COUNT(*)</code>, <code>SHOW TABLES</code>, <code>DESCRIBE table</code>.<br>There may also be a hidden command. Hint: it starts with <code>HIRE</code>." };
      case "show":
        return { kind: "table", headers: ["table", "rows"], rows: Object.entries(TABLES).map(([k, T]) => [k, T.rows.length]) };
      case "describe": {
        const T = getTable(q.table);
        return { kind: "table", headers: ["column", "type"], rows: T.cols.map((c, i) => [c, T.types[i]]) };
      }
      case "readonly":
        return { kind: "msg", tone: "warn", html: `ERROR 1142: ${q.kw} denied. This database is read-only, but nice try. 😄` };
      case "hire":
        return { kind: "hire" };
      default:
        return { kind: "table", ...runSelect(q) };
    }
  }

  // --- syntax highlighting for the editor ---
  function highlight(sql) {
    return esc(sql)
      .replace(/(&#39;(?:[^&]|&(?!#39;))*?&#39;)|((?<![#\w])\d+(?:\.\d+)?\b)|\b(SELECT|FROM|WHERE|AND|OR|NOT|LIKE|IN|GROUP|BY|ORDER|ASC|DESC|LIMIT|AS|COUNT|SHOW|TABLES|DESCRIBE|HIRE|HELP)\b/gi,
        (m, str, num, kw) => (str ? `<span class="hl-s">${str}</span>` : num ? `<span class="hl-n">${num}</span>` : `<span class="hl-k">${kw}</span>`)) + "\n";
  }

  function sqlConsole() {
    const form = $("#sqlForm");
    if (!form) return;
    const input = $("#sqlInput"), hl = $("#sqlHl"), out = $("#sqlOutput"), presets = $("#sqlPresets");
    const history = [];
    let hIdx = -1, typing = null;

    const sync = () => { hl.innerHTML = highlight(input.value); hl.scrollTop = input.scrollTop; hl.scrollLeft = input.scrollLeft; };
    input.addEventListener("input", sync);
    input.addEventListener("scroll", sync);

    const PRESETS = [
      ["Data engineering projects", "SELECT title, stack FROM projects WHERE domain = 'data_engineering';"],
      ["Projects per domain", "SELECT domain, COUNT(*) AS projects FROM projects GROUP BY domain ORDER BY projects DESC;"],
      ["Anything with Python", "SELECT title, domain FROM projects WHERE stack LIKE '%Python%' OR title LIKE '%Python%';"],
      ["GenAI skills", "SELECT skill FROM skills WHERE category = 'GenAI';"],
      ["Experience", "SELECT role, company, period, highlight FROM experience;"],
      ["How to reach me", "SELECT * FROM contact;"],
      ["Show tables", "SHOW TABLES;"],
      ["🤝 HIRE vanshaj", "HIRE vanshaj;"]
    ];
    presets.innerHTML = PRESETS.map(([label, q], i) => `<button type="button" class="sql-chip${i === PRESETS.length - 1 ? " sql-chip-hire" : ""}" data-q="${esc(q)}">${esc(label)}</button>`).join("");

    const render = (sql) => {
      const t0 = performance.now();
      let res;
      try { res = execute(sql); } catch (e) {
        if (!(e instanceof SqlError)) console.error(e);
        out.innerHTML = `<div class="sql-err">ERROR: ${esc(e.message)}</div>`;
        return;
      }
      const ms = (performance.now() - t0).toFixed(2);
      if (res.kind === "msg") { out.innerHTML = `<div class="sql-msg ${res.tone || ""}">${res.html}</div>`; return; }
      if (res.kind === "hire") { hire(); return; }
      if (!res.rows.length) { out.innerHTML = `<div class="sql-msg">Empty set (${ms} ms). Try a broader query, e.g. <code>WHERE stack LIKE '%SQL%'</code>.</div>`; return; }
      out.innerHTML = `<div class="sql-table-wrap"><table class="sql-table"><thead><tr>${res.headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${res.rows
        .map((r, i) => `<tr style="--i:${i}">${r.map((c) => {
          const s = String(c);
          return `<td>${/^https?:\/\//.test(s) ? `<a href="${esc(s)}" target="_blank" rel="noopener">${esc(s.replace(/^https?:\/\/(www\.)?/, ""))}</a>` : esc(s)}</td>`;
        }).join("")}</tr>`).join("")}</tbody></table></div><div class="sql-meta">${res.rows.length} row${res.rows.length === 1 ? "" : "s"} in set (${ms} ms)</div>`;
    };

    const hire = () => {
      const links = [
        D.resume && `<a class="btn btn-primary btn-sm" href="${esc(D.resume)}" download>Download résumé ↓</a>`,
        D.linkedin && `<a class="btn btn-ghost btn-sm" href="${esc(D.linkedin)}" target="_blank" rel="noopener">Message on LinkedIn ↗</a>`,
        `<a class="btn btn-ghost btn-sm" href="#contact">Send a message →</a>`
      ].filter(Boolean).join("");
      out.innerHTML = `<div class="sql-hire"><div class="sql-hire-title">Query OK, 1 offer pending ✨</div><p>Excellent choice. Vanshaj is ready to turn your data into decisions. Let's make it official:</p><div class="sql-hire-actions">${links}</div></div>`;
      confetti();
    };

    const run = (sql) => {
      sql = sql.trim();
      if (!sql) return;
      if (history[0] !== sql) history.unshift(sql);
      hIdx = -1;
      render(sql);
    };

    const typeAndRun = (sql) => {
      clearInterval(typing);
      if (reduceMotion) { input.value = sql; sync(); run(sql); return; }
      input.value = ""; let k = 0;
      typing = setInterval(() => {
        k += 2;
        input.value = sql.slice(0, k); sync();
        if (k >= sql.length) { clearInterval(typing); run(sql); }
      }, 14);
    };
    window.portfolioQuery = (sql, scroll = true) => {
      if (scroll) $("#query").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      setTimeout(() => typeAndRun(sql), scroll && !reduceMotion ? 450 : 0);
    };

    presets.addEventListener("click", (e) => {
      const b = e.target.closest(".sql-chip");
      if (b) typeAndRun(b.dataset.q);
    });
    form.addEventListener("submit", (e) => { e.preventDefault(); clearInterval(typing); run(input.value); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); return; }
      const onFirstLine = !input.value.slice(0, input.selectionStart).includes("\n");
      if (e.key === "ArrowUp" && onFirstLine && history.length) {
        e.preventDefault(); hIdx = Math.min(hIdx + 1, history.length - 1); input.value = history[hIdx]; sync();
      } else if (e.key === "ArrowDown" && hIdx >= 0) {
        e.preventDefault(); hIdx -= 1; input.value = hIdx >= 0 ? history[hIdx] : ""; sync();
      }
    });

    // Ctrl/Cmd + K: jump to the console from anywhere
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        $("#query").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
        setTimeout(() => input.focus({ preventScroll: true }), reduceMotion ? 0 : 400);
      }
    });

    // Show a first result so the section never looks empty
    input.value = PRESETS[1][1];
    sync();
    run(input.value);
    history.length = 0;

    // Skill chips in the Skills section query the console too
    $("#skillsGrid")?.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (chip) window.portfolioQuery(queryForSkill(chip.textContent.trim()));
    });
  }

  function queryForSkill(skill) {
    const matches = (k) => TABLES.projects.rows.some((p) => p.stack.toLowerCase().includes(k.toLowerCase()) || p.title.toLowerCase().includes(k.toLowerCase()));
    // Prefer the full name ("Power BI"); fall back to its longest word ("TensorFlow / Keras" -> "TensorFlow")
    const words = skill.split(/[\s/&()]+/).filter((w) => w.length > 2).sort((a, b) => b.length - a.length);
    const key = matches(skill) ? skill : words.find(matches) || skill;
    const s = key.replace(/'/g, "''");
    const hit = matches(key);
    return hit
      ? `SELECT title, stack FROM projects WHERE stack LIKE '%${s}%' OR title LIKE '%${s}%';`
      : `SELECT skill, category FROM skills WHERE skill LIKE '%${s}%';`;
  }

  /* ---- confetti for the hidden HIRE command ---- */
  function confetti() {
    if (reduceMotion) return;
    const c = document.createElement("canvas");
    c.className = "confetti";
    document.body.appendChild(c);
    const ctx = c.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.scale(dpr, dpr);
    const colors = ["#8b5cf6", "#22d3ee", "#f472b6", "#a3e635", "#fbbf24"];
    const parts = Array.from({ length: 170 }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight * 0.55,
      vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 17 - 6,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      c: colors[(Math.random() * colors.length) | 0]
    }));
    const t0 = performance.now();
    const frame = (t) => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of parts) {
        p.vy += 0.42; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      }
      if (t - t0 < 3200) requestAnimationFrame(frame); else c.remove();
    };
    requestAnimationFrame(frame);
  }

  /* ================= 2. Skill galaxy ================= */
  function galaxy() {
    const box = $("#galaxy");
    if (!box) return;
    const COLORS = ["#a78bfa", "#22d3ee", "#f472b6", "#a3e635", "#fbbf24", "#60a5fa"];
    const items = D.skills.flatMap((g, gi) => g.items.map((s) => ({ s, cat: g.title, color: COLORS[gi % COLORS.length] })));
    const legend = $("#galaxyLegend");
    if (legend) legend.innerHTML = D.skills.map((g, gi) => `<span><i style="background:${COLORS[gi % COLORS.length]}"></i>${esc(g.title)}</span>`).join("");

    const n = items.length;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const pts = items.map((it, i) => {
      const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
      const el = document.createElement("span");
      el.className = "g-skill";
      el.textContent = it.s;
      el.style.color = it.color;
      el.title = `${it.s} · ${it.cat}. Click to query`;
      box.appendChild(el);
      return { x: Math.cos(th) * r, y, z: Math.sin(th) * r, el, it };
    });

    let ax = 0.0016, ay = 0.0032, rotX = 0, rotY = 0, dragging = false, last = null, visible = false, raf = 0, hovered = false;
    const place = () => {
      const w = box.clientWidth, h = box.clientHeight;
      const Rx = Math.min(w * 0.44, w / 2 - 60);
      const Ry = Math.min(h / 2 - 26, Math.max(Rx * 0.86, h * 0.4));
      const cx = w / 2, cy = h / 2;
      const sx = Math.sin(rotX), cxr = Math.cos(rotX), sy = Math.sin(rotY), cyr = Math.cos(rotY);
      for (const p of pts) {
        if (!p.hw) p.hw = p.el.offsetWidth / 2;
        const x1 = p.x * cyr - p.z * sy, z1 = p.x * sy + p.z * cyr;
        const y2 = p.y * cxr - z1 * sx, z2 = p.y * sx + z1 * cxr;
        const scale = 0.55 + (z2 + 1) * 0.35;
        const half = p.hw * scale + 4;
        const x = Math.max(half, Math.min(w - half, cx + x1 * Rx));
        p.el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${(cy + y2 * Ry).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        p.el.style.opacity = (0.25 + (z2 + 1) * 0.375).toFixed(2);
        p.el.style.zIndex = Math.round((z2 + 1) * 100);
      }
    };
    const loop = () => {
      if (!dragging && !hovered) { rotX += ax; rotY += ay; ax += (0.0016 - ax) * 0.02; ay += (0.0032 - ay) * 0.02; }
      place();
      if (visible && !reduceMotion) raf = requestAnimationFrame(loop);
    };
    place();
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduceMotion) raf = requestAnimationFrame(loop);
    }).observe(box);
    window.addEventListener("resize", () => { pts.forEach((p) => (p.hw = 0)); place(); });
    document.fonts?.ready.then(() => { pts.forEach((p) => (p.hw = 0)); place(); });

    box.addEventListener("pointerdown", (e) => {
      if (e.target.classList.contains("g-skill")) return;
      dragging = true; last = { x: e.clientX, y: e.clientY, t: performance.now() };
      box.setPointerCapture(e.pointerId); box.classList.add("grabbing");
    });
    box.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - last.x, dy = e.clientY - last.y;
      rotY += dx * 0.008; rotX += dy * 0.008;
      ay = dx * 0.0015; ax = dy * 0.0015;
      last = { x: e.clientX, y: e.clientY };
      if (reduceMotion) place();
    });
    const end = () => { dragging = false; box.classList.remove("grabbing"); };
    box.addEventListener("pointerup", end);
    box.addEventListener("pointercancel", end);
    box.addEventListener("pointerover", (e) => { if (e.target.classList.contains("g-skill")) hovered = true; });
    box.addEventListener("pointerout", (e) => { if (e.target.classList.contains("g-skill")) hovered = false; });
    box.addEventListener("click", (e) => {
      const el = e.target.closest(".g-skill");
      if (el && window.portfolioQuery) window.portfolioQuery(queryForSkill(el.textContent));
    });
  }

  /* ================= 3. Decoding headings ================= */
  function decodeHeadings() {
    if (reduceMotion) return;
    const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}#$%&*+=";
    const scramble = (h) => {
      const nodes = [];
      const walk = (n) => n.nodeType === 3 ? n.textContent.trim() && nodes.push(n) : n.childNodes.forEach(walk);
      walk(h);
      const originals = nodes.map((n) => n.textContent);
      const total = originals.reduce((a, s) => a + s.length, 0);
      const t0 = performance.now(), dur = 900;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        let shown = Math.floor(k * total);
        nodes.forEach((n, i) => {
          const s = originals[i];
          const keep = Math.max(0, Math.min(s.length, shown));
          shown -= s.length;
          n.textContent = s.slice(0, keep) + s.slice(keep).replace(/\S/g, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]);
        });
        if (k < 1) requestAnimationFrame(step);
        else nodes.forEach((n, i) => (n.textContent = originals[i]));
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { scramble(e.target); io.unobserve(e.target); }
    }), { threshold: 0.6 });
    $$(".section-head h2").forEach((h) => io.observe(h));
  }

  /* ================= 4. 30-second recruiter view ================= */
  function recruiterView() {
    const btn = $("#rvOpen"), back = $("#rv");
    if (!btn || !back) return;
    const top = D.projects.slice(0, 3);
    const exp = (D.experience || [])[0];
    const edu = (D.education || [])[0];
    const stack = ["Python", "SQL", "PySpark", "Azure Data Factory", "Databricks", "Synapse", "Power BI", "FastAPI", "LangChain"];
    $("#rvBody").innerHTML = `
      <div class="rv-grid">
        ${edu ? `<div class="rv-fact"><small>Education</small><b>${esc(edu.degree)}</b><span>${esc(edu.institute)} · ${esc(edu.period)}</span></div>` : ""}
        ${exp ? `<div class="rv-fact"><small>Experience</small><b>${esc(exp.role)}, ${esc(exp.company)}</b><span>${esc(exp.period)} · ${esc(exp.highlight)}</span></div>` : ""}
        <div class="rv-fact rv-wide"><small>Top projects</small>${top.map((p) => `<div class="rv-proj"><b>${esc(p.title)}</b><span>${esc(p.tags.slice(0, 4).join(" · "))}</span></div>`).join("")}</div>
        <div class="rv-fact rv-wide"><small>Core stack</small><div class="chips">${stack.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div></div>
        <div class="rv-fact rv-wide"><small>Looking for</small><b>${esc(D.lookingFor || "")}</b></div>
      </div>`;
    const actions = $("#rvActions");
    actions.innerHTML = [
      D.resume && `<a class="btn btn-primary btn-sm" href="${esc(D.resume)}" download>Résumé ↓</a>`,
      D.linkedin && `<a class="btn btn-ghost btn-sm" href="${esc(D.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>`,
      `<a class="btn btn-ghost btn-sm" href="https://github.com/${esc(D.github)}" target="_blank" rel="noopener">GitHub ↗</a>`,
      `<button class="btn btn-ghost btn-sm" type="button" id="rvCopy">Copy link</button>`
    ].filter(Boolean).join("");

    const ring = $("#rvRing"), secs = $("#rvSecs");
    let timer = null, lastFocus = null;
    const open = () => {
      lastFocus = document.activeElement;
      back.hidden = false;
      requestAnimationFrame(() => back.classList.add("open"));
      document.body.classList.add("rv-lock");
      $("#rvClose").focus();
      let left = 30;
      secs.textContent = left;
      ring.style.transition = "none"; ring.style.strokeDashoffset = "0";
      requestAnimationFrame(() => requestAnimationFrame(() => {
        ring.style.transition = reduceMotion ? "none" : "stroke-dashoffset 30s linear";
        ring.style.strokeDashoffset = reduceMotion ? "0" : "283";
      }));
      clearInterval(timer);
      timer = setInterval(() => {
        left -= 1;
        secs.textContent = left > 0 ? left : "✓";
        if (left <= 0) clearInterval(timer);
      }, 1000);
    };
    const close = () => {
      back.classList.remove("open");
      document.body.classList.remove("rv-lock");
      clearInterval(timer);
      setTimeout(() => (back.hidden = true), 250);
      lastFocus?.focus?.();
    };
    btn.addEventListener("click", open);
    const compact = () => btn.classList.toggle("compact", window.scrollY > window.innerHeight * 0.6);
    window.addEventListener("scroll", compact, { passive: true });
    compact();
    btn.setAttribute("aria-label", "Open the 30-second recruiter view");
    $("#rvClose").addEventListener("click", close);
    back.addEventListener("click", (e) => { if (e.target === back) close(); });
    document.addEventListener("keydown", (e) => {
      if (back.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const f = $$("a, button", back).filter((x) => x.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    back.addEventListener("click", async (e) => {
      if (e.target.id !== "rvCopy") return;
      try { await navigator.clipboard.writeText(location.origin + location.pathname); toast("Portfolio link copied 📋"); }
      catch { toast("Couldn't copy. The link is " + location.origin, "bad"); }
    });
  }

  // Shared with the alternate designs (/os terminal uses it)
  window.portfolioSQL = { execute, highlight, SqlError };

  /* ================= Boot ================= */
  const safe = (fn) => { try { fn(); } catch (e) { console.error(e); } };
  [sqlConsole, galaxy, decodeHeadings, recruiterView].forEach(safe);

  console.log(
    "%cHey, fellow developer 👋%c\nThis portfolio has a SQL console: press Ctrl+K and try  HIRE vanshaj;",
    "font: 700 16px system-ui; color: #a78bfa", "font: 13px system-ui; color: #22d3ee"
  );
})();
