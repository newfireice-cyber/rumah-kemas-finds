(function () {
  const config = window.RKF_CONFIG || {};
  const deals = Array.from(document.querySelectorAll("#deal-grid .deal"));
  const chips = Array.from(document.querySelectorAll(".chip"));
  const searchInputs = Array.from(document.querySelectorAll("[data-search-form] input[type='search']"));
  const countEl = document.getElementById("result-count");
  const emptyEl = document.getElementById("empty-state");
  const statusEl = document.getElementById("form-status");
  const joinLinks = Array.from(document.querySelectorAll(".js-telegram-join"));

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

  function telegramChannelUrl() {
    const raw = (config.telegramChannel || "").trim();
    if (!raw) return "";
    if (/^https?:\/\/(t\.me|telegram\.me)\//i.test(raw)) return raw;
    return "https://t.me/" + raw.replace(/^@/, "").replace(/^\/+/, "");
  }

  const channelUrl = telegramChannelUrl();
  joinLinks.forEach(function (link) {
    if (channelUrl) {
      link.href = channelUrl;
      link.target = "_blank";
      link.rel = "noopener";
    } else {
      link.href = "#daftar";
      link.removeAttribute("target");
      link.addEventListener("click", function (event) {
        if (!statusEl) return;
        event.preventDefault();
        document.getElementById("daftar").scrollIntoView({ behavior: "smooth", block: "start" });
        statusEl.textContent = "Channel Telegram akan dibuka di sini.";
        statusEl.dataset.state = "error";
      });
    }
  });

  applyFilters();
})();
