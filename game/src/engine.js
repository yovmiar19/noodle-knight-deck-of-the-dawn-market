// Run engine: seeded RNG, branching 3-act map, turn-based card combat, rewards, shop and events.
import { CARDS, CARD_BY_ID, cardFx, starterDeck } from './data-cards.js';
import { ENEMIES, ENEMY_BY_ID, ACTS, RELICS, POTIONS, EVENTS } from './data-world.js';

export function hashSeed(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function makeRng(seedText) {
  let a = hashSeed(seedText) || 123456789;
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle: (arr) => {
      const out = [...arr];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
}

export const NODE_META = {
  battle: { icon: '⚔️', label: 'Battle' },
  elite: { icon: '👑', label: 'Elite' },
  event: { icon: '❓', label: 'Event' },
  shop: { icon: '🛒', label: 'Shop' },
  rest: { icon: '🔥', label: 'Rest Site' },
  treasure: { icon: '💎', label: 'Treasure' },
  boss: { icon: '👹', label: 'BOSS' },
};

function nodeTypeFor(rng, act, row, col, width) {
  if (row === 6) return 'boss';
  if (row === 0) return 'battle';
  if (row === 5) return col === 0 ? 'rest' : (rng.chance(0.55) ? 'elite' : 'shop');
  if (row === 3 && col === Math.floor(width / 2)) return 'treasure';
  const roll = rng.next();
  if (roll < 0.42) return 'battle';
  if (roll < 0.58) return 'event';
  if (roll < 0.70) return 'elite';
  if (roll < 0.82) return 'shop';
  if (roll < 0.93) return 'rest';
  return 'treasure';
}

// One act = 7 floors of branching rooms ending in a boss. Edges only climb one floor.
export function generateActMap(rng, act) {
  const widths = [3, 3, 4, 3, 4, 2, 1];
  const nodes = [];
  widths.forEach((width, row) => {
    for (let col = 0; col < width; col++) {
      nodes.push({
        id: `a${act}-r${row}-c${col}`, act, row, col, width,
        type: nodeTypeFor(rng, act, row, col, width), next: [], done: false,
      });
    }
  });
  const at = (row, col) => nodes.find((n) => n.row === row && n.col === col);
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < widths[row]; col++) {
      const node = at(row, col);
      const center = (col / Math.max(1, widths[row] - 1 || 1)) * (widths[row + 1] - 1);
      const targets = new Set([Math.round(center)]);
      if (rng.chance(0.62)) targets.add(Math.max(0, Math.min(widths[row + 1] - 1, Math.round(center) + (rng.chance(0.5) ? -1 : 1))));
      node.next = [...targets].map((c) => at(row + 1, c).id);
    }
    // every room above must be reachable from somewhere below
    for (let col = 0; col < widths[row + 1]; col++) {
      const above = at(row + 1, col);
      if (!nodes.some((n) => n.row === row && n.next.includes(above.id))) {
        const below = at(row, Math.min(widths[row] - 1, col));
        below.next.push(above.id);
      }
    }
  }
  return nodes;
}

export function newRun(seedText, spice = 0) {
  const rng = makeRng(seedText);
  const run = {
    seed: String(seedText), spice, rng,
    hp: 80, maxHp: 80, gold: 99,
    deck: starterDeck(), relics: [], potions: ['hearty-broth'],
    maps: [1, 2, 3].map((act) => generateActMap(rng, act)),
    act: 1, atNode: null, available: [],
    combat: null, screen: 'map', log: 'Choose your first room, Noodle Knight!',
    stats: { kills: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, floors: 0, bosses: 0 },
    removeCost: 75, phoenixUsed: false, soggyNext: 0, maxGoldHeld: 99, bossHpLost: 0,
  };
  run.available = run.maps[0].filter((n) => n.row === 0).map((n) => n.id);
  return run;
}

export const hasRelic = (run, id) => run.relics.includes(id);
export const nodeById = (run, id) => run.maps.flat().find((n) => n.id === id);

