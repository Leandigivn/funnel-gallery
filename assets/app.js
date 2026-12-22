/* ===== Funnel Template Gallery — logic ===== */
(function () {
  const gallery = document.getElementById("gallery");
  const toast = document.getElementById("toast");
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  const countStat = document.getElementById("countStat");

  const collById = Object.fromEntries(COLLECTIONS.map((c) => [c.id, c]));
  const kindOf = (c) => c.kind || "section"; // "funnel" hoặc "section"
  const countOf = (kind) => TEMPLATES.filter((t) => kindOf(collById[t.collection]) === kind).length;
  countStat.textContent = countOf("funnel") + " funnel · " + countOf("section") + " section mẫu";

  /* ---- Mỗi phần (.zone) tự giữ bộ lọc + ô tìm kiếm của riêng nó ---- */
  function setupZone(zone) {
    const kind = zone.dataset.kind;
    const bar = zone.querySelector(".toolbar");
    const filters = zone.querySelector(".filters");
    const searchInput = zone.querySelector(".search input");
    const body = zone.querySelector(".zone-body");
    const colls = COLLECTIONS.filter((c) => kindOf(c) === kind);
    const items = TEMPLATES.filter((t) => kindOf(collById[t.collection]) === kind);
    let activeFilter = "all";
    let query = "";

    const tabName = (c) => (kind === "funnel" ? c.name.replace(/ Funnel$/, "") : c.name.split("—")[0].trim());
    const tabs = [
      { id: "all", name: "Tất cả", n: items.length },
      ...colls.map((c) => ({ id: c.id, name: tabName(c), n: items.filter((t) => t.collection === c.id).length })),
    ];
    filters.innerHTML = tabs
      .map(
        (t) =>
          `<button class="filter-btn${t.id === activeFilter ? " active" : ""}" data-filter="${t.id}" aria-pressed="${t.id === activeFilter}">${esc(t.name)} <span class="n">${t.n}</span></button>`
      )
      .join("");

    filters.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      activeFilter = btn.dataset.filter;
      [...filters.children].forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", b === btn);
      });
      filters.scrollTo({ left: btn.offsetLeft - (filters.clientWidth - btn.offsetWidth) / 2, behavior: "smooth" });
      update();
    });
    searchInput.addEventListener("input", (e) => {
      query = e.target.value.trim().toLowerCase();
      update();
    });

    // Đang cuộn sâu mà lọc lại thì về đầu danh sách, tránh rơi sang phần kế bên
    function update() {
      render();
      const gap = body.getBoundingClientRect().top - bar.getBoundingClientRect().bottom;
      if (gap < 0) window.scrollBy({ top: gap, behavior: "instant" });
    }

    function matches(t) {
      if (activeFilter !== "all" && t.collection !== activeFilter) return false;
      return !query || (t.title + " " + t.section + " " + collById[t.collection].name).toLowerCase().includes(query);
    }

    function render() {
      const found = items.filter(matches);
      if (!found.length) {
        body.innerHTML = `<div class="empty">${
          query ? `Không có mẫu nào khớp “${esc(query)}”.` : `Chưa có mẫu nào cho ${esc(collById[activeFilter].name)}.`
        }</div>`;
        return;
      }
      // "Tất cả": 1 lưới liền theo thứ tự nhóm. Chọn 1 nhóm: thêm tên nhóm + nút copy cả nhóm
      const order = (t) => colls.indexOf(collById[t.collection]);
      found.sort((a, b) => order(a) - order(b));
      const grid = `<div class="grid">${found.map(cardHTML).join("")}</div>`;
      body.innerHTML = activeFilter === "all" ? grid : groupHead(collById[activeFilter]) + grid;
    }

    render();
  }

  function cardHTML(t) {
    return `
      <article class="card" data-id="${t.id}">
        <div class="card-thumb${t.pages ? " multi" : ""}" data-id="${t.id}" data-full="${t.full}" data-cap="${esc(collById[t.collection].name)} · ${esc(t.title)}">
          <span class="section-badge">${esc(t.section)}</span>
          ${t.pages ? `<span class="pages-badge">${t.pages.length} trang</span>` : ""}
          <img loading="lazy" src="${t.img}" alt="${esc(t.title)}" />
          ${t.pages ? `<img class="p2" loading="lazy" src="${t.pages[1].full.replace("/full/", "/thumbs/")}" alt="${esc(t.pages[1].label)}" />` : ""}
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

  function groupHead(c) {
    const isFunnel = kindOf(c) === "funnel"; // các mẫu funnel là trang thay thế nhau, không ghép chung 1 prompt
    return `
      <div class="group-head">
        <div>
          <h3 class="group-title">${esc(c.name)}</h3>
          <div class="group-theme">${esc(c.theme)}</div>
        </div>
        ${isFunnel ? "" : `<button class="group-copyall" data-copyall="${c.id}">📋 Copy prompt cả nhóm</button>`}
      </div>`;
  }

  /* ---- Copy handlers ---- */
  gallery.addEventListener("click", (e) => {
    // open lightbox
    const thumb = e.target.closest(".card-thumb");
    if (thumb) {
      openLightbox(thumb.dataset.full, thumb.dataset.cap, (TEMPLATES.find((x) => x.id === thumb.dataset.id) || {}).pages);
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
      doCopy(combined, allbtn, "Đã copy cả nhóm ✓");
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
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");
  let lbPages = null, lbIdx = 0, lbBase = "";
  function showPage() {
    const p = lbPages[lbIdx];
    lbImg.src = p.full;
    lbCap.textContent = `${lbBase} · Trang ${lbIdx + 1}/${lbPages.length}: ${p.label}`;
    lbPrev.disabled = lbIdx === 0;
    lbNext.disabled = lbIdx === lbPages.length - 1;
  }
  function stepPage(d) {
    if (!lbPages) return;
    const n = lbIdx + d;
    if (n < 0 || n >= lbPages.length) return;
    lbIdx = n; showPage();
  }
  lbPrev.addEventListener("click", () => stepPage(-1));
  lbNext.addEventListener("click", () => stepPage(1));
  function openLightbox(src, cap, pages) {
    lbBase = cap || "";
    lbPages = pages && pages.length > 1 ? pages : null;
    lightbox.classList.toggle("multi", !!lbPages);
    if (lbPages) { lbIdx = 0; showPage(); } else { lbImg.src = src; lbCap.textContent = lbBase; }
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
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "ArrowLeft") stepPage(-1);
    if (e.key === "ArrowRight") stepPage(1);
  });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );
  }

  document.querySelectorAll(".zone").forEach(setupZone);
})();
