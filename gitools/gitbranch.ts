import { exec } from 'child_process';
import { z } from 'zod';
import type { Tool, RunState } from '@xynehq/jaf';
import { ToolResponse } from '@xynehq/jaf';
import { promisify } from 'util';

const exec_async = promisify(exec);

type UserContext = {
  userId: string,
  permission: string[],
}

type Args = {
  dir_path: string,
}

export const gitbranchlocal: Tool<Args, UserContext> = {
  schema: {
    name: "git-branch-local",
    description: "Get list of local branches",
    parameters: z.object({
      dir_path: z.string().describe("Path to the current git repo"),
    })
  },
  execute: executelocal
}

export const gitbranchremote: Tool<Args, UserContext> = {
  schema: {
    name: "git-branch-local",
    description: "Get list of all remote branches",
    parameters: z.object({
      dir_path: z.string().describe("Path to the current git repo"),
    })
  },
  execute: executeremote
}

async function executelocal(args: Args, context: Readonly<UserContext>) {
  const { stdout, stderr } = await
    exec_async(`git -C ${args.dir_path} branch`);

  if (stderr)
    return stderr;

  let current_branch;
  const all_branch_names = stdout
    .split("\n")
    .map((b) => {
      let branch_name = b.replace("/[ *]/g", "");
      if (b.includes("*")) {
        current_branch = branch_name;
      }
      return branch_name;
    })
  return ToolResponse.success({
    current_branch,
    all_branch_names,
  });
}

async function executeremote(args: Args, context: Readonly<UserContext>) {
  const { stdout, stderr } = await
    exec_async(`git -C ${args.dir_path} branch -r`);

  if (stderr)
    return stderr;

  let current_branch;
  const all_branch_names = stdout
    .split("\n")
    .map((b) => {
      let branch_name = b.trim();
      if (b.includes("->")) {
        branch_name = (branch_name.split("->")[0] || "main").trim();
        current_branch = branch_name;
      }
      return branch_name;
    })
  return ToolResponse.success({
    current_branch,
    all_branch_names,
  });
}
