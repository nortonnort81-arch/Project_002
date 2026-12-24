# Can Claude Code hooks feed Star Map a live log of skill runs?

**Answer: yes.** Two hooks together catch every skill run:

- `UserPromptExpansion` fires when *you* type `/skill-name`.
- `PreToolUse` with matcher `Skill` fires when *Claude* invokes a skill through the Skill tool.

Neither payload includes a timestamp or the git branch. A small `command` hook adds both, because it runs in a shell and can call `git`. An `http` hook can only POST the raw payload, so the time and branch would have to be added by the Star Map server instead.

Sources were read on 2026-12-25. Quotes are from the official Claude Code docs:
- Hooks reference: https://code.claude.com/docs/en/hooks
- Hooks guide: https://code.claude.com/docs/en/hooks-guide
- Tools reference: https://code.claude.com/docs/en/tools-reference

---

## 1. Which hook events exist

The reference's lifecycle table lists these events ([hooks#hook-lifecycle](https://code.claude.com/docs/en/hooks#hook-lifecycle)):

`SessionStart`, `Setup`, `UserPromptSubmit`, `UserPromptExpansion`, `PreSkillShellCommand`, `PreToolUse`, `PermissionRequest`, `PermissionDenied`, `PostToolUse`, `PostToolUseFailure`, `PostToolBatch`, `Notification`, `MessageDisplay`, `SubagentStart`, `SubagentStop`, `TaskCreated`, `TaskCompleted`, `Stop`, `StopFailure`, `Interrupt`, `TeammateIdle`, `InstructionsLoaded`, `ConfigChange`, `CwdChanged`, `DirectoryAdded`, `FileChanged`, `WorktreeCreate`, `WorktreeRemove`, `PreCompact`, `PostCompact`, `PreModelSwitch`, `PostModelSwitch`, `Elicitation`, `ElicitationResult`, `SessionEnd`.

Three of them matter for skills:

| Event | When it fires (docs wording) | Matcher filters |
|---|---|---|
| `UserPromptExpansion` | "When a user-typed command expands into a prompt, before it reaches Claude" | command name |
| `PreToolUse` / `PostToolUse` | before a tool call / after it succeeds | tool name |
| `PreSkillShellCommand` | "Before a skill's injected shell command runs" | `Bash`, `PowerShell` |

