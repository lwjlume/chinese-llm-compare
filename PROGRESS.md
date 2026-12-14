# 进度跟踪

## 当前状态
**阶段：P0 四页全上线 ✓ — 下一步 GitHub Actions 定时管道 + 部署 pages.dev**

## 已完成
- [x] 2026-12-14 调研与验证（需求/竞品/变现/政策四路验证，结论见 PROJECT_PLAN.md 第二节）
- [x] 2026-12-14 30 页选题清单产出（PROJECT_PLAN.md 第四节）
- [x] 2026-12-14 项目立项，目录建立
- [x] 2026-12-14 M1 骨架：Astro 装依赖+构建通过（首页+deepseek-v4 hub 页），git 首次提交
- [x] 2026-12-14 新优势入方案：英伟达轮询池（MiniMax/GLM flash 免费）→ LLM 成本归零 + 第一手实测 scorecard 护城河
- [x] 2026-12-14 M1.5：五家抓取器全通（DeepSeek/Qwen/Kimi/GLM/MiniMax），5 模型 JSON 真实定价落盘，commit dbb79b7
- [x] 2026-12-14 P0-1 样板页 /compare/qwen-vs-kimi-vs-deepseek/（TL;DR+数据表+分场景+FAQ），commit c650bbe
- [x] 2026-12-14 P0 全量：4 对比页 + /models/ 索引页，全站 11 页零死链，commit 3611cfc

## 进行中
（无——等下次会话继续）

## 待办（按优先级）
1. GitHub Actions 定时管道（每日抓取 + 自动构建，当前手动跑）
2. 部署 pages.dev 验收
3. Qwen inputCached 补抓（cache 单价在另一个页面 explicit-cache，M1 未做）
4. M1.5 scorecard 机制（轮询池跑标准化编程任务集 → data/benchmarks/ → 填入对比页实测节）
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
