"""alpha.3 acceptance (roadmap step 11): 20 US stocks through the SEC data layers.

For each ticker: fetch from the SEC (submissions, companyfacts, annual XBRL instances) and Yahoo (second
source), build the standardised annual statements, and record
  * the quality grade of each of the last five fiscal years and every failed check;
  * lineage: the share of values taken from a filing that carry the filing and a link to the document;
  * coverage of the key items.
One JSON per ticker is cached in var/acceptance/, so an interrupted run resumes where it stopped
(``--refresh`` recomputes). ``--report`` writes the Markdown summary.

Needs the SEC contact set in the admin page (data sources) of the database in DATABASE_URL.

  python scripts/acceptance_us20.py            # fetch and check every ticker not yet done
  python scripts/acceptance_us20.py --report docs/驗收-alpha3-美股20家.md
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
import traceback
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

TICKERS = ["AAPL", "MSFT", "GOOGL", "AMZN", "META", "NVDA", "TSLA", "JNJ", "PFE", "PG",
           "KO", "WMT", "HD", "XOM", "CAT", "DIS", "INTC", "JPM", "BAC", "TRV"]
KEY_ITEMS = {"general": ["revenue", "operating_income", "net_income", "eps_diluted", "total_assets", "total_equity", "cfo", "capex"],
             "bank": ["net_income", "eps_diluted", "total_assets", "total_equity", "cfo"],
             "insurance": ["net_income", "eps_diluted", "total_assets", "total_equity", "cfo"]}
CACHE = ROOT / "var" / "acceptance"
YEARS = 5


def check(ticker: str) -> dict:
    from backend.app.db import session
    from backend.app.services import statements

    with session() as db:
        sync = statements.sync_sec(db, ticker)
        filer = statements.filer_for(db, ticker)
        std = statements.standard_statements(db, filer, years=YEARS, ticker=ticker, period="annual")
    years = [y for y in std["years"] if y["kind"] == "annual"][:YEARS]
    idx = {y["label"]: i for i, y in enumerate(std["years"])}
    rows = {r["code"]: r["cells"] for r in std["rows"]}
    concept_cells = [c for cells in rows.values() for y in years for c in [cells[idx[y["label"]]]]
                     if c and c["method"] == "concept"]
    traced = sum(1 for c in concept_cells if c.get("accession") and (c.get("document_url") or c.get("index_url")))
    key = KEY_ITEMS.get(std["template"], KEY_ITEMS["general"])
    coverage = {k: sum(1 for y in years if k in rows and rows[k][idx[y["label"]]]) for k in key}
    return {"ticker": ticker, "cik": std["cik"], "name": std["name"], "template": std["template"],
            "ruleset_version": std["ruleset_version"], "checked_at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
            "filings_added": sync.get("filings_added"), "facts_total": sync.get("facts_total"),
            "instances_read": sync.get("instances_read"),
            "years": [y["label"] for y in years],
            "grades": {y["label"]: (std["checks"]["grades"] or {}).get(y["label"]) for y in years},
            "yahoo": bool(std["checks"].get("yahoo_fetched_at")),
            "failures": [f for f in std["checks"]["failures"] if f["period"] in {y["label"] for y in years}],
            "values": len(concept_cells) + sum(1 for cells in rows.values() for y in years
                                               for c in [cells[idx[y["label"]]]] if c and c["method"] != "concept"),
            "from_filings": len(concept_cells), "traced": traced, "coverage": coverage, "coverage_of": len(years),
            "share_classes": len(std.get("share_classes") or [])}


def run(refresh: bool) -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    for t in TICKERS:
        out = CACHE / f"{t}.json"
        if out.exists() and not refresh:
            print(f"{t}: cached")
            continue
        try:
            res = check(t)
            print(f"{t}: {res['template']} grades={res['grades']} failures={len(res['failures'])} "
                  f"traced={res['traced']}/{res['from_filings']}", flush=True)
        except Exception as exc:  # recorded, the run goes on
            traceback.print_exc()
            res = {"ticker": t, "error": f"{type(exc).__name__}: {exc}"}
            print(f"{t}: ERROR {res['error']}", flush=True)
        out.write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")


def report(path: Path) -> None:
    res = [json.loads((CACHE / f"{t}.json").read_text(encoding="utf-8")) for t in TICKERS if (CACHE / f"{t}.json").exists()]
    ok = [r for r in res if "error" not in r]
    grades = [g for r in ok for g in r["grades"].values() if g]
    lines = ["# alpha.3 驗收（第二輪）：20 家美股", "",
             "正式驗收見路線圖第 11 步（2026-11-28，隨 2.0.0-alpha.3 發布）；本報告由可重跑的腳本產生。", "",
             f"- 執行：{max((r['checked_at'] for r in ok), default='—')[:10]}，腳本 `scripts/acceptance_us20.py`（可重跑）。",
             f"- 範圍：{len(TICKERS)} 家（一般企業、銀行、保險），每家最近 {YEARS} 個財年；數據即時取自 SEC（companyfacts、年報 XBRL instance）與 Yahoo（交叉核對）。",
             f"- 品質等級：A {grades.count('A')}、B {grades.count('B')}、C {grades.count('C')}（共 {len(grades)} 個財年）。",
             f"- 出處：取自申報的 {sum(r['from_filings'] for r in ok):,} 個數字中，{sum(r['traced'] for r in ok):,} 個附申報編號與原文連結。",
             "", "| 代號 | 公司 | 模板 | 財年 | 等級（新→舊） | 失敗的檢查 | 出處 | 主要項目覆蓋 |", "| --- | --- | --- | --- | --- | --- | --- | --- |"]
    for r in res:
        if "error" in r:
            lines.append(f"| {r['ticker']} | — | — | — | — | 錯誤：{r['error'][:80]} | — | — |")
            continue
        if not r["years"]:
            lines.append(f"| {r['ticker']} | {r['name']} | {r['template']} | — | — | 沒有年度數字（見說明） | — | — |")
            continue
        g = "".join(r["grades"][y] or "—" for y in r["years"])
        fails = "；".join(sorted({f"{f['rule_id']}（{f['period']}）" for f in r["failures"]})) or "—"
        cov = sum(r["coverage"].values()), len(r["coverage"]) * r["coverage_of"]
        lines.append(f"| {r['ticker']} | {r['name']} | {r['template']} | {r['years'][-1]}–{r['years'][0]} | {g} | {fails} | "
                     f"{r['traced']}/{r['from_filings']} | {cov[0]}/{cov[1]} |")
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"wrote {path}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--refresh", action="store_true")
    ap.add_argument("--report")
    a = ap.parse_args()
    if a.report:
        report(Path(a.report))
    else:
        run(a.refresh)
