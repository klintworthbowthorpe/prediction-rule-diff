import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const fixtures = JSON.parse(readFileSync(new URL('./fixtures.json', import.meta.url), 'utf8'));

const fields = {
  cancellation: 'high',
  cutoff: 'high',
  disputeHours: 'medium',
  observationWindow: 'high',
  other: 'high',
  postponement: 'high',
  rateMapping: 'high',
  source: 'high',
  threshold: 'high',
  tie: 'high',
  timeZone: 'high',
};

function matches25Bps(mapping, bps) {
  if (mapping === 'ceil25') return Math.ceil(bps / 25) * 25 === 25;
  if (mapping === 'exact25') return bps === 25;
  throw new Error('Unsupported rate mapping');
}

export function diff({ id, label, left, right, counterexamples = {}, scenarioBps }) {
  if (label !== 'SYNTHETIC_DEMO_ONLY') throw new Error('Expected a demo fixture');
  const differences = [];
  const manualReview = [];
  for (const field of [...new Set([...Object.keys(left), ...Object.keys(right)])].sort()) {
    const a = left[field] ?? null;
    const b = right[field] ?? null;
    if (!Object.hasOwn(fields, field)) {
      manualReview.push({ field, reason: 'Unsupported normalized field' });
      continue;
    }
    if (a === null || b === null) {
      manualReview.push({ field, reason: 'Confirm missing or unspecified rule' });
    }
    if (a === b) continue;
    let counterexample = counterexamples[field] || null;
    if (field === 'rateMapping' && Number.isFinite(scenarioBps) && a !== null && b !== null) {
      counterexample = {
        hypotheticalHikeBps: scenarioBps,
        leftMatches25Bps: matches25Bps(a, scenarioBps),
        rightMatches25Bps: matches25Bps(b, scenarioBps),
      };
    }
    if (counterexample === null) {
      manualReview.push({ field, reason: 'Supply a counterexample for human review' });
    }
    differences.push({ field, severity: fields[field], left: a, right: b, counterexample });
  }
  return { id, label, differences, manualReview };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const id = process.argv[2];
  const selected = id ? fixtures.filter((item) => item.id === id) : fixtures;
  if (selected.length === 0) {
    process.stderr.write('Unknown fixture ID\n');
    process.exitCode = 1;
  } else {
    console.log(JSON.stringify(id ? diff(selected[0]) : selected.map(diff), null, 2));
  }
}
