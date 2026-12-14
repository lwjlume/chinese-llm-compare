# 变更日志

## 2026-12-14
- 项目立项：调研验证（需求/竞品/变现/政策）+ 30 页选题清单
- 建立项目文档体系（PROJECT_PLAN / PROGRESS / HANDOVER / CODE_MAP / CHANGELOG）
- 技术方案定型：Astro + JSON 数据 + GitHub Actions + Cloudflare Pages
- 新增独有优势入方案：英伟达轮询池（LLM 成本归零 + 实测 scorecard 护城河）
- **M1 骨架完成**：Astro 依赖安装、构建通过（首页 + deepseek-v4 hub 页）
  - data/models schema 定型，fetch-pricing.mjs 管道骨架（DeepSeek 抓取器为桩）
  - 修复 3 个构建 bug：getStaticPaths 缺 async / 相对路径解析 / 中文路径 URL 编码
  - git 仓库初始化，首次提交
