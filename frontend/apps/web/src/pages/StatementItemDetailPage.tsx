import type { PlanChoice, StdRow } from "@sv/api-client";
import { useQuery } from "@tanstack/react-query";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import * as echarts from "echarts/core";
import { SVGRenderer } from "echarts/renderers";
import { useEffect, useMemo, useRef } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Breadcrumbs, EquationFlow, GlossaryPanel, StepPipeline, type EquationTerm, type PipelineStep } from "../components/CalcFlowDiagram";
import { groupDigits } from "../components/FiledData";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { api } from "../lib/api";
import { getGlossaryEntries } from "../lib/glossary";
import { useI18n } from "../lib/i18n";
import { useTheme } from "../lib/theme";

echarts.use([BarChart, GridComponent, TooltipComponent, SVGRenderer]);

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function docSourceName(form: string | null | undefined, url: string | null | undefined, isHk: boolean, t: (k: string) => string): string {
  const u = (url ?? "").toLowerCase();
  const f = (form ?? "").toUpperCase();
  if (f.startsWith("HKEX") || u.includes("hkexnews.hk") || u.includes("hkex.com.hk")) return t("std.hkexDoc");
  if (f.startsWith("YAHOO") || u.includes("finance.yahoo.com")) return t("std.yahooDoc");
  return isHk ? t("std.hkexDoc") : t("std.secDoc");
}

function fmtStdVal(value: string | null | undefined, unit: StdRow["unit"], ccy: string | null | undefined, locale: string): string {
  if (value == null) return "—";
  const n = Number(value);
  if (!Number.isFinite(n)) return value;
  if (unit === "per_share") return `${groupDigits(value).replace(/^-/, "−")} ${ccy ?? ""}`.trim();
  const numFmt = new Intl.NumberFormat(locale, { maximumFractionDigits: unit === "shares" ? 1 : 0 });
  const scaled = numFmt.format(n / 1e6).replace(/^-/, "−");
  return unit === "shares" ? `${scaled}m` : `${scaled} ${ccy ?? ""}m`.trim();
}

