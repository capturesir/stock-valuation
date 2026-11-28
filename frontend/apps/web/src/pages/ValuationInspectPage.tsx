import { useQuery } from "@tanstack/react-query";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import * as echarts from "echarts/core";
import { SVGRenderer } from "echarts/renderers";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Breadcrumbs, EquationFlow, GlossaryPanel, StepPipeline, type EquationTerm, type PipelineStep } from "../components/CalcFlowDiagram";
import { LoadingSpinner } from "../components/LoadingSpinner";
import type { RunDetailData } from "../components/ValuationWaterfallCard";
import { api } from "../lib/api";
import { listAllValuationGlossary } from "../lib/glossary";
import { useI18n } from "../lib/i18n";
import { useTheme } from "../lib/theme";

echarts.use([BarChart, GridComponent, TooltipComponent, SVGRenderer]);

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

export function ValuationInspectPage() {
  const { t, f } = useI18n();
  const themeVersion = useTheme().version;
  const params = useParams();
  const [sp] = useSearchParams();
  const ticker = (params.ticker ?? "").toUpperCase();
  const runId = params.runId ?? "";
  const focusParam = sp.get("focus") ?? "";

  const [activeStage, setActiveStage] = useState<number>(1);
  const [selectedProjIdx, setSelectedProjIdx] = useState<number>(0);

  const detailQ = useQuery({
    queryKey: ["run-detail", runId],
    queryFn: () => api.runDetail(runId) as Promise<RunDetailData>,
    enabled: !!runId,
    retry: false,
  });
  const methodsQ = useQuery({
    queryKey: ["methods", ticker],
    queryFn: () => api.methods(ticker),
    enabled: !!ticker,
    retry: false,
  });

  const detail = detailQ.data;
  const methods = methodsQ.data;
  const projections = useMemo(
    () => (Array.isArray(detail?.projections) ? (detail!.projections as Record<string, unknown>[]) : []),
    [detail?.projections],
  );

  useEffect(() => {
    if (!focusParam) return;
    const map: Record<string, number> = { base: 1, wacc: 2, fcff: 3, terminal: 4, bridge: 5, composite: 6 };
    const st = map[focusParam];
    if (st) {
      setActiveStage(st);
      setTimeout(() => document.getElementById(`val-stage-${st}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    }
  }, [focusParam]);

  const modelCcy = detail?.currency ?? "";
  const tradeCcy = detail?.trading_currency ?? methods?.currency ?? modelCcy;
  const fmtM = (v: number | null | undefined) =>
    v == null || !Number.isFinite(v) ? "—" : `${v < 0 ? "−" : ""}${Math.abs(v).toLocaleString(undefined, { maximumFractionDigits: 1 })} ${modelCcy}m`;
  const fmtPct = (v: number | null | undefined, d = 2) => (v == null || !Number.isFinite(v) ? "—" : f.pct(v, d, false));

  // ECharts PV Contribution chart (every forecast year + Terminal Value)
  const pvChartEl = useRef<HTMLDivElement>(null);
  const pvOption = useMemo(() => {
    if (!detail?.available || !projections.length) return null;
    const ink = css("--sv-ink-900"), muted = css("--sv-ink-500"), faint = css("--sv-line-faint");
    const card = css("--sv-card"), line = css("--sv-line");
    const primary = css("--sv-primary") || "#2a78d6";
    const tvColor = css("--sv-series-4") || "#eda100";

    const labels = [...projections.map((p) => String(p.year ?? "")), t("proj.col.terminal")];
    const vals = [
      ...projections.map((p) => Number((num(p.pv_fcff) ?? 0).toFixed(1))),
      Number((num(detail.pv_terminal) ?? 0).toFixed(1)),
    ];

    return {
      animation: false,
      grid: { left: 10, right: 16, top: 20, bottom: 28, containLabel: true },
      tooltip: {
        trigger: "axis",
        backgroundColor: card,
        borderColor: line,
        textStyle: { color: ink },
        valueFormatter: (v: number) => `${v.toLocaleString()} ${modelCcy}m`,
      },
      xAxis: { type: "category", data: labels, axisLine: { lineStyle: { color: line } }, axisLabel: { color: muted, interval: 0, rotate: 20 } },
      yAxis: { type: "value", name: `${modelCcy}m`, nameTextStyle: { color: muted, fontSize: 11 }, axisLabel: { color: muted }, splitLine: { lineStyle: { color: faint } } },
      series: [
        {
          type: "bar",
          barMaxWidth: 32,
          data: vals.map((v, idx) => ({
            value: v,
            itemStyle: {
              color: idx === vals.length - 1 ? tvColor : primary,
              opacity: idx === selectedProjIdx ? 1 : 0.72,
              borderRadius: [4, 4, 0, 0],
            },
          })),
        },
      ],
    };
  }, [detail, projections, selectedProjIdx, modelCcy, t, themeVersion]);

  useEffect(() => {
    if (!pvChartEl.current || !pvOption) return;
    const chart = echarts.init(pvChartEl.current, undefined, { renderer: "svg" });
    chart.setOption(pvOption);
    chart.on("click", (ev) => {
      if (typeof ev.dataIndex === "number" && ev.dataIndex < projections.length) {
        setSelectedProjIdx(ev.dataIndex);
      }
    });
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(pvChartEl.current);
    return () => { ro.disconnect(); chart.dispose(); };
  }, [pvOption, projections.length]);

  if (detailQ.isLoading) {
    return (
      <main className="main">
        <section className="card" role="status" aria-live="polite">
          <div className="loading-row">
            <LoadingSpinner label={t("common.loading")} />
            <span className="muted">{t("common.loading")}</span>
          </div>
        </section>
      </main>
    );
  }

  if (!detail || !detail.available) {
    return (
      <main className="main">
        <Breadcrumbs
          items={[
            { label: t("nav.watchlist"), to: "/" },
            { label: ticker, to: `/stock/${encodeURIComponent(ticker)}` },
            { label: t("stock.tab.valuation"), to: `/stock/${encodeURIComponent(ticker)}/valuation` },
            { label: t("valInspect.title"), to: "#", current: true },
          ]}
        />
        <div className="banner warn" role="alert">{t("valInspect.unavailable")}</div>
        <div>
          <Link className="btn secondary" to={`/stock/${encodeURIComponent(ticker)}/valuation`}>
            ← {t("valInspect.backToValuation")}
          </Link>
        </div>
      </main>
    );
  }

  const disc = detail.discount ?? {};
  const dVal = (k: string) => num(disc[k]?.value);
  const rf = dVal("rf"), erp = dVal("erp"), crp = dVal("crp"), betaL = dVal("beta_adopted");
  const ke = dVal("ke"), kdPre = dVal("kd_pre_tax"), taxR = dVal("tax_rate"), kdAfter = dVal("kd_after_tax");
  const we = dVal("weight_e"), wd = dVal("weight_d"), wacc = dVal("wacc");
  const bd = detail.beta_detail;
  const term = detail.terminal;
  const bridge = detail.bridge ?? [];
  const baseYear = (detail.base_year ?? {}) as Record<string, unknown>;
  const fxRate = num(detail.fx_if_any?.per_share_fx) ?? num(detail.fx_if_any?.rate) ?? 1;
  const hasFx = Math.abs(fxRate - 1) > 1e-4 && !!detail.fx_if_any?.pair;

  const jumpStage = (s: number) => {
    setActiveStage(s);
    document.getElementById(`val-stage-${s}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const masterPipeline: PipelineStep[] = [
    {
      step: 1,
      title: t("valInspect.s1.title"),
      value: num(baseYear.revenue) != null ? fmtM(num(baseYear.revenue)) : f.money(detail.price, tradeCcy),
      detail: `${t("valInspect.s1.short")} · ${detail.valuation_date ?? ""}`,
      badge: modelCcy || "BASE",
      active: activeStage === 1,
      onClick: () => jumpStage(1),
    },
    {
      step: 2,
      title: t("valInspect.s2.title"),
      value: fmtPct(wacc),
      detail: `Ke ${fmtPct(ke)} · Kd ${fmtPct(kdAfter)}`,
      badge: "CAPM",
      active: activeStage === 2,
      onClick: () => jumpStage(2),
    },
    {
      step: 3,
      title: t("valInspect.s3.title"),
      value: fmtM(detail.sum_pv_fcff),
      detail: t("valInspect.s3.short", { n: projections.length }),
      badge: "ΣPV",
      active: activeStage === 3,
      onClick: () => jumpStage(3),
    },
    {
      step: 4,
      title: t("valInspect.s4.title"),
      value: fmtM(detail.pv_terminal),
      detail: `g ${fmtPct(term?.g)} · RONIC ${fmtPct(term?.ronic, 1)}`,
      badge: term?.tv_share_of_ev != null ? `${(term.tv_share_of_ev * 100).toFixed(0)}% EV` : "TV",
      badgeTone: (term?.tv_share_of_ev ?? 0) > 0.75 ? "warn" : "neutral",
      active: activeStage === 4,
      onClick: () => jumpStage(4),
    },
    {
      step: 5,
      title: t("valInspect.s5.title"),
      value: f.money(detail.fair_value_per_share, tradeCcy),
      detail: `EV ${fmtM(detail.enterprise_value)} → Equity ${fmtM(detail.equity_value)}`,
      badge: "DCF",
      badgeTone: "primary",
      active: activeStage === 5,
      onClick: () => jumpStage(5),
    },
    {
      step: 6,
      title: t("valInspect.s6.title"),
      value: f.money(detail.composite_value ?? methods?.composite_value ?? detail.fair_value_per_share, tradeCcy),
      detail: detail.price ? `${t("val.ff.price")} ${f.money(detail.price, tradeCcy)}` : t("valInspect.s6.short"),
      badge: "FINAL",
      badgeTone: "ok",
      active: activeStage === 6,
      onClick: () => jumpStage(6),
    },
  ];

  // Active projection year visual decomposition
  const activeProj = projections[Math.min(selectedProjIdx, Math.max(0, projections.length - 1))];

  // Stage 5 bridge equation terms
  const bridgeTerms: EquationTerm[] = [
    { label: t("wf.pvFcff"), value: fmtM(detail.sum_pv_fcff), tone: "default" },
    { label: t("wf.pvTerminal"), value: fmtM(detail.pv_terminal), operator: "+", tone: "warn" },
  ];
  const eqBridgeTerms: EquationTerm[] = [
    { label: t("wf.ev"), value: fmtM(detail.enterprise_value), tone: "primary" },
    ...bridge.map<EquationTerm>((b) => ({
      label: b.item,
      value: fmtM(Math.abs(b.value)),
      sublabel: b.data_date ?? b.source_name,
      operator: b.sign === "-" ? "−" : "+",
      tone: b.sign === "+" ? "positive" : "negative",
      href: b.url,
    })),
  ];

  // Stage 6 multi-method weighted terms
  const weightedMethods = (methods?.football_field ?? []).filter((b) => b.weight > 0);
  const compTerms: EquationTerm[] = weightedMethods.map((b, idx) => ({
    label: t(`val.method.${b.method}`),
    value: `${f.money(b.mid, tradeCcy)} × ${Math.round(b.weight * 100)}%`,
    sublabel: `${f.value(b.low)} – ${f.value(b.high)}`,
    operator: idx === 0 ? undefined : "+",
    tone: b.primary ? "primary" : "default",
  }));

  return (
    <main className="main">
      <Breadcrumbs
        items={[
          { label: t("nav.watchlist"), to: "/" },
          { label: ticker, to: `/stock/${encodeURIComponent(ticker)}` },
          { label: t("stock.tab.valuation"), to: `/stock/${encodeURIComponent(ticker)}/valuation` },
          { label: t("valInspect.title"), to: "#", current: true },
        ]}
      />

      <section className="pagehead" aria-labelledby="vi-h">
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h1 id="vi-h">{ticker} · {t("valInspect.title")}</h1>
          <span className="muted">{t("valInspect.subtitle", { date: detail.valuation_date ?? "—" })}</span>
        </div>
        <div className="stats">
          <div className="stat">
            <span className="k">{t("stock.composite")}</span>
            <span className="v primary">{f.money(detail.composite_value ?? methods?.composite_value ?? detail.fair_value_per_share, tradeCcy)}</span>
          </div>
          <div className="stat">
            <span className="k">{t("rev.row.dcfBase")}</span>
            <span className="v">{f.money(detail.fair_value_per_share, tradeCcy)}</span>
          </div>
          <Link className="btn secondary" to={`/stock/${encodeURIComponent(ticker)}/valuation`}>
            ← {t("valInspect.backToValuation")}
          </Link>
        </div>
      </section>

      {/* Master 6-Stage Interactive Pipeline */}
      <section className="card" aria-labelledby="vi-pipe-h" style={{ gap: 12 }}>
        <div>
          <h2 id="vi-pipe-h" style={{ margin: 0 }}>{t("valInspect.masterTitle")}</h2>
          <span className="muted small">{t("valInspect.masterSub")}</span>
        </div>
        <StepPipeline steps={masterPipeline} />
      </section>

      {/* Stage 1: Base Financials & Market Inputs */}
      <section id="val-stage-1" className="card" aria-labelledby="vi-s1-h" style={{ gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <h2 id="vi-s1-h" style={{ margin: 0 }}>1. {t("valInspect.s1.title")}</h2>
          <Link className="btn secondary small" to={`/stock/${encodeURIComponent(ticker)}/statements`}>
            {t("valInspect.openStatements")} →
          </Link>
        </div>
        <div className="kv">
          <div><span className="muted small">{t("valInspect.s1.baseYear")}</span><strong>{String(baseYear.year ?? detail.valuation_date ?? "—")}</strong></div>
          <div><span className="muted small">{t("proj.row.revenue")}</span><strong>{fmtM(num(baseYear.revenue))}</strong></div>
          <div><span className="muted small">{t("proj.row.ebit")}</span><strong>{fmtM(num(baseYear.ebit))}</strong></div>
          <div><span className="muted small">{t("wf.sharesUnit")}</span><strong>{detail.shares ? `${detail.shares.toLocaleString(undefined, { maximumFractionDigits: 2 })}m` : "—"}</strong></div>
          <div><span className="muted small">{t("val.ff.price")}</span><strong>{f.money(detail.price, tradeCcy)}</strong></div>
          <div><span className="muted small">{t("valInspect.s1.fx")}</span><strong>{hasFx ? `${detail.fx_if_any?.pair} ${fxRate.toFixed(4)}` : `${modelCcy || tradeCcy} (1.0000)`}</strong></div>
        </div>
        {detail.shares_source?.basis && (
          <span className="muted small">
            {t("wf.sharesUnit")}：{detail.shares_source.basis}
            {detail.shares_source.url && detail.shares_source.url.startsWith("http") && (
              <> · <a href={detail.shares_source.url} target="_blank" rel="noreferrer">{t("qa.openSource")} ↗</a></>
            )}
          </span>
        )}
      </section>

      {/* Stage 2: WACC Graphical Derivation */}
      <section id="val-stage-2" className="card" aria-labelledby="vi-s2-h" style={{ gap: 14 }}>
        <h2 id="vi-s2-h" style={{ margin: 0 }}>2. {t("valInspect.s2.title")}</h2>

        {bd && (
          <EquationFlow
            title={t("valInspect.s2.betaEq")}
            subtitle={bd.industry ? `${t("wacc.beta.industry")}: ${bd.industry}` : undefined}
            terms={[
              { label: t("wacc.beta.unlevered"), value: bd.beta_u_avg != null ? bd.beta_u_avg.toFixed(3) : "—" },
              {
                label: `1 + (1 − Tax ${fmtPct(taxR, 1)}) × D/E`,
                value: bd.d_over_e != null && taxR != null ? (1 + (1 - taxR) * bd.d_over_e).toFixed(3) : "—",
                sublabel: `D/E = ${bd.d_over_e != null ? bd.d_over_e.toFixed(3) : "—"}`,
                operator: "×",
              },
            ]}
            result={{ label: t("wacc.beta.relevered"), value: betaL != null ? betaL.toFixed(3) : "—" }}
          />
        )}

        <EquationFlow
          title={t("valInspect.s2.keEq")}
          terms={[
            { label: "Rf", value: fmtPct(rf), sublabel: disc.rf?.data_date, href: disc.rf?.url },
            {
              label: "βL × ERP",
              value: betaL != null && erp != null ? fmtPct(betaL * erp) : "—",
              sublabel: `${betaL != null ? betaL.toFixed(3) : "—"} × ${fmtPct(erp)}`,
              operator: "+",
              href: disc.erp?.url,
            },
            { label: "CRP", value: fmtPct(crp), sublabel: disc.crp?.data_date, operator: "+", href: disc.crp?.url },
          ]}
          result={{ label: "Ke", value: fmtPct(ke) }}
        />

        <EquationFlow
          title={t("valInspect.s2.waccEq")}
          terms={[
            { label: "Ke × E%", value: ke != null && we != null ? fmtPct(ke * we) : "—", sublabel: `${fmtPct(ke)} × ${fmtPct(we, 1)}` },
            {
              label: "Kd(1−t) × D%",
              value: kdAfter != null && wd != null ? fmtPct(kdAfter * wd) : "—",
              sublabel: `${fmtPct(kdPre)}×(1−${fmtPct(taxR, 1)}) × ${fmtPct(wd, 1)}`,
              operator: "+",
            },
          ]}
          result={{ label: "WACC", value: fmtPct(wacc) }}
        />
      </section>

      {/* Stage 3: 10-Year Explicit FCFF Step-by-Step + PV Contribution Chart */}
      <section id="val-stage-3" className="card" aria-labelledby="vi-s3-h" style={{ gap: 14 }}>
        <div>
          <h2 id="vi-s3-h" style={{ margin: 0 }}>3. {t("valInspect.s3.title")}</h2>
          <span className="muted small">{t("valInspect.s3.pickYear")}</span>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {projections.map((p, idx) => (
            <button
              key={idx}
              type="button"
              className={`btn small ${idx === selectedProjIdx ? "primary" : "secondary"}`}
              onClick={() => setSelectedProjIdx(idx)}
            >
              {String(p.year ?? `Y${idx + 1}`)}
            </button>
          ))}
        </div>

        {activeProj && (
          <>
            <EquationFlow
              title={`${String(activeProj.year ?? "")} · NOPAT`}
              terms={[
                { label: t("proj.row.revenue"), value: fmtM(num(activeProj.revenue)), sublabel: `YoY ${fmtPct(num(activeProj.revenue_growth) ?? num(activeProj.rev_growth), 1)}` },
                { label: t("proj.row.ebitMargin"), value: fmtPct(num(activeProj.ebit_margin), 1), operator: "×" },
                { label: `1 − ${t("proj.row.taxRate")}`, value: num(activeProj.tax_rate) != null ? fmtPct(1 - num(activeProj.tax_rate)!, 1) : "—", operator: "×" },
              ]}
              result={{ label: "NOPAT", value: fmtM(num(activeProj.nopat)) }}
            />

            <EquationFlow
              title={`${String(activeProj.year ?? "")} · FCFF → PV(FCFF)`}
              terms={[
                { label: "NOPAT", value: fmtM(num(activeProj.nopat)) },
                { label: "D&A", value: fmtM(num(activeProj.da)), operator: "+", tone: "positive" },
                { label: "CapEx", value: fmtM(num(activeProj.capex)), operator: "−", tone: "negative" },
                { label: "ΔNWC", value: fmtM(num(activeProj.delta_nwc) ?? num(activeProj.dnwc)), operator: "−", tone: "negative" },
                {
                  label: `(1 + WACC)^${num(activeProj.discount_period)?.toFixed(2) ?? "t"}`,
                  value: num(activeProj.discount_factor) != null ? `× ${num(activeProj.discount_factor)!.toFixed(4)}` : "—",
                  sublabel: `t = ${num(activeProj.discount_period)?.toFixed(2) ?? "—"}`,
                  operator: "÷",
                },
              ]}
              result={{ label: "PV(FCFF)", value: fmtM(num(activeProj.pv_fcff)), sublabel: `FCFF ${fmtM(num(activeProj.fcff))}` }}
            />
          </>
        )}

        <div>
          <strong className="small">{t("valInspect.s3.pvChartTitle")}</strong>
          <div ref={pvChartEl} className="chart" style={{ height: 250, marginTop: 6 }} role="img" aria-label={t("valInspect.s3.pvChartTitle")} />
        </div>
      </section>

      {/* Stage 4: Terminal Value Derivation */}
      {term && (
        <section id="val-stage-4" className="card" aria-labelledby="vi-s4-h" style={{ gap: 14 }}>
          <h2 id="vi-s4-h" style={{ margin: 0 }}>4. {t("valInspect.s4.title")}</h2>
          <EquationFlow
            title={t("valInspect.s4.tvEq")}
            terms={[
              {
                label: "FCFF_{N+1}",
                value: fmtM(term.fcff_next),
                sublabel: term.ronic ? `1 − g/RONIC = ${fmtPct(1 - (term.g ?? 0) / term.ronic, 1)}` : undefined,
              },
              {
                label: "WACC − g",
                value: wacc != null && term.g != null ? fmtPct(wacc - term.g) : "—",
                sublabel: `${fmtPct(wacc)} − ${fmtPct(term.g)}`,
                operator: "÷",
              },
            ]}
            result={{ label: "Terminal Value (TV)", value: fmtM(term.terminal_value), tone: "warn" }}
          />
          <EquationFlow
            title={t("valInspect.s4.pvTvEq")}
            terms={[
              { label: "Terminal Value (TV)", value: fmtM(term.terminal_value), tone: "warn" },
              {
                label: `(1 + WACC)^${term.discount_period_tv?.toFixed(2) ?? "t"}`,
                value: wacc != null && term.discount_period_tv != null ? Math.pow(1 + wacc, term.discount_period_tv).toFixed(3) : "—",
                sublabel: `t_TV = ${term.discount_period_tv?.toFixed(2) ?? "—"}`,
                operator: "÷",
              },
            ]}
            result={{
              label: "PV(Terminal Value)",
              value: fmtM(term.pv_terminal),
              sublabel: term.tv_share_of_ev != null ? t("wf.tvShare", { pct: fmtPct(term.tv_share_of_ev, 1) }) : undefined,
            }}
          />
          {(term.g_rationale || term.method_rationale) && (
            <p className="muted small" style={{ margin: 0, lineHeight: 1.6 }}>
              {[term.g_rationale, term.method_rationale].filter(Boolean).join(" · ")}
            </p>
          )}
        </section>
      )}

      {/* Stage 5: EV -> Bridge -> Equity -> Per Share */}
      <section id="val-stage-5" className="card" aria-labelledby="vi-s5-h" style={{ gap: 14 }}>
        <h2 id="vi-s5-h" style={{ margin: 0 }}>5. {t("valInspect.s5.title")}</h2>
        <EquationFlow
          title={t("valInspect.s5.evEq")}
          terms={bridgeTerms}
          result={{ label: t("wf.ev"), value: fmtM(detail.enterprise_value) }}
        />
        <EquationFlow
          title={t("valInspect.s5.bridgeEq")}
          terms={eqBridgeTerms}
          result={{ label: t("wf.equity"), value: fmtM(detail.equity_value) }}
        />
        <EquationFlow
          title={t("wf.perShareFormula")}
          terms={[
            { label: t("wf.equity"), value: fmtM(detail.equity_value) },
            { label: t("wf.sharesUnit"), value: detail.shares ? `${detail.shares.toLocaleString(undefined, { maximumFractionDigits: 2 })}m` : "—", operator: "÷" },
            ...(hasFx ? [{ label: `FX (${detail.fx_if_any?.pair})`, value: fxRate.toFixed(4), operator: "×" as const }] : []),
          ]}
          result={{ label: t("rev.row.dcfBase"), value: f.money(detail.fair_value_per_share, tradeCcy) }}
        />
      </section>

      {/* Stage 6: Multi-Method Composite Fair Value */}
      <section id="val-stage-6" className="card" aria-labelledby="vi-s6-h" style={{ gap: 14 }}>
        <h2 id="vi-s6-h" style={{ margin: 0 }}>6. {t("valInspect.s6.title")}</h2>
        {compTerms.length > 0 ? (
          <EquationFlow
            title={t("valInspect.s6.compEq")}
            terms={compTerms}
            result={{
              label: t("stock.composite"),
              value: f.money(detail.composite_value ?? methods?.composite_value, tradeCcy),
              sublabel: detail.price != null ? `${t("val.ff.price")} ${f.money(detail.price, tradeCcy)}` : undefined,
            }}
          />
        ) : (
          <div className="banner info small">
            {t("stock.composite")} ＝ {f.money(detail.composite_value ?? detail.fair_value_per_share, tradeCcy)}（100% DCF）
          </div>
        )}
      </section>

      {/* Full Valuation Glossary */}
      <GlossaryPanel
        entries={listAllValuationGlossary()}
        heading={t("valInspect.glossaryTitle")}
        subtitle={t("valInspect.glossarySub")}
      />

      <footer className="foot">{t("app.disclaimer")}</footer>
    </main>
  );
}
