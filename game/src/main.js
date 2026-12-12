// Boot, input, screen flow and deterministic screenshot states (?shot=cover|combat|map|shop&seed=…).
import {
  newRun, startCombat, playCard, endTurn, usePotion, shopStock, pickEvent, applyEventChoice,
  completeNode, nodeById, gainGold, heal, grantRelic, randomRelic, intentOf, spawnEnemy,
} from './engine.js';
import { CARD_BY_ID } from './data-cards.js';
import { RELIC_BY_ID, POTION_BY_ID, MEDALS } from './data-world.js';
import { sceneArt } from './art.js';
import {
  coverHtml, mapHtml, combatHtml, rewardHtml, shopHtml, eventHtml, restHtml,
  treasureHtml, summaryHtml, overlayHtml, topbarHtml, enemyPositions,
} from './render.js';
import { initAudio, setMuted, muted, sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const stage = document.getElementById('stage');
const sceneEl = document.getElementById('scene');
const appEl = document.getElementById('app');
const fxEl = document.getElementById('fx');
const overlayEl = document.getElementById('overlay');

const ui = {
  seed: params.get('seed') || 'DAWN-42',
  spice: 0, overlay: null, muted: false, toast: null, shot: params.get('shot'),
};
let run = newRun(ui.seed, ui.spice);
let screen = 'cover'; // cover | map | combat | reward | shop | event | rest | treasure | summary
let room = null;      // current node being resolved
let stock = null;
let event = null;
let eventResult = null;
let restDone = null;
let treasure = null;
let summaryWon = false;
let newMedals = [];

function loadMedals() {
  try { return JSON.parse(localStorage.getItem('noodle-knight-medals') || '[]'); } catch { return []; }
}
function saveMedals(list) {
  try { localStorage.setItem('noodle-knight-medals', JSON.stringify(list)); } catch { /* private mode */ }
}

function checkMedals() {
  const got = loadMedals();
  const earn = (id, cond) => {
    if (cond && !got.includes(id)) {
      got.push(id);
      const medal = MEDALS.find((m) => m.id === id);
      newMedals.push(medal);
      toast(`🏅 Medal earned: ${medal.icon} ${medal.name}!`);
    }
  };
  earn('elite-slayer', run.stats.elites >= 3);
  earn('rich', run.maxGoldHeld >= 300);
  earn('big-deck', run.deck.length >= 25);
  earn('first-win', summaryWon && screen === 'summary');
  earn('spicy', summaryWon && run.spice >= 3 && screen === 'summary');
  earn('flawless-boss', run.stats.bosses > 0 && run.bossHpLost <= 0);
  saveMedals(got);
}

function toast(text) {
  ui.toast = text;
  render();
  setTimeout(() => { if (ui.toast === text) { ui.toast = null; render(); } }, 3400);
}

function render() {
  sceneEl.innerHTML = sceneArt(run.act, screen === 'map' ? 'map' : 'arena');
  let body = '';
  if (screen === 'cover') body = coverHtml(run, ui, loadMedals());
  else if (screen === 'map') body = topbarHtml(run, ui) + mapHtml(run);
  else if (screen === 'combat') body = topbarHtml(run, ui) + combatHtml(run);
  else if (screen === 'reward') body = topbarHtml(run, ui) + rewardHtml(run);
  else if (screen === 'shop') body = topbarHtml(run, ui) + shopHtml(run, stock);
  else if (screen === 'event') body = topbarHtml(run, ui) + eventHtml(run, event, eventResult);
  else if (screen === 'rest') body = topbarHtml(run, ui) + restHtml(run, restDone);
  else if (screen === 'treasure') body = topbarHtml(run, ui) + treasureHtml(run, treasure.relic, treasure.gold);
  else if (screen === 'summary') body = summaryHtml(run, summaryWon, newMedals);
  appEl.innerHTML = body + (ui.toast ? `<div class="toast">${ui.toast}</div>` : '');
  overlayEl.innerHTML = overlayHtml(run, ui);
  overlayEl.className = ui.overlay ? 'on' : '';
}

function floaters(fx) {
  if (!fx) return;
  const positions = run.combat ? enemyPositions(run.combat.enemies.length) : [];
  const seen = {};
  fx.forEach((f, i) => {
    const el = document.createElement('div');
    el.className = `floatnum ${f.cls || ''}${ui.shot ? ' still' : ''}`;
    el.textContent = f.text;
    // centre the payoff number on the fighter it belongs to (CSS translateX(-50%))
    const pos = positions[f.who];
    const base = f.who === 'hero' ? { x: 200, y: 318 }
      : { x: pos ? pos.x + (pos.size + 34) / 2 : 860, y: 292 };
    const stack = seen[f.who] = (seen[f.who] || 0) + 1;
    el.style.left = `${base.x}px`;
    el.style.top = `${base.y - (stack - 1) * 52}px`;
    el.style.animationDelay = `${i * 0.13}s`;
    fxEl.appendChild(el);
    if (!ui.shot) setTimeout(() => el.remove(), 1700 + i * 130);
  });
}

// Combat motion: the hero lunges when a card is played, hit enemies shake,
// and on End Turn each living enemy lunges left while a hurt hero shakes.
// Shot mode stays perfectly still so screenshots remain deterministic.
function pulse(el, cls, delay = 0) {
  if (!el || ui.shot) return;
  setTimeout(() => {
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 460);
  }, delay);
}

