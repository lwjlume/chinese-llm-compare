# 会话交接

## 项目一句话
中国 AI 模型英文**选型决策站**（非价格表），半自动运营，目标月 $500–2000，12 个月周期。

## 当前状态（2026-12-14 会话结束）
- **M1 骨架完成并已 git 提交**：Astro 构建通过（首页 + 模型 hub 页模板），数据层 schema 定型
- 调研全部完成（PROJECT_PLAN.md 第二节），30 页选题清单就绪（第四节）
- 新增独有优势：英伟达轮询池（免费 LLM + 第一手实测能力），已写入方案第五节
- **下一步（按序）**：① 调通 DeepSeek 抓取器（现为桩）→ 补其余 4 家 → ② data/models 补齐 5 模型 → ③ P0 四个三方混比页 → ④ 部署 pages.dev

## 工程要点（踩坑记录，必读）
- 中文项目路径：构建期文件定位**必须** `fileURLToPath(new URL('../../data', import.meta.url))`，禁用相对 path.resolve（相对 cwd 会炸）
- 数据纪律：`pricing.*` 字段只由管道写入（`lastChecked` 是签名），人工只写 `notes`/`aliases`
- LLM 调用层待建：OpenAI 兼容可配置切换（轮询池为主，DeepSeek 官方 API 兜底）

## 关键决策记录
| 决策 | 理由 |
|------|------|
| 不做价格表站 | 赛道已被免费玩家+巨头卷死（LLMTracker/OpenRouter） |
| 做选型决策页 | 三方混比词、二线模型对比词 SERP 空白实锤 |
| 不做新闻/文章站 | scaled content abuse 政策风险 + AI Overviews 吃点击 |
| 变现靠编码工具/GPU 佣金 | 模型厂商消费分成基本不存在（OpenRouter 无佣金计划已核实） |
| 域名最后买 | 建站期用 pages.dev 全免费，但 MVP 跑通后尽快绑定攒域名年龄 |

## 用户偏好备注
- 用户类比淘宝客长尾词打法，认可"API 不断、坚持不是问题"
- 用户要求高自动化，人工控制在每周 2–4h（质检+签发+GSC 决策）
- 存档/回档均在本目录（E:\claude_project\中国模型聚合英文站）

## 环境备注
- 本机访问外网需挂代理：curl 加 `-x http://127.0.0.1:10808`
- WebSearch/WebFetch 工具在本会话不可用，用 curl + DuckDuckGo html 版 + 谷歌 suggest 接口替代
- DuckDuckGo 连续请求会限流（验证码），间隔 8s+ 或换 Bing RSS
