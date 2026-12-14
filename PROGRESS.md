# 进度跟踪

## 当前状态
**阶段：P0 全上线 + P1 三篇决策页（17 页）✓ — 下一步部署 pages.dev + scorecard 实测机制**

## 已完成
- [x] 2026-12-14 调研与验证（需求/竞品/变现/政策四路验证，结论见 PROJECT_PLAN.md 第二节）
- [x] 2026-12-14 30 页选题清单产出（PROJECT_PLAN.md 第四节）
- [x] 2026-12-14 项目立项，目录建立
- [x] 2026-12-14 M1 骨架：Astro 装依赖+构建通过（首页+deepseek-v4 hub 页），git 首次提交
- [x] 2026-12-14 新优势入方案：英伟达轮询池（MiniMax/GLM flash 免费）→ LLM 成本归零 + 第一手实测 scorecard 护城河
- [x] 2026-12-14 M1.5：五家抓取器全通（DeepSeek/Qwen/Kimi/GLM/MiniMax），5 模型 JSON 真实定价落盘，commit dbb79b7
- [x] 2026-12-14 P0-1 样板页 /compare/qwen-vs-kimi-vs-deepseek/（TL;DR+数据表+分场景+FAQ），commit c650bbe
- [x] 2026-12-14 P0 全量：4 对比页 + /models/ 索引页，全站 11 页零死链，commit 3611cfc
- [x] 2026-12-14 内部填充 I：GitHub Actions 双 workflow（daily-pricing/build）+ Qwen cache 价 + GLM/MiniMax ctx + hub 页 variants 表，commit fb217f7
- [x] 2026-12-14 内部填充 II：providers 数据层（5 家）+ /compare/ 索引 + sitemap/robots，commit a9d87ad
- [x] 2026-12-14 内部填充 III：首篇指南 /guides/getting-started/ + /guides/ 索引，commit 99a4520
- [x] 2026-12-14 P1 三篇：性价比榜（数据驱动排序）/ coding agents 选型（全 5 家+月成本）/ 直连 vs OpenRouter，commit 72cef0e

## 内容完成度（对照 30 页选题清单）
- P0（4 页）：✅ 4/4
- P1 选型决策（7 页）：✅ 4/7（API 指南/coding agents/直连vsOR/性价比榜）
- P1 二线对比（11 页）：⬜ 0/11（等 scorecard 实测数据填弹——发页不带实测是半成品）
- P2 夺取型（8 页）：⬜ 0/8（部分主题已被现有页覆盖角度，M2 后重估）
- **正文内容页合计 8 篇**（4 对比 + 4 指南/榜）

## 进行中
（无——等下次会话继续）

## 待办（按优先级）
1. 部署 pages.dev 验收（Cloudflare Pages 连 git 仓库，push 即部署）
2. M1.5 scorecard 机制（轮询池跑标准化编程任务集 → data/benchmarks/ → 填入对比页实测节）——二线 11 页的前置条件
3. 下拉词监控 suggest-diff.mjs（周跑）
4. 剩余 P1：长上下文选型页 / leaderboard 聚合 / 海外支付指南（支付渠道需登录核实，暂缓）
5. 域名选定（上线前买）

## 遇到的问题（已解决）
- [x] [id].astro getStaticPaths 缺 async → 编译错，已修
- [x] path.resolve 相对 cwd 解析错误（中文路径）→ 改 fileURLToPath(import.meta.url) 锚定，已修
- [x] 中文路径被 URL 编码 scandir 失败 → 同上，已修。**教训：本项目所有构建期文件定位必须走 fileURLToPath(new URL(...))，禁用相对 path.resolve**
- [x] MiniMax M3 同页双 tab（Standard/Priority）→ 管道把 priority 价(1.5x)当主价 → 修为同 key 首次出现优先（Standard 先渲染）
- [x] 阿里云 models 列表页 JS 动态渲染无表格 → 改抓每模型独立页（如 /model-studio/qwen4-max，有静态表格）
- [x] z.ai Windows curl 报 CRYPT_E_REVOCATION_OFFLINE → curl 加 --ssl-no-revoke（Node fetch 不受影响）
- [x] 阿里云/Qwen 偶发 504（代理瞬断）→ fetchHtml 加 3 次重试退避

## 遇到的问题
（暂无）
