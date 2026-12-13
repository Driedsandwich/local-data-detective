import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { afterAll, beforeAll, expect, it } from 'vitest';

const entry = fileURLToPath(new URL('../mcp/server.mjs', import.meta.url));
const client = new Client({ name: 'detective-test', version: '1.0.0' });
beforeAll(() => client.connect(new StdioClientTransport({ command: process.execPath, args: [entry] })));
afterAll(() => client.close());

const read = path => JSON.parse(readFileSync(new URL(`../site/api/v1/${path}.json`, import.meta.url), 'utf8'));
const call = (name, args) => client.callTool({ name, arguments: args });

it('stdioで4つの読み取り専用道具を列挙できる', async () => {
  const { tools } = await client.listTools();
  expect(tools.map(t => t.name)).toEqual(['list_challenges', 'get_observations', 'compare_values', 'make_evidence_card']);
  expect(tools.every(t => t.annotations.readOnlyHint && t.annotations.openWorldHint === false)).toBe(true);
});

it('課題と観測値は静的APIの同じ応答を返す', async () => {
  expect((await call('list_challenges', {})).structuredContent).toEqual(read('challenges'));
  expect((await call('get_observations', { challenge: 'Q1' })).structuredContent).toEqual(read('observations/Q1'));
});

it('操作条件を指定すると静的APIと同じ比較結果と出典を返す', async () => {
  const response = await call('compare_values', { challenge: 'Q3', axis: 'cropped' });
  expect(response.structuredContent).toEqual(read('results/Q3').variants[1]);
  expect(JSON.parse(response.content[0].text)).toEqual(response.structuredContent);
});

it('調査カード応答は選んだ答え・結論・比較不可の根拠を含む', async () => {
  const response = await call('make_evidence_card', {
    challenge: 'Q5', answer: 'incomparable', conclusion: '年も集めた対象も違う。',
  });
  expect(response.structuredContent.card.choices).toMatchObject({ answer: 'incomparable', conclusion: '年も集めた対象も違う。' });
  expect(response.structuredContent.card.results).toEqual([read('results/Q5').variants[0].result]);
  expect(response.structuredContent.card.evidence).toHaveLength(2);
});

it('別の題の操作条件を受け付けない', async () => {
  const response = await call('compare_values', { challenge: 'Q1', year: 'aligned' });
  expect(response.isError).toBe(true);
  expect(response.content[0].text).toContain('view');
});
