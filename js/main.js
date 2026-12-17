
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMobileMenus();
  initToastAndComingSoon();
  initCopyButtons();
  initChapterDirectory();
  initReadingProgressAndScrollSpy();
  initOsSwitchers();
  initSetupChecklist();
  initMiniNotebook();
  initJupyterModeExplorer();
  initModuleFilters();
  initQuiz();
  initLightbox();
});

function initTheme() {
  const root = document.documentElement;
  const saved = localStorage.getItem("spml-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  if (saved === "dark" || (!saved && prefersDark)) {
    root.setAttribute("data-theme", "dark");
  }

  const toggleBtn = document.getElementById("themeToggle");
  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    const isDark = root.getAttribute("data-theme") === "dark";
    const nextTheme = isDark ? "light" : "dark";
    root.setAttribute("data-theme", nextTheme);
    localStorage.setItem("spml-theme", nextTheme);
    showToast(`Switched to ${nextTheme} mode`);
  });
}

function initMobileMenus() {
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  const sidebarToggle = document.getElementById("sidebarToggle");
  const sidebar = document.getElementById("chapterSidebar");
  const overlay = document.getElementById("sidebarOverlay");

  if (sidebarToggle && sidebar && overlay) {
    const closeSidebar = () => {
      sidebar.classList.remove("open");
      overlay.classList.remove("open");
    };
    sidebarToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
      overlay.classList.toggle("open");
    });
    overlay.addEventListener("click", closeSidebar);
  }
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function initToastAndComingSoon() {
  document.querySelectorAll("[data-coming-soon]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const label = el.getAttribute("data-coming-soon");
      showToast(`${label} — ready to link once published!`);
    });
  });
}

function initCopyButtons() {
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      let textToCopy = "";
      const targetSelector = btn.getAttribute("data-copy-target");

      if (targetSelector) {
        const target = document.querySelector(targetSelector);
        textToCopy = target ? target.innerText : "";
      } else {
        const block = btn.closest(".code-block");
        const codeEl = block ? block.querySelector("pre code") : null;
        textToCopy = codeEl ? codeEl.innerText : "";
      }

      if (!textToCopy) return;

      try {
        await navigator.clipboard.writeText(textToCopy);
        const originalText = btn.textContent;
        btn.textContent = "Copied!";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = originalText;
          btn.classList.remove("copied");
        }, 1800);
      } catch {
        showToast("Copy failed — select text manually.");
      }
    });
  });
}

function initChapterDirectory() {
  const grid = document.getElementById("chaptersGrid");
  if (!grid) return;

  const tabs = document.querySelectorAll(".filter-tab[data-filter]");
  const searchInput = document.getElementById("chapterSearch");
  const cards = Array.from(grid.querySelectorAll(".chapter-card"));
  const emptyState = document.getElementById("noResultsMsg");

  let activePart = "all";

  function applyFilter() {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const part = card.getAttribute("data-part");
      const text = (card.innerText + " " + (card.getAttribute("data-keywords") || "")).toLowerCase();
      const matchesPart = activePart === "all" || part === activePart;
      const matchesQuery = !query || text.includes(query);

      const show = matchesPart && matchesQuery;
      card.style.display = show ? "flex" : "none";
      if (show) visibleCount++;
    });

    if (emptyState) {
      emptyState.style.display = visibleCount === 0 ? "block" : "none";
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      activePart = tab.getAttribute("data-filter");
      applyFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyFilter);
  }
}

function initReadingProgressAndScrollSpy() {
  const progressBar = document.getElementById("readingProgress");
  const tocLinks = Array.from(document.querySelectorAll(".toc-link"));
  const sections = tocLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!progressBar && sections.length === 0) return;

  const onScroll = () => {
    if (progressBar) {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    }

    if (sections.length > 0) {
      let currentId = sections[0].id;
      const offset = 140;
      sections.forEach((sec) => {
        if (window.scrollY >= sec.offsetTop - offset) {
          currentId = sec.id;
        }
      });
      tocLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
      });
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function initOsSwitchers() {
  const switchers = document.querySelectorAll("[data-os-group]");
  if (switchers.length === 0) return;

  function setOs(osName) {
    switchers.forEach((group) => {
      group.querySelectorAll(".os-tab").forEach((tab) => {
        const active = tab.getAttribute("data-os") === osName;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
      });
      group.querySelectorAll(".os-panel").forEach((panel) => {
        panel.classList.toggle("active", panel.getAttribute("data-os-panel") === osName);
      });
    });
    localStorage.setItem("spml-os", osName);
  }

  switchers.forEach((group) => {
    group.querySelectorAll(".os-tab").forEach((tab) => {
      tab.addEventListener("click", () => setOs(tab.getAttribute("data-os")));
    });
  });

  const savedOs = localStorage.getItem("spml-os");
  if (savedOs) setOs(savedOs);
}

