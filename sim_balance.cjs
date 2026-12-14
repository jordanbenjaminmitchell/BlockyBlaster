'use strict';
// Blocky Blaster v3.1 — 3-Tier Difficulty & Power-Impact Simulation Suite
// Tests Beginner, Medium, Expert, and Expert (No-Powers) across Stages 1-20!
const fs = require('fs'), vm = require('vm');
const ctx = vm.createContext({ console, Math, BigInt, Array, Object, Set, Map, Number, String, JSON, Error, RegExp, process });
for (const f of ['assets/core.js', 'assets/cards.js', 'assets/stage.js']) {
  vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
}

vm.runInContext(`
function pickDraft(tier, run, g) {
  const opts = offers(run, g);
  if (tier === 'beginner') return opts[0];
  if (tier === 'medium') {
    return opts.slice().sort((a, b) => cards[b].rank - cards[a].rank)[0];
  }
  // Expert drafts high-impact powers: prioritizes COLOR PAYOFF, SCORE BOOST, LINE BONUS, SPECIAL CHAIN, TRAY CONTROL
  const roleVal = { 'COLOR PAYOFF': 4, 'SCORE BOOST': 3.8, 'LINE BONUS': 3.5, 'SPECIAL CHAIN': 3.2, 'TRAY CONTROL': 3, 'ACTIVE TOOL': 2.5 };
  let bestId = opts[0], bestV = -1;
  for (const id of opts) {
    const c = cards[id];
    const v = (roleVal[c.role] || 1.5) + c.rank * 1.5;
    if (v > bestV) { bestV = v; bestId = id; }
  }
  return bestId;
}

function listValidMoves(g, allowRotate) {
  useBoard(g);
  const out = [];
  for (let k = 0; k < 3; k++) {
    let p = g.tray[k]; if (!p) continue;
    const maxR = allowRotate ? 4 : 1;
    const seenKeys = new Set();
    for (let r = 0; r < maxR; r++) {
      const key = p.map(a => a.x + ',' + a.y + ',' + (a.h || 0)).join('|');
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        for (const i of all) {
          const x = X(i), y = Y(i);
          if (valid(g, p, x, y)) out.push({ k, x, y, r, p });
        }
      }
      p = rot(p);
    }
  }
  return out;
}

function playStageWithBot(tier, start) {
  useBoard(start);
  const g = copy(start);
  let rng = hash(tier + '|' + g.level + '|' + g.r);
  const nextRand = () => ((rng = (Math.imul(1664525, rng) + 1013904223) >>> 0) / 4294967296);

  while (g.left > 0 && BigInt(g.score) < BigInt(g.target)) {
    // Expert uses active gadgets & Rocket/UFO strategically
    if (tier === 'expert') {
      if (g.charge >= 3 && !g.armed) {
        g.armed = 32; g.charge = 0; // UFO beams fullest column for 3x!
      }
      if (g.painter > 0) {
        const slot = g.tray.findIndex(p => p && !p.every(a => a.c === g.spotGem));
        if (slot >= 0) { g.tray[slot].forEach(a => a.c = g.spotGem); g.painter--; }
      }
    } else if (tier === 'medium') {
      if (g.charge >= 3 && !g.armed && g.left <= 6) {
        g.armed = 15; g.charge = 0;
      }
    }

    if (tier === 'beginner') {
      const moves = listValidMoves(g, false);
      if (!moves.length) {
        const fit = turnFit(g);
        if (!fit) break;
        if (fit.turns) g.tray[fit.m[0]] = fit.p;
        move(g, ...fit.m);
      } else if (nextRand() < 0.62) {
        // Casual placement: picks a random legal move without optimizing lines/colors
        const pickM = moves[Math.floor(nextRand() * moves.length)];
        move(g, pickM.k, pickM.x, pickM.y);
      } else {
        const m = best(g);
        if (!m) break;
        move(g, ...m);
      }
    } else if (tier === 'medium') {
      const fit = turnFit(g);
      if (!fit) break;
      if (fit.turns) g.tray[fit.m[0]] = fit.p;
      move(g, ...fit.m);
    } else {
      // Expert: evaluate top heuristic candidates across all rotations using real move() scoring!
      useBoard(g);
      const rCounts = lines.map(l => count(l, i => g.b[i] && !g.b[i].h));
      const cands = [];
      for (let k = 0; k < 3; k++) {
        let p = g.tray[k]; if (!p) continue;
        const seen = new Set();
        for (let r = 0; r < 4; r++) {
          const key = p.map(a => a.x + ',' + a.y + ',' + (a.h || 0)).join('|');
          if (!seen.has(key)) {
            seen.add(key);
            for (const i of all) {
              const x = X(i), y = Y(i);
              if (!valid(g, p, x, y)) continue;
              let hScore = 0, d = {};
              for (const a of p) {
                const j = i + a.x + a.y * S;
                if (g.b[j]) hScore += a.h ? (g.b[j].c === a.c ? 6500 : 5000) : -10;
                if (g.starTiles && g.starTiles.includes(j)) hScore += 280;
                if (g.boss === 'Meteor Shower' && j === g.meteorTarget) hScore += 1200;
                for (const l of [Y(j), S + X(j)]) {
                  const len = lines[l].length; if (len < 4) continue;
                  const n = d[l] = (d[l] ?? rCounts[l]) + 1;
                  hScore += n === len ? 2400 : n * n * (12 / len);
                }
                for (const b of near[j]) if (g.b[b]) hScore += g.b[b].c === a.c ? 28 : 2;
              }
              cands.push({ k, x, y, r, p, hScore });
            }
          }
          p = rot(p);
        }
      }
      if (!cands.length) break;
      cands.sort((a, b) => b.hScore - a.hScore);
      const top = cands.slice(0, 10);
      let chosen = top[0], bestVal = -1n;
      for (const c of top) {
        const sim = copy(g);
        sim.tray[c.k] = c.p;
        move(sim, c.k, c.x, c.y);
        const val = BigInt(sim.points) * 10n + BigInt(Math.round(c.hScore));
        if (val > bestVal) { bestVal = val; chosen = c; }
      }
      g.tray[chosen.k] = chosen.p;
      move(g, chosen.k, chosen.x, chosen.y);
    }
  }
  return { won: BigInt(g.score) >= BigInt(g.target), score: BigInt(g.score), target: BigInt(g.target) };
}

function runCohort(tier, noPowers, seeds) {
  const stats = { early: [0, 0], mid: [0, 0], end: [0, 0] };
  let campaignWins = 0;
  let activeCapViolations = 0;
  for (let s = 0; s < seeds; s++) {
    const startCard = cards.find(c => c.name === 'Rocket Fuel').id;
    const run = { mode: 1, level: 1, seed: 'SIM_' + tier + '_' + s, build: noPowers ? [] : [startCard], cash: 2, rate: 9 };
    let fails = 0;
    for (let lvl = 1; lvl <= 10; lvl++) {
      run.level = lvl;
      const st = stage(run);
      const res = playStageWithBot(tier, st.start);
      const bucket = lvl <= 3 ? 'early' : lvl <= 7 ? 'mid' : 'end';
      stats[bucket][1]++;
      if (res.won) stats[bucket][0]++; else fails++;
      if (!noPowers) {
        const picked = pickDraft(tier, run, st.start);
        run.build.push(picked);
        if (countActivePowers(run.build) > 3) activeCapViolations++;
      }
    }
    if (fails <= 2) campaignWins++;
  }
  const pct = ([w, t]) => ((w / t) * 100).toFixed(1) + '% (' + w + '/' + t + ')';
  return {
    label: noPowers ? tier.toUpperCase() + ' (0 POWERS)' : tier.toUpperCase(),
    early: pct(stats.early),
    mid: pct(stats.mid),
    end: pct(stats.end),
    activeCapViolations,
    campaign: campaignWins + '/' + seeds
  };
}

const SEEDS = 6;
console.log('=== BLOCKY BLASTER v3.3 DIFFICULTY & POWER-IMPACT SIMULATION (' + SEEDS + ' full 10-stage runs per tier) ===');
for (const [tier, np] of [['beginner', false], ['medium', false], ['expert', false], ['expert', true]]) {
  const r = runCohort(tier, np, SEEDS);
  console.log(
    r.label.padEnd(20),
    '| Early (1-3):', r.early.padEnd(16),
    '| Mid (4-7):', r.mid.padEnd(16),
    '| Endgame (8-10):', r.end.padEnd(16),
    '| Full 10-Stage Clear (<=2 fails):', r.campaign.padEnd(6), '| CapViolations:', r.activeCapViolations
  );
}
`, ctx);