export function StatementItemDetailPage() {
  const { t, f, locale } = useI18n();
  const themeVersion = useTheme().version;
  const params = useParams();
  const [sp, setSp] = useSearchParams();
  const nav = useNavigate();

  const ticker = (params.ticker ?? "").toUpperCase();
  const kind = params.kind === "ratio" ? "ratio" : "item";
  const code = params.code ?? "";
  const view = (sp.get("view") === "original" ? "original" : "latest") as "latest" | "original";
  const freq = (sp.get("freq") === "quarterly" ? "quarterly" : "annual") as "annual" | "quarterly";
  const plan = (["auto", "central", "personal", "none"].includes(sp.get("plan") ?? "") ? sp.get("plan") : "auto") as PlanChoice;
  const periodParam = sp.get("period") ?? "";
  const isHk = /\.hk$/i.test(ticker);

  const q = useQuery({
    queryKey: ["std", ticker, view, freq, plan],
    queryFn: () => api.standardStatements(ticker, view, freq, 10, plan),
    enabled: !!ticker,
  });

  const d = q.data;
  const years = d?.years ?? [];
  const selectedYearIdx = useMemo(() => {
    if (!years.length) return 0;
    if (periodParam) {
      const idx = years.findIndex((y) => y.label === periodParam);
      if (idx >= 0) return idx;
    }
    return years.length - 1;
  }, [years, periodParam]);

  const itemRow = kind === "item" ? d?.rows.find((r) => r.code === code) : undefined;
  const ratioRow = kind === "ratio" ? d?.ratios?.rows.find((r) => r.code === code) : undefined;
  const activeYear = years[selectedYearIdx];

  const updateParam = (k: string, val: string) => {
    const next = new URLSearchParams(sp);
    next.set(k, val);
    setSp(next, { replace: true });
  };

  const makeItemUrl = (targetCode: string, targetKind: "item" | "ratio" = "item") => {
    const qs = new URLSearchParams({
      period: activeYear?.label ?? "",
      view,
      freq,
      plan,
    }).toString();
    return `/stock/${encodeURIComponent(ticker)}/statements/${targetKind}/${encodeURIComponent(targetCode)}?${qs}`;
  };

  // Historical bar chart for this metric
  const chartEl = useRef<HTMLDivElement>(null);
  const chartOption = useMemo(() => {
    if (!d || !years.length) return null;
    const labels = years.map((y) => (y.kind === "ttm" ? t("std.ttm") : y.label));
    let seriesVals: (number | null)[] = [];
    let unitSuffix = "";
    if (itemRow) {
      const div = itemRow.unit === "per_share" ? 1 : 1e6;
      unitSuffix = itemRow.unit === "per_share" ? (d.currency ?? "") : `${d.currency ?? ""}m`;
      seriesVals = itemRow.cells.map((c) => (c ? Number((Number(c.value) / div).toFixed(2)) : null));
    } else if (ratioRow) {
      const mult = ratioRow.kind === "pct" ? 100 : 1;
      unitSuffix = ratioRow.kind === "pct" ? "%" : ratioRow.kind === "days" ? "d" : "×";
      seriesVals = ratioRow.cells.map((c) => (c ? Number((Number(c.value) * mult).toFixed(2)) : null));
    } else {
      return null;
    }
    const ink = css("--sv-ink-900"), muted = css("--sv-ink-500"), faint = css("--sv-line-faint");
    const primary = css("--sv-primary") || "#2a78d6";
    const seriesMuted = css("--sv-ink-400") || "#94a3b8";
    const card = css("--sv-card"), line = css("--sv-line");

    return {
      animation: false,
      grid: { left: 10, right: 16, top: 20, bottom: 26, containLabel: true },
      tooltip: {
        trigger: "axis",
        backgroundColor: card,
        borderColor: line,
        textStyle: { color: ink },
        valueFormatter: (v: number) => (typeof v === "number" ? `${v.toLocaleString()} ${unitSuffix}` : "—"),
      },
      xAxis: { type: "category", data: labels, axisLine: { lineStyle: { color: line } }, axisLabel: { color: muted } },
      yAxis: { type: "value", axisLabel: { color: muted }, splitLine: { lineStyle: { color: faint } } },
      series: [
        {
          type: "bar",
          barMaxWidth: 34,
          data: seriesVals.map((v, idx) => ({
            value: v,
            itemStyle: {
              color: idx === selectedYearIdx ? primary : seriesMuted,
              opacity: idx === selectedYearIdx ? 1 : 0.45,
              borderRadius: [4, 4, 0, 0],
            },
          })),
        },
      ],
    };
  }, [d, years, itemRow, ratioRow, selectedYearIdx, t, themeVersion]);

  useEffect(() => {
    if (!chartEl.current || !chartOption) return;
    const chart = echarts.init(chartEl.current, undefined, { renderer: "svg" });
    chart.setOption(chartOption);
    chart.on("click", (ev) => {
      if (typeof ev.dataIndex === "number" && years[ev.dataIndex]) {
        updateParam("period", years[ev.dataIndex].label);
      }
    });
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(chartEl.current);
    return () => { ro.disconnect(); chart.dispose(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chartOption]);

  const titleLabel = kind === "ratio" ? t(`ratio.${code}`) : t(`std.item.${code}`);

  if (q.isLoading) {
    return (
      <main className="main">
        <section className="card" role="status" aria-live="polite">
          <div className="loading-row">
            <LoadingSpinner label={t("std.loading")} />
            <span className="muted">{t("std.loading")}</span>
          </div>
        </section>
      </main>
    );
  }

  if (q.error || !d || (!itemRow && !ratioRow) || !activeYear) {
    return (
      <main className="main">
        <Breadcrumbs
          items={[
            { label: t("nav.watchlist"), to: "/" },
            { label: ticker, to: `/stock/${encodeURIComponent(ticker)}` },
            { label: t("stock.tab.statements"), to: `/stock/${encodeURIComponent(ticker)}/statements` },
            { label: titleLabel, to: "#", current: true },
          ]}
        />
        <div className="banner err" role="alert">
          {q.error ? (q.error as Error).message : t("inspect.notFound")}
        </div>
        <div>
          <Link className="btn secondary" to={`/stock/${encodeURIComponent(ticker)}/statements`}>
            ← {t("inspect.backToStatements")}
          </Link>
        </div>
      </main>
    );
  }

  // Build equation flow & step pipeline for Item OR Ratio
  const cell = itemRow ? itemRow.cells[selectedYearIdx] : null;
  const ratioCell = ratioRow ? ratioRow.cells[selectedYearIdx] : null;

  const glossaryCodes: string[] = [code];
  const equationTerms: EquationTerm[] = [];
  let equationResult: EquationTerm | undefined;
  const steps: PipelineStep[] = [];
  const sourceLinks: { label: string; period: string; form: string; filed: string; value: string; url?: string }[] = [];

  if (itemRow && cell) {
    const finalStr = fmtStdVal(cell.value, itemRow.unit, d.currency, locale);
    const exactUnit = itemRow.unit === "money" ? (d.currency ?? "") : itemRow.unit === "per_share" ? `${d.currency ?? ""}/sh` : t("filed.unit.shares");

    if (cell.change === "restated") glossaryCodes.push("restated");
    if (cell.split_factor !== "1" || cell.change === "split_adjusted") glossaryCodes.push("split_adjusted");
    if (activeYear.kind === "ttm" || cell.method === "ttm") glossaryCodes.push("ttm");
    if (cell.method === "derived") glossaryCodes.push("derived_quarter");

    // 1. Formula item: parse tokens like "revenue - cost_of_revenue"
    if (cell.method === "formula" && cell.formula) {
      const tokens = cell.formula.trim().split(/\s+/);
      let nextOp: "+" | "−" | undefined;
      for (const tok of tokens) {
        if (tok === "+" || tok === "-") {
          nextOp = tok === "-" ? "−" : "+";
          continue;
        }
        const clean = tok.replace(/\?$/, "");
        glossaryCodes.push(clean);
        const compRow = d.rows.find((r) => r.code === clean);
        const compCell = compRow?.cells[selectedYearIdx];
        const assumedZero = (cell.assumed_zero ?? []).includes(clean);
        equationTerms.push({
          label: t(`std.item.${clean}`),
          value: compCell ? fmtStdVal(compCell.value, compRow!.unit, d.currency, locale) : (assumedZero ? "0" : "—"),
          sublabel: assumedZero ? t("inspect.assumedZeroTag") : t("inspect.clickToDrill"),
          operator: nextOp,
          tone: nextOp === "−" ? "negative" : "default",
          to: compRow ? makeItemUrl(clean, "item") : undefined,
        });
        nextOp = "+";
      }
      equationResult = {
        label: titleLabel,
        value: finalStr,
        sublabel: `${groupDigits(cell.value)} ${exactUnit}`,
        tone: "primary",
      };
      steps.push({
        step: 1,
        title: t("inspect.step.formulaInputs"),
        value: t("inspect.step.nComponents", { n: equationTerms.length }),
        detail: t("std.from.formula", {
          formula: (cell.formula ?? "").split(/\s+/).map((tok) => (tok === "+" || tok === "-" ? (tok === "-" ? "−" : "+") : t(`std.item.${tok.replace("?", "")}`))).join(" "),
          rule: cell.rule_id,
        }),
        badge: cell.rule_id,
        badgeTone: "neutral",
      });
    } else if ((cell.method === "derived" || cell.method === "ttm") && (cell.parts ?? []).length > 0) {
      // Derived quarter or TTM from parts
      (cell.parts ?? []).forEach((p, idx) => {
        const href = p.document_url ?? p.index_url ?? undefined;
        const pLabel = p.period_start ? `${p.period_start} – ${p.period_end}` : p.period_end;
        equationTerms.push({
          label: `${p.form} (${pLabel})`,
          value: fmtStdVal(p.value, itemRow.unit, d.currency, locale),
          sublabel: `${p.filed} · ${docSourceName(p.form, href, isHk, t)}`,
          operator: idx === 0 ? undefined : (p.sign < 0 ? "−" : "+"),
          tone: p.sign < 0 ? "negative" : "positive",
          href,
        });
        sourceLinks.push({
          label: `${p.sign < 0 ? "− " : "+ "}${cell.concept ?? code}`,
          period: pLabel,
          form: p.form,
          filed: p.filed,
          value: `${groupDigits(p.value)} ${exactUnit}`,
          url: href,
        });
      });
      equationResult = {
        label: titleLabel,
        value: finalStr,
        sublabel: `${groupDigits(cell.value)} ${exactUnit}`,
        tone: "primary",
      };
      steps.push({
        step: 1,
        title: cell.method === "ttm" ? t("inspect.step.ttmAssembly") : t("inspect.step.derivedAssembly"),
        value: finalStr,
        detail: cell.method === "derived"
          ? t("std.from.derived", { rule: cell.rule_id, concept: cell.concept ?? "" })
          : t("std.from.ttmPerShare", { rule: cell.rule_id }),
        badge: cell.method.toUpperCase(),
        badgeTone: "primary",
      });
    } else if (cell.method === "ttm" && (cell.inputs ?? []).length > 0) {
      // TTM sum of 4 quarters
      (cell.inputs ?? []).forEach((qLabel, idx) => {
        const qIdx = years.findIndex((y) => y.label === qLabel);
        const qCell = qIdx >= 0 ? itemRow.cells[qIdx] : null;
        equationTerms.push({
          label: qLabel,
          value: qCell ? fmtStdVal(qCell.value, itemRow.unit, d.currency, locale) : qLabel,
          operator: idx === 0 ? undefined : "+",
          tone: "default",
        });
      });
      equationResult = { label: `${titleLabel} (TTM)`, value: finalStr, tone: "primary" };
      steps.push({
        step: 1,
        title: t("inspect.step.ttmAssembly"),
        value: finalStr,
        detail: t("std.from.ttmSum", { quarters: (cell.inputs ?? []).join("、") }),
        badge: "TTM",
        badgeTone: "primary",
      });
    } else {
      // Direct concept from filing
      const href = cell.document_url ?? cell.index_url ?? undefined;
      steps.push({
        step: 1,
        title: t("inspect.step.rawFiling"),
        value: fmtStdVal(cell.raw_value ?? cell.value, itemRow.unit, d.currency, locale),
        detail: `${t("std.from.concept", { concept: cell.concept ?? code, rule: cell.rule_id })}${cell.form ? ` · ${t("std.from.filing", { form: cell.form, filed: cell.filed ?? "" })}` : ""}`,
        badge: cell.form ?? "FILED",
        badgeTone: "neutral",
      });
      equationTerms.push({
        label: cell.concept ?? code,
        value: fmtStdVal(cell.raw_value ?? cell.value, itemRow.unit, d.currency, locale),
        sublabel: cell.form ? `${cell.form} · ${cell.filed ?? ""}` : docSourceName(cell.form, href, isHk, t),
        href,
      });
      if (cell.split_factor !== "1") {
        equationTerms.push({
          label: t("std.mark.split_adjusted"),
          value: `×${cell.split_factor}`,
          operator: itemRow.unit === "per_share" ? "÷" : "×",
          tone: "warn",
        });
      }
      equationResult = {
        label: titleLabel,
        value: finalStr,
        sublabel: `${groupDigits(cell.value)} ${exactUnit}`,
        tone: "primary",
      };
      if (cell.form || href) {
        sourceLinks.push({
          label: cell.concept ?? code,
          period: `${activeYear.start} – ${activeYear.end}`,
          form: cell.form ?? "—",
          filed: cell.filed ?? "—",
          value: `${groupDigits(cell.raw_value ?? cell.value)} ${exactUnit}`,
          url: href,
        });
      }
    }

    // Step 2: Split adjustment
    if (cell.split_factor !== "1" && cell.raw_value != null) {
      steps.push({
        step: steps.length + 1,
        title: t("std.mark.split_adjusted"),
        value: `×${cell.split_factor}`,
        detail: t("std.splitAdjusted", { raw: groupDigits(cell.raw_value), factor: cell.split_factor }),
        badge: "S",
        badgeTone: "warn",
      });
    }

    // Step 3: Restatement check
    if (cell.change === "restated" && cell.original_value != null && cell.latest_value != null) {
      steps.push({
        step: steps.length + 1,
        title: t("filed.restated"),
        value: fmtStdVal(view === "latest" ? cell.latest_value : cell.original_value, itemRow.unit, d.currency, locale),
        detail: `${t("std.change.restated", { original: groupDigits(cell.original_value), latest: groupDigits(cell.latest_value) })} ${t(view === "latest" ? "std.showing.latest" : "std.showing.original")}`,
        badge: "R",
        badgeTone: "warn",
      });
    }

    // Step 4: User Adjustment Plan
    const adj = cell.adjustment as { reason?: string; basis?: string | null; by?: string | null; at?: string | null } | null | undefined;
    if (adj?.reason) {
      steps.push({
        step: steps.length + 1,
        title: t("adj.plan"),
        value: finalStr,
        detail: t("adj.applied", {
          from: cell.adjusted_from != null ? groupDigits(cell.adjusted_from) : t("adj.notFiled"),
          to: groupDigits(cell.value),
          reason: adj.reason,
        }),
        badge: "A",
        badgeTone: "primary",
      });
    }

    // Final standardized step
    steps.push({
      step: steps.length + 1,
      title: t("inspect.step.finalValue"),
      value: finalStr,
      detail: `${t("std.exact")}：${groupDigits(cell.value)} ${exactUnit}（${activeYear.start} – ${activeYear.end}）`,
      badge: "FINAL",
      badgeTone: "ok",
      active: true,
    });
  } else if (ratioRow && ratioCell) {
    const fmtRatio = (val: string) => {
      const n = Number(val);
      if (ratioRow.kind === "pct") return f.pct(n, 2, false);
      if (ratioRow.kind === "days") return `${n.toFixed(1)} d`;
      return `${n.toFixed(2)}×`;
    };
    const finalRatio = fmtRatio(ratioCell.value);
    const entries = Object.entries(ratioCell.inputs ?? {});
    entries.forEach(([k, v], idx) => {
      if (k !== "tax_rate") glossaryCodes.push(k);
      const compRow = d.rows.find((r) => r.code === k);
      let valStr = "";
      let sub = t("inspect.clickToDrill");
      if (k === "tax_rate") {
        valStr = f.pct(Number(v), 1, false);
        sub = t("inspect.effectiveTax");
      } else if (v && typeof v === "object") {
        const o = v as { end: string; year_ago: string };
        const avg = (Number(o.end) + Number(o.year_ago)) / 2;
        valStr = compRow ? fmtStdVal(String(avg), compRow.unit, d.currency, locale) : groupDigits(String(avg));
        sub = t("std.ratioAvg", { end: groupDigits(o.end), ago: groupDigits(o.year_ago) });
      } else {
        valStr = compRow ? fmtStdVal(String(v), compRow.unit, d.currency, locale) : groupDigits(String(v));
      }
      equationTerms.push({
        label: k === "tax_rate" ? t("proj.row.taxRate") : t(`std.item.${k}`),
        value: valStr,
        sublabel: sub,
        operator: idx === 0 ? undefined : (idx === 1 ? "÷" : "×"),
        to: compRow ? makeItemUrl(k, "item") : undefined,
      });
    });
    equationResult = {
      label: titleLabel,
      value: finalRatio,
      sublabel: activeYear.kind === "ttm" ? t("std.ttm") : activeYear.label,
      tone: "primary",
    };
    steps.push(
      {
        step: 1,
        title: t("inspect.step.ratioCollect"),
        value: t("inspect.step.nComponents", { n: entries.length }),
        detail: t("std.ratiosIntro", { version: d.ratios.version }),
        badge: d.ratios.version,
        badgeTone: "neutral",
      },
      {
        step: 2,
        title: t("inspect.step.finalValue"),
        value: finalRatio,
        detail: `${titleLabel} · ${activeYear.kind === "ttm" ? t("std.ttm") : activeYear.label}`,
        badge: "RATIO",
        badgeTone: "ok",
        active: true,
      },
    );
  }

  const glossaryList = getGlossaryEntries(glossaryCodes);
  const headlineValue = itemRow && cell
    ? fmtStdVal(cell.value, itemRow.unit, d.currency, locale)
    : ratioRow && ratioCell
      ? (ratioRow.kind === "pct" ? f.pct(Number(ratioCell.value), 2, false) : ratioRow.kind === "days" ? `${Number(ratioCell.value).toFixed(1)} d` : `${Number(ratioCell.value).toFixed(2)}×`)
      : "—";

  return (
    <main className="main">
      <Breadcrumbs
        items={[
          { label: t("nav.watchlist"), to: "/" },
          { label: ticker, to: `/stock/${encodeURIComponent(ticker)}` },
          { label: t("stock.tab.statements"), to: `/stock/${encodeURIComponent(ticker)}/statements` },
          { label: `${titleLabel} (${activeYear.kind === "ttm" ? t("std.ttm") : activeYear.label})`, to: "#", current: true },
        ]}
      />

      <section className="pagehead" aria-labelledby="stmt-det-h">
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h1 id="stmt-det-h">{titleLabel}</h1>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span className="tag neutral">{ticker}</span>
            <span className="tag primary">{activeYear.kind === "ttm" ? t("std.ttm") : activeYear.label}</span>
            <span className="muted small">{activeYear.start} – {activeYear.end}</span>
            {itemRow && <span className="tag neutral">{t(`std.statement.${itemRow.statement}`)}</span>}
          </div>
        </div>
        <div className="stats">
          <div className="stat">
            <span className="k">{t("inspect.currentValue")}</span>
            <span className="v primary">{headlineValue}</span>
            {itemRow && cell && (
              <span className="muted small">{t("std.exact")}: {groupDigits(cell.value)}</span>
            )}
          </div>
          <button type="button" className="btn secondary" onClick={() => nav(`/stock/${encodeURIComponent(ticker)}/statements`)}>
            ← {t("inspect.backToStatements")}
          </button>
        </div>
      </section>

      {/* Period & version selector bar */}
      <section className="card" style={{ gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <span className="muted small">{t("inspect.switchPeriod")}：</span>
            {years.map((y) => (
              <button
                key={y.label}
                type="button"
                className={`btn small ${y.label === activeYear.label ? "primary" : "secondary"}`}
                onClick={() => updateParam("period", y.label)}
              >
                {y.kind === "ttm" ? t("std.ttm") : y.label}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <div className="seg" role="group" aria-label={t("std.period")}>
              {(["annual", "quarterly"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={freq === v} onClick={() => updateParam("freq", v)}>{t(`std.period.${v}`)}</button>
              ))}
            </div>
            <div className="seg" role="group" aria-label={t("std.view")}>
              {(["latest", "original"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => updateParam("view", v)}>{t(`std.view.${v}`)}</button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Graphical Step-by-Step Calculation Section */}
      <section className="card" aria-labelledby="calc-flow-h" style={{ gap: 14 }}>
        <div>
          <h2 id="calc-flow-h" style={{ margin: 0 }}>{t("inspect.calcFlowTitle")}</h2>
          <span className="muted small">{t("inspect.calcFlowSub")}</span>
        </div>

        {equationTerms.length > 0 && (
          <EquationFlow
            title={t("inspect.equationVisual")}
            subtitle={t("inspect.clickNodeHint")}
            terms={equationTerms}
            result={equationResult}
          />
        )}

        {steps.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <strong className="small">{t("inspect.stepPipelineTitle")}</strong>
            <StepPipeline steps={steps} />
          </div>
        )}
      </section>

      {/* Multi-year trend chart */}
      <section className="card" aria-labelledby="trend-item-h" style={{ gap: 10 }}>
        <div>
          <h2 id="trend-item-h" style={{ margin: 0 }}>{t("inspect.historyTitle")}</h2>
          <span className="muted small">{t("inspect.historySub")}</span>
        </div>
        <div ref={chartEl} className="chart" style={{ height: 240 }} role="img" aria-label={titleLabel} />
      </section>

      {/* Source Provenance Table */}
      {sourceLinks.length > 0 && (
        <section className="card" aria-labelledby="src-tbl-h" style={{ gap: 10 }}>
          <h2 id="src-tbl-h" style={{ margin: 0 }}>{t("inspect.sourcesTitle")}</h2>
          <div tabIndex={0} role="region" aria-labelledby="src-tbl-h" className="tbl-wrap tbl-sticky">
            <table className="tbl" style={{ minWidth: 620 }}>
              <thead>
                <tr>
                  <th scope="col" className="l">{t("inspect.col.concept")}</th>
                  <th scope="col" className="l">{t("filed.col.period")}</th>
                  <th scope="col">{t("filed.col.filing")}</th>
                  <th scope="col">{t("filed.col.filed")}</th>
                  <th scope="col">{t("filed.col.value")}</th>
                  <th scope="col">{t("filed.col.source")}</th>
                </tr>
              </thead>
              <tbody>
                {sourceLinks.map((s, idx) => (
                  <tr key={idx}>
                    <th scope="row" className="l" style={{ fontFamily: "var(--sv-font-mono)", fontSize: 12 }}>{s.label}</th>
                    <td className="l">{s.period}</td>
                    <td>{s.form}</td>
                    <td>{s.filed}</td>
                    <td>{s.value}</td>
                    <td>
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noreferrer">{docSourceName(s.form, s.url, isHk, t)} ↗</a>
                      ) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Financial Glossary & Professional Interpretation */}
      <GlossaryPanel entries={glossaryList} />

      <footer className="foot">{t("app.disclaimer")}</footer>
    </main>
  );
}
