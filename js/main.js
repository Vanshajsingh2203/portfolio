(() => {
  "use strict";
  const D = window.PORTFOLIO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ICONS = {
    github: '<svg viewBox="0 0 24 24"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4.24-8 5-8-5V6l8 5 8-5v2.24z"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
    cap: '<svg viewBox="0 0 24 24"><path d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="m12 17.27 6.18 3.73-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>'
  };
  const LANG_COLORS = {
    Python: "#3572A5", JavaScript: "#f1e05a", HTML: "#e34c26", "Jupyter Notebook": "#DA5B0B", CSS: "#663399",
    TypeScript: "#3178c6", Java: "#b07219", "C++": "#f34b7d", C: "#555555", Shell: "#89e051", SQL: "#e38c00", Other: "#8b83a8"
  };
  const CAT_LABEL = { data: "Data Eng", analytics: "Analytics", ml: "ML / AI", web: "Web" };
  const ghUrl = `https://github.com/${D.github}`;

  /* ---------- Render static content ---------- */
  function socials() {
    const out = [`<a class="social-link" href="${ghUrl}" target="_blank" rel="noopener" aria-label="GitHub">${ICONS.github}</a>`];
    if (D.linkedin) out.push(`<a class="social-link" href="${esc(D.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn">${ICONS.linkedin}</a>`);
    if (D.email) out.push(`<a class="social-link" href="mailto:${esc(D.email)}" aria-label="Email">${ICONS.mail}</a>`);
    return out.join("");
  }

  function render() {
    $("#heroTagline").textContent = D.tagline;
    $("#heroSocial").innerHTML = socials();
    $("#footerSocial").innerHTML = socials();
    $("#year").textContent = new Date().getFullYear();
    $("#avatar").src = D.avatar;

    const resumeBtn = $("#resumeBtn");
    if (D.resume) {
      resumeBtn.href = D.resume;
      $("#resumePaper").href = D.resume;
      $("#resumeView").href = D.resume;
      const dl = $("#resumeDownload");
      dl.href = D.resume;
      dl.setAttribute("download", D.resume.split("/").pop());
      if (D.resumePreview) $("#resumePreview").src = D.resumePreview;
      $("#resumeMeta").textContent = "1 page · PDF" + (D.resumeUpdated ? " · Updated " + D.resumeUpdated : "");
    } else {
      resumeBtn.remove();
      $("#resume")?.remove();
      $$('.nav-links a[href="#resume"]').forEach((a) => a.parentElement.remove());
    }
    const liCard = $("#linkedinCard");
    if (D.linkedin) {
      liCard.href = D.linkedin;
      $("#liLogo").innerHTML = ICONS.linkedin;
      $("small", liCard).textContent = D.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, "").replace(/\/$/, "");
    } else liCard?.remove();

    const words = ["Data Engineering", "Analytics", "Machine Learning", "Python", "SQL", "Power BI", "PySpark", "Azure", "Deep Learning", "FastAPI", "LLMs & RAG"];
    const row = words.map((w) => `<span>${w}<b>✦</b></span>`).join("");
    $("#marquee").innerHTML = row + row;

    $("#aboutText").innerHTML = D.about.map((p) => `<p>${p}</p>`).join("");
    $("#stats").innerHTML = D.stats.map((s) => `
      <div class="stat reveal"><div class="stat-num"><span class="grad count" ${s.id ? `id="${s.id}"` : ""} data-to="${s.value}">0</span>${s.suffix}</div>
      <div class="stat-label">${esc(s.label)}</div></div>`).join("");

    $("#skillsGrid").innerHTML = D.skills.map((s) => `
      <article class="glass skill-card reveal">
        <div class="skill-icon">${s.icon}</div>
        <h3>${esc(s.title)}</h3>
        <div class="chips">${s.items.map((i) => `<span class="chip">${esc(i)}</span>`).join("")}</div>
      </article>`).join("");

    $("#projectsGrid").innerHTML = D.projects.map((p) => `
      <article class="glass project reveal tilt" data-cat="${p.category}" data-repo="${esc(p.repo)}">
        <div class="project-top">
          <div class="project-emoji">${p.emoji}</div>
          <span class="project-cat">${CAT_LABEL[p.category] || ""}</span>
        </div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="chips">${p.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        <div class="project-links">
          <a href="${ghUrl}/${encodeURIComponent(p.repo)}" target="_blank" rel="noopener">${ICONS.github} Code</a>
          ${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener">Live ↗</a>` : ""}
          <span class="project-meta"></span>
        </div>
      </article>`).join("");

    const tl = $("#timeline");
    tl.insertAdjacentHTML("beforeend", D.timeline.map((t) => `
      <div class="t-item reveal"><span class="t-dot"></span>
        <div class="glass t-card">
          <span class="t-date">${esc(t.date)}</span>
          <h3>${esc(t.title)}</h3>
          <div class="t-place">${esc(t.place)}</div>
          <p>${esc(t.text)}</p>
        </div>
      </div>`).join(""));

    const info = [];
    if (D.email) info.push(`<a class="contact-item" href="mailto:${esc(D.email)}"><span class="ci-icon">${ICONS.mail}</span><span><small>Email</small><b>${esc(D.email)}</b></span></a>`);
    info.push(`<a class="contact-item" href="${ghUrl}" target="_blank" rel="noopener"><span class="ci-icon">${ICONS.github}</span><span><small>GitHub</small><b>@${esc(D.github)}</b></span></a>`);
    if (D.linkedin) info.push(`<a class="contact-item" href="${esc(D.linkedin)}" target="_blank" rel="noopener"><span class="ci-icon">${ICONS.linkedin}</span><span><small>LinkedIn</small><b>${esc(D.linkedin.replace(/^https?:\/\/(www\.)?/, ""))}</b></span></a>`);
    info.push(`<div class="contact-item"><span class="ci-icon">${ICONS.cap}</span><span><small>Education</small><b>B.Tech CSE · JUET · 2026</b></span></div>`);
    info.push(`<div class="contact-item"><span class="ci-icon">${ICONS.pin}</span><span><small>Location</small><b>${esc(D.location)}</b></span></div>`);
    $("#contactInfo").innerHTML = info.join("");
  }

  /* ---------- Typing effect ---------- */
  function typing() {
    const el = $("#typed");
    if (reduceMotion) { el.textContent = D.roles[0]; return; }
    let i = 0, j = 0, deleting = false;
    const tick = () => {
      const word = D.roles[i];
      el.textContent = word.slice(0, j);
      if (!deleting && j < word.length) { j++; setTimeout(tick, 85); }
      else if (!deleting) { deleting = true; setTimeout(tick, 1600); }
      else if (j > 0) { j--; setTimeout(tick, 40); }
      else { deleting = false; i = (i + 1) % D.roles.length; setTimeout(tick, 300); }
    };
    tick();
  }

  /* ---------- Hero particle network ---------- */
  function particles() {
    const c = $("#heroCanvas");
    const ctx = c.getContext("2d");
    let w, h, pts = [], mouse = { x: -999, y: -999 }, running = true, raf;
    const colors = ["139,92,246", "34,211,238", "244,114,182"];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(90, Math.floor((w * h) / 16000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 2 + 1, c: colors[Math.floor(Math.random() * 3)]
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const light = document.documentElement.dataset.theme === "light";
      for (const p of pts) {
        if (!reduceMotion) { p.x += p.vx; p.y += p.vy; }
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 120) { p.x += dx / d; p.y += dy / d; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.c},${light ? 0.7 : 0.9})`; ctx.fill();
      }
      for (let a = 0; a < pts.length; a++) {
        for (let b = a + 1; b < pts.length; b++) {
          const d = Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(${pts[a].c},${(1 - d / 130) * (light ? 0.35 : 0.45)})`;
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(pts[b].x, pts[b].y); ctx.stroke();
          }
        }
      }
      if (running && !reduceMotion) raf = requestAnimationFrame(draw);
    };
    resize(); draw();
    window.addEventListener("resize", () => { resize(); if (reduceMotion) draw(); });
    c.parentElement.addEventListener("mousemove", (e) => { const r = c.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    c.parentElement.addEventListener("mouseleave", () => (mouse = { x: -999, y: -999 }));
    new IntersectionObserver(([e]) => {
      const was = running; running = e.isIntersecting;
      if (running && !was && !reduceMotion) { cancelAnimationFrame(raf); draw(); }
    }).observe(c);
  }

  /* ---------- Hero data pipeline animation ---------- */
  function pipeline() {
    const root = $("#pipeline");
    if (!root) return;
    const nodes = $$(".pipe-node", root);
    const medals = $$(".pn-medal i", root);
    const bars = $$(".pn-bars i", root);
    const m = Object.fromEntries($$("[data-metric]", root).map((el) => [el.dataset.metric, el]));
    let files = 0, gb = 0, records = 0, step = 0;
    const fmt = (n) => n.toLocaleString("en-IN");
    const shuffleBars = () => bars.forEach((b) => (b.style.height = 25 + Math.random() * 75 + "%"));

    const tick = () => {
      nodes.forEach((n, i) => n.classList.toggle("active", i === step));
      if (step === 0) { files += 1 + Math.floor(Math.random() * 3); m.files.textContent = files; }
      if (step === 1) m.rate.textContent = fmt(8000 + Math.floor(Math.random() * 6000));
      if (step === 2) medals.forEach((el, i) => setTimeout(() => el.classList.add("on"), i * 220));
      else medals.forEach((el) => el.classList.remove("on"));
      if (step === 3) { gb += 0.1 + Math.random() * 0.3; m.gb.textContent = gb.toFixed(1); }
      if (step === 4) { shuffleBars(); records += 40000 + Math.floor(Math.random() * 25000); m.records.textContent = fmt(records); }
      step = (step + 1) % nodes.length;
    };

    if (reduceMotion) {
      m.files.textContent = "24"; m.rate.textContent = fmt(12480); m.gb.textContent = "3.6"; m.records.textContent = fmt(1284330);
      medals.forEach((el) => el.classList.add("on")); shuffleBars();
      return;
    }
    shuffleBars();
    let timer = null;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !timer) { tick(); timer = setInterval(tick, 850); }
      else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
    }).observe(root);
  }

  /* ---------- Scroll stuff ---------- */
  function scrollFx() {
    const nav = $("#nav"), prog = $("#scrollProgress"), top = $("#toTop"), fill = $("#timelineFill"), tl = $("#timeline");
    const links = $$(".nav-links a[href^='#']");
    const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
    const onScroll = () => {
      const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
      nav.classList.toggle("scrolled", y > 20);
      prog.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
      top.classList.toggle("show", y > 600);
      const r = tl.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (innerHeight * 0.6 - r.top) / r.height));
      fill.style.height = pct * 100 + "%";
      let current = null;
      for (const s of sections) if (s.getBoundingClientRect().top <= innerHeight * 0.35) current = s.id;
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const siblings = [...el.parentElement.children].filter((x) => x.classList.contains("reveal"));
        el.style.transitionDelay = Math.min(siblings.indexOf(el), 6) * 80 + "ms";
        el.classList.add("in");
        io.unobserve(el);
        $$(".count", el).forEach(countUp);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach((el) => io.observe(el));
  }

  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = 1;
    const to = +el.dataset.to;
    if (reduceMotion || !to) { el.textContent = to; return; }
    const start = performance.now(), dur = 1600, from = to > 1000 ? to - 40 : 0;
    const step = (t) => {
      const k = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Nav, theme ---------- */
  function navTheme() {
    const burger = $("#burger"), menu = $("#navLinks");
    const close = () => { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); };
    burger.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    $$("a", menu).forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => e.key === "Escape" && close());

    const root = document.documentElement;
    const saved = localStorage.getItem("theme");
    root.dataset.theme = saved || "dark";
    $("#themeToggle").addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem("theme", root.dataset.theme);
    });
  }

  /* ---------- Filters ---------- */
  function filters() {
    $$(".filter").forEach((btn) => btn.addEventListener("click", () => {
      $$(".filter").forEach((b) => b.classList.toggle("active", b === btn));
      const f = btn.dataset.filter;
      $$(".project").forEach((p) => {
        const show = f === "all" || p.dataset.cat === f;
        p.classList.toggle("hide", !show);
        p.classList.remove("pop");
        if (show) { void p.offsetWidth; p.classList.add("pop", "in"); }
      });
    }));
  }

  /* ---------- Pointer effects: tilt, glow, magnetic ---------- */
  function pointerFx() {
    if (!finePointer || reduceMotion) return;
    const glow = $("#cursorGlow");
    window.addEventListener("mousemove", (e) => { glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; }, { passive: true });

    document.addEventListener("mousemove", (e) => {
      const card = e.target.closest(".skill-card, .project");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });

    $$(".tilt").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
      });
      el.addEventListener("mouseleave", () => (el.style.transform = ""));
    });

    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      el.addEventListener("mouseleave", () => (el.style.transform = ""));
    });
  }

  /* ---------- GitHub live data ---------- */
  async function github() {
    const key = "gh-repos-v1";
    let repos;
    try {
      const cached = JSON.parse(sessionStorage.getItem(key) || "null");
      if (cached && Date.now() - cached.t < 30 * 60 * 1000) repos = cached.d;
      else {
        const res = await fetch(`https://api.github.com/users/${D.github}/repos?per_page=100&sort=updated`);
        if (!res.ok) throw new Error("GitHub API " + res.status);
        repos = (await res.json()).map((r) => ({
          name: r.name, description: r.description, language: r.language, stars: r.stargazers_count,
          forks: r.forks_count, url: r.html_url, updated: r.pushed_at, fork: r.fork, homepage: r.homepage
        }));
        sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: repos }));
      }
    } catch (err) {
      return;
    }

    const statRepos = $("#stat-repos");
    if (statRepos) { statRepos.dataset.to = repos.length; if (statRepos.dataset.done) statRepos.textContent = repos.length; }

    // Enrich featured cards with stars + language
    const byName = Object.fromEntries(repos.map((r) => [r.name.toLowerCase(), r]));
    $$(".project").forEach((card) => {
      const r = byName[card.dataset.repo.toLowerCase()];
      if (!r) return;
      const meta = $(".project-meta", card);
      const bits = [];
      if (r.language) bits.push(`<span><i class="lang-dot" style="background:${LANG_COLORS[r.language] || LANG_COLORS.Other}"></i>${esc(r.language)}</span>`);
      if (r.stars) bits.push(`<span>${ICONS.star} ${r.stars}</span>`);
      meta.innerHTML = bits.join("");
      if (r.homepage && !$(".project-links a + a", card)) {
        $(".project-links a", card).insertAdjacentHTML("afterend", `<a href="${esc(r.homepage)}" target="_blank" rel="noopener">Live ↗</a>`);
      }
    });

  }

  /* ---------- Contact form ---------- */
  function toast(msg, type = "ok") {
    const t = $("#toast");
    t.textContent = msg; t.className = `toast show ${type}`;
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 4500);
  }

  function contact() {
    const form = $("#contactForm"), btn = $("#sendBtn");
    const rules = {
      name: (v) => v.trim().length >= 2 || "Please enter your name.",
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Please enter a valid email.",
      message: (v) => v.trim().length >= 10 || "Message should be at least 10 characters."
    };
    const check = (input) => {
      const rule = rules[input.name];
      if (!rule) return true;
      const res = rule(input.value), field = input.closest(".field");
      field.classList.toggle("invalid", res !== true);
      $(".err", field).textContent = res === true ? "" : res;
      return res === true;
    };
    $$("input, textarea", form).forEach((i) => i.addEventListener("input", () => i.closest(".field")?.classList.contains("invalid") && check(i)));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const inputs = $$("input[name]:not(.hp), textarea", form);
      const ok = inputs.map(check).every(Boolean);
      if (!ok) { toast("Please fix the highlighted fields.", "bad"); return; }
      if (form._gotcha.value) return; // bot

      const data = Object.fromEntries(new FormData(form));
      if (!D.formspreeId) {
        if (D.email) {
          const body = `${data.message}\n\n— ${data.name} (${data.email})`;
          location.href = `mailto:${D.email}?subject=${encodeURIComponent(data.subject || "Hello from your portfolio")}&body=${encodeURIComponent(body)}`;
          toast("Opening your email app…");
        } else {
          toast("The contact form isn't connected yet. Please reach out on GitHub.", "bad");
        }
        return;
      }
      btn.classList.add("sending"); btn.disabled = true;
      try {
        const res = await fetch(`https://formspree.io/f/${D.formspreeId}`, {
          method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, _subject: data.subject || `Portfolio message from ${data.name}` })
        });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        toast("Thanks! Your message was sent. I'll get back to you soon. 🚀");
      } catch {
        toast("Something went wrong. Please try again in a moment.", "bad");
      } finally {
        btn.classList.remove("sending"); btn.disabled = false;
      }
    });
  }

  /* ---------- Boot ---------- */
  // Each step is isolated so one failure can never block the whole page.
  document.body.classList.add("loading");
  setTimeout(() => { const l = $("#loader"); l && l.classList.add("done"); document.body.classList.remove("loading"); }, 3500); // safety
  const safe = (fn) => { try { fn(); } catch (e) { console.error(e); } };
  [navTheme, render, typing, particles, pipeline, filters, scrollFx, pointerFx, contact, github].forEach(safe);
  const done = () => { $("#loader").classList.add("done"); document.body.classList.remove("loading"); };
  if (document.readyState === "complete") setTimeout(done, 300);
  else window.addEventListener("load", () => setTimeout(done, 300));
})();