function animateCombat(fx, kind) {
  if (ui.shot || !run.combat) return;
  const hero = document.getElementById('hero-fighter');
  if (kind === 'card') pulse(hero, 'lunge');
  if (kind === 'enemy-turn') {
    run.combat.enemies.forEach((enemy, i) => {
      if (enemy.hp > 0) pulse(document.getElementById(`enemy-fighter-${i}`), 'lunge-left', i * 140);
    });
  }
  (fx || []).forEach((f) => {
    if (f.who === 'hero') {
      if (f.cls === 'hurt') pulse(hero, 'shake', kind === 'enemy-turn' ? 160 : 0);
    } else if (/^-|KO/.test(f.text)) {
      pulse(document.getElementById(`enemy-fighter-${f.who}`), 'shake', 70);
    }
  });
}

function startRun(seed, spice) {
  run = newRun(seed, spice);
  room = null; stock = null; event = null; eventResult = null; restDone = null;
  summaryWon = false; newMedals = [];
  screen = 'map';
  sfx.turn();
  render();
}

function enterNode(node) {
  room = node;
  eventResult = null; restDone = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node);
    screen = 'combat';
  } else if (node.type === 'shop') {
    stock = shopStock(run);
    screen = 'shop';
    run.log = "Mama Mochi's stall — spend that gold!";
  } else if (node.type === 'event') {
    event = pickEvent(run);
    screen = 'event';
  } else if (node.type === 'rest') {
    screen = 'rest';
  } else if (node.type === 'treasure') {
    const gold = run.rng.int(35, 60);
    gainGold(run, gold);
    treasure = { gold, relic: grantRelic(run, randomRelic(run)) };
    screen = 'treasure';
    sfx.coin();
  }
  checkMedals();
  render();
}

function leaveRoom() {
  const node = room;
  room = null;
  completeNode(run, node);
  if (node.type === 'boss' && node.act === 3) {
    summaryWon = true;
    screen = 'summary';
    sfx.win();
  } else {
    screen = 'map';
  }
  checkMedals();
  render();
}

function afterCombatFx(fx, kind = 'card') {
  floaters(fx);
  render();
  animateCombat(fx, kind);
  if (run.combat.over && run.combat.won) {
    sfx.win();
    setTimeout(() => {
      const reward = run.combat.reward;
      if (reward.relic) grantRelic(run, reward.relic);
      if (reward.potion && run.potions.length < 3) run.potions.push(reward.potion);
      screen = 'reward';
      checkMedals();
      render();
    }, ui.shot ? 0 : 1050);
  } else if (run.combat.over && !run.combat.won) {
    sfx.lose();
    setTimeout(() => {
      summaryWon = false;
      screen = 'summary';
      checkMedals();
      render();
    }, ui.shot ? 0 : 1200);
  }
}

