import { Link } from "react-router-dom";
import type { GlossaryEntry } from "../lib/glossary";
import { useI18n } from "../lib/i18n";

export type CrumbItem = {
  label: string;
  to: string;
  current?: boolean;
};

/** Accessible breadcrumb trail following modern-web-guidance: breadcrumbs. */
export function Breadcrumbs({ items, ariaLabel }: { items: CrumbItem[]; ariaLabel?: string }) {
  const { t } = useI18n();
  return (
    <nav className="breadcrumb" aria-label={ariaLabel ?? t("nav.breadcrumbs")}>
      <ol>
        {items.map((item, idx) => (
          <li key={idx}>
            <Link to={item.to} aria-current={item.current ? "page" : undefined}>
              {item.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export type EquationTerm = {
  label: string;
  value: string;
  sublabel?: string;
  operator?: "+" | "−" | "×" | "÷" | "=";
  tone?: "default" | "primary" | "positive" | "negative" | "warn";
  to?: string;
  href?: string;
};

/** Visual left-to-right graphical equation diagram with operator badges and clickable nodes. */
export function EquationFlow({
  title,
  subtitle,
  terms,
  result,
}: {
  title?: string;
  subtitle?: string;
  terms: EquationTerm[];
  result?: EquationTerm;
}) {
  return (
    <div className="calc-eq-box">
      {(title || subtitle) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
          {title && <strong className="small">{title}</strong>}
          {subtitle && <span className="muted small">{subtitle}</span>}
        </div>
      )}
      <div className="calc-eq-row" role="list">
        {terms.map((term, idx) => (
          <div key={idx} className="calc-eq-piece" role="listitem">
            {idx > 0 && term.operator && (
              <span className="calc-op" aria-hidden="true">{term.operator}</span>
            )}
            <NodeCard term={term} />
          </div>
        ))}
        {result && (
          <div className="calc-eq-piece" role="listitem">
            <span className="calc-op eq" aria-hidden="true">=</span>
            <NodeCard term={{ ...result, tone: result.tone ?? "primary" }} />
          </div>
        )}
      </div>
    </div>
  );
}

function NodeCard({ term }: { term: EquationTerm }) {
  const cls = `calc-node ${term.tone ?? "default"}${term.to || term.href ? " clickable" : ""}`;
  const inner = (
    <>
      <span className="calc-node-k">{term.label}</span>
      <strong className="calc-node-v">{term.value}</strong>
      {term.sublabel && <span className="calc-node-s">{term.sublabel}</span>}
    </>
  );
  if (term.to) {
    return (
      <Link to={term.to} className={cls}>
        {inner}
      </Link>
    );
  }
  if (term.href && term.href.startsWith("http")) {
    return (
      <a href={term.href} target="_blank" rel="noreferrer" className={cls}>
        {inner}
      </a>
    );
  }
  return <div className={cls}>{inner}</div>;
}

export type PipelineStep = {
  step: number;
  title: string;
  value: string;
  detail: string;
  badge?: string;
  badgeTone?: "neutral" | "primary" | "ok" | "warn" | "bad";
  active?: boolean;
  onClick?: () => void;
};

/** Visual sequential pipeline diagram with numbered circles & directional arrows. */
export function StepPipeline({ steps }: { steps: PipelineStep[] }) {
  return (
    <ol className="calc-pipeline">
      {steps.map((s) => (
        <li key={s.step} className={`calc-step${s.active ? " active" : ""}`}>
          <div
            className={`calc-step-card${s.onClick ? " clickable" : ""}`}
            onClick={s.onClick}
            role={s.onClick ? "button" : undefined}
            tabIndex={s.onClick ? 0 : undefined}
            onKeyDown={s.onClick ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); s.onClick!(); } } : undefined}
          >
            <div className="calc-step-head">
              <span className="calc-step-num">{s.step}</span>
              <strong className="small">{s.title}</strong>
              {s.badge && <span className={`tag ${s.badgeTone ?? "neutral"}`}>{s.badge}</span>}
            </div>
            <div className="calc-step-val">{s.value}</div>
            <div className="muted small" style={{ lineHeight: 1.45 }}>{s.detail}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Structured financial glossary grid explaining specialized terms & investor insights. */
export function GlossaryPanel({
  entries,
  heading,
  subtitle,
}: {
  entries: GlossaryEntry[];
  heading?: string;
  subtitle?: string;
}) {
  const { locale, t } = useI18n();
  if (!entries.length) return null;
  return (
    <section className="card" aria-labelledby="glossary-h" style={{ gap: 12 }}>
      <div>
        <h2 id="glossary-h" style={{ margin: 0 }}>{heading ?? t("inspect.glossary.title")}</h2>
        <span className="muted small">{subtitle ?? t("inspect.glossary.subtitle")}</span>
      </div>
      <div className="glossary-grid">
        {entries.map((g) => (
          <article key={g.code} className="glossary-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
              <strong style={{ fontSize: 14 }}>{g.title[locale]}</strong>
              {g.symbol && <span className="tag neutral">{g.symbol}</span>}
            </div>
            {g.formula && (
              <div className="formula-box" style={{ padding: "6px 10px", fontSize: 12 }}>
                {g.formula[locale]}
              </div>
            )}
            <p className="small" style={{ margin: 0, lineHeight: 1.6 }}>{g.plain[locale]}</p>
            <p className="muted small" style={{ margin: 0, lineHeight: 1.55 }}>
              <strong>{t("inspect.glossary.insight")}：</strong>{g.insight[locale]}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