export function gainGold(run, n) {
  run.gold = Math.max(0, run.gold + n);
  if (n > 0) { run.stats.goldEarned += n; run.maxGoldHeld = Math.max(run.maxGoldHeld, run.gold); }
}

export function heal(run, n) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + n);
  return run.hp - before;
}

export function randomCardId(run, rarityBoost = 0) {
  const roll = run.rng.next() - rarityBoost;
  const rarity = roll < 0.10 ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
  const pool = CARDS.filter((c) => c.rarity === rarity);
  return run.rng.pick(pool).id;
}

export function randomRelic(run) {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id));
  return pool.length ? run.rng.pick(pool) : null;
}

export function grantRelic(run, relic) {
  if (!relic || hasRelic(run, relic.id)) return null;
  run.relics.push(relic.id);
  if (relic.id === 'iron-apron') { run.maxHp += 12; run.hp += 12; }
  return relic;
}

// ---------- combat ----------
export function spawnEnemy(run, id) {
  const base = ENEMY_BY_ID[id];
  const hpScale = 0.9 + run.spice * 0.1;
  const hp = Math.round(base.hp * hpScale * run.rng.next() * 0.12 + base.hp * hpScale * 0.94);
  return {
    id, name: base.name, art: base.art, hp, maxHp: hp, block: 0,
    might: 0, soggy: 0, cracked: hasRelic(run, 'salt-crystal') ? 1 : 0, simmer: 0,
    moves: base.moves, moveAt: run.rng.int(0, base.moves.length - 1), intent: null,
  };
}

export function intentOf(run, enemy) {
  const move = enemy.moves[enemy.moveAt % enemy.moves.length];
  const isHit = move.k === 'attack' || move.k === 'multi';
  const base = isHit ? Math.round((move.n || 0) * 0.82) : (move.n || 0);
  return { ...move, n: base + (isHit ? run.spice + enemy.might : 0) };
}

export function startCombat(run, node) {
  const act = ACTS[run.act - 1];
  let ids = [];
  if (node.type === 'boss') ids = [act.boss];
  else if (node.type === 'elite') ids = [act.elite];
  else {
    const pool = ENEMIES.filter((e) => e.act === run.act && !e.name.startsWith('ELITE') && !e.name.startsWith('BOSS') && !e.name.startsWith('FINAL'));
    // Gentle early, crowded late: Act I 1-2 foes, Act II mostly 2, Act III 2-3.
    const count = node.row <= 1 ? run.rng.int(1, 2)
      : run.act === 1 ? 2
      : run.act === 2 ? (node.row >= 4 && run.rng.chance(0.35) ? 3 : 2)
      : run.rng.int(2, 3);
    ids = Array.from({ length: count }, () => run.rng.pick(pool).id);
  }
  const combat = {
    nodeType: node.type, nodeId: node.id, turn: 0, energy: 3, energyBonusNext: 0,
    hand: [], drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    discardPile: [], exhaustPile: [], powers: [], cardsThisTurn: 0, firstAttackDone: false,
    hero: {
      block: hasRelic(run, 'wok-lid') ? 10 : 0,
      might: hasRelic(run, 'golden-ladle') ? 1 : 0,
      soggy: run.soggyNext, cracked: 0, simmer: 0,
    },
    enemies: ids.map((id) => spawnEnemy(run, id)),
    target: 0, over: false, won: false, hpAtStart: run.hp,
  };
  run.soggyNext = 0;
  run.combat = combat;
  run.screen = 'combat';
  startPlayerTurn(run, true);
  run.log = node.type === 'boss' ? `${combat.enemies[0].name} blocks the way!`
    : node.type === 'elite' ? 'An elite foe! Win a relic!'
    : 'Enemies approach! Read their intents, then play your hand.';
  return combat;
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = run.rng.shuffle(c.discardPile);
      c.discardPile = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

function powerTotal(c, kind) {
  return c.powers.filter((p) => p.kind === kind).reduce((s, p) => s + p.n, 0);
}

export function startPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  c.cardsThisTurn = 0;
  if (!first) c.hero.block = 0;
  if (c.hero.simmer > 0) {
    run.hp -= c.hero.simmer;
    c.hero.simmer = Math.max(0, c.hero.simmer - 1);
    checkHeroDeath(run);
  }
  const simmerAll = powerTotal(c, 'simmerAll');
  if (simmerAll) c.enemies.forEach((e) => { if (e.hp > 0) e.simmer += simmerAll; });
  c.hero.block += powerTotal(c, 'blockTurn');
  const banquet = powerTotal(c, 'banquet');
  if (banquet) { heal(run, banquet); c.hero.might += 1; }
  c.energy = 3 + powerTotal(c, 'energyTurn') + c.energyBonusNext
    + (first && hasRelic(run, 'star-anise') ? 1 : 0);
  c.energyBonusNext = 0;
  drawCards(run, 5 + powerTotal(c, 'drawTurn') + (first && hasRelic(run, 'chef-scarf') ? 1 : 0));
  c.enemies.forEach((e) => { e.intent = intentOf(run, e); });
}

