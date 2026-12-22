/* Render the current selection on demand. Do not retain earlier report data. */
"use strict";
window.createVayamViews = function ({ E, $, el, labels, help, names, num, day, getState }) {
  function svg(tag, attrs = {}) {
    const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    return n;
  }
  function renderTrend() {
    const { current, prefs } = getState();
    const key = prefs.metric,
      rows = current?.daily || [],
      available = rows.some((r) => r[key] !== null && r[key] !== undefined),
      chart = $("trend-chart");
    $("trend-title").textContent = labels[key] + " over time";
    $("metric-explanation").textContent = help[key];
    $("daily-metric-name").textContent = labels[key];
    chart.replaceChildren();
    $("daily-body").replaceChildren();
    $("chart-empty").hidden = available;
    chart.toggleAttribute("hidden", !available);
    $("daily-details").hidden = !available;
    if (!available) {
      $("chart-empty").querySelector("strong").textContent = current
        ? "Daily " + labels[key].toLowerCase() + " were not supplied."
        : "Your trend will appear here.";
      $("chart-empty").querySelector("span").textContent = current
        ? "The period total may still be available above. Choose another metric or load a report with daily detail."
        : "Connect Google or import a report with daily figures. Try the fictional demo to test the controls.";
      return;
    }
    chart.setAttribute(
      "aria-label",
      labels[key] + " by date; exact values are in the daily table.",
    );
    const W = 960,
      L = 49,
      R = 942,
      T = 20,
      B = 222,
      max = Math.max(1, ...rows.map((r) => r[key] ?? 0)),
      scaleMax = Math.ceil(max * 1.12),
      first = Date.parse(rows[0].date),
      last = Date.parse(rows.at(-1).date),
      x = (i) =>
        L +
        ((R - L) * (Date.parse(rows[i].date) - first)) /
          Math.max(86400000, last - first),
      y = (v) => B - ((B - T) * v) / scaleMax;
    for (let i = 0; i <= 4; i++) {
      const gy = T + ((B - T) * i) / 4;
      chart.append(
        svg("line", { x1: L, x2: R, y1: gy, y2: gy, stroke: "#dce4d7" }),
      );
      const t = svg("text", {
        x: L - 9,
        y: gy + 4,
        "text-anchor": "end",
        fill: "#52665c",
        "font-size": 11,
      });
      t.textContent = num(Math.round(scaleMax * (1 - i / 4)));
      chart.append(t);
    }
    let path = "";
    rows.forEach((r, i) => {
      const v = r[key];
      const tr = el("tr");
      tr.append(el("td", day(r.date)), el("td", num(v)));
      $("daily-body").append(tr);
      if (v === null || v === undefined) {
        path += "|";
        return;
      }
      if (prefs.chart === "bars") {
        const bw = Math.max(2, Math.min(28, ((R - L) / rows.length) * 0.65));
        const bar = svg("rect", {
          x: x(i) - bw / 2,
          y: y(v),
          width: bw,
          height: B - y(v),
          rx: 2,
          fill: "#24583f",
        });
        const hint = svg("title");
        hint.textContent = day(r.date) + ": " + num(v);
        bar.append(hint);
        chart.append(bar);
      } else {
        path +=
          (i === 0 ||
          rows[i - 1]?.[key] === null ||
          rows[i - 1]?.[key] === undefined ||
          Date.parse(r.date) - Date.parse(rows[i - 1].date) > 86400000
            ? "M"
            : "L") +
          x(i) +
          " " +
          y(v) +
          " ";
        const dot = svg("circle", {
          cx: x(i),
          cy: y(v),
          r: 3.5,
          fill: "#24583f",
          tabindex: 0,
        });
        const hint = svg("title");
        hint.textContent = day(r.date) + ": " + num(v);
        dot.append(hint);
        chart.append(dot);
      }
      if (
        i === 0 ||
        i === rows.length - 1 ||
        i % Math.max(1, Math.ceil(rows.length / 5)) === 0
      ) {
        const t = svg("text", {
          x: x(i),
          y: 248,
          "text-anchor":
            i === 0 ? "start" : i === rows.length - 1 ? "end" : "middle",
          fill: "#52665c",
          "font-size": 11,
        });
        t.textContent = r.date.slice(5);
        chart.append(t);
      }
    });
    if (prefs.chart === "line")
      chart.append(
        svg("path", {
          d: path.replaceAll("|", ""),
          fill: "none",
          stroke: "#24583f",
          "stroke-width": 2.5,
          "stroke-linejoin": "round",
        }),
      );
  }
  function visibleRows() {
    const { current, prefs } = getState();
    let rows = (current?.breakdowns[$("breakdown").value] || []).filter((r) =>
      r.name.toLowerCase().includes($("row-search").value.trim().toLowerCase()),
    );
    rows = [...rows].sort((a, b) =>
      prefs.sort === "name"
        ? a.name.localeCompare(b.name)
        : a.value === null
          ? 1
          : b.value === null
            ? -1
            : prefs.sort === "asc"
              ? a.value - b.value
              : b.value - a.value,
    );
    return rows.slice(0, Number(prefs.limit));
  }
  function renderBreakdown() {
    const { current, prefs } = getState();
    const key = $("breakdown").value,
      all = current?.breakdowns[key] || [],
      rows = visibleRows(),
      has = rows.length > 0,
      mixedMeasures = new Set(rows.map((r) => r.metric)).size > 1;
    $("breakdown-title").textContent = names[key];
    $("row-count").textContent =
      rows.length + " OF " + all.length + " AVAILABLE ROWS";
    $("breakdown-caption").textContent =
      names[key] + " · counts for the loaded period";
    $("breakdown-note").textContent =
      (key === "cities" || key === "countries"
        ? "Locations are approximate. "
        : "") +
      (key === "events" || key === "products" || key === "sections"
        ? "Actions may repeat; these are not unique buyers. "
        : "") +
      "The measure column identifies what is counted. Available rows may be a top subset; do not treat their sum as the site total.";
    $("breakdown-body").replaceChildren();
    $("breakdown-bars").replaceChildren();
    $("breakdown-empty").hidden = has;
    $("breakdown-table-wrap").hidden =
      !has || (prefs.tableStyle === "chart" && !mixedMeasures);
    $("breakdown-bars").hidden =
      !has || prefs.tableStyle === "table" || mixedMeasures;
    if (mixedMeasures)
      $("breakdown-note").textContent +=
        " These rows use different measures, so they are shown as a table without comparing bar lengths.";
    if (!has) {
      $("breakdown-empty").querySelector("strong").textContent = all.length
        ? "No rows match your search."
        : current?.selection?.isSubset
          ? "Full-period table hidden for this date subset."
          : "No " + names[key].toLowerCase() + " supplied.";
      $("breakdown-empty").querySelector("span").textContent = all.length
        ? "Clear the search or choose another view."
        : current?.selection?.isSubset
          ? "Reset to the full report or fetch/import the selected dates to see a correctly scoped breakdown."
          : "Choose another view, refresh connected Google data, or use the live provider report for this detail.";
      return;
    }
    const max = Math.max(1, ...rows.map((r) => r.value ?? 0));
    for (const r of rows) {
      const tr = el("tr");
      tr.append(
        el("td", r.name + (r.country ? " · " + r.country : "")),
        el("td", labels[r.metric] || r.metric),
        el("td", num(r.value)),
      );
      $("breakdown-body").append(tr);
      const row = el("div", undefined, "bar-row"),
        track = el("div", undefined, "track"),
        fill = el("i");
      fill.style.width = (r.value === null ? 0 : (r.value / max) * 100) + "%";
      track.append(fill);
      row.append(
        el("span", r.name, "label"),
        track,
        el("span", num(r.value), "count"),
      );
      $("breakdown-bars").append(row);
    }
  }
  function renderComparison() {
    const { current, previous } = getState();
    const panel = $("comparison-panel");
    panel.hidden = !previous || !current;
    $("comparison-results").replaceChildren();
    if (panel.hidden) return;
    const c = E.compare(current, previous);
    $("comparison-status").textContent = c.compatible
      ? "Compared with " +
        previous.label +
        " · " +
        day(previous.period.start) +
        " – " +
        day(previous.period.end) +
        ". Equal-length periods; a change is not proof of a cause."
      : c.reasons.join(" ");
    if (!c.compatible) return;
    for (const k of E.metricKeys) {
      const m = c.metrics[k],
        card = el("div", undefined, "comparison-card");
      let delta =
        m.delta === null
          ? "Unavailable"
          : m.delta === 0
            ? "No change"
            : (m.delta > 0 ? "+" : "−") + num(Math.abs(m.delta));
      let percent =
        m.percent === null
          ? m.status === "no-baseline"
            ? "No prior baseline"
            : m.status === "unchanged-zero"
              ? "Both periods recorded zero"
              : "Metric unavailable"
          : (m.percent > 0 ? "+" : "") + m.percent.toFixed(1) + "%";
      card.append(el("strong", labels[k]), el("b", delta), el("span", percent));
      $("comparison-results").append(card);
    }
  }
  function renderInsights() {
    const { current, previous } = getState();
    const target = $("insight-grid");
    target.replaceChildren();
    const items = current
      ? E.insights(current, previous ? E.compare(current, previous) : undefined)
      : [
          {
            tone: "notice",
            title: "Start with your actual figures",
            detail:
              "The Google report is connected already. These custom views need a Google connection or saved report.",
            action:
              "Open the live report above, or try the demo to learn the controls before importing your data.",
          },
        ];
    for (const item of items) {
      const card = el("article", undefined, "insight-card " + item.tone);
      card.append(
        el("h3", item.title),
        el("p", item.detail),
        el("p", "Next step: " + item.action, "next"),
      );
      target.append(card);
    }
    const list = $("quality-notes");
    list.replaceChildren();
    const notes = current
      ? [
          ...current.notes,
          ...(current.selection?.notes || []),
          "Counts depend on provider coverage and visitor choices; early testing traffic can affect results.",
          "Contact handoffs are repeated actions, not confirmed messages or orders.",
        ]
      : [
          "No private report is bundled with this public page.",
          "Imported reports and Google tokens stay in memory and clear when this page reloads.",
        ];
    if (current?.source.kind === "snapshot")
      notes.unshift(
        "Snapshot only: these figures do not refresh automatically.",
      );
    const d = current ? E.derived(current) : null;
    if (d?.engagementRate !== null && d?.engagementRate !== undefined)
      notes.push(
        "Engagement rate: " +
          d.engagementRate.toFixed(1) +
          "% of recorded sessions.",
      );
    if (d?.searchCTR !== null && d?.searchCTR !== undefined)
      notes.push("Search click-through rate: " + d.searchCTR.toFixed(1) + "%.");
    for (const n of [...new Set(notes)]) list.append(el("li", n));
  }
  return { renderTrend, renderBreakdown, visibleRows, renderComparison, renderInsights };
};
