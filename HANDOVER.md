# 会话交接

## 项目一句话
中国 AI 模型英文**选型决策站**（非价格表），半自动运营，目标月 $500–2000，12 个月周期。

## 当前状态（2026-12-14 会话结束·上线日）
- **正式上线 https://chinese-llm-compare.pages.dev**（18 页全 200，GitHub + Cloudflare Pages + CI 全链路通）
- 基础设施终态：daily-pricing（每日抓价）/ build（死链+孤儿门禁）/ weekly-suggest（下拉词快照+**Gmail 邮件通知已实测**）
- scorecard 首跑完成（c0c8dac）：GLM-5.3-flash & MiniMax-M3.1-flash 双 100%（3 任务×3 轮）
- 轮询池已接入：http://38.76.185.214:18082/v1（llm-config.json 本地，gitignore）；主力 glm/minimax flash，kimi-k3.1-pro 备用
- GSC 验证标签已上线，等用户点验证 + 提交 sitemap-index.xml
- **下次会话第一件事（用户已点破）：scorecard 升级——kimi 旗舰入池跑分 + 任务集上 repo 级难度 + 区分度设计（全满分=无效任务）。当前 flash 小任务全满分的数据没有叙事价值，扩容前别拿它当卖点写页**
- 二线 11 页继续缓发，等任务集升级后的真实区分度数据

## 工程要点（踩坑记录，必读）
- 中文项目路径：构建期文件定位**必须** `fileURLToPath(new URL('../../data', import.meta.url))`，禁用相对 path.resolve（相对 cwd 会炸）
- **Astro 的 import.meta.url 层数按编译产物位置算，不是源文件**：`models/index.astro` 会被打平为 `dist/pages/models.astro.mjs`（2 层到根，同首页），而 `[id].astro` 保持子目录（3 层）。新页面遇到 ENOTE/scandir 报错先数 dist 里的目录深度
- Astro 的 `getStaticPaths` 被提取到独立模块执行，**函数内不能用模块级 const**——清单数据必须声明在函数体内
- 数据纪律：`pricing.*` 字段只由管道写入（`lastChecked` 是签名），人工只写 `notes`/`aliases`/`api`/`capabilities`
- LLM 调用层待建：OpenAI 兼容可配置切换（轮询池为主，DeepSeek 官方 API 兜底）
- 各家页面结构差异大（DeepSeek rowspan 状态机 / Kimi React SSR 打包文本 / GLM 静态表 / MiniMax tab 双份价 / Qwen 每模型独立页）——解析器注释里都有实测结构说明，改版时对照注释排查
- z.ai 用 Windows curl 抓要加 `--ssl-no-revoke`；Node fetch 无此问题
- 内容红线：对比页正文是独立签发的组件（body-{slug}.astro），**禁止无脑复制改词**——scaled content abuse 防线 + 内容质量护城河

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
