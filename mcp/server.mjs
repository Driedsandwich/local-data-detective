import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { answers, compare, getObservations, listChallenges, makeCard, questions } from '../site/assets/engine.js';

const snapshot = JSON.parse(readFileSync(new URL('../data/processed/lesson.json', import.meta.url), 'utf8'));
const server = new McpServer({ name: 'local-data-detective', version: '1.0.0' });
const challenge = z.enum(Object.keys(questions)).describe('題のID（Q1〜Q6）');
const conditions = {
  view: z.enum(['count', 'share']).optional().describe('Q1/Q2: 人数 / 割合'),
  axis: z.enum(['zero', 'cropped']).optional().describe('Q3/Q4: 0から / 途中から'),
  year: z.enum(['original', 'aligned']).optional().describe('Q5/Q6: 元の年・期間 / そろえた年・期間'),
};
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

function tool(name, description, inputSchema, calculate) {
  server.registerTool(name, { description, inputSchema, annotations }, args => {
    try {
      const data = calculate(args);
      return { structuredContent: data, content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: error.message }] };
    }
  });
}

tool('list_challenges', '3課題と6題、データ版・地域・年・操作条件を取得 / List topics and questions.',
  {}, () => listChallenges(snapshot));
tool('get_observations', '題の元の値・分子と分母・単位・CSV行を取得 / Read source observations.',
  { challenge }, ({ challenge }) => getObservations(snapshot, challenge));
tool('compare_values', '題に応じて view、axis、year のいずれかを指定して計算 / Compare with the applicable control.',
  { challenge, ...conditions }, ({ challenge, ...options }) => compare(snapshot, challenge, options));
tool('make_evidence_card', '利用者が選んだ答えと一行の結論から、調査カードを応答として生成 / Return a card from the learner’s answer.',
  {
    challenge, ...conditions,
    answer: z.enum(Object.keys(answers)).describe('仮説は正しい / 言い直す / この比べ方はできない（correct / revise / incomparable）'),
    conclusion: z.string().trim().min(1).max(160).regex(/^[^\r\n]+$/).describe('利用者が書いた一行の結論'),
  },
  ({ challenge, answer, conclusion, ...options }) => makeCard(snapshot, challenge, answer, conclusion, options));

await server.connect(new StdioServerTransport());