function checkHeroDeath(run) {
  if (run.hp > 0) return false;
  if (hasRelic(run, 'phoenix-egg') && !run.phoenixUsed) {
    run.phoenixUsed = true;
    run.hp = 20;
    run.log = '🔥 The Phoenix Egg cracks — you rise at 20 HP!';
    return false;
  }
  run.hp = 0;
  if (run.combat) { run.combat.over = true; run.combat.won = false; }
  return true;
}

// Returns floater events [{who: 'hero'|enemyIndex, text, cls}] for the UI to animate.
export function damageEnemy(run, enemy, raw, fx, opts = {}) {
  let dmg = raw;
  if (!opts.ignoreStatuses) {
    dmg += run.combat.hero.might;
    if (run.combat.hero.soggy > 0) dmg = Math.floor(dmg * 0.75);
    if (enemy.cracked > 0) dmg = Math.floor(dmg * 1.5);
  }
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  run.stats.damageDealt += dealt;
  const idx = run.combat.enemies.indexOf(enemy);
  fx.push({ who: idx, text: blocked && !dealt ? `🛡️ ${blocked}` : `-${dealt}`, cls: blocked && !dealt ? 'blocked' : '' });
  if (enemy.hp <= 0 && !enemy.counted) {
    enemy.counted = true;
    run.stats.kills++;
    fx.push({ who: idx, text: '💥 KO!', cls: 'heal' });
  }
  return dealt;
}

export function cardCost(run, inst) {
  const card = CARD_BY_ID[inst.id];
  let cost = card.cost;
  if (card.type === 'power' && hasRelic(run, 'sun-spatula')) cost = Math.max(0, cost - 1);
  return cost;
}

