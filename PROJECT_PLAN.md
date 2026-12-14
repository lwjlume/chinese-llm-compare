# 项目方案：中国 AI 模型英文选型站

> 项目代号：chinese-llm-compare（暂定名，域名上线前定）
> 创建：2026-12-14
> 目标：月收益 $500–2000 的半自动英文内容站（12 个月周期）

## 一、项目定位

**不是价格表站（红海已死），是"中国模型选型决策站"（蓝海缝隙）。**

- 服务对象：英文世界想用中国模型（DeepSeek/Qwen/Kimi/GLM/MiniMax）但不知道选哪个、怎么接的开发者和 AI 重度用户
- 页面本质：**决策型页面**（对比有结论、选型有建议、接入有指南），数据表格只是底座
- 盈利模式：编码工具/GPU 租赁联盟佣金（20–30%）+ 广告为辅。模型厂商消费分成基本不存在（已验证 OpenRouter 无公开佣金计划，LLM Gateway 仅 1%）

## 二、核心调研结论（2026-12-14 验证）

### 需求验证 ✅
- 谷歌下拉词实锤：`qwen vs kimi vs deepseek`、`deepseek vs claude for coding`、`chinese llm leaderboard`、`minimax m2 vs glm 4.6` 等大量真实搜索词
- 搜索已细化到版本号级别 → 架构采用"每家一个 hub 页 + 版本级子页"

### 竞争格局 ⚠️
- 纯价格表赛道已卷死：LLMTracker（2100 模型）、llmpricing.dev（1400+）、OpenRouter 官方 /compare、Artificial Analysis——全部免费
- **空白型缺口实锤**：三方混比词 SERP 全网仅 2 个弱竞品；二线模型（MiniMax/GLM）对比词 SERP 仅 OpenRouter 数据页，无垂直内容站
- **夺取型机会**：核心对比词前排是泛博客（easecloud/secondtalent），无数据站，可用"持续更新"打"写完即弃"

### 政策安全 ✅
- 页面主体是结构化数据 + 场景结论，不属于 Google "scaled content abuse" 射程（该政策打击的是批量无价值散文，翻译洗稿被点名）
- 数据抓的是官方定价/参数（事实无版权），不搬运新闻文章

### 成功概率（诚实估算）
- 月 $500+：~25–35%；月 $1000+：~15–20%
- 最大死因：弃坑（SEO 新站 4–6 个月才起量）。用户已确认"API 不断、坚持不是问题"

## 三、技术方案

```
架构：Astro 静态站 + JSON 数据文件 + GitHub Actions 定时管道
托管：Cloudflare Pages（免费，pages.dev 预览，上线前才买域名 ~$10/年）
LLM：DeepSeek/Qwen 官方 API 起草场景页结论段（$5–15/月）
```

### 目录结构（规划）
```
src/
  pages/            # hub 页、对比页、指南页
  components/       # 对比表格、定价卡等
data/
  models/           # 每个模型一个 JSON（定价/参数/版本）
  providers/        # 供应商信息
scripts/
  fetch-pricing.mjs # 定时抓官方定价页 → 更新 data/
  generate-pages.mjs# 数据 → 静态页面
  suggest-diff.mjs  # 谷歌下拉词监控（周跑，diff 新词）
```

### 自动化管线
| 环节 | 方式 | 频率 |
|------|------|------|
| 定价/参数抓取 | GitHub Actions + fetch 脚本 | 每日 |
| 新模型发现 | 抓官方博客/RSS | 每日 |
| 下拉词监控 | suggest-diff 脚本 | 每周 |
| 页面生成 | 数据变化触发重建 | 自动 |
| 场景页结论 | AI 起草 → 人工签发 | 每周 2–3 篇 |

## 四、内容规划（30 页选题清单，2026-12-14 缺口验证产出）

### P0 空白型（4 页，先发占位）
1. Qwen vs Kimi vs DeepSeek（旗舰总对比）
2. Qwen vs Kimi vs DeepSeek for Coding
3. Qwen vs Kimi vs DeepSeek vs GLM（四方）
4. Kimi vs GLM vs MiniMax（二线三方）

