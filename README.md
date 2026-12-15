# agentic-dev-workflow

[![CI](https://github.com/BirdL1ght/agentic-dev-workflow/actions/workflows/ci.yml/badge.svg)](https://github.com/BirdL1ght/agentic-dev-workflow/actions/workflows/ci.yml)

仓库地址：<https://github.com/BirdL1ght/agentic-dev-workflow>

一个面向 AI 编程 Agent 的 Node.js + TypeScript 工程工作流脚手架：用
`AGENTS.md / CLAUDE.md` 约束上下文，用任务拆解和 git worktree 隔离工作区，
再用类型检查、lint、测试和人工评审把 AI 生成的代码变成可验证的工程产物。

> 项目定位：这不是一个 LLM 应用，也不追求“让 AI 全自动完成需求”。
> 它展示的是一套可复现的协作流程——不接真实 LLM 也能完整运行。

## 快速开始

环境要求：

- Node.js 20.19+（推荐 20 LTS 或 24，项目在 Windows + Node 24.15.0 上验证）
- npm
- Git 2.30+（worktree 演示需要）

```bash
npm install
npm run check
npm run demo:plan
npm run demo:worktree
npm run demo:bug-case
```

## 命令一览

| 命令 | 作用 |
| --- | --- |
| `npm run check` | 依次执行 ESLint、TypeScript 类型检查和 Vitest（失败时退出码非 0） |
| `npm run demo:plan` | 输出确定性的任务拆解：任务目标、涉及文件、依赖和验收命令 |
| `npm run demo:worktree` | 创建两个独立 worktree、并行运行测试，结束后清理临时分支和目录 |
| `npm run demo:bug-case` | 复现 AI 初版的测试失败，再验证修复后的实现通过 |
| `npm run report -- --base HEAD` | 根据 git diff 生成变更说明（文件、风险、未覆盖点） |
| `npm run report -- --base HEAD --out reports/change-report.md` | 将变更说明写入文件 |

## 工作流闭环

```text
AGENTS.md / CLAUDE.md 上下文与红线
              │
              ▼
      npm run demo:plan
              │  T1 / T2 任务拆解
              ▼
git worktree 隔离工作区（互不污染）
              │
              ▼
      npm run check
      lint + typecheck + test
              │
              ▼
      npm run report
      变更说明 + 风险 + 未覆盖点
              │
              ▼
     PR 模板 + 人工 review checklist
```

## 三个可演示的产出

### 1. 任务拆解

`src/cli/plan.ts` 根据确定性模板把需求拆成“实现”和“测试”两个子任务，
每个子任务都有目标、涉及文件、依赖与验收命令。当前示例需求是：
“为 `formatDate` 增加空值/非法日期处理，并补充边界测试”。

输出节选：

```text
任务拆解：为 formatDate 增加空值/非法日期处理，并补充边界测试

[T1] 实现 formatDate 的边界处理
  涉及文件：src/utils/date.ts
  依赖：无（可并行）
  验收命令：npm run test -- tests/unit/date.test.ts

[T2] 补充边界与回归测试
  涉及文件：tests/unit/date.test.ts
  依赖：无（可并行）
  验收命令：npm run test -- tests/unit/date.test.ts；npm run typecheck

质量门禁：
- npm run check
- 人工评审：确认变更范围、测试有效性与未覆盖风险
```

### 2. AI bug 案例：先失败，再修复

`examples/ai-bug-case/` 保留了一版 AI 生成的 `formatDate` 初版，
它有两个真实问题：不补零、不处理 Invalid Date。

```bash
npm run demo:bug-case
```

实际复现结果：

- AI 初版：3 个测试中 2 个失败
  - `expected '2025-1-2' to be '2025-01-02'`
  - `expected 'NaN-NaN-NaN' to be '--'`
- 修复后实现（`src/utils/date.ts`）：4 个测试全部通过

测试文件、失败原因、修复说明都在 `examples/ai-bug-case/README.md`。
这体现“AI 生成代码 → 识别逻辑漏洞 → 补测试修复”的完整案例。

### 3. 隔离工作区演示

`npm run demo:worktree` 执行以下流程：

1. 检查当前仓库是否干净、是否已有提交，避免把未提交改动误当成工作区内容；
2. 基于 `HEAD` 创建两个 worktree：
   - `.worktrees/task-implement`（分支 `demo/task-implement`）
   - `.worktrees/task-tests`（分支 `demo/task-tests`）
3. 通过目录链接复用主仓库的 `node_modules`，在两个工作区中并行运行 Vitest；
4. 移除链接、删除 worktree 和演示分支，检查无残留。

Windows 使用 NTFS 目录联接（junction），Linux / macOS 使用目录符号链接；
清理时先移除链接本身，不会删除主仓库的依赖。

> 演示基于 `HEAD` 运行，因此执行前需要至少一次提交，并尽量保持工作区干净。
> 脚本会在检测到未提交变更时停止并提示先提交或暂存。

## 变更说明与人工评审

`npm run report` 读取 git diff 和未跟踪文件，输出：

- 变更文件列表（状态 + 路径）
- 风险提示：`.env`、CI 工作流、依赖文件、`AGENTS.md`、`src/` 等路径会被分级提示
- 未覆盖 / 待确认：源码已改但变更集中没有同名测试文件
- 提交前 checklist

示例输出格式见 [`docs/change-report.example.md`](docs/change-report.example.md)。

评审材料：

- `.github/pull_request_template.md`：PR 改动说明、测试、风险与未覆盖点
- `.github/review-checklist.md`：人工评审 AI 代码的顺序清单
- `AGENTS.md` / `CLAUDE.md`：Agent 的上下文规范和安全红线

## 项目结构

```text
agentic-dev-workflow/
├─ AGENTS.md / CLAUDE.md        # Agent 上下文、规范与红线
├─ src/
│  ├─ utils/                    # 被 Agent 修改的示例工具函数
│  └─ cli/                      # plan / check / report 命令
├─ scripts/                     # demo:plan、demo:worktree、demo:bug-case
├─ examples/ai-bug-case/        # AI 生成有 bug 代码的完整案例
├─ tests/unit/、tests/integration/
├─ docs/                        # 变更说明样例等材料
├─ .github/
│  ├─ workflows/ci.yml          # lint + typecheck + test + demos
│  ├─ pull_request_template.md
│  └─ review-checklist.md
├─ eslint.config.js
├─ vitest.config.ts / vitest.bug-case.config.ts
├─ package.json / package-lock.json
└─ README.md
```

## Agent 上下文与红线

`AGENTS.md` 是 Agent 每次任务开始前必须阅读的规则，覆盖：

- 目录职责、常用命令和标准工作流程
- TypeScript strict / ESM / Vitest 等项目约定
- 质量门禁：`npm run check` 必须通过，不能删改测试来绕过失败
- 安全红线：禁止直推 main、禁止提交 `.env`/密钥、禁止破坏性 git 操作、
  禁止修改 CI 绕过检查

`CLAUDE.md` 是 Claude Code 的入口，指向同一套规则并补充任务计划、
验证和评审要求。

## 质量门禁与 CI

本地门禁：

```bash
npm run check
```

当前测试：5 个测试文件、19 个用例，覆盖 `formatDate`、字符串工具、
任务拆解、变更报告以及工作流与仓库的一致性。

本地已验证：`npm run check`、`demo:plan`、`demo:worktree`、
`demo:bug-case`、`report` 均可运行；Windows 下两个 worktree 各运行
5 个测试文件、19 个用例通过，清理后无残留 worktree 或演示分支。

CI 配置在 `.github/workflows/ci.yml`：

- push 到 `main` 或提交 PR 时触发
- Node 20.x / 24.x 矩阵
- 执行 `npm ci`、`npm run check`、`npm run demo:plan`、
  `npm run demo:bug-case`、`npm run demo:worktree`

仓库已推送到 GitHub，`main` 分支上的 GitHub Actions 已在 Node 20.x 与
24.x 两个矩阵任务中通过；PR 会触发同一条质量门禁。

## 验收对照

| 验收项 | 对应证据 |
| --- | --- |
| `npm run check` 一次通过 | 本地已通过；GitHub Actions（Node 20.x / 24.x）也已通过 |
| `demo:plan` 输出结构化任务 | 2 个子任务，含涉及文件、依赖、验收命令 |
| `demo:worktree` 并行测试并清理 | 脚本创建两个 worktree、并行 Vitest、清理分支和目录 |
| AI bug 案例完整记录 | `examples/ai-bug-case/` 失败证据 + 修复实现 |
| 评审留痕 | `npm run report`、PR 模板、人工 review checklist |
| 陌生人可按文档复现 | 本 README 的快速开始与演示命令 |

## 已知限制

- 任务拆解是确定性模板，不调用 LLM；这是为了让演示可离线复现。
- `demo:worktree` 基于已提交的 `HEAD`，不会自动合并或提交分支。
- `npm run report` 是工程辅助，不是完整代码评审工具；
  风险分级基于路径规则。
- AI bug 案例是固定样例，用于展示“测试把关”方法，不生成新的 bug。
- 当前不包含真实 GitHub PR 自动创建逻辑，PR 模板和报告需要人工使用。
