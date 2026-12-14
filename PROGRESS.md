# 进度跟踪

## 当前状态
**阶段：M2 上线 + scorecard 首跑完成 ✓ — 下一步：任务集升级（用户已点破当前弱点）**

> 2026-12-14 用户拍板：当前跑分只覆盖 flash 级 + 3 个小任务，区分度不足，不算真护城河。
> 共识：护城河 = 池子免费测旗舰（kimi-k3.1-pro 在池内）+ 任务集上难度到 repo 级 + 区分度优先。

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
- [x] 2026-12-14 M1.5 底座：scorecard 跑分器+3 任务集 / suggest-diff 周监控（首跑 299 词）/ 长上下文选型页，commit 1c64469
- [x] 2026-12-14 DeepSeek hub off-peak 时区表（IST/WIB/EST/PST/CET/SGT，来自下拉词金矿）+ 孤儿页检查进构建（18 页零孤儿），commit 2af11a6/8b2035d

## 内容完成度（对照 30 页选题清单）
- P0（4 页）：✅ 4/4
- P1 选型决策（7 页）：✅ 5/7（API 指南/coding agents/直连vsOR/性价比榜/长上下文）
- P1 二线对比（11 页）：⬜ 0/11（等 scorecard 实测数据填弹——发页不带实测是半成品）
- P2 夺取型（8 页）：⬜ 0/8（部分主题已被现有页覆盖角度，M2 后重估）
- **正文内容页合计 9 篇**（4 对比 + 5 指南/榜）

## 进行中
（无——等用户拍板后继续）

## 已完成（上线批次）
- [x] 2026-12-14 GitHub 建仓 lwjlume/chinese-llm-compare（public）+ push，build CI 全绿
- [x] 2026-12-14 daily-pricing workflow CI 首跑成功（5 家抓取→自动提交数据），commit 1d930cd
- [x] 2026-12-14 Cloudflare Pages 连 Git 部署成功，https://chinese-llm-compare.pages.dev 上线，18 页全 200
- [x] 2026-12-14 site 域名切换 pages.dev（sitemap/canonical/robots 闭环），commit 7a6a06f，自动部署验证 ✓

## 已上线追加
- [x] 2026-12-14 weekly-suggest 邮件通知接通（Gmail SMTP secrets，测试触发 16 新词邮件已发）commit 84a96cb
- [x] 2026-12-14 GSC 验证标签上线（R-VGcby81...，Base.astro 全站生效）
- [x] 2026-12-14 轮询池接入（香港英伟达池，主力 glm-5.3-flash + minimax-m3.1-flash 用户拍板）
- [x] 2026-12-14 scorecard 首跑：双模型 18 runs 全过（GLM 26s/$0.0097，MiniMax 29s/$0.0049）commit 2709584
- [x] 2026-12-14 Scorecard 组件上线，二线页展示第一手实测（全网独一份开始）commit c142097
- [x] 2026-12-14 存档同步 c0c8dac；用户复盘：当前跑分区分度不足（flash 级 + 小任务全满分）

## 待办（按优先级）
1. **scorecard 升级（下次会话第一件事）**：① kimi-k3.1-pro 入跑分池（池内有，免费）② 任务集 3→10+（repo 级多步任务/长上下文任务）③ 区分度设计（目标通过率 30–80% 区间，全满分=无效任务）
2. GSC 提交（用户操作：验证 + 提交 sitemap-index.xml，HTML 标签验证给我加进 Base.astro）
2. 扩充任务集（3→10+ 任务，加 agent 多步任务）→ 周跑积累
4. 二线 11 页（任务集升级后批量签发）
5. leaderboard 聚合页（各家官方 benchmark 多为图片，需 OCR 或人工抄录，暂缓）
6. 海外支付指南（支付渠道需登录核实，暂缓）
7. 域名选定（pages.dev 已收录启动，正式域名不阻塞但宜早）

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
