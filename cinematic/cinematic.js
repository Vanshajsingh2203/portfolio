/* ===================== Cinematic ===================== */
(() => {
  "use strict";
  const { D, esc, gh, CAT, reduce, sendContact, repoUrl } = window.VSB;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const safe = (fn) => { try { fn(); } catch (e) { console.error(e); } };
  const pad = (n) => String(n).padStart(2, "0");

  const CHAPTERS = [
    ["story", "01 · Story", "Who I am and why data"],
    ["work", "02 · Work", "Pipelines, dashboards, models"],
    ["journey", "03 · Journey", (D.experience && D.experience[0]) ? `${D.experience[0].role}, ${D.experience[0].company}` : "The road so far"],
    ["next", "04 · Next", "Open to data roles"]
  ];

  function render() {
    $("#opPhoto").src = D.avatar.replace(/\.webp$/, ".jpg");
    $("#year").textContent = new Date().getFullYear();
    $("#opChapters").innerHTML = CHAPTERS.map(([id, t, s]) => `<li><a href="#${id}" data-ch="${id}"><span class="bar"></span><b>${esc(t)}</b><span>${esc(s)}</span></a></li>`).join("");

    // 01: scrubbed story text (keeps <b> words highlighted in gold)
    $("#scrub").innerHTML = D.about.map((html) => {
      let bold = false, out = "";
      html.split(/(<b>|<\/b>)/).forEach((part) => {
        if (part === "<b>") { bold = true; return; }
        if (part === "</b>") { bold = false; return; }
        const text = part.replace(/<[^>]+>/g, "");
        out += text.split(/(\s+)/).map((w) => (/^\s+$/.test(w) || !w ? w : `<span class="w${bold ? " hl" : ""}">${esc(w)}</span>`)).join("");
      });
      return `<p>${out}</p>`;
    }).join("");

    $("#credits").innerHTML = D.skills.map((g) => `<dt>${esc(g.title)}</dt><dd>${g.items.map(esc).join("<br>")}</dd>`).join("");

    // 02: the first four projects get full scenes, the rest are "also showing"
    const main = D.projects.slice(0, 4), rest = D.projects.slice(4);
    $("#scenes").innerHTML = main.map((p, i) => `
      <article class="scene rv">
        <div class="scene-no" aria-hidden="true">${pad(i + 1)}</div>
        <div class="scene-body">
          <span class="scene-kick">Scene ${pad(i + 1)} · ${esc(CAT[p.category])}</span>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.desc)}</p>
          <span class="starring">Starring <b>${p.tags.map(esc).join(" · ")}</b></span>
          <a class="src" href="${repoUrl(p.repo)}" target="_blank" rel="noopener">View the source ▸</a>
        </div>
      </article>`).join("");
    $("#also").innerHTML = rest.map((p) => `
      <article class="rv">
        <small>${esc(CAT[p.category])}</small>
        <h4>${esc(p.title)}</h4>
        <p>${esc(p.desc)}</p>
        <a class="src" href="${repoUrl(p.repo)}" target="_blank" rel="noopener">Source ▸</a>
      </article>`).join("");

    // 03: featured internship + film strip
    const x = (D.experience || [])[0];
    $("#feature").innerHTML = x ? `
      <h3 class="rv">${esc(x.role)}<span>${esc(x.company)}</span></h3>
      <div class="rv">
        <blockquote>“${esc(x.highlight)}.”</blockquote>
        <span class="meta"><b>${esc(x.period)}</b><br>${esc(x.stack)}</span>
      </div>` : "";
    $("#strip").innerHTML = (D.timeline || []).map((t, i) => `
      <div class="frame">
        <span class="frame-no">Frame ${pad(i + 1)}</span>
        <time>${esc(t.date)}</time>
        <h4>${esc(t.title)}</h4>
        <span>${esc(t.place)}</span>
        <p>${esc(t.text)}</p>
      </div>`).join("");

    // 04: résumé + contact
    $("#poster").href = D.resume;
    $("#posterImg").src = D.resumePreview;
    const edu = (D.education || [])[0];
    $("#showing").innerHTML = `
      <span class="kicker">Now showing</span>
      <h3>The one-page résumé</h3>
      <ul>
        ${x ? `<li>${esc(x.role)} at ${esc(x.company)}</li>` : ""}
        ${main.slice(0, 3).map((p) => `<li>${esc(p.title)}</li>`).join("")}
        ${edu ? `<li>${esc(edu.degree)}, JUET</li>` : ""}
      </ul>
      <span class="meta">${esc(D.resume.split("/").pop())}${D.resumeUpdated ? ` · updated ${esc(D.resumeUpdated)}` : ""}</span>
      <div class="ctas">
        <a class="btn gold" href="${esc(D.resume)}" download>Download ▾</a>
        <a class="btn line" href="${esc(D.resume)}" target="_blank" rel="noopener">View PDF</a>
      </div>`;
    $("#contactLinks").innerHTML = `
      <a href="${esc(D.linkedin)}" target="_blank" rel="noopener">LinkedIn <span>↗</span></a>
      <a href="${gh}" target="_blank" rel="noopener">GitHub <span>↗</span></a>
      <a href="${esc(D.resume)}" target="_blank" rel="noopener">Résumé <span>↗</span></a>
      ${D.email ? `<a href="mailto:${esc(D.email)}">Email <span>↗</span></a>` : ""}`;

    $$("[data-to-resume]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      $("#poster").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }));
  }

  function intro() {
    const el = $("#intro");
    const ready = () => document.body.classList.add("ready");
    if (reduce || window.top !== window || sessionStorage.getItem("vsb-cine-intro")) { el.remove(); ready(); return; }
    sessionStorage.setItem("vsb-cine-intro", "1");
    document.body.classList.add("intro-on");
    let done = false;
    const end = () => {
      if (done) return; done = true;
      el.classList.add("gone");
      document.body.classList.remove("intro-on");
      ready();
      setTimeout(() => el.remove(), 950);
    };
    const t = setTimeout(end, 3800);
    $("#introSkip").addEventListener("click", () => { clearTimeout(t); end(); });
    window.addEventListener("keydown", (e) => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { clearTimeout(t); end(); } }, { once: true });
  }

  function reveals() {
    const els = [...$$(".card"), ...$$(".rv")];
    if (reduce || window.top !== window || !("IntersectionObserver" in window)) return els.forEach((e) => e.classList.add("in"));
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: 0.2 });
    els.forEach((e) => io.observe(e));
  }

  // scroll-driven: story words, chapter progress, timecode, header
  function scrollFx() {
    const words = $$("#scrub .w"), scrub = $("#scrub");
    const top = $("#top"), tc = $("#tc"), hudCh = $("#hudChapter");
    const navLinks = $$(".chapters a"), opLinks = $$("[data-ch]");
    const sections = CHAPTERS.map(([id]) => document.getElementById(id));
    const RUNTIME = 4 * 60; // a 4-minute "film"
    let lastLit = -1;

    const update = () => {
      const vh = window.innerHeight, y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);

      // words light up as the paragraph passes through the viewport
      if (words.length) {
        const r = scrub.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.1)));
        const lit = Math.round(p * words.length);
        if (lit !== lastLit) {
          words.forEach((w, i) => w.classList.toggle("lit", i < lit));
          lastLit = lit;
        }
      }

      // chapter progress bars + active chapter
      let active = null;
      sections.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.5 - r.top) / r.height));
        navLinks[i].style.setProperty("--p", p.toFixed(3));
        const op = opLinks[i] && $(".bar", opLinks[i]);
        if (op) op.style.setProperty("--p", p.toFixed(3));
        if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) active = i;
      });
      navLinks.forEach((a, i) => a.classList.toggle("active", i === active));
      hudCh.textContent = active == null ? (y < vh * 0.5 ? "Opening" : "End credits") : sections[active].dataset.label;

      // timecode HH:MM:SS:FF at 24 fps
      const secs = (y / max) * RUNTIME;
      const f = Math.floor((secs % 1) * 24);
      tc.textContent = `00:${pad(Math.floor(secs / 60))}:${pad(Math.floor(secs % 60))}:${pad(f)}`;

      top.classList.toggle("solid", y > 40);
    };
    let raf = 0;
    window.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function strip() {
    const s = $("#strip");
    const step = () => Math.min(s.clientWidth * 0.8, 700);
    $("#stripPrev").addEventListener("click", () => s.scrollBy({ left: -step(), behavior: reduce ? "auto" : "smooth" }));
    $("#stripNext").addEventListener("click", () => s.scrollBy({ left: step(), behavior: reduce ? "auto" : "smooth" }));
    s.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { s.scrollBy({ left: 360, behavior: "smooth" }); e.preventDefault(); }
      if (e.key === "ArrowLeft") { s.scrollBy({ left: -360, behavior: "smooth" }); e.preventDefault(); }
    });
    // drag to scroll with a mouse
    let down = false, sx = 0, sl = 0, moved = false;
    s.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; sx = e.clientX; sl = s.scrollLeft;
    });
    s.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4 && !moved) { moved = true; s.classList.add("dragging"); s.setPointerCapture(e.pointerId); }
      if (moved) s.scrollLeft = sl - dx;
    });
    const up = () => { down = false; s.classList.remove("dragging"); };
    s.addEventListener("pointerup", up);
    s.addEventListener("pointercancel", up);
  }

  function contact() {
    const form = $("#contactForm"), st = $("#formStatus");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      st.className = "status"; st.textContent = "Sending…";
      const r = await sendContact(form);
      st.className = "status " + (r.ok ? "ok" : "bad"); st.textContent = r.msg;
    });
  }

  [render, intro, reveals, scrollFx, strip, contact].forEach(safe);
})();