export function playCard(run, handIndex) {
  const c = run.combat;
  const inst = c.hand[handIndex];
  if (!inst || c.over) return null;
  const card = CARD_BY_ID[inst.id];
  const cost = cardCost(run, inst);
  if (cost > c.energy) return null;
  const fx = [];
  c.energy -= cost;
  c.hand.splice(handIndex, 1);
  c.cardsThisTurn++;
  run.stats.cardsPlayed++;
  const f = cardFx(card, inst.up);
  const alive = c.enemies.filter((e) => e.hp > 0);
  const target = c.enemies[c.target]?.hp > 0 ? c.enemies[c.target] : alive[0];

  if (f.energy) c.energy += f.energy;
  if (f.retainEnergyNext) c.energyBonusNext += f.retainEnergyNext;
  if (f.block) { c.hero.block += f.block; fx.push({ who: 'hero', text: `🛡️ +${f.block}`, cls: 'blocked' }); }
  if (f.heal) { const got = heal(run, f.heal); fx.push({ who: 'hero', text: `♥ +${got}`, cls: 'heal' }); }
  if (f.might) { c.hero.might += f.might; fx.push({ who: 'hero', text: `💪 +${f.might}`, cls: 'heal' }); }
  if (f.gold) { gainGold(run, f.gold); fx.push({ who: 'hero', text: `🪙 +${f.gold}`, cls: 'heal' }); }
  if (f.selfDmg) { run.hp -= f.selfDmg; fx.push({ who: 'hero', text: `-${f.selfDmg}`, cls: 'hurt' }); }

  if (f.dmg) {
    const targets = f.aoe ? alive : (target ? [target] : []);
    const hits = f.hits || 1;
    let bonus = 0;
    if (!c.firstAttackDone && hasRelic(run, 'ember-pepper')) bonus = 6;
    if (hits > 1 && hasRelic(run, 'dragon-chopsticks')) bonus += 1;
    for (let h = 0; h < hits; h++) {
      for (const enemy of targets) {
        if (enemy.hp <= 0) continue;
        const wasAlive = enemy.hp > 0;
        damageEnemy(run, enemy, f.dmg + (h === 0 ? bonus : (hits > 1 && hasRelic(run, 'dragon-chopsticks') ? 1 : 0)), fx);
        if (wasAlive && enemy.hp <= 0 && f.goldOnKill) {
          gainGold(run, f.goldOnKill);
          fx.push({ who: 'hero', text: `🪙 +${f.goldOnKill}`, cls: 'heal' });
        }
      }
    }
    c.firstAttackDone = true;
    if (powerTotal(c, 'mightOnAttack') && card.type === 'attack') c.hero.might += powerTotal(c, 'mightOnAttack');
  }
  const statusTargets = f.aoe ? alive : (target ? [target] : []);
  for (const enemy of statusTargets) {
    if (f.weak) enemy.soggy += f.weak;
    if (f.cracked) enemy.cracked += f.cracked;
    if (f.simmer) enemy.simmer += f.simmer;
  }
  if (f.power) {
    c.powers.push({ kind: f.power, n: f.powerN, name: card.name, icon: card.icon });
    fx.push({ who: 'hero', text: `${card.icon} ${card.name}!`, cls: 'heal' });
  }
  if (f.draw) drawCards(run, f.draw);
  if (hasRelic(run, 'spice-wheel') && c.cardsThisTurn % 3 === 0) drawCards(run, 1);

  if (f.exhaust || card.type === 'power') c.exhaustPile.push(inst);
  else c.discardPile.push(inst);

  run.log = `${card.icon} ${card.name}${inst.up ? '+' : ''} played!`;
  if (checkHeroDeath(run)) return fx;
  if (c.enemies.every((e) => e.hp <= 0)) winCombat(run);
  return fx;
}

export function usePotion(run, index) {
  const id = run.potions[index];
  if (!id || !run.combat || run.combat.over) return null;
  const potion = POTIONS.find((p) => p.id === id);
  const fx = [];
  const f = potion.fx;
  if (f.heal) fx.push({ who: 'hero', text: `♥ +${heal(run, f.heal + (hasRelic(run, 'honey-jar') ? 8 : 0))}`, cls: 'heal' });
  if (f.block) { run.combat.hero.block += f.block; fx.push({ who: 'hero', text: `🛡️ +${f.block}`, cls: 'blocked' }); }
  if (f.energy) run.combat.energy += f.energy;
  if (f.draw) drawCards(run, f.draw);
  if (f.might) run.combat.hero.might += f.might;
  if (f.gold) gainGold(run, f.gold);
  if (f.dmgRandom) {
    const alive = run.combat.enemies.filter((e) => e.hp > 0);
    if (alive.length) damageEnemy(run, run.rng.pick(alive), f.dmgRandom, fx, { ignoreStatuses: true });
  }
  run.potions.splice(index, 1);
  run.log = `${potion.icon} ${potion.name} used!`;
  if (run.combat.enemies.every((e) => e.hp <= 0)) winCombat(run);
  return fx;
}