function initSetupChecklist() {
  const boxes = Array.from(document.querySelectorAll("input[data-check-id]"));
  if (boxes.length === 0) return;

  const progressText = document.getElementById("checklistProgressText");
  const progressFill = document.getElementById("checklistProgressFill");

  function updateProgress() {
    const checkedCount = boxes.filter((b) => b.checked).length;
    const pct = Math.round((checkedCount / boxes.length) * 100);
    if (progressText) progressText.textContent = `${checkedCount} / ${boxes.length}`;
    if (progressFill) progressFill.style.width = `${pct}%`;
  }

  boxes.forEach((box) => {
    const key = `spml-check-${box.getAttribute("data-check-id")}`;
    box.checked = localStorage.getItem(key) === "true";

    box.addEventListener("change", () => {
      localStorage.setItem(key, box.checked ? "true" : "false");
      updateProgress();
    });
  });

  updateProgress();
}

function initMiniNotebook() {
  const codeEl = document.getElementById("notebookCode");
  const runBtn = document.getElementById("runCellBtn");
  const resetBtn = document.getElementById("resetKernelBtn");
  const inPrompt = document.getElementById("cellInCount");
  const outPrompt = document.getElementById("cellOutCount");
  const outArea = document.getElementById("cellOutputArea");
  const editorBox = document.getElementById("nbEditorBox");
  const physicsRow = document.getElementById("physicsParamRow");
  const timeSlider = document.getElementById("timeSlider");
  const timeValue = document.getElementById("timeValue");
  const presetBtns = document.querySelectorAll(".preset-btn[data-preset]");

  if (!codeEl || !runBtn) return;

  let execCount = 0;
  let currentPreset = "calc";

  const presets = {
    calc: {
      hasOutPrompt: true,
      getCode: () => `<span class="cm"># Jupyter evaluates the last expression automatically</span>
<span class="num">1</span> + <span class="num">2</span> * <span class="num">10</span>`,
      run: () => "21"
    },
    print: {
      hasOutPrompt: false,
      getCode: () => `scientist = <span class="str">"Ada"</span>
temperature_k = <span class="num">298.15</span>
<span class="fn">print</span>(<span class="str">f"Lab Notebook — Researcher: {scientist}"</span>)
<span class="fn">print</span>(<span class="str">f"Room Temperature: {temperature_k} K ({temperature_k - 273.15:.2f} °C)"</span>)`,
      run: () => "Lab Notebook — Researcher: Ada\nRoom Temperature: 298.15 K (25.00 °C)"
    },
    random: {
      hasOutPrompt: false,
      getCode: () => `<span class="kw">import</span> random

<span class="cm"># Click Run Cell multiple times to draw fresh random samples!</span>
sample_id = random.<span class="fn">randint</span>(<span class="num">32</span>, <span class="num">200</span>)
p = random.<span class="fn">random</span>()
<span class="fn">print</span>(<span class="str">f"Sample #{sample_id} | Uniform draw U(0,1) = {p:.6f}"</span>)`,
      run: () => {
        const id = Math.floor(Math.random() * (200 - 32 + 1)) + 32;
        const p = Math.random().toFixed(6);
        return `Sample #${id} | Uniform draw U(0,1) = ${p}`;
      }
    },
    physics: {
      hasOutPrompt: false,
      getCode: () => {
        const t = parseFloat(timeSlider.value).toFixed(1);
        return `<span class="cm"># Free-fall distance d = 0.5 * g * t^2</span>
g = <span class="num">9.81</span>  <span class="cm"># m/s^2</span>
t = <span class="num">${t}</span>  <span class="cm"># seconds (drag slider below!)</span>
distance = <span class="num">0.5</span> * g * (t ** <span class="num">2</span>)
velocity = g * t
<span class="fn">print</span>(<span class="str">f"After {t} s: fallen {distance:.2f} m (speed = {velocity:.2f} m/s)"</span>)`;
      },
      run: () => {
        const t = parseFloat(timeSlider.value);
        const d = (0.5 * 9.81 * t * t).toFixed(2);
        const v = (9.81 * t).toFixed(2);
        return `After ${t.toFixed(1)} s: fallen ${d} m (speed = ${v} m/s)`;
      }
    }
  };

  function renderPreset() {
    const p = presets[currentPreset];
    codeEl.innerHTML = p.getCode();
    if (physicsRow) {
      physicsRow.classList.toggle("visible", currentPreset === "physics");
    }
  }

  function executeCell() {
    execCount += 1;
    const p = presets[currentPreset];
    inPrompt.textContent = `In [${execCount}]:`;
    outPrompt.textContent = p.hasOutPrompt ? `Out[${execCount}]:` : "";
    outArea.textContent = p.run();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentPreset = btn.getAttribute("data-preset");
      renderPreset();
      executeCell();
    });
  });

  if (timeSlider && timeValue) {
    timeSlider.addEventListener("input", () => {
      timeValue.textContent = parseFloat(timeSlider.value).toFixed(1);
      renderPreset();
      executeCell();
    });
  }

  runBtn.addEventListener("click", executeCell);

  if (editorBox) {
    editorBox.addEventListener("keydown", (e) => {
      if (e.shiftKey && e.key === "Enter") {
        e.preventDefault();
        executeCell();
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      execCount = 0;
      inPrompt.textContent = "In [ ]:";
      outPrompt.textContent = "";
      outArea.innerHTML = '<span style="color: var(--text-muted);">Kernel restarted. All in-memory variables cleared.</span>';
      showToast("Python kernel restarted");
    });
  }

  renderPreset();
}

