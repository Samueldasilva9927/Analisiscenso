/* ============================================================
   CENSO 2022 · Argentina en datos — app.js
   ============================================================ */
(() => {
  "use strict";

  const C = window.CENSO;
  const prov = C.provincias;
  const provByName = Object.fromEntries(prov.map((p) => [p.provincia, p]));

  /* ----------------------------- helpers ----------------------------- */
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NF0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
  const nf = (d) => new Intl.NumberFormat("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmt = (v) => NF0.format(Math.round(v));
  const dec = (v, d = 1) => nf(d).format(v);
  const pct = (v) => `${dec(v, 1)} %`;
  const compact = (n) => {
    const a = Math.abs(n);
    if (a >= 1e6) return `${dec(n / 1e6, a >= 1e7 ? 0 : 1)} M`;
    if (a >= 1e3) return `${dec(n / 1e3, a >= 1e4 ? 0 : 1)} k`;
    return dec(n, 0);
  };
  const SHORT = {
    "Ciudad Autónoma de Buenos Aires": "CABA",
    "Santiago del Estero": "Sgo. del Estero",
    "Tierra del Fuego": "T. del Fuego",
  };
  const short = (n) => SHORT[n] || n;
  const sum = (arr, key) => arr.reduce((s, x) => s + x[key], 0);
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  const COLORS = {
    cyan: "#22d3ee",
    lime: "#a3e635",
    amber: "#fbbf24",
    magenta: "#e879f9",
    violet: "#8b5cf6",
    orange: "#fb923c",
    rose: "#fb7185",
    slate: "#94a3b8",
  };

  /* --------------------------- Chart defaults --------------------------- */
  Chart.defaults.font.family = "'Inter', 'Segoe UI', sans-serif";
  Chart.defaults.font.size = 11;
  Chart.defaults.color = "#8fa0b8";
  Chart.defaults.borderColor = "rgba(148,163,184,.10)";
  Chart.defaults.animation.duration = REDUCED ? 0 : 900;
  Chart.defaults.animation.easing = "easeOutQuart";
  Object.assign(Chart.defaults.plugins.tooltip, {
    backgroundColor: "rgba(7,11,20,.96)",
    borderColor: "rgba(148,163,184,.22)",
    borderWidth: 1,
    titleColor: "#e8eefb",
    bodyColor: "#b6c4d8",
    titleFont: { family: "'Inter', sans-serif", weight: "600", size: 12 },
    bodyFont: { family: "'Inter', sans-serif", size: 11.5 },
    padding: 11,
    cornerRadius: 9,
    displayColors: true,
    boxPadding: 4,
    usePointStyle: true,
  });

  /* --------------------------- custom plugins --------------------------- */
  const pointLabels = {
    id: "pointLabels",
    afterDatasetsDraw(chart) {
      const cfg = chart.options.plugins.pointLabels;
      if (!cfg || !cfg.enabled) return;
      const { ctx } = chart;
      chart.data.datasets.forEach((ds, di) => {
        if (ds.type === "line") return;
        const meta = chart.getDatasetMeta(di);
        meta.data.forEach((el, i) => {
          const raw = ds.data[i];
          if (!raw || !raw._showLabel) return;
          const r = raw._r || 6;
          ctx.save();
          ctx.font = "600 9.5px Inter, sans-serif";
          ctx.fillStyle = "rgba(203,213,225,.85)";
          ctx.textAlign = "center";
          ctx.fillText(short(raw._prov || ""), el.x, el.y - r - 5);
          ctx.restore();
        });
      });
    },
  };

  const barLabels = {
    id: "barLabels",
    afterDatasetsDraw(chart) {
      const cfg = chart.options.plugins.barLabels;
      if (!cfg || !cfg.enabled) return;
      const { ctx, chartArea } = chart;
      chart.data.datasets.forEach((ds, di) => {
        if (ds.type === "line") return;
        const meta = chart.getDatasetMeta(di);
        meta.data.forEach((el, i) => {
          const raw = ds.data[i];
          if (raw == null) return;
          const num = typeof raw === "number" ? raw : Number(raw);
          if (!Number.isFinite(num)) return;
          const txt = cfg.format === "pct" ? `${dec(num, 0)} %` : compact(num);
          ctx.save();
          ctx.font = "600 9px Inter, sans-serif";
          ctx.textBaseline = "middle";
          ctx.textAlign = "left";
          ctx.fillStyle = "rgba(143,160,184,.9)";
          let x = el.x + 6;
          if (el.x + ctx.measureText(txt).width + 8 > chartArea.right) {
            x = el.x - 6;
            ctx.textAlign = "right";
            ctx.fillStyle = "rgba(4,18,15,.85)";
          }
          ctx.fillText(txt, x, el.y);
          ctx.restore();
        });
      });
    },
  };

  const endLabels = {
    id: "endLabels",
    afterDatasetsDraw(chart) {
      const cfg = chart.options.plugins.endLabels;
      if (!cfg || !cfg.enabled) return;
      const { ctx, chartArea } = chart;
      chart.data.datasets.forEach((ds, di) => {
        const meta = chart.getDatasetMeta(di);
        const last = meta.data[meta.data.length - 1];
        if (!last) return;
        const raw = ds.data[ds.data.length - 1];
        ctx.save();
        ctx.font = "600 10px Inter, sans-serif";
        ctx.fillStyle = ds.borderColor;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(`${dec(raw, 1)} %`, Math.min(last.x + 8, chartArea.right + 2), last.y);
        ctx.restore();
      });
    },
  };

  const centerText = {
    id: "centerText",
    afterDraw(chart) {
      const cfg = chart.options.plugins.centerText;
      if (!cfg || !cfg.value) return;
      const { ctx, chartArea } = chart;
      const x = (chartArea.left + chartArea.right) / 2;
      const y = (chartArea.top + chartArea.bottom) / 2;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 26px 'Space Grotesk', sans-serif";
      ctx.fillStyle = "#e8eefb";
      ctx.fillText(cfg.value, x, y - 6);
      ctx.font = "500 8.5px Inter, sans-serif";
      ctx.fillStyle = "#64748b";
      ctx.fillText(cfg.sub || "", x, y + 15);
      ctx.restore();
    },
  };

  Chart.register(pointLabels, barLabels, endLabels, centerText);

  /* ------------------------- lazy initialisation ------------------------- */
  const chartIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const fn = e.target._init;
          e.target._init = null;
          chartIO.unobserve(e.target);
          if (fn) fn();
        }
      });
    },
    { rootMargin: "320px 0px" }
  );

  function lazy(canvasId, init) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const box = canvas.closest(".chart-box");
    box._init = init;
    chartIO.observe(box);
  }

  const onceIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          onceIO.unobserve(e.target);
          e.target._once && e.target._once();
        }
      });
    },
    { threshold: 0.15 }
  );
  const onceVisible = (el, fn) => {
    el._once = fn;
    onceIO.observe(el);
  };

  const baseOptions = (extra = {}) => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "nearest", intersect: true },
    ...extra,
  });

  const gridX = { grid: { color: "rgba(148,163,184,.07)" }, border: { display: false } };
  const gridY = { grid: { color: "rgba(148,163,184,.07)" }, border: { display: false } };

  /* ============================== 1. GAUGE ============================== */
  const gaugeArc = document.getElementById("gaugeValue");
  const gaugeNeedle = document.getElementById("gaugeNeedle");
  const gaugeBig = document.getElementById("gaugeBig");
  const gaugeBadge = document.getElementById("gaugeBadge");
  const gaugeTicks = document.getElementById("gaugeTicks");
  const gaugeLen = 283;

  (function buildTicks() {
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI + (Math.PI * i) / 10;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", 120 + 82 * Math.cos(a));
      line.setAttribute("y1", 130 + 82 * Math.sin(a));
      line.setAttribute("x2", 120 + 88 * Math.cos(a));
      line.setAttribute("y2", 130 + 88 * Math.sin(a));
      gaugeTicks.appendChild(line);
    }
  })();

  function setGauge(p) {
    gaugeArc.style.strokeDashoffset = gaugeLen * (1 - p / 100);
    gaugeNeedle.style.transform = `rotate(${-90 + (180 * p) / 100}deg)`;
    gaugeBig.textContent = `${dec(p, 1)}%`;
    gaugeBadge.textContent = pct(p);
  }

  const internet = C.indicadores.find((i) => i.indicador.startsWith("Hogares con internet"));
  setTimeout(() => setGauge(internet.argentina), 450);

  /* ============================ 2. KPIs ============================ */
  const KPI_MAP = {
    poblacion: { key: "Población total", decimals: 0 },
    hogares: { key: "Hogares", decimals: 0 },
    viviendas: { key: "Viviendas particulares ocupadas", decimals: 0 },
    superficie: { key: "Superficie (km²)", decimals: 1 },
    densidad: { key: "Densidad (habitantes por km²)", decimals: 1 },
    edad: { key: "Edad mediana (años)", decimals: 0 },
  };
  const indicators = Object.fromEntries(C.indicadores.map((i) => [i.indicador, i]));
  let currentRegion = "argentina";

  function animateNumber(el, to, decimals) {
    if (!el) return;
    if (el._raf) cancelAnimationFrame(el._raf);
    const from = Number(el.dataset.current || 0);
    const start = performance.now();
    const dur = REDUCED ? 0 : 1200;
    const formatter = nf(decimals);
    const tick = (now) => {
      const t = dur === 0 ? 1 : Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = from + (to - from) * eased;
      el.textContent = formatter.format(value);
      if (t < 1) el._raf = requestAnimationFrame(tick);
      else {
        el.textContent = formatter.format(to);
        el.dataset.current = to;
      }
    };
    el._raf = requestAnimationFrame(tick);
  }

  function updateKPIs(region, animate = true) {
    Object.entries(KPI_MAP).forEach(([id, cfg]) => {
      const row = indicators[cfg.key];
      if (!row) return;
      const el = document.querySelector(`[data-kpi="${id}"]`);
      if (animate) animateNumber(el, row[region], cfg.decimals);
      else {
        el.textContent = nf(cfg.decimals).format(row[region]);
        el.dataset.current = row[region];
      }
    });
  }
  updateKPIs("argentina", true);

  /* ----------------------------- region switch ----------------------------- */
  function positionPill() {
    const active = document.querySelector(".region-btn.is-active");
    const pill = document.getElementById("regionPill");
    if (!active || !pill) return;
    pill.style.left = `${active.offsetLeft}px`;
    pill.style.width = `${active.offsetWidth}px`;
  }

  document.querySelectorAll(".region-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("is-active")) return;
      document.querySelectorAll(".region-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      positionPill();
      currentRegion = btn.dataset.region;
      updateKPIs(currentRegion);
      setGauge(internet[currentRegion]);
      document.getElementById("regionBadge").textContent =
        currentRegion === "argentina" ? "Argentina" : "Catamarca";
      document.getElementById("serviceBars").dataset.region = currentRegion;
    });
  });
  window.addEventListener("load", positionPill);
  window.addEventListener("resize", positionPill);
  positionPill();

  /* --------------------------- service bars --------------------------- */
  const SERVICE_NAMES = {
    "Agua de red": "Agua de red",
    "Cloaca": "Cloaca",
    "Gas de red para cocinar": "Gas de red",
    "Internet en la vivienda": "Internet",
    "Computadora o tablet": "Computadora",
    "Obra social o prepaga (% de personas)": "Obra social",
  };

  function buildServiceBars() {
    const host = document.getElementById("serviceBars");
    host.dataset.region = currentRegion;
    host.innerHTML = C.comparacion
      .map((row) => {
        const name = SERVICE_NAMES[row.indicador] || row.indicador;
        const delta = row.catamarca - row.argentina;
        const cls = delta >= 0 ? "delta-up" : "delta-down";
        const sign = delta >= 0 ? "+" : "−";
        return `
          <div class="bar-row" title="${name}: Argentina ${pct(row.argentina)} · Catamarca ${pct(row.catamarca)}">
            <div class="bar-row-top">
              <span class="bar-name">${name}</span>
              <span class="bar-delta ${cls}">${sign}${dec(Math.abs(delta), 1)} pts</span>
            </div>
            <div class="bar-line"><div class="bar-fill ar" data-w="${row.argentina}"></div></div>
            <div class="bar-line ca-line"><div class="bar-fill ca" data-w="${row.catamarca}"></div></div>
            <div class="bar-values"><span>AR ${dec(row.argentina, 1)} %</span><span>CA ${dec(row.catamarca, 1)} %</span></div>
          </div>`;
      })
      .join("");

    onceVisible(host, () => {
      host.querySelectorAll(".bar-fill").forEach((el, i) => {
        setTimeout(() => {
          el.style.width = `${el.dataset.w}%`;
        }, i * 90);
      });
    });
  }
  buildServiceBars();

  /* ============================ 3. RANKING ============================ */
  let rankingChart = null;

  function initRanking(mode = "p2022") {
    const canvas = document.getElementById("chartRanking");
    if (!canvas) return;
    if (rankingChart) rankingChart.destroy();

    let rows, values, colors, tickCb, tooltipLabel;
    if (mode === "p2022") {
      rows = [...prov].sort((a, b) => a.p2022 - b.p2022);
      values = rows.map((r) => r.p2022);
      const max = Math.max(...values);
      colors = values.map((v) => `rgba(34,211,238,${(0.22 + 0.68 * (v / max)).toFixed(3)})`);
      tickCb = (v) => compact(v);
      tooltipLabel = (ctx) => {
        const r = rows[ctx.dataIndex];
        return [`${fmt(r.p2022)} habitantes`, `2010: ${fmt(r.p2010)} · ${dec(r.crecimiento, 1)} % más`];
      };
    } else {
      rows = [...prov].sort((a, b) => a.crecimiento - b.crecimiento);
      values = rows.map((r) => r.crecimiento);
      const min = Math.min(...values);
      const max = Math.max(...values);
      colors = values.map((v) => {
        const t = (v - min) / (max - min || 1);
        return `hsla(${48 - 40 * t}, 92%, ${58 + 8 * t}%, .88)`;
      });
      tickCb = (v) => `${dec(v, 0)} %`;
      tooltipLabel = (ctx) => {
        const r = rows[ctx.dataIndex];
        return [`+${dec(r.crecimiento, 1)} % de crecimiento`, `${fmt(r.p2010)} → ${fmt(r.p2022)} hab.`];
      };
    }

    rankingChart = new Chart(canvas, {
      type: "bar",
      data: {
        labels: rows.map((r) => short(r.provincia)),
        datasets: [
          {
            data: values,
            backgroundColor: colors,
            hoverBackgroundColor: COLORS.lime,
            borderRadius: 6,
            borderSkipped: false,
            barPercentage: 0.82,
            categoryPercentage: 0.9,
          },
        ],
      },
      options: baseOptions({
        indexAxis: "y",
        layout: { padding: { right: 54, left: 2 } },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: tooltipLabel } },
          barLabels: {
            enabled: true,
            format: mode === "p2022" ? "compact" : "pct",
          },
        },
        scales: {
          x: {
            ...gridX,
            beginAtZero: true,
            ticks: { callback: tickCb, maxTicksLimit: 6, font: { size: 9.5 } },
          },
          y: {
            ...gridY,
            grid: { display: false },
            ticks: { font: { size: 10 }, color: "#a9b8cc" },
          },
        },
      }),
    });
  }
  lazy("chartRanking", () => initRanking("p2022"));

  document.querySelectorAll('[data-seg="provRank"] button').forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll('[data-seg="provRank"] button').forEach((x) => x.classList.remove("is-active"));
      b.classList.add("is-active");
      initRanking(b.dataset.mode);
    });
  });

  /* ============================ 4. BUBBLE ============================ */
  lazy("chartBubble", () => {
    const maxP = Math.max(...prov.map((p) => p.p2022));
    const points = prov.map((p) => ({
      x: p.superficie,
      y: p.densidad,
      r: 5 + 24 * Math.sqrt(p.p2022 / maxP),
      _prov: p.provincia,
      _r: 5 + 24 * Math.sqrt(p.p2022 / maxP),
      _showLabel: ["Ciudad Autónoma de Buenos Aires", "Catamarca", "Tierra del Fuego", "Tucumán", "Buenos Aires"].includes(p.provincia),
    }));
    const colors = prov.map((p) =>
      p.provincia === "Catamarca" ? "rgba(163,230,53,.72)" : p.provincia === "Ciudad Autónoma de Buenos Aires" ? "rgba(251,191,36,.7)" : "rgba(34,211,238,.32)"
    );
    const borders = prov.map((p) =>
      p.provincia === "Catamarca" ? COLORS.lime : p.provincia === "Ciudad Autónoma de Buenos Aires" ? COLORS.amber : "rgba(34,211,238,.7)"
    );

    new Chart(document.getElementById("chartBubble"), {
      type: "bubble",
      data: {
        datasets: [
          {
            label: "Provincias",
            data: points,
            backgroundColor: colors,
            borderColor: borders,
            borderWidth: 1.4,
            hoverBorderWidth: 2.4,
          },
        ],
      },
      options: baseOptions({
        plugins: {
          legend: { display: false },
          pointLabels: { enabled: true },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const p = provByName[ctx.raw._prov];
                return [
                  p.provincia,
                  `${fmt(p.p2022)} hab. · ${dec(p.densidad, 1)} hab/km²`,
                  `${fmt(p.superficie)} km² · ${dec(p.crecimiento, 1)} % de crecimiento`,
                ];
              },
            },
          },
        },
        scales: {
          x: {
            type: "logarithmic",
            ...gridX,
            title: { display: true, text: "Superficie (km²) — escala log", color: "#64748b", font: { size: 9.5 } },
            ticks: { callback: (v) => compact(v), maxTicksLimit: 7, font: { size: 9.5 } },
          },
          y: {
            type: "logarithmic",
            ...gridY,
            title: { display: true, text: "Densidad (hab/km²) — escala log", color: "#64748b", font: { size: 9.5 } },
            ticks: { callback: (v) => compact(v), maxTicksLimit: 7, font: { size: 9.5 } },
          },
        },
      }),
    });
  });

  /* ============================ 5. GROWTH ============================ */
  lazy("chartGrowth", () => {
    const rows = [...prov].sort((a, b) => a.crecimiento - b.crecimiento);
    new Chart(document.getElementById("chartGrowth"), {
      type: "bar",
      data: {
        labels: rows.map((r) => short(r.provincia)),
        datasets: [
          {
            data: rows.map((r) => r.crecimiento),
            backgroundColor: rows.map((r) => {
              const t = (r.crecimiento - 7) / (46 - 7);
              return `hsla(${48 - 42 * t}, 92%, ${60 + 6 * t}%, .85)`;
            }),
            hoverBackgroundColor: COLORS.lime,
            borderRadius: 5,
            borderSkipped: false,
            barPercentage: 0.72,
          },
        ],
      },
      options: baseOptions({
        indexAxis: "y",
        layout: { padding: { right: 46 } },
        plugins: {
          legend: { display: false },
          barLabels: { enabled: true, format: "pct" },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const r = rows[ctx.dataIndex];
                return [
                  `+${dec(r.crecimiento, 1)} % entre censos`,
                  `${fmt(r.p2010)} → ${fmt(r.p2022)} habitantes`,
                ];
              },
            },
          },
        },
        scales: {
          x: { ...gridX, beginAtZero: true, max: 52, ticks: { callback: (v) => `${v} %`, font: { size: 9.5 } } },
          y: { ...gridY, grid: { display: false }, ticks: { font: { size: 10 } } },
        },
      }),
    });
  });

  /* ============================ 6. PROVINCE TABLE ============================ */
  const tableState = { key: "p2022", dir: -1, q: "" };

  function renderProvTable() {
    const body = document.getElementById("provTableBody");
    const q = tableState.q
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    let rows = prov.filter((p) =>
      p.provincia
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .includes(q)
    );
    rows = [...rows].sort((a, b) => {
      const va = a[tableState.key];
      const vb = b[tableState.key];
      if (typeof va === "string") return va.localeCompare(vb, "es") * tableState.dir;
      return (va - vb) * tableState.dir;
    });
    const maxGrowth = 46;
    body.innerHTML = rows
      .map(
        (r) => `
        <tr>
          <td>${r.provincia}</td>
          <td class="num">${fmt(r.p2010)}</td>
          <td class="num">${fmt(r.p2022)}</td>
          <td class="num">
            <span class="growth-cell">
              <span class="growth-bar"><i style="width:${(r.crecimiento / maxGrowth) * 100}%"></i></span>
              ${dec(r.crecimiento, 1)} %
            </span>
          </td>
          <td class="num">${dec(r.densidad, 1)}</td>
        </tr>`
      )
      .join("");
    if (!rows.length) body.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:24px;color:#64748b">Sin resultados</td></tr>`;

    document.querySelectorAll("#provTable th").forEach((th) => {
      const active = th.dataset.sort === tableState.key;
      th.classList.toggle("is-sorted", active);
      const arrow = th.querySelector(".arrow");
      if (arrow) arrow.textContent = active ? (tableState.dir === 1 ? "▲" : "▼") : "";
    });
  }

  document.querySelectorAll("#provTable th").forEach((th) => {
    th.addEventListener("click", () => {
      const key = th.dataset.sort;
      if (tableState.key === key) tableState.dir *= -1;
      else {
        tableState.key = key;
        tableState.dir = key === "provincia" ? 1 : -1;
      }
      renderProvTable();
    });
  });
  document.getElementById("tableSearch").addEventListener("input", (e) => {
    tableState.q = e.target.value;
    renderProvTable();
  });
  renderProvTable();

  /* ============================ 7. COCINA ============================ */
  const COCINA_KEYS = [
    { k: "gasRed", label: "Gas de red", color: "#22d3ee" },
    { k: "gasGarrafa", label: "Garrafa", color: "#fbbf24" },
    { k: "electricidad", label: "Electricidad", color: "#a3e635" },
    { k: "gasTubo", label: "Gas en tubo / a granel", color: "#8b5cf6" },
    { k: "lena", label: "Leña o carbón", color: "#fb923c" },
    { k: "otro", label: "Otro", color: "#64748b" },
  ];
  let cocinaChart = null;
  let cocinaMode = "pct";

  function cocinaLegend() {
    const host = document.getElementById("cocinaLegend");
    host.innerHTML = COCINA_KEYS.map(
      (d, i) => `<span data-i="${i}"><i style="background:${d.color}"></i>${d.label}</span>`
    ).join("");
    host.querySelectorAll("span").forEach((span) => {
      span.style.cursor = "pointer";
      span.addEventListener("click", () => {
        if (!cocinaChart) return;
        const i = Number(span.dataset.i);
        const visible = cocinaChart.isDatasetVisible(i);
        cocinaChart.setDatasetVisibility(i, !visible);
        span.style.opacity = visible ? "0.35" : "1";
        cocinaChart.update();
      });
    });
  }

  function initCocina(mode) {
    cocinaMode = mode;
    const canvas = document.getElementById("chartCocina");
    if (cocinaChart) cocinaChart.destroy();
    const rows = [...C.cocina].sort((a, b) => a.gasRed / a.total - b.gasRed / b.total);
    const isPct = mode === "pct";

    const datasets = COCINA_KEYS.map((d) => ({
      label: d.label,
      data: rows.map((r) => (isPct ? (r[d.k] / r.total) * 100 : r[d.k])),
      backgroundColor: d.color,
      hoverBackgroundColor: d.color,
      borderColor: "rgba(5,7,13,.55)",
      borderWidth: 0.6,
      borderRadius: 2,
      borderSkipped: false,
      barPercentage: 0.88,
      categoryPercentage: 0.9,
    }));

    cocinaChart = new Chart(canvas, {
      type: "bar",
      data: { labels: rows.map((r) => short(r.provincia)), datasets },
      options: baseOptions({
        indexAxis: "y",
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const r = rows[ctx.dataIndex];
                const raw = r[COCINA_KEYS[ctx.datasetIndex].k];
                return `${ctx.dataset.label}: ${fmt(raw)} hogares · ${pct((raw / r.total) * 100)}`;
              },
              afterBody: (items) => {
                const r = rows[items[0].dataIndex];
                return [`Total: ${fmt(r.total)} hogares`];
              },
            },
          },
        },
        scales: {
          x: isPct
            ? { ...gridX, stacked: true, max: 100, ticks: { callback: (v) => `${v} %`, maxTicksLimit: 6 } }
            : { ...gridX, stacked: true, ticks: { callback: (v) => compact(v), maxTicksLimit: 6 } },
          y: { ...gridY, stacked: true, grid: { display: false }, ticks: { font: { size: 10 } } },
        },
      }),
    });
    cocinaLegend();
  }

  lazy("chartCocina", () => initCocina("pct"));
  document.querySelectorAll('[data-seg="cocina"] button').forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll('[data-seg="cocina"] button').forEach((x) => x.classList.remove("is-active"));
      b.classList.add("is-active");
      initCocina(b.dataset.mode);
    });
  });

  /* ============================ 8. HEATMAP ============================ */
  const HEAT_COLS = [
    { k: "agua", label: "Agua", icon: "🚰" },
    { k: "cloaca", label: "Cloaca", icon: "🚽" },
    { k: "gasRed", label: "Gas red", icon: "🔥" },
    { k: "internet", label: "Internet", icon: "📶" },
    { k: "computadora", label: "Compu", icon: "💻" },
  ];
  let heatMode = "internet";

  const HEAT_STOPS = [
    [0, [59, 10, 42]],
    [32, [140, 16, 62]],
    [52, [234, 88, 12]],
    [68, [245, 158, 11]],
    [82, [34, 211, 238]],
    [100, [163, 230, 53]],
  ];

  function heatColor(v) {
    let a = HEAT_STOPS[0];
    let b = HEAT_STOPS[HEAT_STOPS.length - 1];
    for (let i = 0; i < HEAT_STOPS.length - 1; i++) {
      if (v >= HEAT_STOPS[i][0] && v <= HEAT_STOPS[i + 1][0]) {
        a = HEAT_STOPS[i];
        b = HEAT_STOPS[i + 1];
        break;
      }
    }
    const t = (v - a[0]) / (b[0] - a[0] || 1);
    const c = a[1].map((x, i) => Math.round(x + (b[1][i] - x) * t));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  }

  function buildHeatmap() {
    const host = document.getElementById("heatmap");
    const rows = [...C.servicios];
    if (heatMode === "internet") rows.sort((a, b) => b.internet - a.internet);
    else rows.sort((a, b) => a.provincia.localeCompare(b.provincia, "es"));

    const heads = HEAT_COLS.map(
      (c) => `<div class="heat-colhead"><span class="h-icon">${c.icon}</span><span>${c.label}</span></div>`
    ).join("");

    const body = rows
      .map((r, ri) => {
        const cells = HEAT_COLS.map((c, ci) => {
          const v = r[c.k];
          const light = v >= 66 ? " is-light" : "";
          return `<div class="heat-cell${light}" style="background:${heatColor(v)};animation-delay:${ri * 9 + ci * 4}ms"
            data-prov="${r.provincia}" data-serv="${c.label}" data-v="${v}">${dec(v, 1)}</div>`;
        }).join("");
        return `<div class="heat-prov">${r.provincia}</div>${cells}`;
      })
      .join("");

    host.innerHTML = `<div class="heat-colhead"></div>${heads}${body}`;
  }

  (function heatTooltip() {
    const tip = document.createElement("div");
    tip.className = "heat-tooltip";
    document.body.appendChild(tip);
    const host = document.getElementById("heatmap");
    host.addEventListener("mousemove", (e) => {
      const cell = e.target.closest(".heat-cell");
      if (!cell) {
        tip.style.opacity = "0";
        return;
      }
      tip.innerHTML = `${cell.dataset.prov}<br><b>${cell.dataset.serv}: ${dec(Number(cell.dataset.v), 1)} %</b>`;
      tip.style.left = `${e.clientX}px`;
      tip.style.top = `${e.clientY - 12}px`;
      tip.style.opacity = "1";
    });
    host.addEventListener("mouseleave", () => (tip.style.opacity = "0"));
  })();

  buildHeatmap();
  document.querySelectorAll('[data-seg="heat"] button').forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll('[data-seg="heat"] button').forEach((x) => x.classList.remove("is-active"));
      b.classList.add("is-active");
      heatMode = b.dataset.mode;
      buildHeatmap();
    });
  });

  /* ============================ 9. CENSOS ============================ */
  lazy("chartCensos", () => {
    const rows = C.censos;
    const growth = rows.map((r, i) =>
      i === 0 ? null : ((r.poblacion - rows[i - 1].poblacion) / rows[i - 1].poblacion) * 100
    );

    new Chart(document.getElementById("chartCensos"), {
      type: "line",
      data: {
        labels: rows.map((r) => r.anio),
        datasets: [
          {
            type: "bar",
            label: "Crecimiento entre censos",
            data: growth,
            yAxisID: "y1",
            backgroundColor: "rgba(163,230,53,.20)",
            hoverBackgroundColor: "rgba(163,230,53,.45)",
            borderRadius: 4,
            barPercentage: 0.62,
            order: 2,
          },
          {
            label: "Población total",
            data: rows.map((r) => r.poblacion),
            yAxisID: "y",
            borderColor: COLORS.cyan,
            borderWidth: 2.4,
            tension: 0.35,
            pointRadius: 3.5,
            pointHoverRadius: 7,
            pointBackgroundColor: "#05070d",
            pointBorderColor: COLORS.cyan,
            pointBorderWidth: 2,
            fill: true,
            backgroundColor: (ctx) => {
              const { chart } = ctx;
              const area = chart.chartArea;
              if (!area) return "rgba(34,211,238,.15)";
              const g = chart.ctx.createLinearGradient(0, area.top, 0, area.bottom);
              g.addColorStop(0, "rgba(34,211,238,.32)");
              g.addColorStop(0.65, "rgba(34,211,238,.06)");
              g.addColorStop(1, "rgba(34,211,238,0)");
              return g;
            },
            order: 1,
          },
        ],
      },
      options: baseOptions({
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => `Censo ${items[0].label}`,
              label: (ctx) =>
                ctx.dataset.type === "bar"
                  ? `Crecimiento: ${dec(ctx.raw, 1)} %`
                  : `Población: ${fmt(ctx.raw)}`,
            },
          },
        },
        scales: {
          x: { ...gridX, ticks: { font: { size: 9.5 }, maxRotation: 0 } },
          y: {
            ...gridY,
            ticks: { callback: (v) => compact(v), maxTicksLimit: 6 },
            title: { display: true, text: "Población", color: "#64748b", font: { size: 9.5 } },
          },
          y1: {
            position: "right",
            grid: { display: false },
            border: { display: false },
            max: 45,
            ticks: { callback: (v) => `${v} %`, maxTicksLimit: 5, font: { size: 9 } },
          },
        },
      }),
    });
  });

  /* ============================ 10. MAYORES 65 ============================ */
  lazy("chartMayores", () => {
    const rows = C.mayores65;
    new Chart(document.getElementById("chartMayores"), {
      type: "line",
      data: {
        labels: rows.map((r) => r.anio),
        datasets: [
          {
            label: "Argentina",
            data: rows.map((r) => r.argentina),
            borderColor: COLORS.cyan,
            borderWidth: 2.4,
            tension: 0.35,
            pointRadius: 3,
            pointHoverRadius: 6,
            pointBackgroundColor: "#05070d",
            pointBorderColor: COLORS.cyan,
            pointBorderWidth: 2,
            fill: true,
            backgroundColor: "rgba(34,211,238,.07)",
          },
          {
            label: "Catamarca",
            data: rows.map((r) => r.catamarca),
            borderColor: COLORS.lime,
            borderWidth: 2.4,
            tension: 0.35,
            pointRadius: 3,
            pointHoverRadius: 6,
            pointBackgroundColor: "#05070d",
            pointBorderColor: COLORS.lime,
            pointBorderWidth: 2,
            fill: false,
          },
        ],
      },
      options: baseOptions({
        layout: { padding: { right: 34 } },
        plugins: {
          legend: { display: false },
          endLabels: { enabled: true },
          tooltip: {
            callbacks: { label: (ctx) => `${ctx.dataset.label}: ${dec(ctx.raw, 1)} %` },
          },
        },
        scales: {
          x: { ...gridX, ticks: { font: { size: 9.5 }, maxRotation: 0 } },
          y: {
            ...gridY,
            min: 0,
            max: 14,
            ticks: { callback: (v) => `${v} %`, stepSize: 2 },
          },
        },
      }),
    });
  });

  /* ============================ 11. SCATTER ============================ */
  let scatterChart = null;
  let scatterMode = "log";
  const LABEL_PROVS = [
    "Ciudad Autónoma de Buenos Aires",
    "Catamarca",
    "Tierra del Fuego",
    "Santa Cruz",
    "La Pampa",
    "Tucumán",
    "Buenos Aires",
  ];

  function initScatter(mode) {
    scatterMode = mode;
    const canvas = document.getElementById("chartScatter");
    if (scatterChart) scatterChart.destroy();

    const excludeCaba = mode === "nocaba";
    const isLog = mode !== "linear";
    const rows = excludeCaba ? C.densidadInternet.filter((r) => !r.provincia.startsWith("Ciudad")) : C.densidadInternet;

    const pts = rows.map((r) => ({
      x: isLog ? Math.log10(r.densidad) : r.densidad,
      y: r.internet,
      _prov: r.provincia,
      _r: 6,
      _showLabel: LABEL_PROVS.includes(r.provincia),
    }));

    // regresión lineal simple
    const n = pts.length;
    const sx = pts.reduce((s, p) => s + p.x, 0);
    const sy = pts.reduce((s, p) => s + p.y, 0);
    const sxy = pts.reduce((s, p) => s + p.x * p.y, 0);
    const sxx = pts.reduce((s, p) => s + p.x * p.x, 0);
    const syy = pts.reduce((s, p) => s + p.y * p.y, 0);
    const b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    const a = (sy - b * sx) / n;
    const r = (n * sxy - sx * sy) / Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
    document.getElementById("corrBadge").textContent = `r = ${dec(r, 2).replace(".", ",")}`;

    const xs = pts.map((p) => p.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const trend = {
      type: "line",
      label: "Tendencia",
      data: [
        { x: minX, y: a + b * minX },
        { x: maxX, y: a + b * maxX },
      ],
      borderColor: "rgba(163,230,53,.55)",
      borderWidth: 1.6,
      borderDash: [6, 5],
      pointRadius: 0,
      fill: false,
      order: 2,
    };

    scatterChart = new Chart(canvas, {
      type: "scatter",
      data: {
        datasets: [
          trend,
          {
            label: "Provincia",
            data: pts,
            backgroundColor: rows.map((p) =>
              p.provincia === "Catamarca" ? "rgba(163,230,53,.9)" : "rgba(34,211,238,.55)"
            ),
            borderColor: rows.map((p) => (p.provincia === "Catamarca" ? COLORS.lime : "rgba(34,211,238,.95)")),
            borderWidth: 1.4,
            pointRadius: rows.map((p) => (p.provincia === "Catamarca" ? 8 : 5.5)),
            pointHoverRadius: 9,
            order: 1,
          },
        ],
      },
      options: baseOptions({
        plugins: {
          legend: { display: false },
          pointLabels: { enabled: true },
          tooltip: {
            callbacks: {
              title: (items) => items[0].raw._prov,
              label: (ctx) => {
                const p = provByName[ctx.raw._prov];
                return [`${dec(p.densidad, 1)} hab/km²`, `${dec(p.internet, 1)} % con internet`];
              },
            },
          },
        },
        scales: {
          x: {
            ...gridX,
            type: isLog ? "logarithmic" : "linear",
            title: { display: true, text: isLog ? "Densidad (hab/km²) — log" : "Densidad (hab/km²)", color: "#64748b", font: { size: 9.5 } },
            ticks: isLog
              ? { callback: (v) => compact(v), maxTicksLimit: 8, font: { size: 9 } }
              : { callback: (v) => compact(v), maxTicksLimit: 6, font: { size: 9 } },
          },
          y: {
            ...gridY,
            min: 40,
            max: 95,
            title: { display: true, text: "Hogares con internet (%)", color: "#64748b", font: { size: 9.5 } },
            ticks: { callback: (v) => `${v} %`, stepSize: 10 },
          },
        },
      }),
    });
  }

  lazy("chartScatter", () => initScatter("log"));
  document.querySelectorAll('[data-seg="scatter"] button').forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll('[data-seg="scatter"] button').forEach((x) => x.classList.remove("is-active"));
      b.classList.add("is-active");
      initScatter(b.dataset.mode);
    });
  });

  /* ============================ 12. SALUD ============================ */
  const HEALTH_COLORS = ["#22d3ee", "#8b5cf6", "#fb7185"];
  let saludChart = null;
  let sexoChart = null;
  let saludRegion = "argentina";

  function initSalud(region) {
    saludRegion = region;
    const cobertura = C.salud.cobertura;
    const sexo = C.salud.sexo;
    const isAR = region === "argentina";
    const total = sum(cobertura, region);
    const sinCobertura = cobertura.find((c) => c.nombre.toLowerCase().includes("no tiene"));

    if (saludChart) saludChart.destroy();
    if (sexoChart) sexoChart.destroy();

    saludChart = new Chart(document.getElementById("chartSalud"), {
      type: "doughnut",
      data: {
        labels: cobertura.map((c) => c.nombre),
        datasets: [
          {
            data: cobertura.map((c) => c[region]),
            backgroundColor: HEALTH_COLORS,
            borderColor: "#080c16",
            borderWidth: 2,
            hoverOffset: 10,
            spacing: 3,
            borderRadius: 5,
          },
        ],
      },
      options: baseOptions({
        cutout: "68%",
        plugins: {
          legend: { display: false },
          centerText: { value: pct((sinCobertura[region] / total) * 100), sub: "SIN COBERTURA" },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.label}: ${fmt(ctx.raw)} (${pct((ctx.raw / total) * 100)})`,
            },
          },
        },
      }),
    });

    sexoChart = new Chart(document.getElementById("chartSexo"), {
      type: "polarArea",
      data: {
        labels: sexo.map((s) => s.nombre),
        datasets: [
          {
            data: sexo.map((s) => s[region]),
            backgroundColor: ["rgba(232,121,249,.72)", "rgba(34,211,238,.72)"],
            borderColor: "#080c16",
            borderWidth: 2,
          },
        ],
      },
      options: baseOptions({
        plugins: {
          legend: {
            display: true,
            position: "bottom",
            labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: "circle", padding: 12, font: { size: 10 } },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const totalSexo = sum(sexo, region);
                return `${ctx.label}: ${pct((ctx.raw / totalSexo) * 100)}`;
              },
            },
          },
        },
        scales: {
          r: {
            grid: { color: "rgba(148,163,184,.12)" },
            angleLines: { color: "rgba(148,163,184,.12)" },
            ticks: { display: false },
          },
        },
      }),
    });

    document.getElementById("saludInsight").innerHTML = isAR
      ? `En Argentina, <b>${pct((sinCobertura.argentina / total) * 100)}</b> de la población no tiene cobertura de salud: ${fmt(sinCobertura.argentina)} personas.`
      : `En Catamarca, <b>${pct((sinCobertura.catamarca / total) * 100)}</b> de la población no tiene cobertura de salud: ${fmt(sinCobertura.catamarca)} personas.`;

    const totalSexo = sum(sexo, region);
    const sexColors = ["#e879f9", "#22d3ee"];
    document.getElementById("duoStats").innerHTML = sexo
      .map(
        (s, i) => `<div class="duo-stat"><i style="background:${sexColors[i]}"></i>${s.nombre}<b>${pct((s[region] / totalSexo) * 100)}</b></div>`
      )
      .join("");
  }

  lazy("chartSalud", () => initSalud("argentina"));

  document.querySelectorAll('[data-seg="salud"] button').forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll('[data-seg="salud"] button').forEach((x) => x.classList.remove("is-active"));
      b.classList.add("is-active");
      initSalud(b.dataset.mode);
    });
  });

  /* ============================ 13. PIRÁMIDE ============================ */
  lazy("chartPiramide", () => {
    const rows = C.edades;
    new Chart(document.getElementById("chartPiramide"), {
      type: "bar",
      data: {
        labels: rows.map((r) => r.edad),
        datasets: [
          {
            label: "Mujeres",
            data: rows.map((r) => -r.mujeres),
            backgroundColor: "rgba(232,121,249,.62)",
            hoverBackgroundColor: COLORS.magenta,
            borderRadius: 3,
            borderSkipped: false,
          },
          {
            label: "Varones",
            data: rows.map((r) => r.varones),
            backgroundColor: "rgba(34,211,238,.62)",
            hoverBackgroundColor: COLORS.cyan,
            borderRadius: 3,
            borderSkipped: false,
          },
        ],
      },
      options: baseOptions({
        indexAxis: "y",
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => `${items[0].label} años`,
              label: (ctx) => `${ctx.dataset.label}: ${fmt(Math.abs(ctx.raw))}`,
            },
          },
        },
        scales: {
          x: {
            ...gridX,
            stacked: true,
            ticks: { callback: (v) => compact(Math.abs(v)), maxTicksLimit: 7, font: { size: 9 } },
          },
          y: { ...gridY, stacked: true, grid: { display: false }, ticks: { font: { size: 9.5 } } },
        },
      }),
    });
  });

  /* ============================ 14. FUNNEL ============================ */
  function buildFunnel() {
    const host = document.getElementById("funnel");
    const rows = C.educacion;
    const first = rows[0].personas;
    const colors = ["#22d3ee", "#38d9c8", "#7fe07f", "#c4e84a", "#fbbf24"];
    host.innerHTML = rows
      .map((r, i) => {
        const share = (r.personas / first) * 100;
        const drop = i === 0 ? "" : `−${dec(((rows[i - 1].personas - r.personas) / rows[i - 1].personas) * 100, 1)} %`;
        return `
          <div class="funnel-row">
            <div class="funnel-top">
              <span class="funnel-label">${r.etapa}</span>
              <span class="funnel-num">${fmt(r.personas)}<small>${dec(share, 1)} % del total</small></span>
            </div>
            <div class="funnel-track">
              <div class="funnel-fill" data-w="${share}" style="background:linear-gradient(90deg, ${colors[i]}, ${colors[i]}cc); width:0"></div>
            </div>
            ${drop ? `<span class="funnel-drop">${drop} menos que la etapa anterior</span>` : ""}
          </div>`;
      })
      .join("");

    onceVisible(host, () => {
      host.querySelectorAll(".funnel-fill").forEach((el, i) => {
        setTimeout(() => {
          el.style.width = `${Math.max(el.dataset.w, 1.6)}%`;
        }, i * 160);
      });
    });
  }
  buildFunnel();

  /* ============================ 15. NIVEL EDUCATIVO ============================ */
  lazy("chartNivel", () => {
    const rows = C.nivelEducativo;
    const sinDetalle = rows.map((r) => (r.incompleto === 0 && r.completo === 0 ? r.total : null));
    new Chart(document.getElementById("chartNivel"), {
      type: "bar",
      data: {
        labels: rows.map((r) => r.nivel),
        datasets: [
          {
            label: "Completo",
            data: rows.map((r) => r.completo || null),
            backgroundColor: "rgba(34,211,238,.78)",
            hoverBackgroundColor: COLORS.cyan,
            borderRadius: 3,
            borderSkipped: false,
            stack: "n",
          },
          {
            label: "Incompleto",
            data: rows.map((r) => r.incompleto || null),
            backgroundColor: "rgba(251,191,36,.78)",
            hoverBackgroundColor: COLORS.amber,
            borderRadius: 3,
            borderSkipped: false,
            stack: "n",
          },
          {
            label: "Sin detalle",
            data: sinDetalle,
            backgroundColor: "rgba(100,116,139,.55)",
            hoverBackgroundColor: COLORS.slate,
            borderRadius: 3,
            borderSkipped: false,
            stack: "n",
          },
        ],
      },
      options: baseOptions({
        indexAxis: "y",
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            display: true,
            position: "top",
            align: "end",
            labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: "circle", padding: 14, font: { size: 10 } },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                if (ctx.raw == null) return null;
                const total = rows[ctx.dataIndex].total;
                return `${ctx.dataset.label}: ${fmt(ctx.raw)} (${pct((ctx.raw / total) * 100)})`;
              },
              afterBody: (items) => [`Total del nivel: ${fmt(rows[items[0].dataIndex].total)}`],
            },
          },
        },
        scales: {
          x: { ...gridX, stacked: true, ticks: { callback: (v) => compact(v), maxTicksLimit: 6 } },
          y: { ...gridY, stacked: true, grid: { display: false }, ticks: { font: { size: 10 } } },
        },
      }),
    });
  });

  /* ============================ 16. RADAR ============================ */
  lazy("chartRadar", () => {
    const rows = C.comparacion;
    new Chart(document.getElementById("chartRadar"), {
      type: "radar",
      data: {
        labels: rows.map((r) => r.indicador.replace(" (% de personas)", "").replace(" para cocinar", "")),
        datasets: [
          {
            label: "Argentina",
            data: rows.map((r) => r.argentina),
            borderColor: COLORS.cyan,
            backgroundColor: "rgba(34,211,238,.16)",
            borderWidth: 2,
            pointBackgroundColor: COLORS.cyan,
            pointBorderColor: "#05070d",
            pointBorderWidth: 1.5,
            pointRadius: 4,
            pointHoverRadius: 7,
          },
          {
            label: "Catamarca",
            data: rows.map((r) => r.catamarca),
            borderColor: COLORS.lime,
            backgroundColor: "rgba(163,230,53,.13)",
            borderWidth: 2,
            pointBackgroundColor: COLORS.lime,
            pointBorderColor: "#05070d",
            pointBorderWidth: 1.5,
            pointRadius: 4,
            pointHoverRadius: 7,
          },
        ],
      },
      options: baseOptions({
        plugins: {
          legend: {
            display: true,
            position: "bottom",
            labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: "circle", padding: 16, font: { size: 10.5 } },
          },
          tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${dec(ctx.raw, 1)} %` } },
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { display: false, stepSize: 25 },
            grid: { color: "rgba(148,163,184,.12)" },
            angleLines: { color: "rgba(148,163,184,.12)" },
            pointLabels: { color: "#b6c4d8", font: { size: 10.5, weight: "500" } },
          },
        },
      }),
    });
  });

  /* ============================ 17. DEPARTAMENTOS ============================ */
  lazy("chartDeptos", () => {
    const rows = [...C.departamentos].sort((a, b) => a.p2022 - b.p2022);
    new Chart(document.getElementById("chartDeptos"), {
      type: "bar",
      data: {
        labels: rows.map((r) => r.departamento),
        datasets: [
          {
            label: "2010",
            data: rows.map((r) => r.p2010),
            backgroundColor: "rgba(148,163,184,.26)",
            hoverBackgroundColor: "rgba(148,163,184,.5)",
            borderRadius: 3,
            borderSkipped: false,
          },
          {
            label: "2022",
            data: rows.map((r) => r.p2022),
            backgroundColor: "rgba(163,230,53,.78)",
            hoverBackgroundColor: COLORS.lime,
            borderRadius: 3,
            borderSkipped: false,
          },
        ],
      },
      options: baseOptions({
        indexAxis: "y",
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            display: true,
            position: "top",
            align: "end",
            labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: "circle", padding: 14, font: { size: 10 } },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${fmt(ctx.raw)} hab.`,
              afterBody: (items) => {
                const r = rows[items[0].dataIndex];
                return [`Variación: +${dec(r.varPct, 1)} %`];
              },
            },
          },
        },
        scales: {
          x: { ...gridX, beginAtZero: true, ticks: { callback: (v) => compact(v), maxTicksLimit: 6 } },
          y: { ...gridY, grid: { display: false }, ticks: { font: { size: 9.5 } } },
        },
      }),
    });
  });

  /* ============================ 18. DEPTO BARS ============================ */
  let deptoOrder = "pct";

  function buildDeptoBars() {
    const host = document.getElementById("deptoBars");
    const rows = [...C.departamentos];
    if (deptoOrder === "pct") rows.sort((a, b) => b.varPct - a.varPct);
    else rows.sort((a, b) => a.departamento.localeCompare(b.departamento, "es"));
    const max = Math.max(...rows.map((r) => r.varPct));

    host.innerHTML = rows
      .map((r) => {
        const top = r.varPct === max ? " is-top" : "";
        return `
          <div class="depto-row${top}" title="${r.departamento}: ${fmt(r.p2010)} → ${fmt(r.p2022)} habitantes">
            <span class="depto-name">${r.departamento}</span>
            <div class="depto-track"><div class="depto-fill" data-w="${(r.varPct / max) * 100}"></div></div>
            <span class="depto-val">+${dec(r.varPct, 1)} %</span>
          </div>`;
      })
      .join("");

    if (deptoOrder === "pct") {
      onceVisible(host, () => {
        host.querySelectorAll(".depto-fill").forEach((el, i) => {
          setTimeout(() => (el.style.width = `${el.dataset.w}%`), i * 55);
        });
      });
    } else {
      host.querySelectorAll(".depto-fill").forEach((el) => {
        el.style.transition = "none";
        el.style.width = `${el.dataset.w}%`;
        requestAnimationFrame(() => (el.style.transition = ""));
      });
    }
  }
  buildDeptoBars();
  document.getElementById("deptoBars").addEventListener("click", () => {
    deptoOrder = deptoOrder === "pct" ? "az" : "pct";
    buildDeptoBars();
  });
  document.getElementById("deptoBars").style.cursor = "pointer";
  document.getElementById("deptoBars").title = "Clic para alternar entre variación y orden alfabético";

  /* ============================ 19. REVEAL / NAV ============================ */
  const revealIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          revealIO.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealIO.observe(el));

  const nav = document.getElementById("nav");
  const progress = document.getElementById("scrollProgress");
  const navLinks = [...document.querySelectorAll(".nav-links a")];
  const sections = navLinks
    .map((a) => ({ link: a, el: document.querySelector(a.getAttribute("href")) }))
    .filter((s) => s.el);

  function onScroll() {
    const y = window.scrollY;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${h > 0 ? (y / h) * 100 : 0}%`;
    nav.classList.toggle("is-stuck", y > 20);

    let active = null;
    sections.forEach((s) => {
      if (s.el.getBoundingClientRect().top <= 150) active = s.link;
    });
    navLinks.forEach((a) => a.classList.toggle("is-active", a === active));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* --------------------------- hero glow --------------------------- */
  const hero = document.querySelector(".hero");
  const glow = document.getElementById("heroGlow");
  hero.addEventListener("mousemove", (e) => {
    const r = hero.getBoundingClientRect();
    glow.style.left = `${e.clientX - r.left}px`;
    glow.style.top = `${e.clientY - r.top}px`;
  });

  /* --------------------------- hero counters --------------------------- */
  document.querySelectorAll("[data-count]").forEach((el) => {
    animateNumber(el, Number(el.dataset.count), 0);
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(positionPill);
})();