const actions = {
  start() {
    const input = document.getElementById('seed-input');
    ui.seed = (input?.value || ui.seed).trim() || 'DAWN-42';
    startRun(ui.seed, ui.spice);
  },
  'random-seed'() {
    const words = ['RAMEN', 'MISO', 'CHILI', 'DUMPLING', 'WOK', 'BROTH', 'GINGER', 'MOCHI'];
    ui.seed = `${words[Math.floor(Math.random() * words.length)]}-${Math.floor(Math.random() * 900 + 100)}`;
    sfx.select();
    render();
  },
  spice(el) { ui.spice = Number(el.dataset.index); sfx.select(); render(); },
  again() { screen = 'cover'; ui.overlay = null; render(); },
  'retry-seed'() { startRun(run.seed, run.spice); },
  node(el) {
    const node = nodeById(run, el.dataset.id);
    if (node && run.available.includes(node.id)) { sfx.select(); enterNode(node); }
  },
  card(el) {
    const fx = playCard(run, Number(el.dataset.index));
    if (fx) { sfx.card(); setTimeout(() => sfx.hit(), 90); afterCombatFx(fx); }
    else toast('⚡ Not enough Energy for that card!');
  },
  target(el) {
    const i = Number(el.dataset.index);
    if (run.combat.enemies[i]?.hp > 0) { run.combat.target = i; sfx.select(); render(); }
  },
  'end-turn'() {
    if (screen !== 'combat') return;
    sfx.turn();
    const fx = endTurn(run);
    if (fx.some((f) => f.who === 'hero' && f.cls === 'hurt')) sfx.hurt();
    afterCombatFx(fx, 'enemy-turn');
  },
  potion(el) {
    const fx = usePotion(run, Number(el.dataset.index));
    if (fx) { sfx.heal(); afterCombatFx(fx); }
  },
  'reward-card'(el) {
    const id = run.combat.reward.cards[Number(el.dataset.index)];
    run.deck.push({ id, up: false });
    toast(`🃏 ${CARD_BY_ID[id].name} added to your deck!`);
    sfx.power();
    leaveRoom();
  },
  'reward-skip'() { sfx.select(); leaveRoom(); },
  'buy-card'(el) {
    const item = stock.cards[Number(el.dataset.index)];
    if (!item.sold && run.gold >= item.price) {
      gainGold(run, -item.price);
      item.sold = true;
      run.deck.push({ id: item.id, up: false });
      sfx.coin();
      toast(`🃏 Bought ${CARD_BY_ID[item.id].name}!`);
      checkMedals();
    }
    render();
  },
  'buy-relic'(el) {
    const item = stock.relics[Number(el.dataset.index)];
    if (!item.sold && run.gold >= item.price) {
      gainGold(run, -item.price);
      item.sold = true;
      grantRelic(run, RELIC_BY_ID[item.id]);
      sfx.power();
      toast(`💎 Relic gained: ${RELIC_BY_ID[item.id].name}!`);
    }
    render();
  },
  'buy-potion'(el) {
    const item = stock.potions[Number(el.dataset.index)];
    if (!item.sold && run.gold >= item.price && run.potions.length < 3) {
      gainGold(run, -item.price);
      item.sold = true;
      run.potions.push(item.id);
      sfx.coin();
      toast(`${POTION_BY_ID[item.id].icon} Bought ${POTION_BY_ID[item.id].name}!`);
    }
    render();
  },
  'remove-open'() { ui.overlay = 'remove'; render(); },
  'remove-pick'(el) {
    const [gone] = run.deck.splice(Number(el.dataset.index), 1);
    gainGold(run, -stock.removePrice);
    run.removeCost += 25;
    stock.removePrice = Math.round(run.removeCost * (run.relics.includes('market-bell') ? 0.8 : 1));
    ui.overlay = null;
    sfx.coin();
    toast(`✂️ Removed ${CARD_BY_ID[gone.id].name} from your deck.`);
    render();
  },
  'event-choice'(el) {
    const choice = event.choices[Number(el.dataset.index)];
    eventResult = applyEventChoice(run, event, choice);
    sfx.coin();
    if (run.hp <= 0) {
      summaryWon = false;
      screen = 'summary';
      sfx.lose();
    }
    checkMedals();
    render();
  },
  'rest-heal'() {
    const amount = Math.round(run.maxHp * 0.3) + (run.relics.includes('moon-mortar') ? 15 : 0);
    restDone = `🍲 You feast by the fire and heal ${heal(run, amount)} HP. Now ${run.hp}/${run.maxHp}.`;
    sfx.heal();
    render();
  },
  'rest-upgrade'() { ui.overlay = 'upgrade'; render(); },
  'upgrade-pick'(el) {
    const inst = run.deck[Number(el.dataset.index)];
    inst.up = true;
    ui.overlay = null;
    restDone = `🔨 ${CARD_BY_ID[inst.id].name}+ — sharper, hotter, better.`;
    sfx.power();
    render();
  },
  'leave-room'() { sfx.select(); leaveRoom(); },
  deck() { ui.overlay = 'deck'; render(); },
  help() { ui.overlay = 'help'; render(); },
  pause() { ui.overlay = 'pause'; render(); },
  'close-overlay'() { ui.overlay = null; render(); },
  mute() { ui.muted = setMuted(!muted); render(); },
};

document.addEventListener('click', (e) => {
  initAudio();
  const el = e.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) actions[el.dataset.action](el);
});

document.addEventListener('keydown', (e) => {
  initAudio();
  const key = e.key.toLowerCase();
  if (key === 'escape') {
    ui.overlay = ui.overlay ? null : (screen === 'cover' ? null : 'pause');
    render();
    return;
  }
  if (ui.overlay) return;
  if (key === 'm') actions.mute();
  else if (key === 'h') actions.help();
  else if (key === 'd' && screen !== 'cover') actions.deck();
  else if (screen === 'combat' && (key === 'e' || key === 'enter')) actions['end-turn']();
  else if (screen === 'combat' && /^[1-9]$/.test(key)) {
    const index = Number(key) - 1;
    if (run.combat.hand[index]) actions.card({ dataset: { index } });
  } else if (screen === 'cover' && key === 'enter') actions.start();
});

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

