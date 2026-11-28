import type { Locale } from "@sv/i18n";

export type GlossaryEntry = {
  code: string;
  title: Record<Locale, string>;
  symbol?: string;
  formula?: Record<Locale, string>;
  plain: Record<Locale, string>;
  insight: Record<Locale, string>;
};

const E = (
  code: string,
  symbol: string | undefined,
  title: [string, string, string],
  plain: [string, string, string],
  insight: [string, string, string],
  formula?: [string, string, string],
): GlossaryEntry => ({
  code,
  symbol,
  title: { "zh-Hant": title[0], "zh-Hans": title[1], en: title[2] },
  plain: { "zh-Hant": plain[0], "zh-Hans": plain[1], en: plain[2] },
  insight: { "zh-Hant": insight[0], "zh-Hans": insight[1], en: insight[2] },
  ...(formula ? { formula: { "zh-Hant": formula[0], "zh-Hans": formula[1], en: formula[2] } } : {}),
});

const ENTRIES: GlossaryEntry[] = [
  // --- Income Statement ---
  E(
    "revenue",
    "Revenue / Sales",
    ["營業收入（Revenue）", "营业收入（Revenue）", "Revenue (Top-Line Sales)"],
    ["企業在會計期間內透過銷售核心產品或服務所確認的總收入，扣除退貨與折扣。", "企业在会计期间内通过销售核心产品或服务所确认的总收入，扣除退货与折扣。", "Total top-line income recognized from selling core goods or services, net of returns and discounts."],
    ["觀察營收增速與應收帳款增速是否同步；若應收明顯快於營收，需留意放寬信用或提前認列風險。", "观察营收增速与应收账款增速是否同步；若应收明显快于营收，需留意放宽信用或提前确认风险。", "Compare revenue growth against receivables growth; receivables rising much faster may signal aggressive recognition or looser credit terms."],
  ),
  E(
    "cost_of_revenue",
    "COGS",
    ["營業成本（Cost of Revenue）", "营业成本（Cost of Revenue）", "Cost of Revenue (COGS)"],
    ["直接用於生產商品或交付服務的原料、製造折舊、雲端算力與直接人工成本。", "直接用于生产商品或交付服务的原料、制造折旧、云端算力与直接人工成本。", "Direct costs attributable to producing goods or delivering services, including materials, manufacturing D&A, hosting, and direct labor."],
    ["若營業成本增速長期低於營收，通常反映規模經濟或定價權提升。", "若营业成本增速长期低于营收，通常反映规模经济或定价权提升。", "COGS growing slower than revenue typically indicates operating scale or stronger pricing power."],
  ),
  E(
    "gross_profit",
    "Gross Profit",
    ["毛利（Gross Profit）", "毛利（Gross Profit）", "Gross Profit"],
    ["營業收入扣除直接營業成本後的剩餘利潤，衡量企業產品本身的第一道獲利空間。", "营业收入扣除直接营业成本后的剩余利润，衡量企业产品本身的第一道获利空间。", "Profit remaining after deducting direct cost of revenue from sales — the first layer of unit economics."],
    ["高且穩定的毛利率往往是品牌、專利或網路效應護城河的最直觀財務特徵。", "高且稳定的毛利率往往是品牌、专利或网络效应护城河的最直观财务特征。", "High, stable gross margins are a primary financial hallmark of durable pricing power and competitive moats."],
    ["毛利 ＝ 營業收入 − 營業成本", "毛利 ＝ 营业收入 − 营业成本", "Gross Profit = Revenue − Cost of Revenue"],
  ),
  E(
    "research_development",
    "R&D",
    ["研發費用（R&D）", "研发费用（R&D）", "Research & Development (R&D)"],
    ["用於新產品設計、核心技術突破、晶片流片或新藥臨床試驗的投入；會計準則多要求當期全額費用化。", "用于新产品设计、核心技术突破、芯片流片或新药临床试验的投入；会计准则多要求当期全额费用化。", "Spending on new products, technology, and clinical development; typically expensed immediately under GAAP/IFRS."],
    ["巴菲特與達摩達蘭提醒：部分具長期回報的 R&D 經濟實質近乎資本開支，分析時需區分「築護城河研發」與「防落後維持研發」。", "巴菲特与达摩达兰提醒：部分具长期回报的 R&D 经济实质近乎资本开支，分析时需区分“筑护城河研发”与“防落后维持研发”。", "Expensing R&D depresses near-term GAAP margins; distinguish moat-building R&D from defensive catch-up spending."],
  ),
  E(
    "operating_income",
    "EBIT",
    ["營業利潤（EBIT / Operating Income）", "营业利润（EBIT / Operating Income）", "Operating Income (EBIT)"],
    ["扣除營業成本、研發與銷管費用後，本業經營所賺取的息稅前利潤。", "扣除营业成本、研发与销管费用后，本业经营所赚取的息税前利润。", "Earnings before interest and taxes generated purely by core operations, excluding financing structure and tax effects."],
    ["FCFF 估值以 EBIT 為出發點，因為它不受資本結構（借債多少）影響，最能反映企業真實本業賺錢能力。", "FCFF 估值以 EBIT 为出发点，因为它不受资本结构（借债多少）影响，最能反映企业真实本业赚钱能力。", "EBIT is the starting point of FCFF valuation because it isolates core operating profitability from capital structure."],
    ["EBIT ＝ 毛利 − 營業費用合計（研發＋銷管等）", "EBIT ＝ 毛利 − 营业费用合计（研发＋销管等）", "EBIT = Gross Profit − Operating Expenses"],
  ),
  E(
    "net_income",
    "Net Income",
    ["淨利潤（Net Income）", "净利润（Net Income）", "Net Income"],
    ["扣除所有營業費用、利息支出與所得稅後的最終會計盈餘。", "扣除所有营业费用、利息支出与所得税后的最终会计盈余。", "Bottom-line accounting profit after all operating expenses, interest, non-operating items, and income taxes."],
    ["淨利容易受一次性處分收益、股權投資未實現損益與折舊政策影響，務必與經營現金流（CFO）交叉核對。", "净利容易受一次性处置收益、股权投资未实现损益与折旧政策影响，务必与经营现金流（CFO）交叉核对。", "Net income can be distorted by non-operating gains, mark-to-market swings, or accruals; always cross-check against CFO."],
  ),
  E(
    "eps_diluted",
    "Diluted EPS",
    ["攤薄每股盈利（Diluted EPS）", "稀释每股收益（Diluted EPS）", "Diluted Earnings Per Share (EPS)"],
    ["假設所有可轉換債券、員工期權與 RSU 均轉換為普通股後，每股可分得的歸屬股東淨利。", "假设所有可转换债券、员工期权与 RSU 均转换为普通股后，每股可分得的归属股东净利。", "Net income attributable to common shareholders divided by diluted weighted-average shares (including options, RSUs, convertibles)."],
    ["專業投資者一律以攤薄 EPS（而非基本 EPS）計算 P/E，並留意股份分拆還原後的可比性。", "专业投资者一律以稀释 EPS（而非基本 EPS）计算 P/E，并留意股份拆分还原后的可比性。", "Always use diluted EPS for P/E comparisons and ensure historical figures are split-adjusted."],
    ["攤薄 EPS ＝ 歸屬股東淨利 ÷ 攤薄加權平均股數", "稀释 EPS ＝ 归属股东净利润 ÷ 稀释加权平均股数", "Diluted EPS = Net Income to Common ÷ Diluted Weighted Shares"],
  ),
  // --- Balance Sheet ---
  E(
    "cash",
    "Cash & Equivalents",
    ["現金及現金等價物（Cash）", "现金及现金等价物（Cash）", "Cash & Cash Equivalents"],
    ["企業手頭現金、活期存款與三個月內到期的高流動性國庫券或貨幣市場工具。", "企业手头现金、活期存款与三个月内到期的高流动性国库券或货币市场工具。", "Unrestricted cash, bank deposits, and highly liquid marketable instruments maturing within 90 days."],
    ["在企業價值橋樑（EV → Equity）中，現金與短期投資會加回股權價值；但需留意是否有受限現金或海外匯回稅負。", "在企业价值桥梁（EV → Equity）中，现金与短期投资会加回股权价值；但需留意是否有受限现金或海外汇回税负。", "Added back in the EV-to-Equity bridge; verify whether any cash is restricted or needed for day-to-day operations."],
  ),
  E(
    "goodwill",
    "Goodwill",
    ["商譽（Goodwill）", "商誉（Goodwill）", "Goodwill"],
    ["企業進行併購時，收購對價高於被收購方「可辨認淨資產公允價值」的溢價部分。", "企业进行并购时，收购对价高于被收购方“可辨认净资产公允价值”的溢价部分。", "Excess of acquisition purchase price over the fair value of identifiable net tangible and intangible assets acquired."],
    ["商譽不攤銷但須定期減值測試；比較含商譽 ROIC 與剔除商譽 ROTIC，可看清公司是靠內生複利還是靠高價併購。", "商誉不摊销但须定期减值测试；比较含商誉 ROIC 与剔除商誉 ROTIC，可看清公司是靠内生复利还是靠高价并购。", "Compare ROIC (including goodwill) against ROTIC (excluding goodwill) to separate organic compounding from M&A-driven growth."],
  ),
  E(
    "total_equity",
    "Total Equity",
    ["權益合計（Total Equity）", "权益合计（Total Equity）", "Total Shareholders' Equity"],
    ["總資產減去總負債後的帳面淨資產，包含普通股股東權益與少數股東權益（NCI）。", "总资产减去总负债后的账面净资产，包含普通股股东权益与少数股东权益（NCI）。", "Book net worth equal to Total Assets minus Total Liabilities, comprising parent equity and non-controlling interests."],
    ["計算歸屬母公司股東的 P/B 或 ROE 時，應使用「歸屬股東權益」而非含少數股東的權益合計。", "计算归属母公司股东的 P/B 或 ROE 时，应使用“归属股东权益”而非含少数股东的权益合计。", "Use parent shareholders' equity (excluding NCI) when computing common P/B and ROE."],
    ["權益合計 ＝ 總資產 − 總負債", "权益合计 ＝ 总资产 − 总负债", "Total Equity = Total Assets − Total Liabilities"],
  ),
  // --- Cash Flow ---
  E(
    "cfo",
    "CFO / OCF",
    ["經營活動現金流（CFO）", "经营活动现金流（CFO）", "Cash Flow from Operations (CFO)"],
    ["企業核心業務在期間內實際收到的現金扣除支付供應商、員工與稅金後的淨現金流入。", "企业核心业务在期间内实际收到的现金扣除支付供应商、员工与税金后的净现金流入。", "Actual cash generated by core business operations after working-capital movements and cash taxes."],
    ["長期而言 CFO 應大於或接近淨利（CFO/NI ≥ 1.0）；但美股 GAAP 會把股份支付（SBC）加回 CFO，科技股需再扣除 SBC 檢視真實現金流。", "长期而言 CFO 应大于或接近净利（CFO/NI ≥ 1.0）；但美股 GAAP 会把股份支付（SBC）加回 CFO，科技股需再扣除 SBC 检视真实现金流。", "CFO/Net Income should stay near or above 1.0× over time; note that GAAP CFO adds back non-cash SBC."],
  ),
  E(
    "capex",
    "CapEx",
    ["資本開支（Capital Expenditure）", "资本开支（Capital Expenditure）", "Capital Expenditure (CapEx)"],
    ["企業為購置廠房、設備、伺服器、資料中心或軟體資本化所投入的長期資本支出。", "企业为购置厂房、设备、服务器、数据中心或软件资本化所投入的长期资本支出。", "Cash spent acquiring or upgrading long-lived physical assets (PP&E), data centers, or capitalized software."],
    ["巴菲特將 CapEx 區分為「維持性 CapEx」與「成長性 CapEx」；高成長期 CapEx 暴增會短期壓低 FCF，須對照新增營收效率（Sales-to-Capital）。", "巴菲特将 CapEx 区分为“维持性 CapEx”与“成长性 CapEx”；高成长期 CapEx 暴增会短期压低 FCF，须对照新增营收效率（Sales-to-Capital）。", "Separate maintenance CapEx from growth CapEx; heavy growth CapEx depresses near-term FCF but should drive future NOPAT."],
  ),
  E(
    "depreciation_amortization",
    "D&A",
    ["折舊及攤銷（D&A）", "折旧及摊销（D&A）", "Depreciation & Amortization (D&A)"],
    ["將過去資本開支或併購無形資產的成本按使用年限分期計入損益的非現金費用。", "将过去资本开支或并购无形资产的成本按使用年限分期计入损益的非现金费用。", "Non-cash expense allocating historical capital expenditures and finite-lived intangibles over their useful lives."],
    ["計算 FCFF 時會先加回 D&A 再扣除當期 CapEx；當 CapEx 持續遠大於 D&A，代表公司正處於高資本投入擴張期。", "计算 FCFF 时会先加回 D&A 再扣除当期 CapEx；当 CapEx 持续远大于 D&A，代表公司正处于高资本投入扩张期。", "Added back to NOPAT before subtracting CapEx; CapEx consistently exceeding D&A signals ongoing capacity expansion."],
  ),
  E(
    "share_based_compensation",
    "SBC",
    ["股份支付（Share-Based Compensation）", "股份支付（Share-Based Compensation）", "Share-Based Compensation (SBC)"],
    ["以限制性股票（RSU）或認股權支付給員工與管理層的薪酬成本。", "以限制性股票（RSU）或认股权支付给员工与管理层的薪酬成本。", "Employee compensation paid in equity (RSUs, stock options) rather than cash."],
    ["雖然不消耗當期現金，但透過股本稀釋或迫使公司回購抵消而構成真實經濟成本；本系統在估值橋樑中對未對沖 SBC 稀釋設有保守校準。", "虽然不消耗当期现金，但通过股本稀释或迫使公司回购抵消而构成真实经济成本；本系统在估值桥梁中对未对冲 SBC 稀释设有保守校准。", "Although non-cash in CFO, SBC is a real economic cost via share dilution or offsetting buybacks."],
  ),
  E(
    "free_cash_flow",
    "FCF",
    ["自由現金流（Free Cash Flow）", "自由现金流（Free Cash Flow）", "Free Cash Flow (FCF)"],
    ["經營活動現金流扣除資本開支後，可自由分配予股東與債權人的現金餘額。", "经营活动现金流扣除资本开支后，可自由分配予股东与债权人的现金余额。", "Cash left over from operations after funding capital expenditures, available for buybacks, dividends, debt paydown, or M&A."],
    ["簡明 FCF（CFO − CapEx）反映股權與債權混合口徑；DCF 估值採用更嚴謹的企業自由現金流（FCFF），排除利息稅盾干擾。", "简明 FCF（CFO − CapEx）反映股权与债权混合口径；DCF 估值采用更严谨的企业自由现金流（FCFF），排除利息税盾干扰。", "Simple FCF (CFO − CapEx) is quick to inspect; institutional DCF models use unlevered FCFF to avoid capital-structure distortion."],
    ["自由現金流 ＝ 經營活動現金流（CFO）− 資本開支（CapEx）", "自由现金流 ＝ 经营活动现金流（CFO）− 资本开支（CapEx）", "Free Cash Flow = CFO − CapEx"],
  ),
  // --- Ratios ---
  E(
    "gross_margin",
    "Gross Margin",
    ["毛利率（Gross Margin）", "毛利率（Gross Margin）", "Gross Margin"],
    ["毛利佔營業收入的百分比，反映產品定價權與直接成本結構。", "毛利占营业收入的百分比，反映产品定价权与直接成本结构。", "Gross profit expressed as a percentage of revenue, measuring product pricing power and direct cost efficiency."],
    ["跨年度毛利率趨勢比單年絕對值更重要；持續下滑常預示競爭加劇或產品組合惡化。", "跨年度毛利率趋势比单年绝对值更重要；持续下滑常预示竞争加剧或产品组合恶化。", "Multi-year margin trajectory matters more than a single year; steady erosion often signals intensifying competition."],
    ["毛利率 ＝ 毛利 ÷ 營業收入", "毛利率 ＝ 毛利 ÷ 营业收入", "Gross Margin = Gross Profit ÷ Revenue"],
  ),
  E(
    "operating_margin",
    "EBIT Margin",
    ["營業利潤率（Operating / EBIT Margin）", "营业利润率（Operating / EBIT Margin）", "Operating (EBIT) Margin"],
    ["營業利潤（EBIT）佔營業收入的百分比，衡量本業整體經營槓桿與費用控管能力。", "营业利润（EBIT）占营业收入的百分比，衡量本业整体经营杠杆与费用控管能力。", "Operating income (EBIT) divided by revenue, capturing core operating leverage and cost discipline."],
    ["週期性企業在景氣高峰時營業利潤率往往遠高於常態，本系統在 DCF 中對高波動週期股會自動向多年中位數常態化。", "周期性企业在景气高峰时营业利润率往往远高于常态，本系统在 DCF 中对高波动周期股会自动向多年中位数常态化。", "Cyclical peak margins rarely persist; our DCF engine automatically normalizes volatile peak margins toward multi-year medians."],
    ["營業利潤率 ＝ 營業利潤（EBIT）÷ 營業收入", "营业利润率 ＝ 营业利润（EBIT）÷ 营业收入", "Operating Margin = EBIT ÷ Revenue"],
  ),
  E(
    "net_margin",
    "Net Margin",
    ["淨利率（Net Margin）", "净利率（Net Margin）", "Net Profit Margin"],
    ["歸屬股東淨利佔營業收入的百分比。", "归属股东净利占营业收入的百分比。", "Net income divided by total revenue."],
    ["結合杜邦分析（淨利率 × 資產周轉率 × 權益乘數）可判斷盈利是靠高利潤率還是高槓桿。", "结合杜邦分析（净利率 × 资产周转率 × 权益乘数）可判断盈利是靠高利润率还是高杠杆。", "Read alongside asset turnover and leverage in DuPont analysis to verify profit quality."],
    ["淨利率 ＝ 淨利 ÷ 營業收入", "净利率 ＝ 净利 ÷ 营业收入", "Net Margin = Net Income ÷ Revenue"],
  ),
  E(
    "roe",
    "ROE",
    ["淨資產收益率（ROE）", "净资产收益率（ROE）", "Return on Equity (ROE)"],
    ["每 1 元股東權益在一年內創造的淨利潤，衡量股東資金的複利效率。", "每 1 元股东权益在一年内创造的净利润，衡量股东资金的复利效率。", "Net income divided by average shareholders' equity, measuring compounding return on shareholder capital."],
    ["高 ROE 須檢驗是否來自過度舉債或大幅回購壓縮分母；銀行股核心估值（P/B–ROE）直接取決於可持續 ROE 與 Ke 之差。", "高 ROE 须检验是否来自过度举债或大幅回购压缩分母；银行股核心估值（P/B–ROE）直接取决于可持续 ROE 与 Ke 之差。", "Check whether high ROE stems from genuine profitability or heavy financial leverage; critical for bank P/B–ROE valuation."],
    ["ROE ＝ 歸屬股東淨利 ÷ 平均股東權益（期末與期初均值）", "ROE ＝ 归属股东净利润 ÷ 平均股东权益（期末与期初均值）", "ROE = Net Income ÷ Average Shareholders' Equity"],
  ),
  E(
    "roic",
    "ROIC",
    ["投入資本回報率（ROIC）", "投入资本回报率（ROIC）", "Return on Invested Capital (ROIC)"],
    ["企業稅後營業利潤（NOPAT）相對於投入本業之全部債務與股權淨資本的回報率。", "企业税后营业利润（NOPAT）相对于投入本业之全部债务与股权净资本的回报率。", "NOPAT divided by average invested capital (debt + equity − excess cash), measuring true operating capital efficiency."],
    ["只有當 ROIC > WACC 時，企業的增長才會真正創造股東價值；ROIC < WACC 的盲目擴張反而在毀滅價值。", "只有当 ROIC > WACC 时，企业的增长才会真正创造股东价值；ROIC < WACC 的盲目扩张反而在毁灭价值。", "Growth creates intrinsic value only when ROIC exceeds WACC; high growth with ROIC < WACC destroys value."],
    ["ROIC ＝ NOPAT ÷ 平均投入資本（有息負債＋股東權益−現金）", "ROIC ＝ NOPAT ÷ 平均投入资本（有息负债＋股东权益−现金）", "ROIC = NOPAT ÷ Average Invested Capital"],
  ),
  E(
    "roa",
    "ROA",
    ["總資產回報率（ROA）", "总资产回报率（ROA）", "Return on Assets (ROA)"],
    ["淨利潤除以平均總資產，衡量企業運用全部資產（不區分資金來源）的獲利效率。", "净利润除以平均总资产，衡量企业运用全部资产（不区分资金来源）的获利效率。", "Net income divided by average total assets, measuring overall asset productivity regardless of financing mix."],
    ["銀行業因天然高槓桿，ROA（通常 0.8%–1.5%）常比 ROE 更能反映資產定價與風控品質。", "银行业因天然高杠杆，ROA（通常 0.8%–1.5%）常比 ROE 更能反映资产定价与风控品质。", "Especially informative for banks (typically 0.8%–1.5%) where leverage inflates ROE."],
    ["ROA ＝ 淨利 ÷ 平均總資產", "ROA ＝ 净利 ÷ 平均总资产", "ROA = Net Income ÷ Average Total Assets"],
  ),
  // --- Provenance & Accounting Mechanics ---
  E(
    "restated",
    "R · Restated",
    ["財報重編（Restated）", "财报重述（Restated）", "Restated Figure (R)"],
    ["公司在較新的申報文件中修改了過去同一會計期間的歷史比較數字（例如會計準則變更、分拆終止經營或更正錯誤）。", "公司在较新的申报文件中修改了过去同一会计期间的历史比较数字（例如会计准则变更、分拆终止经营或更正错误）。", "A later filing revised a prior period's number due to accounting changes, discontinued operations, or corrections."],
    ["做前後年度趨勢比較應看「最新（含重編）」；做歷史無前視偏差回測則必須嚴格使用「首次公布（original）」。", "做前后年度趋势比较应看“最新（含重述）”；做历史无前视偏差回测则必须严格使用“首次公布（original）”。", "Use 'Latest (restated)' for multi-year comparability, and 'As first reported' for look-ahead-free historical backtesting."],
  ),
  E(
    "split_adjusted",
    "S · Split-Adjusted",
    ["股份分拆調整（Split-Adjusted）", "股份拆分调整（Split-Adjusted）", "Split-Adjusted (S)"],
    ["當公司執行拆股（例如 1 拆 10）後，將拆股前的每股數字除以拆股倍數、股數乘以拆股倍數，確保歷史可比。", "当公司执行拆股（例如 1 拆 10）后，将拆股前的每股数字除以拆股倍数、股数乘以拆股倍数，确保历史可比。", "Adjusts pre-split per-share numbers and share counts by cumulative subsequent split ratios for apples-to-apples comparisons."],
    ["未還原拆股會導致歷史 P/E 或 EPS 增速嚴重扭曲；本系統所有標準化報表與相對估值均已自動完成拆股還原。", "未还原拆股会导致历史 P/E 或 EPS 增速严重扭曲；本系统所有标准化报表与相对估值均已自动完成拆股还原。", "Prevents false jumps in EPS or P/E multiples; applied automatically across standardized statements and relative valuation."],
  ),
  E(
    "ttm",
    "TTM",
    ["近十二個月（TTM / Trailing 12 Months）", "近十二个月（TTM / Trailing 12 Months）", "Trailing Twelve Months (TTM)"],
    ["將最近連續四個季度的流量數字相加（或用上財年＋本年至今−去年同期），反映最新一年的滾動經營表現。", "将最近连续四个季度的流量数字相加（或用上财年＋本年至今−去年同期），反映最新一年的滚动经营表现。", "Rolling sum of the most recent four fiscal quarters, capturing up-to-date annualized operating performance."],
    ["在財報季中段，TTM 比上一份年報更新鮮，能避免高成長股或反轉股因年報滯後而估值失真。", "在财报季中段，TTM 比上一份年报更新鲜，能避免高成长股或反转股因年报滞后而估值失真。", "More timely than the last annual report mid-year, reducing lag for fast-growing or inflecting companies."],
    ["TTM ＝ 最近 4 季合計（Q_{-3} + Q_{-2} + Q_{-1} + Q_0）", "TTM ＝ 最近 4 季合计（Q_{-3} + Q_{-2} + Q_{-1} + Q_0）", "TTM = Sum of Last 4 Quarters"],
  ),
  E(
    "derived_quarter",
    "Δ · Derived",
    ["推算單季（Derived Quarter）", "推算单季（Derived Quarter）", "Derived Single Quarter (Δ)"],
    ["許多 10-Q/年報僅申報「年初至今累計數」或全年數（尤其是第四季 Q4），系統自動以累計數減去前季推算出單季值。", "许多 10-Q/年报仅申报“年初至今累计数”或全年数（尤其是第四季 Q4），系统自动以累计数减去前季推算出单季值。", "Single-quarter figure computed by subtracting prior year-to-date quarters from a cumulative YTD or full-year filing (e.g. Q4 = FY − Q1 − Q2 − Q3)."],
    ["展開來源明細即可核對被減去的每一份原始季報連結，確保推算完全可審計。", "展开来源明细即可核对被减去的每一份原始季报链接，确保推算完全可审计。", "Inspect the subtracted quarterly filings directly in the calculation flow to verify exact provenance."],
    ["單季 Q4 ＝ 全年（10-K）− Q1 − Q2 − Q3", "单季 Q4 ＝ 全年（10-K）− Q1 − Q2 − Q3", "Q4 = Full Year (10-K) − Q1 − Q2 − Q3"],
  ),
  // --- Valuation Core Terms ---
  E(
    "dcf",
    "DCF / FCFF",
    ["自由現金流折現法（FCFF DCF）", "自由现金流折现法（FCFF DCF）", "Discounted Cash Flow (FCFF DCF)"],
    ["將企業未來 10 年可產生之全部企業自由現金流（FCFF）及永續終值，按加權平均資本成本（WACC）折現至今日以求取內在價值。", "将企业未来 10 年可产生之全部企业自由现金流（FCFF）及永续终值，按加权平均资本成本（WACC）折现至今日以求取内在价值。", "Values a business by discounting its projected unlevered free cash flows (FCFF) and terminal value back to present value at WACC."],
    ["DCF 是唯一能把「成長速度、利潤率、資本密度與風險折現率」放進同一套自洽方程式的絕對估值法。", "DCF 是唯一能把“成长速度、利润率、资本密度与风险折现率”放进同一套自洽方程式的绝对估值法。", "The gold-standard intrinsic valuation framework linking growth, margins, reinvestment intensity, and risk in one consistent model."],
    ["EV ＝ Σ PV(FCFF_t) ＋ PV(Terminal Value)", "EV ＝ Σ PV(FCFF_t) ＋ PV(Terminal Value)", "EV = Σ PV(FCFF_t) + PV(Terminal Value)"],
  ),
  E(
    "nopat",
    "NOPAT",
    ["稅後營業利潤（NOPAT）", "税后营业利润（NOPAT）", "Net Operating Profit After Tax (NOPAT)"],
    ["假設企業 100% 無負債下，核心營業利潤扣除有效所得稅後的稅後盈利。", "假设企业 100% 无负债下，核心营业利润扣除有效所得税后的税后盈利。", "Operating income (EBIT) after cash/effective taxes, excluding interest tax shields."],
    ["NOPAT 是連接損益表與自由現金流（FCFF）的核心橋樑。", "NOPAT 是连接利润表与自由现金流（FCFF）的核心桥梁。", "Bridges operating earnings to unlevered free cash flow and serves as the numerator of ROIC."],
    ["NOPAT ＝ EBIT × (1 − 有效稅率)", "NOPAT ＝ EBIT × (1 − 有效税率)", "NOPAT = EBIT × (1 − Tax Rate)"],
  ),
  E(
    "fcff",
    "FCFF",
    ["企業自由現金流（FCFF）", "企业自由现金流（FCFF）", "Free Cash Flow to the Firm (FCFF)"],
    ["企業本業賺取的稅後營業利潤，加回非現金折舊攤銷，再扣除維持與擴張所需的資本開支與營運資本增量後，屬於全體資本提供者（股東＋債權人）的現金流。", "企业本业赚取的税后营业利润，加回非现金折旧摊销，再扣除维持与扩张所需的资本开支与营运资本增量后，属于全体资本提供者（股东＋债权人）的现金流。", "Unlevered cash flow generated by operations available to both debt and equity holders after all necessary reinvestments."],
    ["注意 ΔNWC 增加代表資金被應收／存貨佔用，會減少 FCFF；強勢企業若擁有負營運資本，ΔNWC 反而釋放現金。", "注意 ΔNWC 增加代表资金被应收／存货占用，会减少 FCFF；强势企业若拥有负营运资本，ΔNWC 反而释放现金。", "Increases in working capital consume cash (reducing FCFF), whereas negative working-capital businesses generate cash as they grow."],
    ["FCFF ＝ NOPAT ＋ D&A − CapEx − ΔNWC", "FCFF ＝ NOPAT ＋ D&A − CapEx − ΔNWC", "FCFF = NOPAT + D&A − CapEx − ΔNWC"],
  ),
  E(
    "wacc",
    "WACC",
    ["加權平均資本成本（WACC）", "加权平均资本成本（WACC）", "Weighted Average Cost of Capital (WACC)"],
    ["企業向股東籌資（股權成本 Ke）與向債權人借貸（稅後債務成本 Kd）按市值權重加權計算的綜合資金機會成本，亦即 DCF 折現率。", "企业向股东筹资（股权成本 Ke）与向债权人借贷（税后债务成本 Kd）按市值权重加权计算的综合资金机会成本，亦即 DCF 折现率。", "Blended required return across equity (Ke) and after-tax debt (Kd) weighted by market capital structure."],
    ["WACC 每上升 1%，高成長股理論價可能下降 15%–25%；本系統統一採方法 A（Damodaran 行業 βU 再槓桿＋隱含 ERP＋地域加權 CRP）以確保橫斷面公平可比。", "WACC 每上升 1%，高成长股理论价可能下降 15%–25%；本系统统一采方法 A（Damodaran 行业 βU 再杠杆＋隐含 ERP＋地域加权 CRP）以确保横断面公平可比。", "Fair value is highly sensitive to WACC; Method A uses Damodaran industry bottom-up Beta, implied ERP, and revenue-weighted CRP."],
    ["WACC ＝ Ke × (E/(D+E)) ＋ Kd × (1 − t) × (D/(D+E))", "WACC ＝ Ke × (E/(D+E)) ＋ Kd × (1 − t) × (D/(D+E))", "WACC = Ke × We + Kd × (1 − t) × Wd"],
  ),
  E(
    "ke",
    "Ke (CAPM)",
    ["股權資本成本（Cost of Equity, Ke）", "股权资本成本（Cost of Equity, Ke）", "Cost of Equity (Ke via CAPM)"],
    ["普通股股東承擔系統性市場風險所要求的最低年化預期報酬率。", "普通股股东承担系统性市场风险所要求的最低年化预期报酬率。", "Minimum annualized return equity investors demand for bearing systematic market risk."],
    ["由無風險利率（10 年期公債）、再槓桿行業 Beta、市場隱含 ERP 與地區風險溢價 CRP 四項疊加而成。", "由无风险利率（10 年期国债）、再杠杆行业 Beta、市场隐含 ERP 与地区风险溢价 CRP 四项叠加而成。", "Built additively from risk-free rate, relevered industry Beta, implied ERP, and country risk premium."],
    ["Ke ＝ Rf ＋ βL × ERP ＋ CRP", "Ke ＝ Rf ＋ βL × ERP ＋ CRP", "Ke = Rf + βL × ERP + CRP"],
  ),
  E(
    "beta",
    "βU → βL",
    ["行業無槓桿與再槓桿 Beta（Bottom-Up Beta）", "行业无杠杆与再杠杆 Beta（Bottom-Up Beta）", "Bottom-Up Unlevered & Relevered Beta"],
    ["先取 Damodaran 全球同行業平均無槓桿風險係數（βU，剔除財務槓桿干擾），再按目標公司自身負債權益比（D/E）與稅率還原為股權 βL。", "先取 Damodaran 全球同行业平均无杠杆风险系数（βU，剔除财务杠杆干扰），再按目标公司自身负债权益比（D/E）与税率还原为股权 βL。", "Starts with Damodaran global industry unlevered Beta (βU) and re-levers it using the company's own D/E ratio and marginal tax rate."],
    ["相較單一股票 5 年歷史迴歸 Beta 易受短期題材雜訊干擾，行業再槓桿 βL 在學術與機構實務中更穩健；兩者差逾 0.5 時系統會主動標示警示。", "相较单一股票 5 年历史回归 Beta 易受短期题材杂讯干扰，行业再杠杆 βL 在学术与机构实务中更稳健；两者差逾 0.5 时系统会主动标示警示。", "More stable than noisy single-stock regression Beta; our engine flags whenever regression Beta diverges by >0.5."],
    ["βL ＝ βU × [1 ＋ (1 − t) × (D / E)]", "βL ＝ βU × [1 ＋ (1 − t) × (D / E)]", "βL = βU × [1 + (1 − t) × (D / E)]"],
  ),
  E(
    "terminal_value",
    "TV · RONIC",
    ["價值驅動永續終值（Value-Driver Terminal Value）", "价值驱动永续终值（Value-Driver Terminal Value）", "Value-Driver Terminal Value (TV)"],
    ["代表顯性 10 年預測期之後，企業進入成熟穩態永續經營所能產生的全部現金流價值。", "代表显性 10 年预测期之后，企业进入成熟稳态永续经营所能产生的全部现金流价值。", "Captures the present value of all cash flows beyond the explicit 10-year forecast period into perpetuity."],
    ["有別於粗糙的永恆增長公式，本系統採用價值驅動公式，明確要求穩態增長 g 必須伴隨再投資率（g ÷ RONIC），避免無成本虛增終值。終值佔 EV 逾 75% 時應重點檢視敏感度。", "有别于粗糙的永恒增长公式，本系统采用价值驱动公式，明确要求稳态增长 g 必须伴随再投资率（g ÷ RONIC），避免无成本虚增终值。终值占 EV 逾 75% 时应重点检视敏感度。", "Links steady-state growth g directly to required reinvestment (g ÷ RONIC), preventing 'free growth' inflation."],
    ["TV ＝ NOPAT_{N+1} × (1 − g / RONIC) ÷ (WACC − g)", "TV ＝ NOPAT_{N+1} × (1 − g / RONIC) ÷ (WACC − g)", "TV = NOPAT_{N+1} × (1 − g / RONIC) ÷ (WACC − g)"],
  ),
  E(
    "enterprise_value",
    "EV",
    ["企業價值（Enterprise Value, EV）", "企业价值（Enterprise Value, EV）", "Enterprise Value (EV)"],
    ["整家公司核心營運業務對「所有資本提供者（股東＋債權人）」的整體內在價值。", "整家公司核心营运业务对“所有资本提供者（股东＋债权人）”的整体内在价值。", "Intrinsic value of the firm's core operating business attributable to all capital holders (debt + equity)."],
    ["EV 必須經過資產負債表橋樑（加回現金與非營運投資、減去有息負債與少數股東權益）才能得出歸屬普通股股東的股權價值。", "EV 必须经过资产负债表桥梁（加回现金与非营运投资、减去有息负债与少数股东权益）才能得出归属普通股股东的股权价值。", "Must pass through the balance-sheet bridge (+ Cash − Debt − NCI) to arrive at common Equity Value."],
    ["EV ＝ 顯性期 ΣPV(FCFF) ＋ PV(Terminal Value)", "EV ＝ 显性期 ΣPV(FCFF) ＋ PV(Terminal Value)", "EV = Σ PV(FCFF) + PV(Terminal Value)"],
  ),
  E(
    "equity_bridge",
    "EV → Equity",
    ["資產負債表價值橋樑（Equity Bridge）", "资产负债表价值桥梁（Equity Bridge）", "EV-to-Equity Valuation Bridge"],
    ["將企業整體營運價值（EV）轉換為普通股股東淨權益價值的資產負債表調整步驟。", "将企业整体营运价值（EV）转换为普通股股东净权益价值的资产负债表调整步骤。", "Balance-sheet adjustments converting Enterprise Value into common shareholders' Equity Value."],
    ["典型加項為現金與短期投資、聯營投資；減項為總有息債務、租賃負債、優先股、少數股東權益與未對沖 SBC 稀釋調整。", "典型加项为现金与短期投资、联营投资；减项为总有息债务、租赁负债、优先股、少数股东权益与未对冲 SBC 稀释调整。", "Adds non-operating cash & investments; deducts total debt, preferred stock, minority interest, and unhedged SBC dilution."],
    ["股權價值 ＝ EV ＋ 現金及非營運資產 − 總負債 − 少數股東權益 − 稀釋調整", "股权价值 ＝ EV ＋ 现金及非营运资产 − 总负债 − 少数股东权益 − 稀释调整", "Equity Value = EV + Cash − Debt − NCI − Dilution"],
  ),
  E(
    "relative_valuation",
    "Multiples",
    ["相對估值（歷史與同業倍數法）", "相对估值（历史与同业倍数法）", "Relative Valuation (Multiples)"],
    ["以公司自身多年歷史分位數及同行業可比公司中位數之 P/E、P/B、EV/EBITDA、EV/Sales 倍數，乘以當期財務指標估算合理股價。", "以公司自身多年历史分位数及同行业可比公司中位数之 P/E、P/B、EV/EBITDA、EV/Sales 倍数，乘以当期财务指标估算合理股价。", "Estimates fair value by applying historical percentile and peer-median valuation multiples (P/E, P/B, EV/EBITDA, EV/Sales) to current fundamentals."],
    ["相對估值反映市場當下的定價錨點，與 DCF 互補：當 DCF 遠高於相對估值，代表市場尚未給足長期成長定價或對商業模式存疑。", "相对估值反映市场当下的定价锚点，与 DCF 互补：当 DCF 远高于相对估值，代表市场尚未给足长期成长定价或对商业模式存疑。", "Anchors intrinsic DCF against real-world market pricing; wide divergence between DCF and multiples warrants deeper thesis scrutiny."],
  ),
  E(
    "reverse_dcf",
    "Reverse DCF",
    ["反向 DCF（市場隱含增速）", "反向 DCF（市场隐含增速）", "Reverse DCF (Market-Implied Growth)"],
    ["將今日真實股價作為已知結果反推：市場目前定價隱含了未來 10 年多高的年化自由現金流複合增速。", "将今日真实股价作为已知结果反推：市场目前定价隐含了未来 10 年多高的年化自由现金流复合增速。", "Solves backward from today's market price to find the 10-year cash-flow CAGR currently priced in by the market."],
    ["極實用的買方工具：不用猜目標價，直接問自己「市場隱含的 X% 十年增速是否合理且可達成？」", "极实用的买方工具：不用猜目标价，直接问自己“市场隐含的 X% 十年增速是否合理且可达成？”", "Shifts the question from 'what is it worth?' to 'are the growth expectations priced into the stock realistic?'"],
  ),
];

const BY_CODE = new Map<string, GlossaryEntry>(ENTRIES.map((e) => [e.code, e]));

export function getGlossaryEntry(code: string): GlossaryEntry | undefined {
  return BY_CODE.get(code);
}

export function getGlossaryEntries(codes: string[]): GlossaryEntry[] {
  const seen = new Set<string>();
  const out: GlossaryEntry[] = [];
  for (const c of codes) {
    if (seen.has(c)) continue;
    const hit = BY_CODE.get(c);
    if (hit) {
      seen.add(c);
      out.push(hit);
    }
  }
  return out;
}

export function listAllValuationGlossary(): GlossaryEntry[] {
  return getGlossaryEntries([
    "dcf",
    "nopat",
    "fcff",
    "wacc",
    "ke",
    "beta",
    "terminal_value",
    "enterprise_value",
    "equity_bridge",
    "relative_valuation",
    "reverse_dcf",
    "roic",
  ]);
}