The matcher column comes from the matcher table in [hooks-guide#filter-hooks-with-matchers](https://code.claude.com/docs/en/hooks-guide#filter-hooks-with-matchers).

## 2. `UserPromptExpansion` fires for typed slash commands

The docs say it "Runs when a user-typed command expands into a prompt before reaching Claude." They also explain why it exists alongside `PreToolUse` ([hooks#userpromptexpansion](https://code.claude.com/docs/en/hooks#userpromptexpansion)):

> a `PreToolUse` hook matching the `Skill` tool fires only when Claude calls the tool, but typing `/skillname` directly bypasses `PreToolUse`. `UserPromptExpansion` fires on that direct path.

**Payload.** It gets the common fields plus `expansion_type`, `command_name`, `command_args`, `command_source` and `prompt`. `expansion_type` is `slash_command` for skills and custom commands, and `mcp_prompt` for MCP prompts ([hooks#userpromptexpansion-input](https://code.claude.com/docs/en/hooks#userpromptexpansion-input)). The docs' example:

```json
{
  "session_id": "abc123",
  "transcript_path": "/Users/.../00893aaf.jsonl",
  "cwd": "/Users/...",
  "permission_mode": "default",
  "hook_event_name": "UserPromptExpansion",
  "expansion_type": "slash_command",
  "command_name": "my-plugin:example-skill",
  "command_args": "arg1 arg2",
  "command_source": "plugin",
  "prompt": "/my-plugin:example-skill arg1 arg2"
}
```

**Matcher.** It matches on `command_name`: "Leave the matcher empty to fire on every prompt-type command."

**Common fields every hook receives** ([hooks#common-input-fields](https://code.claude.com/docs/en/hooks#common-input-fields)): `session_id`, `prompt_id`, `transcript_path`, `cwd`, `scratchpad_dir`, `permission_mode`, `effort`, `model`, `context_window` and `hook_event_name`. Inside a subagent, hooks also get `agent_id` and `agent_type`.

There is **no timestamp field and no git-branch field**. The docs mention the branch only as something a hook might add to Claude's context itself.

## 3. `PreToolUse`/`PostToolUse` can match the `Skill` tool

- `Skill` is a built-in tool that "Executes a skill" ([tools-reference](https://code.claude.com/docs/en/tools-reference)). Skills "run through the existing `Skill` tool rather than adding a new tool entry."
- Tool names "are the exact strings you use in … hook matchers". Hook matchers take bare tool names, so the matcher is `"Skill"` (case-sensitive), not the permission-rule form `Skill(deploy *)`.
- The passage quoted in section 2 confirms that a "`PreToolUse` hook matching the `Skill` tool" fires when Claude calls the tool.

**`tool_input` contents: not documented as a field list.** The tools reference points to the PreToolUse input reference for per-tool fields, but that section shows no Skill example. The SDK types only say `tool_input: dict[str, Any]` ([agent-sdk/python#pretoolusehookinput](https://code.claude.com/docs/en/agent-sdk/python#pretoolusehookinput)).

The Skill tool schema exposed to the model in this session has two parameters: `skill` (the skill name, with a `plugin:skill` form for plugin skills) and an optional `args`. That is an **observation, not a documented contract**. The hook below therefore falls back to the whole `tool_input` if `.skill` is missing.

**Related payload, not needed for Star Map.** `PreSkillShellCommand` documents `command_name`, `command_source` and `invoked_by` (`"user"`, `"claude"` or `"other"`). It only fires when a skill has an injected shell command, so it won't see every skill run ([hooks#preskillshellcommand-input](https://code.claude.com/docs/en/hooks#preskillshellcommand-input)).

## 4. Hooks can be of type `http`

There are five handler types: `command`, `http`, `mcp_tool`, `prompt` and `agent`. An `http` hook will "send the event's JSON input as an HTTP POST request to a URL" ([hooks#http-hook-fields](https://code.claude.com/docs/en/hooks#http-hook-fields)).

- **Fields:** `url` (required), `headers`, `allowedEnvVars`, `onFailure`, plus the common `timeout`. The default timeout is 600 s.
- **Body:** the hook's JSON input, sent "as the POST request body with `Content-Type: application/json`."
- **Failures:** a non-2xx response, a connection failure or a plain-text body counts as a non-blocking error. If the Star Map server is down, the skill still runs ([hooks#http-response-handling](https://code.claude.com/docs/en/hooks#http-response-handling)).
- **Allowlist:** if `allowedHttpHookUrls` is set anywhere, an HTTP hook runs only when its URL matches that list. If the Bash sandbox is on, the URL's host must be in `sandbox.network.allowedDomains`.
- **Async:** `async: true` is "only available on `type: "command"` hooks". Running in the background is a command-hook-only feature.

**Limit for Star Map:** an `http` hook sends only the payload. It can't add the git branch or a timestamp, so the Node server would have to stamp the time when the POST arrives and run `git -C <cwd> branch --show-current` itself.

## 5. A project-level `.claude/settings.json` is enough

The hook locations table lists `.claude/settings.json` with scope "Single project" and "Yes, can be committed to the repo" ([hooks#hook-locations](https://code.claude.com/docs/en/hooks#hook-locations)). Other places a hook can live:

- `.claude/settings.local.json`, which is personal and gitignored
- `~/.claude/settings.json`, which covers all projects
- plugins, skill frontmatter and subagent frontmatter

Levels merge rather than replace each other. To check that a hook loaded, run `/hooks`.

**Scope caveat.** A project-level hook only sees sessions opened in that repo. Star Map is meant to watch "a repo's journey", so that fits. To log every repo, put the same block in `~/.claude/settings.json`.

## 6. Minimal example

This appends one JSON line per skill run to `.claude/skill-runs.jsonl`. The Node server can tail that file, or watch it with `fs.watch`. The config uses `jq`, as the docs' own examples do. On Windows it runs under Git Bash.

`.claude/settings.json`:

```json
{
  "hooks": {
    "UserPromptExpansion": [
      {
        "matcher": "",
        "hooks": [{ "type": "command", "async": true,
          "command": "jq -c --arg t \"$(date -u +%FT%TZ)\" --arg b \"$(git branch --show-current 2>/dev/null)\" '{t:$t, by:\"user\", skill:.command_name, args:.command_args, cwd, branch:$b, session:.session_id}' >> \"$CLAUDE_PROJECT_DIR/.claude/skill-runs.jsonl\"" }]
      }
    ],
    "PreToolUse": [
      {
        "matcher": "Skill",
        "hooks": [{ "type": "command", "async": true,
          "command": "jq -c --arg t \"$(date -u +%FT%TZ)\" --arg b \"$(git branch --show-current 2>/dev/null)\" '{t:$t, by:\"claude\", skill:(.tool_input.skill // .tool_input), args:.tool_input.args, cwd, branch:$b, session:.session_id}' >> \"$CLAUDE_PROJECT_DIR/.claude/skill-runs.jsonl\"" }]
      }
    ]
  }
}
```

Each run produces one line like this:

```json
{"t":"2026-12-25T10:00:00Z","by":"user","skill":"grilling","args":"","cwd":"/repo","branch":"main","session":"abc123"}
```

Notes on the config:

- **Empty matcher.** On `UserPromptExpansion` this logs every typed slash command, including built-ins. Replace `""` with `"grilling|tdd|prototype"` to log only those skills.
- **Which branch it records.** `git branch` runs in the hook's working directory. Per the docs that is `cwd`, the session's current folder, so the branch logged is the one for that folder.
- **Why `async`.** It means logging never slows down a prompt. The cost is that a line can land a fraction of a second late.
- **HTTP alternative.** Replace the command handler with `{ "type": "http", "url": "http://localhost:4711/skill" }`. The server then adds the time and runs git itself.

---

**Not checked:**
- the exact `tool_input` keys of the Skill tool (not documented; observed `skill` and `args`)
- whether `UserPromptExpansion` also fires when a typed skill is run by a subagent
- whether `PreToolUse` sees a skill that Claude invokes through `context: fork`

The config was not run. `jq` is not installed on this machine, so the jq expressions weren't tested either. Install `jq`, or rewrite the command as a short `node -e` script.
