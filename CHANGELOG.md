# 变更日志

## 2026-12-14 (八) 存档收口
- 用户复盘 scorecard 首跑：flash 级 + 3 小任务全满分，区分度不足，暂不算护城河
- 共识与计划入档：① kimi-k3.1-pro 入池跑分 ② 任务集 repo 级升级 ③ 区分度 30–80% 设计
- 全站终态：18 页上线 / 每日抓价 / 周下拉词+邮件 / push 即部署 / GSC 待用户点验证

## 2026-12-14 (七) scorecard 首跑
- 轮询池接入（用户拍板主力：glm-5.3-flash + minimax-m3.1-flash）
- **scorecard 首跑成功**：2 模型 × 3 任务 × 3 轮 = 18 runs 全过
  - GLM-5.3-flash: 100% pass，中位 26s，$0.0097/轮
  - MiniMax M3.1-flash: 100% pass，中位 29s，$0.0049/轮（更省）
- Scorecard.astro 组件：实测数据自动渲染进二线对比页（c142097 上线确认）
- 修复：任务文件 .md→.json（readdir 只认 json）；思考型模型 reasoning_content 适配
- weekly-suggest 邮件通知 CI 实测通过（16 新词邮件已发 QQ 邮箱）

## 2026-12-14 (六) 上线
- **M2 完成：正式上线** https://chinese-llm-compare.pages.dev
  - GitHub 建仓 + push + build CI 全绿；daily-pricing CI 首跑成功（5 家抓取→自动提交 1d930cd）
  - Cloudflare Pages 连 Git（入口藏在 Create 页底部"Continue to Pages"链接，新版 dashboard 坑）
  - 域名闭环：astro.config site + robots.txt 切 pages.dev，自动部署验证（7a6a06f）
  - 全站 18 页线上全 200；基础设施终态：每日抓价管道 / 每周下拉词快照 / push 即部署 / 死链+孤儿门禁

## 2026-12-14 (五)
- **P1 增补 + M1.5 底座 + CI 强化**（72cef0e / 1c64469 / 2af11a6 / 8b2035d）：
  - P1 三篇：/cheapest-llm-api/（JSON 排序驱动+两个隐藏折扣）· coding agents 选型（全5家+月成本）· 直连 vs OpenRouter（只讲结构事实）
  - P1 第四篇：长上下文选型（1M 俱乐部 cache 经济学，按工作负载形态给结论）
  - scripts/run-scorecard.mjs + 3 任务集（bugfix/feature/refactor，pytest 机器判定，3 轮取中位）
  - scripts/suggest-diff.mjs（谷歌下拉词周监控，33 种子首跑 299 词）+ weekly-suggest CI
  - DeepSeek hub off-peak 时区换算表（来自下拉词金矿：IST/WIB/EST 查询需求）
  - check-orphan-pages.mjs 进构建（18 页零孤儿）；npm run build = build+死链+孤儿三合一
  - 内容计数：正文 9 篇（4 对比 + 5 指南/榜），30 页清单 9/30

## 2026-12-14 (四)
- **内部填充三轮**（fb217f7 / a9d87ad / 99a4520）：
  - GitHub Actions 双 workflow：daily-pricing（每日 08:30 北京时间抓取，有变才提交）+ build（push/PR 构建检查）
  - scripts/check-links.mjs 正式化，npm run build 内置死链检查
  - Qwen cache 价补抓（implicit 读 20% × input，管道规则计算）——表格最后一个 `—` 消失
  - GLM-5.4 ctx 1M / maxOutput 128K（官方页核实）；MiniMax M4 = 2.74T open-weights（重大卖点）
  - hub 页 variants 部署/变体表（flash/highspeed/区域价一次展示）
  - data/providers/：5 家供应商 JSON（注册/endpoint/计费/免费额度；未核实支付细节标 confirmed:false）
  - /compare/ 索引页 + /guides/ 索引页 + 首篇指南 getting-started（cheat sheet 自动渲染）
  - @astrojs/sitemap（12 URL）+ robots.txt + 导航补全
  - 站点 14 页全绿

## 2026-12-14 (三)
- **P0 四个对比页全量上线**（commit 3611cfc）：
  - /compare/qwen-vs-kimi-vs-deepseek/（总对比，样板）
  - /compare/qwen-vs-kimi-vs-deepseek-coding/（场景页：agentic/缓存经济学/月成本估算）
  - /compare/qwen-vs-kimi-vs-deepseek-vs-glm/（四方：GLM coding-plan 订阅差异化）
  - /compare/kimi-vs-glm-vs-minimax/（二线三方：空白词，各有非价格卖点）
  - /models/ 索引页（5 旗舰一览表）
  - [slug] 路由清单驱动 + 正文组件化（每页文案独立签发）
  - 全站 11 页零死链（死链检查脚本发现并修复导航 /models/ /guides/）
- 修复 3 个构建 bug：getStaticPaths 模块级 const 不可见 / models/index 路径层数（import.meta.url 按编译产物算）/ 导航死链

## 2026-12-14 (二)
- **M1.5 数据管道全通**（commit dbb79b7）：五家抓取器对着真实官方页面调通
  - DeepSeek（rowspan 状态机，off-peak/peak 分时价 + flash/v4-pro variants）
  - Qwen（每模型独立页，International/Global 区域价 variants）
  - Kimi（React SSR 打包文本解析，highspeed 2x variant）
  - GLM（z.ai 静态表，GLM-5.4 旗舰）
  - MiniMax（tab 双份价修复：Standard 折后价优先于 Priority 1.5x 价）
  - pricing v2：{offPeak,peak} 分时 + variants 多档；突变 >50% flag 闸门；503/504 重试
  - data/models 5 个 JSON 真实定价落盘；hub 页渲染分时价 + off-peak 定义 + context window

## 2026-12-14 (一)
- 项目立项：调研验证（需求/竞品/变现/政策）+ 30 页选题清单
- 建立项目文档体系（PROJECT_PLAN / PROGRESS / HANDOVER / CODE_MAP / CHANGELOG）
- 技术方案定型：Astro + JSON 数据 + GitHub Actions + Cloudflare Pages
- 新增独有优势入方案：英伟达轮询池（LLM 成本归零 + 实测 scorecard 护城河）
- **M1 骨架完成**：Astro 依赖安装、构建通过（首页 + deepseek-v4 hub 页）
  - data/models schema 定型，fetch-pricing.mjs 管道骨架（DeepSeek 抓取器为桩）
  - 修复 3 个构建 bug：getStaticPaths 缺 async / 相对路径解析 / 中文路径 URL 编码
  - git 仓库初始化，首次提交