### P1 萌芽型二线对比（11 页）
5. MiniMax M2 vs GLM 4.6（SERP 仅 OpenRouter 数据页）
6. MiniMax M2 vs Kimi K2
7. MiniMax M2 vs DeepSeek
8. MiniMax M2 vs Claude Sonnet
9. MiniMax M2 vs GPT-5
10. GLM vs DeepSeek
11. GLM vs Kimi
12. GLM vs Claude（agent/coding）
13. Kimi K2 vs K3（版本迭代）
14. Kimi K2 vs Claude Code
15. Kimi K2 vs Opus

### P1 选型决策页（7 页）
16. 中国模型 API 全指南（注册/接入/支付）
17. Best Chinese LLM for Coding Agents
18. Best Chinese LLM for 长上下文任务
19. Cheapest LLM API（性价比榜）
20. DeepSeek 直连 vs OpenRouter 转发
21. 海外用户支付方式指南
22. Chinese LLM Leaderboard（benchmark 聚合）

### P2 夺取型（8 页，打泛博客）
23–30. Qwen vs DeepSeek for Coding / DeepSeek vs Claude for Coding / Qwen Coder vs DeepSeek Coder / Qwen vs DeepSeek API Pricing / DeepSeek vs ChatGPT / Qwen 模型家族 hub / 本地部署指南 / 工具接入配置

## 五、独有优势（2026-12-14 用户补充）

**英伟达账号轮询池：可免费调用 MiniMax 3.1 Flash / GLM 5.3 Flash 等 flash 级模型。**

1. LLM 起草成本归零（原预算 $5–15/月 → $0）
2. **第一手实测能力（核心护城河）**：同一批标准化编程任务实测各家模型 → 自有 scorecard 数据，全网独一份，直接支撑 "X vs Y for coding" 类最肥缺口词；竞品只有二手 benchmark 数字
3. 用户本人即目标用户画像（自己也问过"GLM 5.3 vs DeepSeek 4.1 哪个编程强"）
4. **工程约束**：LLM 调用层做成 OpenAI 兼容接口可配置切换，轮询池只是免费上行，不是单点依赖——池子失效可切 DeepSeek 官方 API（成本几元/月）

## 六、成本预算

| 项 | 金额 |
|----|------|
| 建站期 | $0（GitHub + Cloudflare Pages + Astro 全免费） |
| 域名 | ~$10/年（上线前买，Cloudflare Registrar/Porkbun，避 GoDaddy） |
| LLM API | $0（轮询池），备用 DeepSeek 官方 ~$3–5/月 |
| **第一年合计** | **≈ $10–70** |

## 七、里程碑

- [ ] M1：项目骨架 + 数据管道跑通（官方定价 → JSON → 页面）
- [ ] M1.5：实测 scorecard 机制（轮询池跑标准化编程任务集 → data/benchmarks/*.json）
- [ ] M2：P0 的 4 页 + 5 个模型 hub 页上线 pages.dev
- [ ] M3：买域名绑定 + GSC 提交 + 首批 P1 页
- [ ] M4：Reddit 社区冷启动（前 6 个月人工项）
- [ ] M5：第 3 个月 GSC 数据校准选题 → 加码曝光高排名低的词
- [ ] M6：接联盟佣金（编码工具/GPU 租赁）

## 八、风险与对策

| 风险 | 对策 |
|------|------|
| 竞品快速跟进空白词 | P0 先发 + 版本级页面护城河 |
| 官方页面改版导致抓取断 | 告警规则（价格突变>50% 标记）+ 失败重试 |
| 谷歌算法波动 | 模式本身在打击射程外；GSC 周监控 |
| 变现通路不及预期 | 佣金+广告+远期付费收录组合，不吊死一棵树 |
| 弃坑 | 每周人工仅 2–4h，已确认可持续 |