function winCombat(run) {
  const c = run.combat;
  c.over = true;
  c.won = true;
  if (c.nodeType === 'elite') run.stats.elites++;
  if (c.nodeType === 'boss') {
    run.stats.bosses++;
    run.bossHpLost = c.hpAtStart - run.hp;
  }
  heal(run, 3); // taste of victory
  if (hasRelic(run, 'bottomless-teapot')) heal(run, 3);
  const baseGold = c.nodeType === 'boss' ? run.rng.int(80, 110)
    : c.nodeType === 'elite' ? run.rng.int(45, 65) : run.rng.int(18, 34);
  const gold = Math.round(baseGold * (hasRelic(run, 'lucky-coin-purse') ? 1.25 : 1))
    + (hasRelic(run, 'feast-banner') && c.nodeType !== 'battle' ? 60 : 0);
  const boost = c.nodeType === 'boss' ? 0.35 : c.nodeType === 'elite' ? 0.2 : 0;
  c.reward = {
    gold,
    cards: [randomCardId(run, boost), randomCardId(run, boost), randomCardId(run, boost)],
    potion: run.rng.chance(0.4) && run.potions.length < 3 ? run.rng.pick(POTIONS).id : null,
    relic: c.nodeType === 'elite' || c.nodeType === 'boss' ? randomRelic(run) : null,
  };
  gainGold(run, gold);
  run.log = `Victory! +${gold} Gold`;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return [];
  const fx = [];
  c.discardPile.push(...c.hand);
  c.hand = [];
  if (hasRelic(run, 'turtle-shell-pot')) c.hero.block += 4;
  c.hero.soggy = Math.max(0, c.hero.soggy - 1);
  c.hero.cracked = Math.max(0, c.hero.cracked - 1);

  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.simmer > 0) {
      enemy.hp -= enemy.simmer;
      fx.push({ who: c.enemies.indexOf(enemy), text: `♨️ -${enemy.simmer}`, cls: 'hurt' });
      enemy.simmer = Math.max(0, enemy.simmer - 1);
      if (enemy.hp <= 0 && !enemy.counted) { enemy.counted = true; run.stats.kills++; }
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    const intent = enemy.intent || intentOf(run, enemy);
    if (intent.k === 'attack' || intent.k === 'multi') {
      const hits = intent.k === 'multi' ? intent.hits : 1;
      for (let h = 0; h < hits; h++) {
        let dmg = intent.n;
        if (enemy.soggy > 0) dmg = Math.floor(dmg * 0.75);
        if (c.hero.cracked > 0) dmg = Math.floor(dmg * 1.5);
        const blocked = Math.min(c.hero.block, dmg);
        c.hero.block -= blocked;
        const dealt = dmg - blocked;
        run.hp -= dealt;
        fx.push({ who: 'hero', text: dealt ? `-${dealt}` : `🛡️ ${blocked}`, cls: dealt ? 'hurt' : 'blocked' });
        if (checkHeroDeath(run)) return fx;
      }
    } else if (intent.k === 'defend') {
      enemy.block += intent.n;
      fx.push({ who: c.enemies.indexOf(enemy), text: `🛡️ +${intent.n}`, cls: 'blocked' });
    } else if (intent.k === 'buff') {
      enemy.might += intent.n;
      fx.push({ who: c.enemies.indexOf(enemy), text: `💪 +${intent.n}`, cls: 'heal' });
    } else if (intent.k === 'debuff') {
      c.hero.soggy += intent.n;
      fx.push({ who: 'hero', text: `💧 Soggy ${intent.n}`, cls: 'hurt' });
    } else if (intent.k === 'simmer') {
      c.hero.simmer += intent.n;
      fx.push({ who: 'hero', text: `♨️ Simmer ${intent.n}`, cls: 'hurt' });
    }
    enemy.moveAt++;
    enemy.soggy = Math.max(0, enemy.soggy - 1);
    enemy.cracked = Math.max(0, enemy.cracked - 1);
  }
  if (c.enemies.every((e) => e.hp <= 0)) { winCombat(run); return fx; }
  startPlayerTurn(run);
  run.log = `Turn ${c.turn} — your move, chef!`;
  return fx;
}

