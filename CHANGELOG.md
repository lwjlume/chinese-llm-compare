# 变更日志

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
