# 变更说明（示例）

> 示例数据，用于展示 `npm run report` 的输出格式，不代表当前工作区的真实 diff。

- 基准：`HEAD`
- 变更文件数：6

## 变更文件

| 状态 | 文件 |
| --- | --- |
| M | `src/utils/date.ts` |
| A | `tests/unit/date.test.ts` |
| M | `src/cli/check.ts` |
| M | `package.json` |
| M | `.github/workflows/ci.yml` |
| M | `README.md` |

## 风险提示

- **[中]** `src/utils/date.ts`：业务代码变更，需要同步测试与评审
- **[中]** `src/cli/check.ts`：业务代码变更，需要同步测试与评审
- **[中]** `package.json`：依赖或脚本变更，需要重新安装并验证
- **[高]** `.github/workflows/ci.yml`：CI 流程变更，会影响所有分支

## 未覆盖 / 待确认

- `src/cli/check.ts` 有源码变更，但变更集中找不到同名测试文件。

## 提交前 checklist

- [ ] diff 只包含当前任务范围内的变更
- [ ] 每个行为变更都有对应测试，且测试能在失败时暴露问题
- [ ] 已运行 npm run check 并记录结果
- [ ] 已确认 .env、密钥和本地配置未被提交
- [ ] 变更说明中列出风险与未覆盖点
