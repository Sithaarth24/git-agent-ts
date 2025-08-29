import { z } from "zod";
import type { Agent, Tool, RunState, RunConfig, ModelProvider } from "@xynehq/jaf";
import { run, makeLiteLLMProvider, generateTraceId, generateRunId } from "@xynehq/jaf";
import { gitstatus } from "./gitools/gitfiles";
import { gitlogs } from "./gitools/gitlog";
import { gitbranchlocal, gitbranchremote } from "./gitools/gitbranch";

const LLM_PROVIDER_URL = process.env.LLM_PROVIDER_URL || "https://grid.ai.juspay.net/";
const LLM_API_KEY = process.env.LLM_API_KEY;
const MODEL_PROVIDER = process.env.MODEL_OVERRIDE;


type UserContext = {
  userId: string,
  permission: string[],
}

const gitAgent: Agent<UserContext, string> = {
  name: "Git powered agent",
  instructions: () =>
    `You are an assistant that has access 
    to git version control system and can 
    assist users with git powered codebase`,
  tools: [gitlogs, gitbranchlocal, gitbranchremote]
};

const modelProvider: ModelProvider<UserContext> = makeLiteLLMProvider(
  LLM_PROVIDER_URL,
  LLM_API_KEY,

)

const agentRegistry = new Map([['GitHelper', gitAgent]]);

const config: RunConfig<UserContext> = {
  agentRegistry,
  modelProvider,
  modelOverride: MODEL_PROVIDER,
  maxTurns: 10,
  onEvent: (event: any) => {
    if (event.type === "run_end" && event.data.outcome.status === "error") {
      console.error("Run ended with error:", JSON.stringify(event.data.outcome.error, null, 2));
    } else {
      console.log(event);
    }
  },
};

const initialState: RunState<UserContext> = {
  runId: generateRunId(),
  traceId: generateTraceId(),
  messages: [{
    role: 'user',
    content: `can you give me git logs for the repo 
              in current dir with depth of 5, here is
              the directory:(/Users/sithaarth.m/Developer/xyne) and branch (main)` }],
  currentAgentName: 'GitHelper',
  context: { userId: 'user123', permission: ['user'] },
  turnCount: 0,
};

(async () => {
  await run(initialState, config);
})();


