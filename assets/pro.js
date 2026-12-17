/* ===== Funnel Template Gallery — PRO logic ===== */
(function () {
  const gallery = document.getElementById("gallery");
  const filters = document.getElementById("filters");
  const searchInput = document.getElementById("searchInput");
  const toast = document.getElementById("toast");
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  const meta = document.getElementById("mhMeta");

  let activeFilter = "all"; // mặc định mở tab đầu tiên (Tất cả)
  let query = "";
  const collById = Object.fromEntries(COLLECTIONS.map((c) => [c.id, c]));
  if (meta) meta.textContent = TEMPLATES.length + " sections · " + COLLECTIONS.length + " funnels";

  const tabs = [{ id: "all", name: "Tất cả" }, ...COLLECTIONS.map((c) => ({ id: c.id, name: c.name.split("—")[0].trim() }))];
  filters.innerHTML = tabs
    .map((t) => `<button class="filter-btn${t.id === activeFilter ? " active" : ""}" data-filter="${t.id}">${t.name}</button>`)
    .join("");
  const centerTab = (btn) => btn && btn.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  filters.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    [...filters.children].forEach((b) => b.classList.toggle("active", b === btn));
    centerTab(btn);
    render();
  });

  searchInput.addEventListener("input", (e) => {
    query = e.target.value.trim().toLowerCase();
    render();
  });

  function matches(t) {
    if (activeFilter !== "all" && t.collection !== activeFilter) return false;
    if (query) {
      const hay = (t.title + " " + t.section + " " + collById[t.collection].name).toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  }
  const pad = (n) => String(n).padStart(2, "0");
  const COPY_ICO =
    '<svg class="ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';

  function cardHTML(t, i) {
    return `
      <article class="card">
        <div class="card-thumb" data-full="${t.full}" data-cap="${esc(collById[t.collection].name)} · ${esc(t.title)}">
          <span class="idx">${pad(i + 1)}</span>
          <img loading="lazy" src="${t.img}" alt="${esc(t.title)}" />
          <span class="zoom">Xem lớn</span>
        </div>
        <div class="card-body">
          <span class="sec-label">${esc(t.section)}</span>
          <h3 class="card-title">${esc(t.title)}</h3>
          <div class="card-btns">
            <button class="copy-btn copy-struct" data-copy="struct" data-id="${t.id}">${COPY_ICO}Cấu trúc</button>
            <button class="copy-btn copy-exact" data-copy="exact" data-id="${t.id}">${COPY_ICO}Bản sao</button>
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
      gallery.innerHTML = `<div class="empty">Không tìm thấy section nào khớp.</div>`;
      return;
    }

    gallery.innerHTML = groups
      .map(
        (g, gi) => `
      <section class="group">
        <div class="group-head">
          <div class="gh-left">
            <span class="gh-index">${pad(gi + 1)}</span>
            <div>
              <h2 class="group-title">${esc(g.c.name)}</h2>
              <div class="group-theme">${esc(g.c.theme)}</div>
            </div>
          </div>
          <button class="group-copyall" data-copyall="${g.c.id}">${COPY_ICO} Copy cả funnel <span>↗</span></button>
        </div>
        <div class="grid">${g.items.map(cardHTML).join("")}</div>
      </section>`
      )
      .join("");
  }

  gallery.addEventListener("click", (e) => {
    const thumb = e.target.closest(".card-thumb");
    if (thumb) return openLightbox(thumb.dataset.full, thumb.dataset.cap);

    const cbtn = e.target.closest(".copy-btn");
    if (cbtn) {
      const t = TEMPLATES.find((x) => x.id === cbtn.dataset.id);
      doCopy(cbtn.dataset.copy === "struct" ? t.promptStructure : t.promptExact, cbtn);
      return;
    }
    const allbtn = e.target.closest(".group-copyall");
    if (allbtn) {
      const coll = collById[allbtn.dataset.copyall];
      const items = TEMPLATES.filter((t) => t.collection === coll.id);
      const combined =
        `# ${coll.name}\n${coll.desc}\n\nDựng lần lượt các section sau (giữ đúng thứ tự), cùng một tông thiết kế thống nhất:\n\n` +
        items.map((t, i) => `\n===== SECTION ${i + 1}: ${t.section} — ${t.title} =====\n${t.promptExact}`).join("\n");
      doCopy(combined, allbtn, "Đã copy toàn bộ funnel");
    }
  });

  function doCopy(text, btn, msg) {
    const done = () => {
      showToast(msg || "Đã copy prompt");
      if (btn && btn.classList.contains("copy-btn")) {
        const old = btn.innerHTML;
        btn.classList.add("copied");
        btn.innerHTML = "Đã copy ✓";
        setTimeout(() => { btn.classList.remove("copied"); btn.innerHTML = old; }, 1400);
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
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta); cb && cb();
  }

  let toastTimer;
  function showToast(msg) {
    toast.querySelector(".toast-text").textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  }

  function openLightbox(src, cap) {
    lbImg.src = src; lbCap.textContent = cap || "";
    lightbox.classList.add("open"); lightbox.setAttribute("aria-hidden", "false");
  }
  function closeLightbox() {
    lightbox.classList.remove("open"); lightbox.setAttribute("aria-hidden", "true"); lbImg.src = "";
  }
  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  render();
  centerTab(filters.querySelector(".filter-btn.active"));
})();