// ---------- rooms: shop, event, rest, treasure ----------
export function shopStock(run) {
  const discount = hasRelic(run, 'market-bell') ? 0.8 : 1;
  const price = (base) => Math.round(base * discount);
  const cardPrice = { common: 48, uncommon: 78, rare: 145 };
  return {
    cards: Array.from({ length: 5 }, () => {
      const id = randomCardId(run, 0.08);
      return { id, price: price(cardPrice[CARD_BY_ID[id].rarity] + run.rng.int(-6, 10)), sold: false };
    }),
    relics: [randomRelic(run), randomRelic(run)].filter(Boolean)
      .map((r) => ({ id: r.id, price: price(155), sold: false })),
    potions: [run.rng.pick(POTIONS), run.rng.pick(POTIONS)]
      .map((p) => ({ id: p.id, price: price(50), sold: false })),
    removePrice: price(run.removeCost),
  };
}

export function applyEventChoice(run, event, choice) {
  const f = choice.fx;
  const notes = [];
  if (f.gold) { gainGold(run, f.gold); notes.push(`${f.gold > 0 ? '+' : ''}${f.gold} Gold`); }
  if (f.heal) notes.push(`healed ${heal(run, f.heal)} HP`);
  if (f.dmg) { run.hp -= f.dmg; notes.push(`took ${f.dmg} damage`); }
  if (f.maxHp) { run.maxHp += f.maxHp; if (f.maxHp > 0) run.hp += f.maxHp; notes.push(`${f.maxHp > 0 ? '+' : ''}${f.maxHp} Max HP`); }
  if (f.potion) for (let i = 0; i < f.potion; i++) {
    if (run.potions.length < 3) { run.potions.push(run.rng.pick(POTIONS).id); notes.push('gained a potion'); }
  }
  if (f.relic) { const r = grantRelic(run, randomRelic(run)); if (r) notes.push(`gained relic ${r.icon} ${r.name}`); }
  if (f.rareCard || f.uncommonCard) {
    const pool = CARDS.filter((c) => c.rarity === (f.rareCard ? 'rare' : 'uncommon'));
    const card = run.rng.pick(pool);
    run.deck.push({ id: card.id, up: false });
    notes.push(`added ${card.icon} ${card.name} to your deck`);
  }
  if (f.upgradeRandom) {
    const candidates = run.deck.filter((c) => !c.up);
    if (candidates.length) {
      const card = run.rng.pick(candidates);
      card.up = true;
      notes.push(`upgraded ${CARD_BY_ID[card.id].name}+`);
    }
  }
  if (f.removeRandom && run.deck.length > 5) {
    const [gone] = run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
    notes.push(`removed ${CARD_BY_ID[gone.id].name} from your deck`);
  }
  if (f.soggyNext) { run.soggyNext += f.soggyNext; notes.push('Soggy next fight'); }
  checkHeroDeath(run);
  return notes.length ? `You ${notes.join(', ')}.` : 'Nothing happens. The market hums on.';
}

export function pickEvent(run) {
  return run.rng.pick(EVENTS);
}

export function completeNode(run, node) {
  node.done = true;
  run.atNode = node.id;
  run.stats.floors++;
  if (node.type === 'boss' && run.act < 3) {
    run.act++;
    heal(run, Math.round(run.maxHp * 0.35));
    run.available = run.maps[run.act - 1].filter((n) => n.row === 0).map((n) => n.id);
    run.log = `Act ${run.act} — ${ACTS[run.act - 1].name}! You feast and heal 35%.`;
  } else {
    run.available = [...node.next];
  }
}
