# Resumely plugin

`resumely/` is a portable Agent Plugins 1.0 package connecting directly to
`https://resumely.tech/api/mcp` with OAuth authorization code + S256 PKCE. It does not
copy or filter tool implementations, so it exposes all tools advertised by the
connected deployment, including future additions.

Use Connect, sign in to Resumely with Google, and approve access. The client
manages tokens. Revoke access at <https://resumely.tech/oauth/connections>.
Tokens and credentials are never bundled in the archive. See
`docs/mcp-oauth.md` for deployment requirements.

The included skill adds the MCP server's three workflows for clients that do
not surface MCP prompts: save a job and tailor a resume, pipeline review, and
interview preparation.

Run `node plugins/package-plugin.mjs` from the repository root, then run
`Compress-Archive -LiteralPath plugins/resumely -DestinationPath artifacts/resumely-plugin.zip -Force`
in PowerShell. The build refreshes the source-derived inventory, renders the
navbar's `re.` wordmark using Geist Mono Medium for light and dark modes,
and checks the package before archiving.

The source registers 25 tools and three prompts. Live authenticated discovery
must be checked after connecting a user's API key; the deployed server may
differ from this checkout. The endpoint was verified to return the expected
401 response without credentials during initial packaging.
