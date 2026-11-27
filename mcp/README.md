# Resumely MCP Server (`resumely-mcp-server`)

An [MCP (Model Context Protocol)](https://modelcontextprotocol.io) server built with `@modelcontextprotocol/server` (SDK v2) and Zod 4 that lets you manage your Resumely jobs and resumes securely from your terminal via Claude Code, Claude Desktop, Cursor, or any MCP-compatible agent.

## Security Model

- **Personal API Keys (`rsm_live_...`)**: Every user generates their own API key from **Resumely → Profile Menu → MCP & API Keys**.
- **Hashed at Rest**: Only the SHA-256 hash of your API key is stored in Convex (`mcpTokens`). The plaintext key is shown once at creation.
- **Server-Side Ownership Enforcement**: The MCP server authenticates against the Convex HTTP Gateway (`convex/http.ts`) using `Authorization: Bearer <RESUMELY_API_KEY>`. User identity is derived strictly from the verified token on the server—never from client-supplied emails or user IDs—and every read/write/delete checks resource ownership (`doc.userId === verifiedUserId`).
- **Instant Revocation**: Revoke any key at any time from the Resumely UI.

## Available Tools

| Tool | Description |
|------|-------------|
| `resumely_get_dashboard_stats` | Job search overview: total applications, stage breakdown, response rate, resume counts |
| `resumely_list_jobs` | List job applications with stage filter, pagination (`limit`/`offset`), and `markdown`/`json` format |
| `resumely_search_jobs` | Search applications by company, title, location, or tags with pagination |
| `resumely_get_job` | Full details of a job application (notes, contacts, linked resume, job description) |
| `resumely_add_job` | Add a job application manually |
| `resumely_add_job_from_url` | Extract and save a job posting from a URL using AI |
| `resumely_update_job_stage` | Move a job application across pipeline stages |
| `resumely_update_job` | Update fields on a job application |
| `resumely_delete_job` | Permanently delete a job application (requires `confirm: true`) |
| `resumely_get_upcoming_deadlines` | List active applications with upcoming deadlines |
| `resumely_list_resumes` | List master and tailored resumes with pagination |
| `resumely_get_master_resume` | View your master resume |
| `resumely_get_resume` | Get full structured JSON of any resume version by ID |
| `resumely_update_resume_summary` | Update a resume's summary |
| `resumely_update_resume_skills` | Update a resume's skills section |
| `resumely_update_resume_personal_info` | Update personal info fields |
| `resumely_add_experience` | Prepend a new work experience entry |
| `resumely_add_project` | Add a new project entry |
| `resumely_tailor_resume_for_job` | AI-tailor a resume version for a tracked job and link it |

## Setup (Zero Install — Remote HTTP)

No `npm install`, Node.js, or cloning required. Just generate an API key in **Resumely → Profile Menu → MCP & API Keys**:

1. Click **Generate Key**.
2. Click **Copy Prompt** and paste it into Claude Code, Cursor, or Antigravity — the agent configures everything and verifies the connection automatically.

Or configure manually:

#### Claude Code CLI
```bash
claude mcp add --transport http resumely https://beta.resumely.tech/api/mcp --header "Authorization: Bearer rsm_live_YOUR_API_KEY"
```

#### Cursor / Claude Desktop
```json
{
  "mcpServers": {
    "resumely": {
      "url": "https://beta.resumely.tech/api/mcp",
      "headers": {
        "Authorization": "Bearer rsm_live_YOUR_API_KEY"
      }
    }
  }
}
```

## Autonomous MCP Prompts

Once connected, agents and users can invoke built-in workflow prompts:
- `resumely_apply_from_url` — Extracts a job from a URL, reads your master resume, and generates a tailored resume version.
- `resumely_pipeline_review` — Audits your stats, upcoming deadlines, and active jobs to produce a prioritized action plan.
- `resumely_prepare_interview` — Pulls the job description + linked resume and builds a targeted interview prep brief.

## Local Setup (stdio)

### 1. Build the MCP server

```bash
cd mcp
npm install
npm run build
```

### 2. Generate your API Key

1. Sign in to Resumely in your browser.
2. Click your avatar in the top-right navbar → **MCP & API Keys**.
3. Enter a key name (e.g. `Claude Code`) and click **Generate Key**.
4. Copy the `rsm_live_...` key.

### 3. Configure your MCP client

#### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "resumely": {
      "command": "node",
      "args": ["e:/Projects/resumely/mcp/dist/index.js"],
      "env": {
        "RESUMELY_API_KEY": "rsm_live_YOUR_API_KEY"
      }
    }
  }
}
```

#### Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "resumely": {
      "command": "node",
      "args": ["./mcp/dist/index.js"],
      "env": {
        "RESUMELY_API_KEY": "rsm_live_YOUR_API_KEY"
      }
    }
  }
}
```

#### Claude Code CLI

```bash
claude mcp add resumely -e RESUMELY_API_KEY=rsm_live_YOUR_API_KEY -- node e:/Projects/resumely/mcp/dist/index.js
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `RESUMELY_API_KEY` | Yes | Personal API key (`rsm_live_...`) from Resumely |
| `RESUMELY_API_URL` | No | Custom Convex HTTP site URL (defaults to `https://healthy-herring-617.convex.site`) |

## Verification & Testing

```bash
cd mcp
npm run build

# Run the self-check smoke test against the built server
RESUMELY_API_KEY=rsm_live_... npm run smoke
```