// ---------- deterministic screenshot states (real game states, staged rich) ----------
function stageShot(kind) {
  ui.spice = 2;
  run = newRun(ui.seed, 2);
  if (kind === 'cover') { screen = 'cover'; render(); return; }
  // a mid-run knight: Act II, battered, rich, relic-laden
  run.act = 2;
  run.hp = 54; run.maxHp = 84; run.gold = 187;
  ['golden-ladle', 'wok-lid', 'ember-pepper', 'chef-scarf', 'dragon-chopsticks', 'star-anise']
    .forEach((id) => grantRelic(run, RELIC_BY_ID[id]));
  run.potions = ['fire-tonic', 'swift-tea'];
  run.deck.push(
    { id: 'dragon-breath-soup', up: true }, { id: 'flame-wok-toss', up: false },
    { id: 'secret-ingredient', up: false }, { id: 'meteor-meatball', up: false },
    { id: 'grand-banquet', up: true }, { id: 'knife-dance', up: true },
  );
  if (kind === 'map') {
    run.maps[0].forEach((n) => { if (n.col === 1 || n.type === 'boss' || n.row === 5) n.done = true; });
    const path = [0, 1, 2].map((row) => run.maps[1].find((n) => n.row === row && n.col === 1));
    path.forEach((n) => { n.done = true; });
    run.atNode = path[2].id;
    const sibling = run.maps[1].find((n) => n.row === 3 && !path[2].next.includes(n.id));
    run.available = [...path[2].next, ...(sibling ? [sibling.id] : [])];
    run.stats.floors = 10;
    run.log = 'Act II · Chili Volcano — floor 4 of 7.';
    screen = 'map';
    render();
    return;
  }
  if (kind === 'shop') {
    run.gold = 342;
    stock = shopStock(run);
    stock.cards = ['dragon-breath-soup', 'thousand-cuts', 'golden-broth', 'volcano-curry', 'time-to-plate']
      .map((id) => ({ id, price: { rare: 145, uncommon: 78, common: 48 }[CARD_BY_ID[id].rarity], sold: false }));
    stock.relics = ['phoenix-egg', 'spice-wheel'].map((id) => ({ id, price: 155, sold: false }));
    stock.potions = ['rage-ramen', 'golden-elixir'].map((id) => ({ id, price: 50, sold: false }));
    room = run.maps[1].find((n) => n.type === 'shop') || run.maps[1][0];
    screen = 'shop';
    render();
    return;
  }
  // combat: three Act II foes, full hand, payoff numbers in the air
  const node = run.maps[1].find((n) => n.row === 4 && n.type === 'battle') || run.maps[1].find((n) => n.row === 4);
  room = node;
  startCombat(run, { ...node, type: 'battle', row: 4 });
  const c = run.combat;
  const foeIds = ['magma-meatball', 'pepper-knight', 'smoke-serpent'];
  c.enemies = foeIds.map((id, i) => {
    const fresh = spawnEnemy(run, id);
    fresh.hp = [38, 47, 29][i];
    fresh.moveAt = [0, 0, 1][i]; // attack 14 · defend 16 · multi 5x3
    fresh.intent = intentOf(run, fresh);
    return fresh;
  });
  c.enemies[1].cracked = 2;
  c.enemies[2].simmer = 4;
  c.turn = 4;
  c.energy = 3;
  c.hero = { block: 12, might: 2, soggy: 0, cracked: 0, simmer: 0 };
  c.hand = [
    { id: 'flame-wok-toss', up: false }, { id: 'broth-shield', up: true },
    { id: 'dragon-breath-soup', up: true }, { id: 'secret-ingredient', up: false },
    { id: 'chop-chop', up: true },
  ];
  c.drawPile = Array.from({ length: 14 }, () => ({ id: 'ladle-swing', up: false }));
  c.discardPile = Array.from({ length: 6 }, () => ({ id: 'broth-shield', up: false }));
  c.exhaustPile = Array.from({ length: 2 }, () => ({ id: 'taste-test', up: false }));
  c.powers = [{ kind: 'simmerAll', n: 2, name: 'Simmering Pot', icon: '🍯' }];
  c.target = 1;
  run.log = '🔥 Dragon Breath Soup+ is ready — 21 damage to ALL!';
  screen = 'combat';
  render();
  floaters([
    { who: 0, text: '-18', cls: '' }, { who: 1, text: '💥 CRACKED!', cls: '' },
    { who: 'hero', text: '🛡️ +12', cls: 'blocked' }, { who: 2, text: '♨️ -4', cls: 'hurt' },
  ]);
}

if (ui.shot) stageShot(ui.shot);
else render();
