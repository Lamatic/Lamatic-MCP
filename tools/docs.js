const { z } = require('zod');
const { queryDocs } = require('../utils/docsProxy');

function registerDocsTools(server) {
  const title = 'Query Lamatic docs';
  server.registerTool(
    'docs_query_docs',
    {
      title,
      description: 'Query Lamatic.ai documentation using RAG search across indexed docs. No authentication required.',
      inputSchema: { text: z.string().describe('The question to ask about Lamatic.ai documentation') },
      annotations: {
        title,
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: true,
      },
    },
    async ({ text }) => {
      try {
        const result = await queryDocs(text);
        return result;
      } catch (err) {
        return { content: [{ type: 'text', text: `Error querying docs: ${err.message}` }] };
      }
    }
  );
}

module.exports = { registerDocsTools };
