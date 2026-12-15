import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmdirSync,
  rmSync,
  symlinkSync,
  unlinkSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const vitestBin = path.join(root, "node_modules", "vitest", "vitest.mjs");
const worktreeRoot = path.join(root, ".worktrees");

interface WorktreeTask {
  id: string;
  title: string;
  branch: string;
  dir: string;
}

const tasks: WorktreeTask[] = [
  {
    id: "T1",
    title: "实现子任务",
    branch: "demo/task-implement",
    dir: path.join(worktreeRoot, "task-implement"),
  },
  {
    id: "T2",
    title: "测试子任务",
    branch: "demo/task-tests",
    dir: path.join(worktreeRoot, "task-tests"),
  },
];

interface TestResult {
  task: WorktreeTask;
  status: number | null;
  output: string;
}

function git(args: string[], allowFailure = false) {
  const result = spawnSync("git", args, { cwd: root, encoding: "utf8" });
  if (result.error && !allowFailure) {
    throw result.error;
  }
  if (result.status !== 0 && !allowFailure) {
    const detail = (result.stderr || result.stdout || "").trim();
    throw new Error(`git ${args.join(" ")} 失败：${detail}`);
  }
  return result;
}

function pathExists(filePath: string): boolean {
  try {
    lstatSync(filePath);
    return true;
  } catch {
    return false;
  }
}

function removeNodeModulesLink(task: WorktreeTask): void {
  const link = path.join(task.dir, "node_modules");
  if (!pathExists(link)) {
    return;
  }
  if (lstatSync(link).isSymbolicLink()) {
    unlinkSync(link);
  } else {
    rmSync(link, { recursive: true, force: true });
  }
}

function cleanupTask(task: WorktreeTask): void {
  removeNodeModulesLink(task);
  if (pathExists(task.dir)) {
    git(["worktree", "remove", "--force", task.dir], true);
    if (pathExists(task.dir)) {
      rmSync(task.dir, { recursive: true, force: true });
    }
  }
  const branchRef = `refs/heads/${task.branch}`;
  if (git(["show-ref", "--verify", "--quiet", branchRef], true).status === 0) {
    git(["branch", "-D", task.branch], true);
  }
}

function cleanupAll(): void {
  for (const task of tasks) {
    cleanupTask(task);
  }
  git(["worktree", "prune"], true);
  if (existsSync(worktreeRoot)) {
    if (readdirSync(worktreeRoot).length === 0) {
      rmdirSync(worktreeRoot);
    }
  }
}

function runTests(task: WorktreeTask): Promise<TestResult> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [vitestBin, "run"], {
      cwd: task.dir,
      env: {
        ...process.env,
        NO_COLOR: "1",
        VITEST_CACHE_DIR: path.join(task.dir, ".vite-cache"),
      },
    });
    let output = "";
    child.stdout.on("data", (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.on("error", (error) => {
      resolve({
        task,
        status: 1,
        output: `无法启动 Vitest：${error.message}`,
      });
    });
    child.on("close", (status) => {
      resolve({ task, status, output });
    });
  });
}

async function main(): Promise<number> {
  if (!existsSync(path.join(root, "node_modules"))) {
    console.error("未找到 node_modules，请先运行 npm install。");
    return 1;
  }

  const head = git(["rev-parse", "--verify", "HEAD"], true);
  if (head.status !== 0) {
    console.error("当前仓库还没有提交，无法创建 worktree。请先完成一次提交。");
    return 1;
  }

  const status = git(["status", "--porcelain"]).stdout.trim();
  if (status.length > 0) {
    console.error(
      "工作区存在未提交变更。demo:worktree 基于 HEAD 创建隔离工作区，请先提交或暂存变更后重试。",
    );
    console.error(status);
    return 1;
  }

  cleanupAll();
  mkdirSync(worktreeRoot, { recursive: true });

  for (const task of tasks) {
    git(["worktree", "add", "-b", task.branch, task.dir, "HEAD"]);
    const linkType = process.platform === "win32" ? "junction" : "dir";
    symlinkSync(
      path.join(root, "node_modules"),
      path.join(task.dir, "node_modules"),
      linkType,
    );
    console.log(
      `已创建 worktree：${path.relative(root, task.dir)}（分支 ${task.branch}）`,
    );
  }

  console.log("在两个隔离工作区中并行运行 Vitest ...");
  const results = await Promise.all(tasks.map(runTests));

  console.log("\n== worktree 测试结果 ==");
  let failed = 0;
  for (const result of results) {
    const relativeDir = path.relative(root, result.task.dir);
    console.log(
      `\n--- ${result.task.id} ${result.task.title}（${relativeDir}）---`,
    );
    console.log(result.output.trim());
    const passed = result.status === 0;
    console.log(`结果：${passed ? "通过" : "失败"}`);
    if (!passed) {
      failed += 1;
    }
  }

  console.log(failed === 0 ? "\n✓ 两个 worktree 均通过测试。" : `\n✗ ${failed} 个 worktree 测试失败。`);
  return failed === 0 ? 0 : 1;
}

let exitCode = 1;
try {
  exitCode = await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
} finally {
  try {
    cleanupAll();
    console.log("已清理临时 worktree 与演示分支。");
  } catch (error) {
    console.error(
      `清理失败：${error instanceof Error ? error.message : String(error)}`,
    );
    exitCode = 1;
  }
}
process.exitCode = exitCode;
