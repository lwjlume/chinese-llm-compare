# data/models/ — 模型数据层

每个模型一个 JSON 文件，`fetch-pricing.mjs` 每日更新定价字段，Astro 构建时读取生成页面。

## 字段约定

- `id`：kebab-case，与文件名一致（`deepseek-v4.json` → `deepseek-v4`）
- `pricing.*`：**禁止手改**，只由管道写入（`lastChecked` 是管道签名）
- `benchmarks`：只放官方数字；我们自己的实测放 `data/benchmarks/`（分开存，避免混淆来源）
- `aliases`：搜索词别名，用于内链和页面 meta

## 初始模型清单（2026-12-14 已按官方页面校准，管道全通）

| id | 官方旗舰名 | 说明 |
|----|-----------|------|
| deepseek-v4 | deepseek-v4-pro | DeepSeek 旗舰（同页还有 deepseek-flash，存 pricing.variants） |
| qwen4-max | qwen4-max | Qwen 旗舰（阿里 Model Studio 国际站，International/Global 双价） |
| kimi-k3.1-pro | kimi-k3.1-pro | Kimi 旗舰（1M context，另有 highspeed 2x 价 variant） |
| glm-5.4 | GLM-5.4 | GLM 旗舰（智谱 z.ai 国际站） |
| minimax-m4 | MiniMax-M4 | MiniMax 旗舰（M3 在 Legacy 区，折后价已入 variants） |

> 注：2026-12 官方旗舰版本以此为准（M1 时预估的 qwen-3-8-max/kimi-k3/glm-5/minimax-m2 全部过时）。
> 后续新版本以抓取器解析结果为准：解析器找不到注册的旗舰列/行会报错告警，届时人工更新 id。
