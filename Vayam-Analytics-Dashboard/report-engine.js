/* Pure reporting calculations. Counts, unique users and missing data keep their own meanings. */
(function (root) {
  "use strict";
  const {validate, metricKeys, breakdownKeys, dateValue, days, fail} =
    typeof module !== "undefined" && module.exports
      ? require("./report-validation.js")
      : root.VayamValidation;

  function selectPeriod(input, start, end) {
    const report = validate(input);
    if (!report.period)
      fail("this report has no calendar dates. Use the full report.");
    if (
      dateValue(start) === null ||
      dateValue(end) === null ||
      start > end ||
      start < report.period.start ||
      end > report.period.end
    )
      fail("choose dates inside the report period.");
    const isSubset = start !== report.period.start || end !== report.period.end;
    const notes = [];
    if (!isSubset)
      return { ...report, selection: { start, end, isSubset: false, notes } };
    const daily = report.daily.filter(
      (row) => row.date >= start && row.date <= end,
    );
    const selectedDays = days({ start, end });
    const complete = daily.length === selectedDays;
    const metrics = {};
    for (const key of metricKeys) {
      const available =
        complete &&
        key !== "users" &&
        daily.every((row) => row[key] !== null && row[key] !== undefined);
      metrics[key] = available
        ? daily.reduce((sum, row) => sum + row[key], 0)
        : null;
    }
    notes.push(
      "Unique users cannot be added across days; the selected-period user total is unavailable.",
    );
    notes.push(
      "Breakdown tables cover the original full report only and are hidden for this date selection. Import a report for the selected dates to view them.",
    );
    if (!complete)
      notes.push(
        "Some selected dates have no daily row. Totals are unavailable rather than treating missing days as zero.",
      );
    return {
      ...report,
      period: { ...report.period, start, end },
      metrics,
      daily,
      breakdowns: Object.fromEntries(breakdownKeys.map((key) => [key, []])),
      selection: { start, end, isSubset, notes },
    };
  }

  function ratio(numerator, denominator) {
    return Number.isFinite(numerator) &&
      Number.isFinite(denominator) &&
      denominator > 0
      ? (numerator / denominator) * 100
      : null;
  }
  function derived(input) {
    const report = validate(input);
    return {
      engagementRate: ratio(
        report.metrics.engagedSessions,
        report.metrics.sessions,
      ),
      searchCTR: ratio(
        report.metrics.searchClicks,
        report.metrics.searchImpressions,
      ),
      handoffsPer100Sessions: ratio(
        report.metrics.handoffs,
        report.metrics.sessions,
      ),
    };
  }
  function compare(currentInput, previousInput) {
    const current = validate(currentInput),
      previous = validate(previousInput),
      reasons = [];
    if (!current.period || !previous.period)
      reasons.push("Both reports need calendar dates.");
    if (current.source.kind === "sample" || previous.source.kind === "sample") {
      if (current.source.kind !== previous.source.kind)
        reasons.push("Sample figures cannot be compared with real reports.");
    }
    if (
      current.source.name !== previous.source.name ||
      current.source.property !== previous.source.property ||
      current.source.property === "unverified"
    )
      reasons.push("Choose reports from the same named source and property.");
    if (current.period && previous.period) {
      if (current.period.timeZone !== previous.period.timeZone)
        reasons.push("Choose reports using the same time zone.");
      if (days(current.period) !== days(previous.period))
        reasons.push("Choose periods with the same number of calendar days.");
      if (
        current.period.start <= previous.period.end &&
        previous.period.start <= current.period.end
      )
        reasons.push("Choose non-overlapping periods.");
    }
    const compatible = reasons.length === 0,
      metrics = {};
    for (const key of metricKeys) {
      const now = current.metrics[key],
        before = previous.metrics[key];
      const available = compatible && now !== null && before !== null;
      metrics[key] = {
        current: now,
        previous: before,
        delta: available ? now - before : null,
        percent:
          available && before > 0 ? ((now - before) / before) * 100 : null,
        status: !compatible
          ? "incompatible"
          : !available
            ? "unavailable"
            : before === 0
              ? now === 0
                ? "unchanged-zero"
                : "no-baseline"
              : "comparable",
      };
    }
    return {
      compatible,
      reasons,
      periodDays: current.period ? days(current.period) : null,
      metrics,
    };
  }

  function insights(input, comparison) {
    const report = validate(input),
      rows = [],
      m = report.metrics,
      rates = derived(report);
    const add = (id, tone, title, detail, action) =>
      rows.push({ id, tone, title, detail, action });
    if (report.source.kind === "sample")
      add(
        "sample",
        "notice",
        "Demonstration figures",
        "These are fictional examples, so the observations below are not findings about Vayam.",
        "Load an exported real report before making business decisions.",
      );
    if (m.sessions !== null && m.sessions < 50)
      add(
        "small-sample",
        "notice",
        "Build a larger baseline",
        m.sessions +
          " sessions is a small sample. Testing visits can noticeably change the results.",
        "Review several complete weeks and record your own test dates before choosing a redesign.",
      );
    if (m.searchImpressions !== null && m.searchClicks !== null)
      add(
        "search",
        "info",
        "Search visibility and clicks",
        "The report records " +
          m.searchImpressions +
          " Google Search impressions and " +
          m.searchClicks +
          " clicks" +
          (rates.searchCTR === null
            ? "."
            : " (" + rates.searchCTR.toFixed(1) + "% CTR)."),
        "Review search queries and landing pages together. Compare the same period length before changing titles or descriptions.",
      );
    if (m.handoffs === 0)
      add(
        "no-handoffs",
        "info",
        "No recorded contact handoffs",
        "No contact handoffs were recorded in this report. Consent, blockers and people contacting you directly can affect coverage.",
        "Test the contact buttons once, then compare the website report with the messages actually received.",
      );
    else if (m.handoffs !== null)
      add(
        "handoffs",
        "info",
        "Contact intent needs follow-up",
        m.handoffs +
          " contact handoffs were recorded. Repeated clicks are possible; they do not confirm delivered enquiries.",
        "Keep a private count of received enquiries and qualified leads, then compare their trend with website intent.",
      );
    const products = report.breakdowns.products
      .filter((row) => row.value !== null)
      .sort((a, b) => b.value - a.value);
    if (products.length)
      add(
        "products",
        "info",
        "A product group to investigate",
        products[0].name +
          " has the highest recorded value in the available product rows (" +
          products[0].value +
          ").",
        "Check whether received enquiries show the same interest before giving the group more space.",
      );
    const countries = report.breakdowns.countries
      .filter((row) => row.value !== null)
      .sort((a, b) => b.value - a.value);
    if (countries.length)
      add(
        "geography",
        "info",
        "Look at the source of reach",
        countries[0].name +
          " leads the available country rows. Location is approximate and may include your own testing.",
        "Compare countries with traffic sources and actual buyer enquiries before investing in a market.",
      );
    if (comparison && !comparison.compatible)
      add(
        "comparison",
        "notice",
        "Comparison needs matching reports",
        comparison.reasons.join(" "),
        "Use the same source, property, time zone and equal-length, non-overlapping periods.",
      );
    if (!rows.length)
      add(
        "coverage",
        "info",
        "Start with reporting coverage",
        "There is not enough information in this report for a useful observation.",
        "Open the connected Google report or import a complete aggregate report with dates and source details.",
      );
    return rows;
  }

  function csvCell(value) {
    let out = value === null || value === undefined ? "" : String(value);
    // A quotation alone does not prevent spreadsheet formula execution.
    if (/^[\s\uFEFF]*[=+\-@]/.test(out)) out = "'" + out;
    return '"' + out.replace(/"/g, '""') + '"';
  }
  function toCSV(input, options = {}) {
    const report = validate(input),
      type = options.type || "summary";
    let rows;
    if (type === "summary")
      rows = [
        ["metric", "value", "period_start", "period_end", "source", "property"],
        ...metricKeys.map((key) => [
          key,
          report.metrics[key],
          report.period?.start,
          report.period?.end,
          report.source.name,
          report.source.property,
        ]),
      ];
    else if (type === "daily")
      rows = [
        ["date", ...metricKeys],
        ...report.daily.map((row) => [
          row.date,
          ...metricKeys.map((key) => row[key]),
        ]),
      ];
    else if (breakdownKeys.includes(type))
      rows = [
        ["name", "value", "metric", "country", "period_start", "period_end"],
        ...report.breakdowns[type].map((row) => [
          row.name,
          row.value,
          row.metric,
          row.country,
          report.period?.start,
          report.period?.end,
        ]),
      ];
    else fail("choose a supported export table.");
    return rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
  }
  const api = Object.freeze({
    validate,
    selectPeriod,
    compare,
    derived,
    insights,
    toCSV,
    metricKeys,
    breakdownKeys,
    days,
  });
  root.VayamAnalytics = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
