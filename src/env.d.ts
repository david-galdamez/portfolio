// Only what src/pages/api/mcp.ts uses. The binding is set in cloudflare.config.ts.
declare module "cloudflare:workers" {
  export const env: { MCP_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> } };
}
