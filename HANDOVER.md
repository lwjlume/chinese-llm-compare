# 会话交接

## 项目一句话
中国 AI 模型英文**选型决策站**（非价格表），半自动运营，目标月 $500–2000，12 个月周期。

## 当前状态（2026-12-14 会话结束）
- 调研全部完成，立项文档齐备（见 PROJECT_PLAN.md）
- 技术栈已定：Astro + JSON 数据 + GitHub Actions + Cloudflare Pages
- **下一步：M1 骨架搭建**——初始化 Astro 项目、设计 models/*.json 数据结构、写 fetch-pricing 管道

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
