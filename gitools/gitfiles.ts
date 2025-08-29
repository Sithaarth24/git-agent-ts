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

type statusArgs = {
  dir_path: string,
}

type diffArgs = {
}

export const gitstatus: Tool<statusArgs, UserContext> = {
  schema: {
    name: "git-status",
    description: "Get current status of the git repo",
    parameters: z.object({
      dir_path: z.string().describe("Path to the current git repo"),
    })
  },
  execute: executestatus
}
export const gitdiffile = {
  schema: {
    name: "git-diff-file",
    description: "Get diff",
    parameters: z.object({
      dir_path: z.string().describe("Path to the current git repo"),
    })
  },
  execute: executestatus
}
