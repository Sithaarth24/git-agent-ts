import { exec } from 'child_process';
import { z } from 'zod';
import type { Tool, RunState } from '@xynehq/jaf';
import ToolResult, { ToolResponse } from '@xynehq/jaf';
import { promisify } from 'util';

const exec_async = promisify(exec);

type UserContext = {
  userId: string,
  permission: string[],
}

type Args = {
  dir_path: string,
  branch: string,
  depth: number
}

export const gitlogs: Tool<Args, UserContext> = {
  schema: {
    name: "git-logs",
    description: "Get logs for a branch",
    parameters: z.object({
      dir_path: z.string().describe("Path to the current git directory"),
      branch: z.string().describe("Branch to get the logs"),
      depth: z.number().describe("Number of logs required from the current head")
    }),
  },
  execute: executelogs,
}

async function executelogs(args: Args, context: Readonly<UserContext>) {
  const { stdout, stderr } = await
    exec_async(`git -C ${args.dir_path} log ${args.branch} --pretty=format:"%H|%an|%ad|%s" -n ${args.depth}`);
  if (stderr)
    return stderr;
  const data = stdout
    .split("\n")
    .map((line) => {
      const [hash, user, time, message] = line.split("|");
      return { hash, user, time, message };
    })
  return ToolResponse.success(data);
}
