# data/models/ — 模型数据层

每个模型一个 JSON 文件，`fetch-pricing.mjs` 每日更新定价字段，Astro 构建时读取生成页面。

## 字段约定

- `id`：kebab-case，与文件名一致（`deepseek-v4.json` → `deepseek-v4`）
- `pricing.*`：**禁止手改**，只由管道写入（`lastChecked` 是管道签名）
- `benchmarks`：只放官方数字；我们自己的实测放 `data/benchmarks/`（分开存，避免混淆来源）
- `aliases`：搜索词别名，用于内链和页面 meta

## 初始模型清单（M2 范围）

| id | 说明 |
|----|------|
| deepseek-v4 | DeepSeek 旗舰 |
| qwen-3-8-max | Qwen 旗舰（阿里） |
| kimi-k3 | Kimi 旗舰（月之暗面） |
| glm-5 | GLM 旗舰（智谱） |
| minimax-m2 | MiniMax 旗舰 |

> 注：版本号以抓取时官方页面为准，M1 管道跑通后校对。
