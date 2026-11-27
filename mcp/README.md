# Resumely MCP Server

An [MCP (Model Context Protocol)](https://modelcontextprotocol.io) server that lets you manage your Resumely jobs and resumes directly from your terminal using Claude, Cursor, or any MCP-compatible AI agent.

## What you can do

| Tool | Description |
|------|-------------|
| `get_dashboard_stats` | Overview of your job search — stage breakdown, response rate |
| `list_jobs` | List all applications, optionally filtered by stage |
| `get_job` | Detailed view of a specific job application |
| `search_jobs` | Search by company, title, or skill |
| `add_job` | Add a job application manually |
| `add_job_from_url` | Add a job by pasting a job posting URL — AI extracts details |
| `update_job_stage` | Move a job through the pipeline |
| `update_job` | Edit job fields (notes, salary, URL, tags…) |
| `delete_job` | Delete a job application |
| `get_upcoming_deadlines` | Jobs with upcoming deadlines |
| `list_resumes` | List all your resume versions |
| `get_master_resume` | View your full master resume |
| `get_resume` | View any resume version by ID |
| `update_resume_summary` | Update your resume summary |
| `update_resume_skills` | Update the skills section |
| `update_resume_personal_info` | Update personal info (email, phone, LinkedIn…) |
| `add_experience` | Add a new work experience entry |
| `add_project` | Add a new project |
| `list_resume_versions` | List all tailored resume versions |

## Setup

### 1. Build

```bash
cd mcp
npm install
npm run build
```

### 2. Configure your MCP client

#### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "resumely": {
      "command": "node",
      "args": ["e:/Projects/resumely/mcp/dist/index.js"],
      "env": {
        "RESUMELY_EMAIL": "your@email.com"
      }
    }
  }
}
```

> Find your config at:
> - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
> - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

#### Cursor (`.cursor/mcp.json` in your project root)

```json
{
  "mcpServers": {
    "resumely": {
      "command": "node",
      "args": ["./mcp/dist/index.js"],
      "env": {
        "RESUMELY_EMAIL": "your@email.com"
      }
    }
  }
}
```

#### Antigravity / other MCP clients

Use the absolute path to `dist/index.js` and set the `RESUMELY_EMAIL` env variable.

### 3. Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `RESUMELY_EMAIL` | ✅ Yes | Your Resumely account email |
| `RESUMELY_CONVEX_URL` | No | Custom Convex backend URL (auto-detected) |

### 4. Try it out

Once configured, ask your agent:

```
"Show me my job search dashboard"
"Add a job for Senior Engineer at Stripe, stage: applied"
"List all jobs I'm interviewing for"
"Add this job from URL: https://jobs.lever.co/..."
"What jobs have deadlines coming up?"
"Show my master resume"
"Update my resume summary to: ..."
```

## Authentication

The MCP server authenticates by **email address** — it looks up your Resumely account from your email. You must have an existing account at [resumely.tech](https://resumely.tech).

No tokens, no OAuth — just set `RESUMELY_EMAIL` and you're in.

## Development

```bash
# Run from source (requires ts-node or tsx)
cd mcp
npx tsx src/index.ts

# Build
npm run build

# Start built version
npm start
```

## Architecture

```
mcp/
├── src/
│   ├── index.ts          # MCP server entry, auth bootstrap
│   ├── convex-client.ts  # Convex HTTP API client
│   └── tools/
│       ├── types.ts      # Shared types
│       ├── jobs.ts       # Job application tools
│       ├── resumes.ts    # Resume management tools
│       └── stats.ts      # Dashboard & search tools
├── dist/                 # Compiled output
├── package.json
└── tsconfig.json
```

The server calls [Convex](https://convex.dev) directly via its HTTP API (`/api/query`, `/api/mutation`, `/api/action`) — no extra backend needed.
