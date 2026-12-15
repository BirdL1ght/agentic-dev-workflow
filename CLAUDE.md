# CLAUDE.md — Claude Code 入口

本仓库的通用规则在 [AGENTS.md](./AGENTS.md)。每次任务开始前先读取 AGENTS.md。

Claude Code 补充要求：

1. 修改代码前先给出简短计划，说明涉及文件和验收命令。
2. 修改后必须运行 `npm run check`；只报告“看起来对”不算完成。
3. 需要并行或隔离开发时，先看 `scripts/demo-worktree.ts` 的约定，
   使用分支 / worktree；不要直接改主分支。
4. 不提交 `.env`、密钥或本地生成文件；不绕过 CI 检查。
5. 对 AI 生成的代码保持怀疑，优先补充可失败、可回归的测试。
6. 变更说明必须包含风险与未覆盖点，并保留人工评审入口。
