# 代码地图

> M1 骨架搭建后更新此文件。规划中的结构：

```
中国模型聚合英文站/
├── PROJECT_PLAN.md      # 方案+调研结论+选题清单（关键决策都在这）
├── PROGRESS.md          # 进度+待办
├── HANDOVER.md          # 会话交接
├── CODE_MAP.md          # 本文件
├── CHANGELOG.md         # 变更日志
├── src/                 # Astro 站点源码（待建）
│   ├── pages/           # 路由页面
│   └── components/      # 对比表、定价卡组件
├── data/                # 数据层（管道的输出、页面的输入）
│   ├── models/          # {model-id}.json 定价+参数+版本
│   └── providers/       # 供应商注册/支付信息
└── scripts/             # 自动化管道（Node，GitHub Actions 调度）
    ├── fetch-pricing.mjs
    ├── generate-pages.mjs
    └── suggest-diff.mjs
```

## 数据流
```
官方定价页/API → scripts/fetch-pricing.mjs → data/models/*.json
                                                  ↓
                                    Astro 构建时读取 → 生成静态页 → Cloudflare Pages
```