function initJupyterModeExplorer() {
  const modeBtns = document.querySelectorAll(".mode-btn[data-mode]");
  const demoCell = document.getElementById("demoCell");
  const demoCellText = document.getElementById("demoCellText");
  const statusBadge = document.getElementById("modeStatusBadge");
  const modeDesc = document.getElementById("modeDesc");
  const shortcutsBox = document.getElementById("modeShortcuts");

  if (!demoCell || modeBtns.length === 0) return;

  const modes = {
    edit: {
      cellClass: "",
      cellText: 'print("Newton\'s second law: F = m * a")|',
      badge: "Green Border • Typing Code",
      badgeClass: "badge badge-teal",
      desc: "In <strong>Edit Mode</strong>, a blinking cursor sits inside the cell so your keyboard types Python code normally.",
      shortcuts: [
        ["Shift + Enter", "Run cell & move down"],
        ["Esc", "Switch to Command Mode"],
        ["Tab", "Autocomplete variable/function"],
        ["Ctrl / Cmd + S", "Save notebook"]
      ]
    },
    command: {
      cellClass: "mode-command",
      cellText: 'print("Newton\'s second law: F = m * a")',
      badge: "Blue Border • Managing Cells",
      badgeClass: "badge badge-blue",
      desc: "In <strong>Command Mode</strong>, there is no text cursor. Single keys act directly on whole cells (adding, deleting, or changing cell type).",
      shortcuts: [
        ["Enter", "Switch to Edit Mode"],
        ["B", "Insert new cell Below"],
        ["A", "Insert new cell Above"],
        ["D, D", "Delete selected cell"]
      ]
    }
  };

  function setMode(modeKey) {
    const m = modes[modeKey];
    modeBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-mode") === modeKey));
    demoCell.className = `mode-cell-preview ${m.cellClass}`.trim();
    demoCellText.textContent = m.cellText;
    statusBadge.textContent = m.badge;
    statusBadge.className = m.badgeClass;
    modeDesc.innerHTML = m.desc;
    shortcutsBox.innerHTML = m.shortcuts
      .map(([key, label]) => `<div class="shortcut-chip"><kbd>${key}</kbd> ${label}</div>`)
      .join("");
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.getAttribute("data-mode")));
  });

  setMode("edit");
}

function initModuleFilters() {
  const btns = document.querySelectorAll(".mod-filter-btn");
  const cards = document.querySelectorAll("#modulesGrid .module-card");
  if (btns.length === 0 || cards.length === 0) return;

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-category");
      btns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      cards.forEach((card) => {
        const match = cat === "all" || card.getAttribute("data-category") === cat;
        card.style.display = match ? "block" : "none";
      });
    });
  });
}

function initQuiz() {
  const quizCards = document.querySelectorAll(".quiz-card");
  const scoreBadge = document.getElementById("quizScoreBadge");
  if (quizCards.length === 0) return;

  let score = 0;

  quizCards.forEach((card) => {
    const options = card.querySelectorAll(".quiz-option");
    const feedback = card.querySelector(".quiz-feedback");

    options.forEach((opt) => {
      opt.addEventListener("click", () => {
        if (card.dataset.answered === "true") return;
        card.dataset.answered = "true";

        const isCorrect = opt.getAttribute("data-correct") === "true";
        if (isCorrect) {
          opt.classList.add("correct");
          score += 1;
        } else {
          opt.classList.add("incorrect");
          card.querySelector('.quiz-option[data-correct="true"]')?.classList.add("correct");
        }

        options.forEach((b) => (b.disabled = true));
        if (feedback) feedback.classList.add("visible");
        if (scoreBadge) scoreBadge.textContent = `Score: ${score} / ${quizCards.length}`;
      });
    });
  });
}

function initLightbox() {
  const lightbox = document.getElementById("imageLightbox");
  const lbImg = document.getElementById("lightboxImg");
  const lbCaption = document.getElementById("lightboxCaption");
  const lbClose = document.getElementById("lightboxClose");

  if (!lightbox || !lbImg) return;

  document.querySelectorAll(".zoomable-figure").forEach((fig) => {
    const img = fig.querySelector("img");
    const cap = fig.querySelector("figcaption span");
    if (!img) return;

    img.addEventListener("click", () => {
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCaption.innerHTML = cap ? cap.innerHTML : "";
      lightbox.classList.add("open");
    });
  });

  const close = () => lightbox.classList.remove("open");
  lbClose?.addEventListener("click", close);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("open")) close();
  });
}