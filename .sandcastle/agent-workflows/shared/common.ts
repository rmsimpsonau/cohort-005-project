import * as fs from "node:fs";
import * as path from "node:path";
import * as sandcastle from "@ai-hero/sandcastle";

export const outputDir = (): string => process.env.OUTPUT_DIR ?? "/tmp";

export const required = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing required env var: ${name}`);
    process.exit(1);
  }
  return value;
};

export const writeJson = (filename: string, value: unknown): void => {
  fs.mkdirSync(outputDir(), { recursive: true });
  fs.writeFileSync(
    path.join(outputDir(), filename),
    JSON.stringify(value, null, 2)
  );
};

// The one agent every factory workflow runs. It authenticates with a Claude
// subscription. To bill the API instead, pass ANTHROPIC_API_KEY here and in
// the workflow's env in place of CLAUDE_CODE_OAUTH_TOKEN.
//
// Sandcastle skips the agent's permission checks only inside a container
// sandbox, and these workflows use noSandbox(). On the GitHub runner Claude
// Code also ignores bypassPermissions and --dangerously-skip-permissions (the
// Write tool is denied under both), so the agent runs in dontAsk mode and the
// workflow writes .claude/settings.local.json with the allow list. Anything
// not on that list is denied rather than prompted.
export const claudeAgent = () =>
  sandcastle.claudeCode("claude-sonnet-5-5", {
    permissionMode: "dontAsk",
    env: {
      CLAUDE_CODE_OAUTH_TOKEN: required("CLAUDE_CODE_OAUTH_TOKEN"),
    },
  });
