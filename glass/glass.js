/* ===================== Spatial Glass ===================== */
(() => {
  "use strict";
  const { D, esc, gh, CAT, reduce, sendContact, repoUrl } = window.VSB;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const safe = (fn) => { try { fn(); } catch (e) { console.error(e); } };

  const CAT_COLOR = { data: "#FFD58A", analytics: "#7CF2C9", ml: "#FFB3D1", web: "#B9A6FF" };
  const ICONS = {
    gh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    li: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5M9 13h8M9 17h6"/></svg>'
  };
  // simple line icons for the six skill groups (in data.js order)
  const SKILL_ICONS = [
    '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="1.5"/><circle cx="16" cy="12" r="1.5"/><circle cx="10" cy="18" r="1.5"/>',
    '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3"/>',
    '<path d="M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z"/>',
    '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    '<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 7h.01M7 17h.01"/>'
  ];
  const ico = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

  function render() {
    const exp = (D.experience || [])[0], edu = (D.education || [])[0];
    $("#heroPhoto").src = D.avatar;
    $("#aboutPhoto").src = D.avatar.replace(/\.webp$/, ".jpg");
    $("#heroLinkedin").href = D.linkedin;
    $("#heroGithub").href = gh;
    $("#year").textContent = new Date().getFullYear();

    $("#heroExp").innerHTML = exp ? `
      <span class="kicker">Experience</span>
      <div class="exp-title">${esc(exp.role)}, ${esc(exp.company)}</div>
      <p class="exp-text">${esc(exp.period)}. ${esc(exp.highlight)}.</p>` : "";

    const featured = [2, 1, 3].map((i) => ({ p: D.projects[i], i })).filter((x) => x.p);
    $("#heroRow").innerHTML = featured.map(({ p, i }) => `
      <button type="button" class="glass panel mini-card tilt reveal" data-proj="${i}">
        <b>${esc(p.title.replace(/ &.*| \(.*\)|:.*$/, ""))}</b><span>${esc(p.tags.slice(0, 3).join(" · "))}</span>
      </button>`).join("");

    $("#aboutText").innerHTML = D.about.map((p) => `<p>${p}</p>`).join("") + `
      <div class="facts">
        ${edu ? `<div class="fact"><small>Education</small><b>B.Tech CSE</b>, JUET Guna · ${esc(edu.period)}</div>` : ""}
        <div class="fact"><small>Looking for</small>${esc(D.lookingFor || "")}</div>
      </div>`;

    // projects
    const cats = [["all", "All"], ...Object.entries(CAT)];
    const filters = $("#filters");
    filters.insertAdjacentHTML("beforeend", cats.map(([k, v], i) => `<button type="button" data-f="${k}" aria-pressed="${i === 0}">${esc(v)}</button>`).join(""));
    $("#projGrid").innerHTML = D.projects.map((p, i) => `
      <article class="glass proj panel tilt reveal" data-cat="${p.category}">
        <div class="proj-top">
          <span class="cat" style="background:${CAT_COLOR[p.category]}">${esc(CAT[p.category])}</span>
          <a class="gh-link" href="${repoUrl(p.repo)}" target="_blank" rel="noopener" aria-label="${esc(p.title)} on GitHub">${ICONS.gh}</a>
        </div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        <div class="proj-actions"><button type="button" class="btn" data-proj="${i}">Read more</button></div>
      </article>`).join("");

    // skills
    $("#skillGrid").innerHTML = D.skills.map((g, i) => `
      <div class="glass panel skill tilt reveal">
        <div class="skill-head"><span class="skill-ico">${ico(SKILL_ICONS[i % SKILL_ICONS.length])}</span><h3>${esc(g.title)}</h3></div>
        <div class="chips">${g.items.map((s) => `<span>${esc(s)}</span>`).join("")}</div>
      </div>`).join("");

    // journey
    $("#journeyList").innerHTML = (D.timeline || []).map((t) => `
      <li><div class="glass panel reveal">
        <span class="j-date">${esc(t.date)}</span>
        <h3>${esc(t.title)}</h3>
        <span class="j-place">${esc(t.place)}</span>
        <p>${esc(t.text)}</p>
      </div></li>`).join("");

    // résumé
    $("#resumePaper").href = D.resume;
    $("#resumeImg").src = D.resumePreview;
    $("#resumeInfo").innerHTML = `
      <h3>Inside the résumé</h3>
      <ul>
        ${exp ? `<li>${esc(exp.role)} at ${esc(exp.company)} (${esc(exp.period)})</li>` : ""}
        ${D.projects.slice(0, 4).map((p) => `<li>${esc(p.title)}</li>`).join("")}
        ${edu ? `<li>${esc(edu.degree)}, JUET</li>` : ""}
      </ul>
      <span class="resume-meta">${esc(D.resume.split("/").pop())}${D.resumeUpdated ? ` · updated ${esc(D.resumeUpdated)}` : ""}</span>
      <div class="ctas">
        <a class="btn solid" href="${esc(D.resume)}" download>Download PDF</a>
        <a class="btn" href="${esc(D.resume)}" target="_blank" rel="noopener">View</a>
        <a class="btn icon-btn" href="${esc(D.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn">${ICONS.li}</a>
      </div>`;

    // contact links
    $("#contactLinks").innerHTML = `
      <p>Hiring for a data role, or want to talk about a project? The fastest way to reach me is LinkedIn.</p>
      <a class="link-row" href="${esc(D.linkedin)}" target="_blank" rel="noopener">${ICONS.li}<div><b>LinkedIn</b><span>Connect or message me</span></div></a>
      <a class="link-row" href="${gh}" target="_blank" rel="noopener">${ICONS.gh}<div><b>GitHub</b><span>@${esc(D.github)}</span></div></a>
      <a class="link-row" href="${esc(D.resume)}" target="_blank" rel="noopener">${ICONS.doc}<div><b>Résumé</b><span>One-page PDF</span></div></a>
      ${D.email ? `<a class="link-row" href="mailto:${esc(D.email)}">${ICONS.doc}<div><b>Email</b><span>${esc(D.email)}</span></div></a>` : ""}`;
  }

  /* ---------- sliding indicators ---------- */
  function moveInd(ind, target) {
    if (!target) return;
    ind.style.width = target.offsetWidth + "px";
    ind.style.transform = `translateX(${target.offsetLeft}px)`;
  }

  function nav() {
    const navEl = $("#nav"), ind = $(".pill-ind", navEl), links = $$("a", navEl);
    const set = (id) => {
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
      const a = links.find((l) => l.classList.contains("active"));
      moveInd(ind, a);
      if (a && navEl.scrollWidth > navEl.clientWidth) navEl.scrollTo({ left: a.offsetLeft - 40, behavior: reduce ? "auto" : "smooth" });
    };
    const ids = links.map((a) => a.getAttribute("href").slice(1));
    const pick = () => {
      const y = window.innerHeight * 0.35;
      let cur = ids[0];
      ids.forEach((id) => { const s = document.getElementById(id); if (s && s.getBoundingClientRect().top <= y) cur = id; });
      set(cur);
    };
    let raf = 0;
    window.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(pick); }, { passive: true });
    window.addEventListener("resize", pick);
    document.fonts && document.fonts.ready.then(pick);
    pick();
  }

  function filters() {
    const box = $("#filters"), ind = $(".seg-ind", box);
    const first = $("button", box);
    moveInd(ind, first);
    document.fonts && document.fonts.ready.then(() => moveInd(ind, $('button[aria-pressed="true"]', box)));
    window.addEventListener("resize", () => moveInd(ind, $('button[aria-pressed="true"]', box)));
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-f]");
      if (!b) return;
      $$("button", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      moveInd(ind, b);
      const f = b.dataset.f;
      $$("#projGrid .proj").forEach((card) => {
        const show = f === "all" || card.dataset.cat === f;
        card.classList.toggle("hide", !show);
        if (show && !reduce) card.animate([{ opacity: 0, transform: "translateY(16px) scale(0.98)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
      });
    });
  }

  /* ---------- depth: tilt + specular ---------- */
  function depth() {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    document.addEventListener("pointermove", (e) => {
      const panel = e.target.closest && e.target.closest(".panel");
      if (!panel) return;
      const r = panel.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      panel.style.setProperty("--mx", px * 100 + "%");
      panel.style.setProperty("--my", py * 100 + "%");
      if (fine && !reduce && panel.classList.contains("tilt")) {
        const max = r.width > 600 ? 3 : 6;
        panel.style.transform = `perspective(1000px) rotateX(${((0.5 - py) * max).toFixed(2)}deg) rotateY(${((px - 0.5) * max).toFixed(2)}deg) translateZ(0)`;
      }
    }, { passive: true });
    document.addEventListener("pointerout", (e) => {
      const panel = e.target.closest && e.target.closest(".tilt");
      if (panel && !panel.contains(e.relatedTarget)) panel.style.transform = "";
    });

    // background parallax: the photo drifts against the pointer
    if (fine && !reduce) {
      const photo = $(".scene-photo");
      window.addEventListener("pointermove", (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * -24, y = (e.clientY / window.innerHeight - 0.5) * -24;
        photo.style.transform = `scale(1.05) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }, { passive: true });
    }
  }

  function rotator() {
    const el = $("#rotator"), roles = D.roles || [];
    if (!el || roles.length < 2 || reduce) return;
    let i = 0;
    setInterval(() => {
      el.classList.add("out");
      setTimeout(() => { i = (i + 1) % roles.length; el.textContent = roles[i]; el.classList.remove("out"); }, 350);
    }, 2600);
  }

  function pipeline() {
    const stages = $$(".pipe-track .stage"), count = $("#pipeCount");
    let i = 0, n = 0;
    const step = () => {
      stages.forEach((s, k) => s.classList.toggle("on", k === i));
      i = (i + 1) % stages.length;
      n += 1500 + Math.floor(Math.random() * 1100);
      count.textContent = n.toLocaleString();
    };
    step();
    if (!reduce) setInterval(step, 1000);
  }

  function reveal() {
    const els = $$(".reveal");
    if (reduce || window.top !== window || !("IntersectionObserver" in window)) return els.forEach((e) => e.classList.add("in"));
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach((e, i) => { e.style.transitionDelay = (i % 3) * 70 + "ms"; io.observe(e); });
  }

  function modal() {
    const dlg = $("#modal"), body = $("#modalBody");
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-proj]");
      if (!t) return;
      const p = D.projects[+t.dataset.proj];
      body.innerHTML = `
        <span class="cat" style="background:${CAT_COLOR[p.category]}">${esc(CAT[p.category])}</span>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="tags">${p.tags.map((x) => `<span>${esc(x)}</span>`).join("")}</div>
        <a class="btn solid" href="${repoUrl(p.repo)}" target="_blank" rel="noopener">View on GitHub ↗</a>`;
      dlg.showModal();
    });
    $(".modal-x", dlg).addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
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

  [render, nav, filters, depth, rotator, pipeline, reveal, modal, contact].forEach(safe);
})();
