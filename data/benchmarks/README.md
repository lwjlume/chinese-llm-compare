# data/benchmarks/ — 自有实测数据（scorecard）

## 定位

全网独一份的第一手数据：同一批标准化编程任务，跑在轮询池可用的模型上。
产出物支撑 `data/benchmarks/*.json` → 对比页"实测节"。

## 与 data/models/benchmarks 的区别

- `data/models/*.json` 的 `benchmarks` 字段：**官方数字**（厂商自己公布的）
- 本目录：**我们的实测**（任务、环境、日期、原始输出可追溯）

## 任务集设计原则

1. 每个任务一个 JSON：prompt、验收脚本、验收标准（可机器判定，不靠人眼）
2. 任务分层：修复 bug / 写新功能 / 重构 / agent 多步任务——分数分开报
3. 每模型每任务跑 3 次取中位（降方差）
4. 记录 cost（tokens × 单价）——"性价比分数"比裸分数更有杀伤力

## schema（结果文件）

```json
{
  "runId": "2026-12-20-round1",
  "model": "kimi-k3.1-pro",
  "tasks": [
    { "taskId": "fix-001", "pass": true, "attempts": 1, "tokens": {"in": 12000, "out": 3400}, "seconds": 41 }
  ],
  "summary": { "passRate": 0.8, "medianSeconds": 45, "costUsd": 0.12 }
}
```
