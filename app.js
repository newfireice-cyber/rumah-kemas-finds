(function () {
  const config = window.RKF_CONFIG || {};
  const deals = Array.from(document.querySelectorAll("#deal-grid .deal"));
  const chips = Array.from(document.querySelectorAll(".chip"));
  const searchInputs = Array.from(document.querySelectorAll("[data-search-form] input[type='search']"));
  const countEl = document.getElementById("result-count");
  const emptyEl = document.getElementById("empty-state");
  const form = document.getElementById("lead-form");
  const statusEl = document.getElementById("form-status");

  let activeFilter = "semua";
  let query = "";

  function normalize(value) {
    return (value || "").toString().trim().toLowerCase();
  }

  function matches(deal) {
    const haystack = normalize(deal.getAttribute("data-search"));
    const category = deal.getAttribute("data-category");
    const source = deal.getAttribute("data-source");
    const newest = deal.getAttribute("data-newest") === "true";
    const textOk = !query || haystack.includes(query);
    let filterOk = true;
    if (activeFilter === "terbaru") filterOk = newest;
    else if (activeFilter === "tiktok") filterOk = source === "tiktok";
    else if (activeFilter !== "semua") filterOk = category === activeFilter;
    return textOk && filterOk;
  }

  function applyFilters() {
    let visible = 0;
    deals.forEach(function (deal) {
      const show = matches(deal);
      deal.hidden = !show;
      if (show) visible += 1;
    });
    countEl.textContent = visible + " deal dipaparkan";
    emptyEl.hidden = visible !== 0;
  }

  function setFilter(next) {
    activeFilter = next;
    chips.forEach(function (chip) {
      const on = chip.getAttribute("data-filter") === next;
      chip.classList.toggle("is-active", on);
      chip.setAttribute("aria-pressed", on ? "true" : "false");
    });
    applyFilters();
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      setFilter(chip.getAttribute("data-filter"));
    });
  });

  searchInputs.forEach(function (input) {
    input.addEventListener("input", function () {
      query = normalize(input.value);
      searchInputs.forEach(function (other) {
        if (other !== input) other.value = input.value;
      });
      applyFilters();
    });
  });

  document.querySelectorAll("[data-search-form]").forEach(function (searchForm) {
    searchForm.addEventListener("submit", function (event) {
      event.preventDefault();
      document.getElementById("deal").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  function digits(value) {
    return (value || "").replace(/\D/g, "");
  }

  function ownerWhatsApp() {
    return digits(config.whatsapp);
  }

  function ownerTelegram() {
    return (config.telegram || "").replace(/^@/, "").trim();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    if (!name || digits(phone).length < 8) {
      statusEl.textContent = "Sila isi nama dan nombor WhatsApp yang sah.";
      statusEl.dataset.state = "error";
      return;
    }

    const message =
      (config.weeklyMessage || "Hai, saya nak daftar deal mingguan.") +
      " Nama: " +
      name +
      ". WhatsApp: " +
      phone +
      ".";

    const wa = ownerWhatsApp();
    const tg = ownerTelegram();

    if (wa) {
      statusEl.textContent = "Membuka WhatsApp untuk lengkapkan pendaftaran…";
      statusEl.dataset.state = "ok";
      window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(message), "_blank", "noopener");
      return;
    }

    if (tg) {
      statusEl.textContent = "Membuka Telegram untuk lengkapkan pendaftaran…";
      statusEl.dataset.state = "ok";
      window.open("https://t.me/" + tg, "_blank", "noopener");
      return;
    }

    try {
      const leads = JSON.parse(localStorage.getItem("rkf-leads") || "[]");
      leads.push({ name: name, phone: phone, at: new Date().toISOString() });
      localStorage.setItem("rkf-leads", JSON.stringify(leads));
    } catch (err) {
      /* Private mode can block storage; the confirmation still stands. */
    }

    statusEl.textContent =
      "Terima kasih, " + name + ". Pendaftaran direkod pada peranti ini. Kami akan sambungkan WhatsApp tidak lama lagi.";
    statusEl.dataset.state = "ok";
    form.reset();
  });

  applyFilters();
})();
