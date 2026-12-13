import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { loadSSDSE, getChallenge, makeEvidenceCard } from '../src/index.js';
import type { Kind, ChallengeId } from '../src/index.js';
const read = (kind: Kind) => loadSSDSE(new TextDecoder('shift_jis', { fatal: true }).decode(
  readFileSync(new URL(`../data/SSDSE-${kind}-2026.csv`, import.meta.url))), kind);
const A = read('A');
const B = read('B');
const out = new URL('../examples/', import.meta.url);
mkdirSync(out, { recursive: true });
const challenges = [];
for (const id of ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6'] as ChallengeId[]) {
  const challenge = getChallenge(id, id === 'Q1' || id === 'Q5' ? A : B);
  if (!challenge.available) throw new Error(`${id}の出題条件が不成立`);
  const card = makeEvidenceCard(challenge, { conclusion: challenge.expected_conclusion!, explanation: 'これは動作確認用の記入例です。実際の子どもの回答ではありません。' }, challenge.results);
  writeFileSync(new URL(`${id}.json`, out), JSON.stringify(card.json, null, 2) + '\n');
  writeFileSync(new URL(`${id}.md`, out), card.markdown);
  challenges.push(challenge);
}
writeFileSync(new URL('challenges.json', out), JSON.stringify(challenges, null, 2) + '\n');
console.log('examples/ に6題の調査カード(JSON / Markdown)を生成しました。');
