/* ===== Funnel Template Gallery — logic ===== */
(function () {
  const gallery = document.getElementById("gallery");
  const filters = document.getElementById("filters");
  const searchInput = document.getElementById("searchInput");
  const toast = document.getElementById("toast");
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  const countStat = document.getElementById("countStat");

  let activeFilter = "all"; // mặc định mở tab đầu tiên (Tất cả)
  let query = "";

  const collById = Object.fromEntries(COLLECTIONS.map((c) => [c.id, c]));
  countStat.textContent = TEMPLATES.length + " section mẫu · " + COLLECTIONS.length + " funnel";

  /* ---- Filter tabs ---- */
  const tabs = [{ id: "all", name: "Tất cả" }, ...COLLECTIONS.map((c) => ({ id: c.id, name: c.name.split("—")[0].trim() }))];
  filters.innerHTML = tabs
    .map(
      (t) =>
        `<button class="filter-btn${t.id === activeFilter ? " active" : ""}" data-filter="${t.id}">${t.name}</button>`
    )
    .join("");
  filters.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    [...filters.children].forEach((b) => b.classList.toggle("active", b === btn));
    render();
  });

  /* ---- Search ---- */
  searchInput.addEventListener("input", (e) => {
    query = e.target.value.trim().toLowerCase();
    render();
  });

  /* ---- Render ---- */
  function matches(t) {
    if (activeFilter !== "all" && t.collection !== activeFilter) return false;
    if (query) {
      const hay = (t.title + " " + t.section + " " + collById[t.collection].name).toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  }

  function cardHTML(t) {
    return `
      <article class="card" data-id="${t.id}">
        <div class="card-thumb" data-full="${t.full}" data-cap="${esc(collById[t.collection].name)} · ${esc(t.title)}">
          <span class="section-badge">${esc(t.section)}</span>
          <img loading="lazy" src="${t.img}" alt="${esc(t.title)}" />
          <span class="zoom">🔍 Xem lớn</span>
        </div>
        <div class="card-body">
          <h3 class="card-title">${esc(t.title)}</h3>
          <div class="card-btns">
            <button class="copy-btn copy-struct" data-copy="struct" data-id="${t.id}">📋 Cấu trúc</button>
            <button class="copy-btn copy-exact" data-copy="exact" data-id="${t.id}">📋 Bản sao</button>
          </div>
        </div>
      </article>`;
  }

  function render() {
    const groups = COLLECTIONS.map((c) => ({
      c,
      items: TEMPLATES.filter((t) => t.collection === c.id && matches(t)),
    })).filter((g) => g.items.length);

    if (!groups.length) {
      gallery.innerHTML = `<div class="empty">Không tìm thấy section nào khớp. Thử từ khóa khác.</div>`;
      return;
    }

    gallery.innerHTML = groups
      .map(
        (g) => `
      <section class="group">
        <div class="group-head">
          <div>
            <h2 class="group-title">${esc(g.c.name)}</h2>
            <div class="group-theme">${esc(g.c.theme)}</div>
          </div>
          <button class="group-copyall" data-copyall="${g.c.id}">📋 Copy prompt CẢ funnel</button>
        </div>
        <div class="grid">${g.items.map(cardHTML).join("")}</div>
      </section>`
      )
      .join("");
  }

  /* ---- Copy handlers ---- */
  gallery.addEventListener("click", (e) => {
    // open lightbox
    const thumb = e.target.closest(".card-thumb");
    if (thumb) {
      openLightbox(thumb.dataset.full, thumb.dataset.cap);
      return;
    }
    // copy single
    const cbtn = e.target.closest(".copy-btn");
    if (cbtn) {
      const t = TEMPLATES.find((x) => x.id === cbtn.dataset.id);
      const text = cbtn.dataset.copy === "struct" ? t.promptStructure : t.promptExact;
      doCopy(text, cbtn);
      return;
    }
    // copy whole funnel
    const allbtn = e.target.closest(".group-copyall");
    if (allbtn) {
      const coll = collById[allbtn.dataset.copyall];
      const items = TEMPLATES.filter((t) => t.collection === coll.id);
      const combined =
        `# ${coll.name}\n${coll.desc}\n\nDựng lần lượt các section sau (giữ đúng thứ tự), cùng một tông thiết kế thống nhất:\n\n` +
        items
          .map((t, i) => `\n===== SECTION ${i + 1}: ${t.section} — ${t.title} =====\n${t.promptExact}`)
          .join("\n");
      doCopy(combined, allbtn, "Đã copy toàn bộ funnel ✓");
    }
  });

  function doCopy(text, btn, msg) {
    const done = () => {
      showToast(msg || "Đã copy prompt ✓");
      if (btn && btn.classList.contains("copy-btn")) {
        const old = btn.textContent;
        btn.classList.add("copied");
        btn.textContent = "✓ Đã copy";
        setTimeout(() => {
          btn.classList.remove("copied");
          btn.textContent = old;
        }, 1400);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    cb && cb();
  }

  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  }

  /* ---- Lightbox ---- */
  function openLightbox(src, cap) {
    lbImg.src = src;
    lbCap.textContent = cap || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  }
  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    lbImg.src = "";
  }
  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );
  }

  render();
})();
