# 进度跟踪

## 当前状态
**阶段：M1 骨架完成 ✓ — 下一步补全抓取器与 P0 页面**

## 已完成
- [x] 2026-12-14 调研与验证（需求/竞品/变现/政策四路验证，结论见 PROJECT_PLAN.md 第二节）
- [x] 2026-12-14 30 页选题清单产出（PROJECT_PLAN.md 第四节）
- [x] 2026-12-14 项目立项，目录建立
- [x] 2026-12-14 M1 骨架：Astro 装依赖+构建通过（首页+deepseek-v4 hub 页），git 首次提交
- [x] 2026-12-14 新优势入方案：英伟达轮询池（MiniMax/GLM flash 免费）→ LLM 成本归零 + 第一手实测 scorecard 护城河

## 进行中
（无——等下次会话继续）

## 待办（按优先级）
1. fetch-pricing：DeepSeek 抓取器对着真实页面调通（现在是桩），补 Qwen/Kimi/GLM/MiniMax 四个抓取器
2. data/models/ 补齐 5 个模型 JSON
3. P0 的 4 个三方混比页（选题清单 PROJECT_PLAN.md 第四节）
4. 部署 pages.dev 验收
5. 域名选定（上线前买）

## 遇到的问题（已解决）
- [x] [id].astro getStaticPaths 缺 async → 编译错，已修
- [x] path.resolve 相对 cwd 解析错误（中文路径）→ 改 fileURLToPath(import.meta.url) 锚定，已修
- [x] 中文路径被 URL 编码 scandir 失败 → 同上，已修。**教训：本项目所有构建期文件定位必须走 fileURLToPath(new URL(...))，禁用相对 path.resolve**

## 遇到的问题
（暂无）
