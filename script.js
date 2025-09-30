document.addEventListener("DOMContentLoaded", () => {
  const categories = [
    { id: "food", title: "Food", icon: "🍔" },
    { id: "transport", title: "Transport", icon: "🚌" },
    { id: "groceries", title: "Groceries", icon: "🛒" },
    { id: "bills", title: "Bills", icon: "💡" },
    { id: "entertainment", title: "Entertainment", icon: "🎮" },
    { id: "health", title: "Health", icon: "💊" },
    { id: "education", title: "Education", icon: "📚" },
    { id: "shopping", title: "Shopping", icon: "🛍️" },
    { id: "other", title: "Other", icon: "📦" },
  ];

  let data = JSON.parse(localStorage.getItem("expence_data") || "[]");
  let editingId = null;
  let selectedCategory = categories[0].id;
  let pieChart = null;
  let barChart = null;

  const navBtns = document.querySelectorAll(".nav-btn");
  const views = document.querySelectorAll(".view");
  const overviewCards = document.getElementById("overviewCards");
  const categoryGrid = document.getElementById("categoryGrid");
  const recentBoxes = document.getElementById("recentBoxes");
  const expenseForm = document.getElementById("expenseForm");
  const amountInput = document.getElementById("amount");
  const descriptionInput = document.getElementById("description");
  const dateInput = document.getElementById("dateInput");
  const historyList = document.getElementById("historyList");
  const filterCategory = document.getElementById("filterCategory");
  const searchInput = document.getElementById("searchInput");
  const fromDate = document.getElementById("fromDate");
  const toDate = document.getElementById("toDate");
  const clearFilter = document.getElementById("clearFilter");
  const exportJson = document.getElementById("exportJson");
  const exportCsv = document.getElementById("exportCsv");
  const themeToggle = document.getElementById("themeToggle");
  const globalSearch = document.getElementById("globalSearch");
  const reportCards = document.getElementById("reportCards");
  const pieCanvas = document.getElementById("pieChart");
  const barCanvas = document.getElementById("barChart");
  const detailModal = document.getElementById("detailModal");
  const modalBody = document.getElementById("modalBody");
  const closeModalBtn = document.querySelector(".closeModal");
  const formTitle = document.getElementById("formTitle");
  const addBtn = document.getElementById("addBtn");
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const overlay = document.getElementById("overlay");
  const sidebar = document.querySelector(".leftbar");
  const landingThemeToggle = document.getElementById("landingThemeToggle");
  const landingPage = document.getElementById("landingPage");
  const getStartedBtn = document.getElementById("getStartedBtn");

  function save() {
    localStorage.setItem("expence_data", JSON.stringify(data));
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function formatDate(d) {
    return new Date(d).toLocaleDateString();
  }

  function setDefaultDates() {
    dateInput.value = new Date().toISOString().slice(0, 10);
    fromDate.value = "";
    toDate.value = "";
  }

  function buildCategories() {
    categoryGrid.innerHTML = "";
    filterCategory.innerHTML = '<option value="all">All Categories</option>';
    categories.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cat-btn" + (c.id === selectedCategory ? " selected" : "");
      b.innerHTML = `<span class="icon">${c.icon}</span><div style="display:flex;flex-direction:column"><strong>${c.title}</strong><small style="color:var(--muted)">${c.id}</small></div>`;
      b.addEventListener("click", () => {
        document
          .querySelectorAll(".cat-btn")
          .forEach((x) => x.classList.remove("selected"));
        b.classList.add("selected");
        selectedCategory = c.id;
      });
      categoryGrid.appendChild(b);

      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.title;
      filterCategory.appendChild(opt);
    });
  }

  function renderOverview() {
    overviewCards.innerHTML = "";
    const totals = {};
    categories.forEach((c) => (totals[c.id] = 0));
    data.forEach((it) => {
      if (!totals[it.category]) totals[it.category] = 0;
      totals[it.category] += Number(it.amount);
    });

    const items = [
      { k: "Total Items", v: data.length },
      {
        k: "Total Spent",
        v: data.reduce((s, i) => s + Number(i.amount), 0).toFixed(2),
      },
    ];
    items.forEach((it) => {
      const c = document.createElement("div");
      c.className = "card";
      c.innerHTML = `<div class="k">${it.k}</div><div class="v">${it.v}</div>`;
      overviewCards.appendChild(c);
    });

    categories.forEach((c) => {
      const ccard = document.createElement("div");
      ccard.className = "card";
      ccard.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
        <div><div class="k">${c.title}</div><div class="v">${(
        totals[c.id] || 0
      ).toFixed(2)}</div></div>
        <div style="font-size:26px">${c.icon}</div>
      </div>`;
      overviewCards.appendChild(ccard);
    });
  }

  function renderRecent() {
    recentBoxes.innerHTML = "";
    const recent = data
      .slice()
      .sort((a, b) => b.time - a.time)
      .slice(0, 12);
    recent.forEach((it) => {
      const r = document.createElement("div");
      r.className = "recent-item";
      r.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
        <div><strong>${
          it.description || it.category
        }</strong><div style="font-size:12px;color:var(--muted)">${formatDate(
        it.date
      )} • ${it.category}</div></div>
        <div style="font-weight:700">${Number(it.amount).toFixed(2)}</div>
      </div>`;
      r.addEventListener("click", () => openDetail(it.id));
      recentBoxes.appendChild(r);
    });
  }

  function openDetail(id) {
    const it = data.find((x) => x.id === id);
    if (!it) return;
    modalBody.innerHTML = `<h3>${it.description || "No description"}</h3>
      <p>Amount: <strong>${Number(it.amount).toFixed(2)}</strong></p>
      <p>Category: <strong>${it.category}</strong></p>
      <p>Date: <strong>${formatDate(it.date)}</strong></p>`;
    detailModal.classList.remove("hidden");
  }

  function closeModal() {
    detailModal.classList.add("hidden");
  }

  function renderHistory(list) {
    historyList.innerHTML = "";
    const rows = (list || data).slice().sort((a, b) => b.time - a.time);
    rows.forEach((it) => {
      const r = document.createElement("div");
      r.className = "history-row";
      r.innerHTML = `<div>
          <div style="font-weight:700">${it.description || it.category}</div>
          <div style="font-size:13px;color:var(--muted)">${formatDate(
            it.date
          )} • ${it.category}</div>
        </div>
        <div>
          <div style="font-weight:700">${Number(it.amount).toFixed(2)}</div>
          <div style="margin-top:6px">
            <button data-id="${it.id}" class="viewBtn">View</button>
            <button data-id="${it.id}" class="editBtn">Edit</button>
            <button data-id="${it.id}" class="delBtn">Delete</button>
          </div>
        </div>`;
      historyList.appendChild(r);
    });

    document
      .querySelectorAll(".viewBtn")
      .forEach((b) =>
        b.addEventListener("click", (e) => openDetail(e.target.dataset.id))
      );
    document.querySelectorAll(".delBtn").forEach((b) =>
      b.addEventListener("click", (e) => {
        const id = e.target.dataset.id;
        if (!confirm("Delete this item?")) return;
        data = data.filter((x) => x.id !== id);
        save();
        refreshAll();
      })
    );
    document
      .querySelectorAll(".editBtn")
      .forEach((b) =>
        b.addEventListener("click", (e) => startEdit(e.target.dataset.id))
      );
  }

  function applyFilters() {
    let list = data.slice();
    const q = (searchInput.value || "").trim().toLowerCase();
    const cat = filterCategory.value || "all";
    if (q)
      list = list.filter(
        (i) =>
          (i.description || "").toLowerCase().includes(q) ||
          String(i.amount).includes(q)
      );
    if (cat !== "all") list = list.filter((i) => i.category === cat);
    if (fromDate.value)
      list = list.filter((i) => new Date(i.date) >= new Date(fromDate.value));
    if (toDate.value)
      list = list.filter((i) => new Date(i.date) <= new Date(toDate.value));
    renderHistory(list);
  }

  function clearFilters() {
    searchInput.value = "";
    filterCategory.value = "all";
    fromDate.value = "";
    toDate.value = "";
    renderHistory(data);
  }

  function exportAsJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "expenses.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function exportAsCsv() {
    if (!data.length) return;
    const keys = ["id", "amount", "category", "description", "date"];
    const rows = [keys.join(",")];
    data.forEach((r) =>
      rows.push(
        [
          r.id,
          r.amount,
          r.category,
          `"${(r.description || "").replace(/"/g, '""')}"`,
          r.date,
        ].join(",")
      )
    );
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "expenses.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function startEdit(id) {
    const item = data.find((x) => x.id === id);
    if (!item) return;
    editingId = id;
    amountInput.value = item.amount;
    descriptionInput.value = item.description;
    dateInput.value = item.date;
    selectedCategory = item.category;
    document
      .querySelectorAll(".cat-btn")
      .forEach((x) => x.classList.remove("selected"));
    const btn = Array.from(document.querySelectorAll(".cat-btn")).find((b) =>
      b.innerText.toLowerCase().includes(item.category.toLowerCase())
    );
    if (btn) btn.classList.add("selected");
    formTitle.textContent = "Edit Expense";
    addBtn.textContent = "Update";
    changeView("add");
    if (window.innerWidth <= 880) closeSidebar();
  }

  function drawCharts() {
    const byCat = {};
    categories.forEach((c) => (byCat[c.title] = 0));
    data.forEach((i) => {
      const name =
        categories.find((x) => x.id === i.category)?.title || i.category;
      byCat[name] = (byCat[name] || 0) + Number(i.amount);
    });
    const labels = Object.keys(byCat).filter((k) => byCat[k] > 0);
    const values = labels.map((l) => byCat[l]);

    if (pieChart) pieChart.destroy();
    if (barChart) barChart.destroy();

    if (pieCanvas) {
      pieChart = new Chart(pieCanvas.getContext("2d"), {
        type: "pie",
        data: { labels, datasets: [{ data: values }] },
        options: { responsive: true },
      });
    }

    const months = {};
    data.forEach((i) => {
      const d = new Date(i.date);
      const key = `${d.getFullYear()}-${("0" + (d.getMonth() + 1)).slice(-2)}`;
      months[key] = (months[key] || 0) + Number(i.amount);
    });
    const mlabels = Object.keys(months).sort();
    const mvalues = mlabels.map((k) => months[k]);

    if (barCanvas) {
      barChart = new Chart(barCanvas.getContext("2d"), {
        type: "bar",
        data: {
          labels: mlabels,
          datasets: [{ label: "Spent", data: mvalues }],
        },
        options: { responsive: true },
      });
    }
  }

  function buildReports() {
    reportCards.innerHTML = "";
    const total = data.reduce((s, i) => s + Number(i.amount), 0);
    const byCat = {};
    categories.forEach((c) => (byCat[c.id] = 0));
    data.forEach((i) => {
      if (!byCat[i.category]) byCat[i.category] = 0;
      byCat[i.category] += Number(i.amount);
    });

    const top = Object.entries(byCat)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const block = document.createElement("div");
    block.className = "report-card";
    block.innerHTML = `<h3>Summary</h3><p>Total spent: <strong>${total.toFixed(
      2
    )}</strong></p><p>Transactions: <strong>${data.length}</strong></p>`;
    reportCards.appendChild(block);

    top.forEach((t) => {
      const c = document.createElement("div");
      c.className = "report-card";
      c.innerHTML = `<h4>${
        categories.find((x) => x.id === t[0])?.title || t[0]
      }</h4><p>Amount: <strong>${t[1].toFixed(2)}</strong></p>`;
      reportCards.appendChild(c);
    });
  }

  function changeView(name) {
    views.forEach((v) => v.classList.remove("active"));
    const viewEl = document.getElementById(name);
    if (viewEl) viewEl.classList.add("active");
    navBtns.forEach((n) =>
      n.classList.toggle("active", n.dataset.view === name)
    );
    if (name === "home") {
      renderOverview();
      renderRecent();
    }
    if (name === "add") {
      setDefaultDates();
      renderRecent();
    }
    if (name === "history") {
      renderHistory(data);
      buildCategories();
    }
    if (name === "charts") {
      drawCharts();
    }
    if (name === "reports") {
      buildReports();
    }
  }

  function refreshAll() {
    buildCategories();
    renderOverview();
    renderRecent();
    renderHistory(data);
    buildReports();
    drawCharts();
    save();
  }
  navBtns.forEach((b) =>
    b.addEventListener("click", () => {
      changeView(b.dataset.view);
      if (window.innerWidth <= 880) closeSidebar();
    })
  );

  expenseForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const amt = Number(amountInput.value);
    const desc = descriptionInput.value.trim();
    const dt = dateInput.value || new Date().toISOString().slice(0, 10);
    if (!amt || isNaN(amt)) {
      alert("Enter a valid amount");
      return;
    }
    if (!desc) {
      alert("Enter description");
      return;
    }

    if (editingId) {
      const idx = data.findIndex((x) => x.id === editingId);
      if (idx > -1) {
        data[idx] = {
          ...data[idx],
          amount: amt,
          description: desc,
          date: dt,
          category: selectedCategory,
        };
      }
      editingId = null;
      formTitle.textContent = "Add New Expense";
      addBtn.textContent = "➕ Add";
    } else {
      data.push({
        id: uid(),
        amount: amt,
        description: desc,
        category: selectedCategory,
        date: dt,
        time: Date.now(),
      });
    }

    amountInput.value = "";
    descriptionInput.value = "";
    setDefaultDates();
    refreshAll();
    changeView("history");
  });
  filterCategory.addEventListener("change", applyFilters);
  searchInput.addEventListener("input", applyFilters);
  fromDate.addEventListener("change", applyFilters);
  toDate.addEventListener("change", applyFilters);

  clearFilter.addEventListener("click", clearFilters);

  exportJson.addEventListener("click", exportAsJson);
  exportCsv.addEventListener("click", exportAsCsv);

  closeModalBtn.addEventListener("click", closeModal);
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeModal();
  });

  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    document.body.classList.toggle("light");
    themeToggle.textContent = document.body.classList.contains("dark")
      ? "☀️"
      : "🌙";
    if (landingThemeToggle) {
      landingThemeToggle.textContent = document.body.classList.contains("dark")
        ? "☀️"
        : "🌙";
    }
  });
  if (landingThemeToggle) {
    landingThemeToggle.addEventListener("click", () => {
      document.body.classList.toggle("dark");
      document.body.classList.toggle("light");
      landingThemeToggle.textContent = document.body.classList.contains("dark")
        ? "☀️"
        : "🌙";
      if (themeToggle) {
        themeToggle.textContent = document.body.classList.contains("dark")
          ? "☀️"
          : "🌙";
      }
    });
  }

  searchInput.addEventListener("input", applyFilters);
  globalSearch.addEventListener("input", () => {
    const q = (globalSearch.value || "").trim().toLowerCase();
    if (!q) {
      renderOverview();
      return;
    }
    const list = data.filter(
      (i) =>
        (i.description || "").toLowerCase().includes(q) ||
        (i.category || "").toLowerCase().includes(q) ||
        String(i.amount).includes(q)
    );
    renderHistory(list);
    changeView("history");
  });

  function openSidebar() {
    if (!sidebar) return;
    sidebar.classList.add("active");
    if (hamburgerBtn) hamburgerBtn.classList.add("active");
    if (overlay) overlay.classList.add("show");
  }

  function closeSidebar() {
    if (!sidebar) return;
    sidebar.classList.remove("active");
    if (hamburgerBtn) hamburgerBtn.classList.remove("active");
    if (overlay) overlay.classList.remove("show");
  }

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener("click", () => {
      if (!sidebar) return;
      const isOpen = sidebar.classList.contains("active");
      if (isOpen) {
        closeSidebar();
      } else {
        openSidebar();
      }
    });
  }

  if (overlay) {
    overlay.addEventListener("click", () => {
      closeSidebar();
    });
  }
  window.addEventListener("resize", () => {
    if (window.innerWidth > 880) {
      if (overlay) overlay.classList.remove("show");
      if (hamburgerBtn) hamburgerBtn.classList.remove("active");
      if (sidebar) sidebar.classList.remove("active");
    }
  });
  document.body.classList.add("landing-active");
  if (landingPage) landingPage.classList.remove("hidden");
  setDefaultDates();
  buildCategories();
  refreshAll();

  if (getStartedBtn) {
    getStartedBtn.addEventListener("click", () => {
      document.body.classList.remove("landing-active");
      if (landingPage) landingPage.classList.add("hidden");

      changeView("home");
    });
  }
});
