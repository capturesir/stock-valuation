# alpha.3 驗收（第二輪）：20 家美股

正式驗收見路線圖第 11 步（2026-11-28，隨 2.0.0-alpha.3 發布）。本輪於 2026-12-01 以另一組樣本、可重跑的腳本再驗一次，並找出兩個估值問題（已修正）。

- 執行：2026-12-01，腳本 `scripts/acceptance_us20.py`（可重跑）。
- 範圍：20 家（一般企業、銀行、保險），每家最近 5 個財年；數據即時取自 SEC（companyfacts、年報 XBRL instance）與 Yahoo（交叉核對）。
- 品質等級：A 95、B 0、C 0（共 95 個財年）。
- 出處：取自申報的 3,536 個數字中，3,536 個附申報編號與原文連結。

| 代號 | 公司 | 模板 | 財年 | 等級（新→舊） | 失敗的檢查 | 出處 | 主要項目覆蓋 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AAPL | Apple Inc. | general | FY2022–FY2026 | AAAAA | — | 189/189 | 40/40 |
| MSFT | MICROSOFT CORP | general | FY2022–FY2026 | AAAAA | — | 189/189 | 40/40 |
| GOOGL | Alphabet Inc. | general | FY2021–FY2025 | AAAAA | — | 173/173 | 40/40 |
| AMZN | AMAZON COM INC | general | FY2021–FY2025 | AAAAA | — | 169/169 | 40/40 |
| META | Meta Platforms, Inc. | general | FY2021–FY2025 | AAAAA | — | 166/166 | 40/40 |
| NVDA | NVIDIA CORP | general | FY2022–FY2026 | AAAAA | — | 199/199 | 40/40 |
| TSLA | Tesla, Inc. | general | FY2021–FY2025 | AAAAA | — | 205/205 | 40/40 |
| JNJ | JOHNSON & JOHNSON | general | FY2021–FY2025 | AAAAA | — | 185/185 | 35/40 |
| PFE | PFIZER INC | general | FY2021–FY2025 | AAAAA | — | 194/194 | 35/40 |
| PG | PROCTER & GAMBLE Co | general | FY2022–FY2026 | AAAAA | — | 195/195 | 40/40 |
| KO | COCA COLA CO | general | FY2021–FY2025 | AAAAA | — | 186/186 | 40/40 |
| WMT | Walmart Inc. | general | FY2022–FY2026 | AAAAA | — | 190/190 | 40/40 |
| HD | HOME DEPOT, INC. | general | FY2022–FY2026 | AAAAA | — | 186/186 | 40/40 |
| XOM | ExxonMobil Holdings Corp | general | — | — | 沒有年度數字（見說明） | — | — |
| CAT | CATERPILLAR INC | general | FY2021–FY2025 | AAAAA | — | 190/190 | 40/40 |
| DIS | Walt Disney Co | general | FY2022–FY2026 | AAAAA | — | 193/193 | 40/40 |
| INTC | INTEL CORP | general | FY2021–FY2025 | AAAAA | — | 208/208 | 40/40 |
| JPM | JPMORGAN CHASE & CO | bank | FY2021–FY2025 | AAAAA | — | 185/185 | 25/25 |
| BAC | BANK OF AMERICA CORP /DE/ | bank | FY2021–FY2025 | AAAAA | — | 164/164 | 25/25 |
| TRV | TRAVELERS COMPANIES, INC. | insurance | FY2021–FY2025 | AAAAA | — | 170/170 | 25/25 |

## 說明

- **19 家全部通過**：95 個財年全部為 A 級（勾稽、每股、正負號與單位、期間連續、四季相加、與 Yahoo 交叉核對），取自申報的每個數字都附申報編號與 SEC 原文連結。
- **XOM（ExxonMobil）沒有年度數字，原因已查明**：2026 年 7 月改組為控股公司，代號 XOM 現在對應新的申報公司 ExxonMobil Holdings Corp（CIK 0002115436）。新公司到驗收日只有兩份 10-Q，尚未提交 10-K；改組前的年報都在原公司 Exxon Mobil Corp（CIK 0000034088）名下。
  - 已修正：這類公司估值時，因標準層少於兩個財年，會改用 Yahoo 財報，不會令估值失敗。
  - 待做：把新舊申報公司連起來（公司覆蓋規則加入前身 CIK），讓新公司沿用前身的歷史財報；或等新公司提交首份 10-K。
- 「主要項目覆蓋」是主要項目（一般企業：營收、營業利潤、淨利、攤薄每股盈利、總資產、總權益、經營現金流、資本開支；銀行與保險：淨利、攤薄每股盈利、總資產、總權益、經營現金流）在五個財年中有數的格數；沒有數的格是公司沒有申報該項，系統不會推測。

## 怎樣重做

```bash
python scripts/acceptance_us20.py --refresh
python scripts/acceptance_us20.py --report docs/驗收-alpha3-美股20家.md
```

需要先在系統管理頁設定 SEC 聯絡資料。結果逐家保存在 `var/acceptance/`，中斷後重跑會從未完成的公司繼續。
