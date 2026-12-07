// The 60-date check of 1800 to 2200 (test/data/horizons-dense.json): wakusei and astronomy-engine against JPL Horizons, the worst direction error per body. Prints the table the accuracy guide quotes.
// Development tooling only, nothing here is shipped. Usage: node scripts/compare/dense.ts
import { readFileSync } from 'node:fs';
import * as A from 'astronomy-engine';
import { ourVector } from './our.ts';
import { AU_KM, EPS0, arcsec, rotateX } from './math.ts';
import { moonReference } from '../../test/accuracy-reference.ts';
import type { Vec3 } from '../../src/vec.ts';

const reference = JSON.parse(readFileSync(new URL('../../test/data/horizons-dense.json', import.meta.url), 'utf8')) as {
  dates: string[];
  planets: Record<string, Vec3[]>;
  moons: Record<string, Vec3[]>;
};
const aeVector = (v: Pick<A.Vector, 'x' | 'y' | 'z'>) => rotateX([v.x * AU_KM, v.y * AU_KM, v.z * AU_KM], -EPS0);
const rows: { body: string; ours: number; theirs: number | null }[] = [];
const worst = (body: string, group: 'planets' | 'moons', engine: ((time: A.AstroTime) => Vec3) | null) => {
  let ours = 0, theirs = engine ? 0 : null;
  reference[group][body].forEach((target, i) => {
    const ms = Date.parse(reference.dates[i]);
    const vector = group === 'moons' ? moonReference(body, ms, target) : target;
    ours = Math.max(ours, arcsec(ourVector(body, ms, group), vector));
    if (engine) theirs = Math.max(theirs ?? 0, arcsec(engine(A.MakeTime(new Date(ms))), vector));
  });
  rows.push({ body, ours, theirs });
};
for (const body of Object.keys(reference.planets)) worst(body, 'planets', (t) => aeVector(A.HelioVector(A.Body[(body[0].toUpperCase() + body.slice(1)) as keyof typeof A.Body], t)));
for (const body of Object.keys(reference.moons)) {
  const engine: ((time: A.AstroTime) => Vec3) | null = body === 'moon' ? (t) => aeVector(A.GeoMoon(t)) : ['io', 'europa', 'ganymede', 'callisto'].includes(body) ? (t) => aeVector(A.JupiterMoons(t)[body as keyof A.JupiterMoonsInfo]) : null;
  worst(body, 'moons', engine);
}
console.log('| Body | wakusei | astronomy-engine |\n|---|---:|---:|');
for (const r of rows) console.log(`| ${r.body} | ${r.ours.toFixed(r.ours < 100 ? 2 : 0)}″ | ${r.theirs === null ? '—' : r.theirs.toFixed(r.theirs < 100 ? 2 : 0) + '″'} |`);
