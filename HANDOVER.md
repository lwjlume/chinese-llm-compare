# 会话交接

## 项目一句话
中国 AI 模型英文**选型决策站**（非价格表），半自动运营，目标月 $500–2000，12 个月周期。

## 当前状态（2026-12-14 会话结束）
- **M1.5 数据管道全通并已 git 提交（dbb79b7）**：五家抓取器（DeepSeek/Qwen/Kimi/GLM/MiniMax）对着真实官方页面调通，5 模型 JSON 带真实定价落盘，Astro 6 页构建通过
- pricing v2 结构：number 或 {offPeak,peak}（DeepSeek 分时）+ pricing.variants 多档存档（Qwen 区域价/MiniMax 阶梯/Kimi highspeed/DeepSeek flash）
- 突变检测 >50% 打 flag 不落盘；502/503/504 三次重试退避
- **下一步（按序）**：① P0 四个三方混比页 → ② GitHub Actions 定时管道 → ③ 部署 pages.dev → ④ Qwen cache 价补抓（explicit-cache 页）

## 工程要点（踩坑记录，必读）
- 中文项目路径：构建期文件定位**必须** `fileURLToPath(new URL('../../data', import.meta.url))`，禁用相对 path.resolve（相对 cwd 会炸）
- 数据纪律：`pricing.*` 字段只由管道写入（`lastChecked` 是签名），人工只写 `notes`/`aliases`/`api`/`capabilities`
- LLM 调用层待建：OpenAI 兼容可配置切换（轮询池为主，DeepSeek 官方 API 兜底）
- 各家页面结构差异大（DeepSeek rowspan 状态机 / Kimi React SSR 打包文本 / GLM 静态表 / MiniMax tab 双份价 / Qwen 每模型独立页）——解析器注释里都有实测结构说明，改版时对照注释排查
- z.ai 用 Windows curl 抓要加 `--ssl-no-revoke`；Node fetch 无此问题

## 关键决策记录
| 决策 | 理由 |
|------|------|
| 不做价格表站 | 赛道已被免费玩家+巨头卷死（LLMTracker/OpenRouter） |
| 做选型决策页 | 三方混比词、二线模型对比词 SERP 空白实锤 |
| 不做新闻/文章站 | scaled content abuse 政策风险 + AI Overviews 吃点击 |
| 变现靠编码工具/GPU 佣金 | 模型厂商消费分成基本不存在（OpenRouter 无佣金计划已核实） |
| 域名最后买 | 建站期用 pages.dev 全免费，但 MVP 跑通后尽快绑定攒域名年龄 |
| pricing.v2 分时/多档结构 | DeepSeek off-peak 半价是差异化内容（全网价格表站只显示一个价）；M3 折后价/Kimi highspeed/Qwen 区域价存 variants 备对比页用 |
| 模型 id 用官方旗舰名 | M1 预估名全过时（实际是 qwen4-max/kimi-k3.1-pro/glm-5.4/minimax-m4），解析器找不到旗舰行会报错，届时人工更新 id |

## 用户偏好备注
- 用户类比淘宝客长尾词打法，认可"API 不断、坚持不是问题"
- 用户要求高自动化，人工控制在每周 2–4h（质检+签发+GSC 决策）
- 存档/回档均在本目录（E:\claude_project\中国模型聚合英文站）

## 环境备注
- 本机访问外网需挂代理：curl 加 `-x http://127.0.0.1:10808`；Node 管道用 `NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:10808 node scripts/fetch-pricing.mjs`
- WebSearch/WebFetch 工具在本会话不可用，用 curl + 官方页面直接抓替代
- Windows curl 抓 https 有时需 `--ssl-no-revoke`；Git Bash 给 python 传路径用 `$(cygpath -w ...)`，python 输出中文用 `PYTHONUTF8=1 -X utf8`
- DuckDuckGo 连续请求会限流（验证码），间隔 8s+ 或换 Bing RSS
