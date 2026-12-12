// Screen rendering: cover, branching map, combat, reward, shop, event, rest, treasure, summary.
// Pure HTML-string builders; main.js owns state and input via data-action attributes.
import { CARDS, CARD_BY_ID, cardFx } from './data-cards.js';
import { ENEMIES, ACTS, RELICS, RELIC_BY_ID, POTION_BY_ID, MEDALS, EVENTS } from './data-world.js';
import { NODE_META, cardCost } from './engine.js';
import { heroArt, enemyArt, sceneArt } from './art.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Upgraded cards must show their real (stronger) numbers, in green, not the base text.
// The text is generated from the same fx table the engine resolves, so it cannot drift.
export function upgradedText(card) {
  const f = cardFx(card, true);
  const n = (v) => `<b class="upnum">${v}</b>`;
  const parts = [];
  if (f.power) {
    const powerText = {
      simmerAll: `At the start of your turn, apply ${n(f.powerN)} Simmer to ALL.`,
      blockTurn: `At the start of your turn, gain ${n(f.powerN)} Block.`,
      mightOnAttack: `Whenever you play an Attack, gain ${n(f.powerN)} Might.`,
      drawTurn: `At the start of your turn, draw ${n(f.powerN)} extra card.`,
      energyTurn: `At the start of your turn, gain ${n(f.powerN)} Energy.`,
      banquet: `At the start of your turn, heal ${n(f.powerN)} and gain ${n(1)} Might.`,
    }[f.power];
    if (powerText) parts.push(powerText);
  }
  if (f.dmg) {
    parts.push(`Deal ${n(f.dmg)} damage${f.hits ? ` ${n(f.hits)} times` : ''}${f.aoe ? ' to ALL' : ''}.`);
  }
  if (f.block) parts.push(`Gain ${n(f.block)} Block.`);
  if (f.weak) parts.push(`Apply ${n(f.weak)} Soggy${f.aoe ? ' to ALL' : ''}.`);
  if (f.cracked) parts.push(`Apply ${n(f.cracked)} Cracked${f.aoe ? ' to ALL' : ''}.`);
  if (f.simmer) parts.push(`Apply ${n(f.simmer)} Simmer${f.aoe ? ' to ALL' : ''}.`);
  if (f.might) parts.push(`Gain ${n(f.might)} Might.`);
  if (f.draw) parts.push(`Draw ${n(f.draw)} card${f.draw > 1 ? 's' : ''}.`);
  if (f.energy) parts.push(`Gain ${n(f.energy)} Energy.`);
  if (f.retainEnergyNext) parts.push(`Gain ${n(f.retainEnergyNext)} Energy next turn.`);
  if (f.heal) parts.push(`Heal ${n(f.heal)} HP.`);
  if (f.gold) parts.push(`Gain ${n(f.gold)} Gold.`);
  if (f.goldOnKill) parts.push(`If it kills, gain ${n(f.goldOnKill)} Gold.`);
  if (f.selfDmg) parts.push(`Take ${n(f.selfDmg)} damage.`);
  if (f.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function cardHtml(inst, opts = {}) {
  const card = CARD_BY_ID[inst.id];
  const cost = opts.cost ?? card.cost;
  const classes = ['card', card.type, card.rarity, inst.up ? 'upgraded' : '', opts.mini ? 'mini' : '',
    opts.static ? 'static' : '', opts.unafford ? 'unafford' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-index="${opts.index ?? ''}" data-id="${card.id}"` : '';
  return `<div class="${classes}"${style}${action} title="${esc(card.name)}${inst.up ? '+' : ''}">
    <div class="cost">${cost}</div>
    <div class="cname">${esc(card.name)}${inst.up ? '+' : ''}</div>
    <div class="cart">${card.icon}</div>
    <div class="ctype">${card.type.toUpperCase()} · ${card.rarity.toUpperCase()}${inst.up ? ' ★' : ''}</div>
    <div class="ctext">${inst.up ? upgradedText(card) : card.text}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
  </div>`;
}

export function topbarHtml(run, ui) {
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic" title="${esc(r.name)} — ${esc(r.desc)}">${r.icon}</div>`;
  }).join('');
  const potions = [0, 1, 2].map((i) => {
    const p = run.potions[i] ? POTION_BY_ID[run.potions[i]] : null;
    return `<button class="potion" data-action="potion" data-index="${i}" ${p && run.screen === 'combat' ? '' : 'disabled'}
      title="${p ? `${esc(p.name)} — ${esc(p.desc)} (click in combat to drink)` : 'Empty potion slot'}">${p ? p.icon : '·'}</button>`;
  }).join('');
  return `<div class="topbar">
    <div class="logo">🍜 NOODLE KNIGHT</div>
    <div class="pill hpwrap"><span>♥</span><div class="hpbar" style="flex:1">
      <div class="hpfill" style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></div>
      <div class="hptext">${run.hp} / ${run.maxHp} HP</div></div></div>
    <div class="pill">🪙 ${run.gold} <small>GOLD</small></div>
    <button class="pill" data-action="deck" title="View your deck (D)">🃏 ${run.deck.length} <small>DECK</small></button>
    <div class="pill">${ACTS[run.act - 1].tag.split('·')[0].trim()}</div>
    <div class="pill">🌶️ <small>SPICE</small> ${run.spice}</div>
    <div class="potionrow">${potions}</div>
    <div class="relicrow">${relics}</div>
    <button class="iconbtn" data-action="help" title="Help (H)">?</button>
    <button class="iconbtn" data-action="mute" title="Mute (M)">${ui.muted ? '🔇' : '🔊'}</button>
    <button class="iconbtn" data-action="pause" title="Pause (Esc)">⏸️</button>
  </div>`;
}

export function coverHtml(run, ui, medalsGot) {
  const showcase = ['dragon-breath-soup', 'meteor-meatball', 'grand-banquet', 'flame-wok-toss', 'golden-dumpling']
    .map((id, i) => cardHtml({ id, up: i === 2 }, {
      static: true, style: `transform:rotate(${(i - 2) * 7}deg) translateY(${Math.abs(i - 2) * 16}px)`,
    })).join('');
  const foes = [['chili-imp', 168], ['boss-banquet-maw', 228], ['grumpy-dumpling', 150]]
    .map(([id, size]) => {
      const art = ENEMIES.find((e) => e.id === id).art;
      return `<div class="foe bob" style="animation-delay:${size % 7 / 10}s">${enemyArt(art, size)}</div>`;
    }).join('');
  const medals = MEDALS.map((m) => `<div class="${medalsGot.includes(m.id) ? 'got' : ''}">${m.icon} ${m.name} — ${m.desc}</div>`).join('');
  return `
  <div class="medals"><h3>🏅 MEDALS ${medalsGot.length}/${MEDALS.length}</h3>${medals}</div>
  <div class="cover-title"><h1>NOODLE <span class="gold">KNIGHT</span></h1>
    <p>— DECK OF THE DAWN MARKET —</p>
    <div class="cover-tag">🍜 STIR · SIMMER · SLAY 🍜</div></div>
  <div class="cover-chips">
    <span class="chip">🃏 ${CARDS.length} cards</span><span class="chip">👹 ${ENEMIES.length} foes incl. 3 bosses</span>
    <span class="chip">🗺️ 3 acts · 21 branching floors</span><span class="chip">💎 ${RELICS.length} relics</span>
    <span class="chip">🎭 ${EVENTS.length} events</span><span class="chip">🌶️ Spice 0–5</span>
  </div>
  <div class="cover-steam bob" style="left:330px;bottom:392px">♨️</div>
  <div class="cover-steam bob" style="left:392px;bottom:348px;animation-delay:.7s;font-size:26px">💨</div>
  <div class="cover-steam bob" style="right:322px;bottom:430px;animation-delay:.4s">♨️</div>
  <div class="cover-steam bob" style="right:120px;bottom:452px;animation-delay:1.1s;font-size:26px">💨</div>
  <div class="cover-hero bob">${heroArt(330)}</div>
  <div class="cover-foes">${foes}</div>
  <div class="cover-hand">${showcase}</div>
  <div class="cover-menu">
    <button class="bigbtn" data-action="start">▶ START THE RUN</button>
    <div class="seedrow">
      <span class="chip">🎲 Seed</span>
      <input id="seed-input" value="${esc(ui.seed)}" maxlength="24" aria-label="Run seed">
      <button class="smallbtn" data-action="random-seed">🎲 Random</button>
      <button class="smallbtn" data-action="help">❓ How to play</button>
    </div>
    <div class="spice">🌶️ SPICE LEVEL
      ${[0, 1, 2, 3, 4, 5].map((n) => `<button data-action="spice" data-index="${n}" class="${ui.spice === n ? 'on' : ''}">${n}</button>`).join('')}
      <span>${['gentle broth', 'a tingle', 'warm', 'sweating', 'dragon breath', 'VOLCANO'][ui.spice]}</span>
    </div>
  </div>`;
}

export function mapNodePos(node) {
  const centers = [225, 640, 1055];
  const x = centers[node.act - 1] + (node.col - (node.width - 1) / 2) * 88;
  const y = 548 - node.row * 67;
  return { x, y };
}

export function mapHtml(run) {
  const all = run.maps.flat();
  const byId = Object.fromEntries(all.map((n) => [n.id, n]));
  const edges = all.flatMap((node) => node.next.map((nextId) => {
    const a = mapNodePos(node);
    const b = mapNodePos(byId[nextId]);
    const traveled = node.done && (byId[nextId].done || run.available.includes(nextId));
    const live = run.available.includes(nextId) && (node.done || run.atNode === node.id);
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
      stroke="${traveled || live ? '#ffcf3f' : 'rgba(94,58,20,.55)'}" stroke-width="${traveled || live ? 7 : 4}"
      stroke-dasharray="${traveled || live ? '0' : '9 8'}" stroke-linecap="round"/>`;
  })).join('');
  const nodes = all.map((node) => {
    const { x, y } = mapNodePos(node);
    const avail = run.available.includes(node.id);
    const state = node.done ? 'done' : avail ? 'avail' : 'locked';
    const era = node.act > run.act ? ' future' : node.act < run.act ? ' past' : '';
    return `<button class="node ${node.type} ${state}${era}" style="left:${x}px;top:${y}px"
      ${avail ? `data-action="node" data-id="${node.id}"` : 'disabled'}
      title="Act ${node.act} · Floor ${node.row + 1} · ${NODE_META[node.type].label}">
      ${node.done ? '✔️' : NODE_META[node.type].icon}</button>`;
  }).join('');
  const banners = ACTS.map((act, i) => {
    const state = act.n < run.act ? '✔️ CLEARED' : act.n === run.act ? '▶ YOU ARE HERE' : '🔒 AHEAD';
    return `<div class="actbanner" style="left:${[225, 640, 1055][i]}px">
      <span class="tag" style="background:${act.color}">${act.tag}</span>
      <div class="sub">${state} · boss at the top 👹</div></div>`;
  }).join('');
  const heroNode = run.atNode ? byId[run.atNode] : null;
  const heroPos = heroNode ? mapNodePos(heroNode) : { x: 225, y: 664 };
  const legend = Object.values(NODE_META).map((m) => `<span class="chip">${m.icon} ${m.label}</span>`).join(' ');
  return `<div class="mapwrap">
    <svg width="1280" height="664" style="position:absolute;inset:0">${edges}</svg>
    ${banners}${nodes}
    <div class="maphero" style="left:${heroPos.x + 38}px;top:${heroPos.y}px">${heroArt(74)}</div>
    <div class="mapfoot">
      <div style="font-weight:900;font-size:18px;color:#fff7e6;margin-bottom:7px">
        🗺️ ${esc(run.log)} <span style="color:#ffd75e">Glowing rooms are open — pick your road!</span></div>
      ${legend}
    </div>
  </div>`;
}

function intentLabel(intent) {
  if (!intent) return '';
  switch (intent.k) {
    case 'attack': return { cls: '', text: `⚔️ ${intent.n}` };
    case 'multi': return { cls: '', text: `⚔️ ${intent.n}×${intent.hits}` };
    case 'defend': return { cls: 'defend', text: `🛡️ ${intent.n}` };
    case 'buff': return { cls: 'buff', text: `💪 +${intent.n} Might` };
    case 'debuff': return { cls: 'debuff', text: `💧 Soggy ${intent.n}` };
    case 'simmer': return { cls: 'debuff', text: `♨️ Simmer ${intent.n}` };
    default: return { cls: '', text: intent.k };
  }
}

function statusChips(s, isHero) {
  const chips = [];
  if (s.might) chips.push(`<span class="status good">💪 Might ${s.might}</span>`);
  if (s.soggy) chips.push(`<span class="status bad">💧 Soggy ${s.soggy}</span>`);
  if (s.cracked) chips.push(`<span class="status bad">💥 Cracked ${s.cracked}</span>`);
  if (s.simmer) chips.push(`<span class="status bad">♨️ Simmer ${s.simmer}</span>`);
  if (isHero && s.block) chips.push(`<span class="status good">🛡️ Block ${s.block}</span>`);
  return chips.length ? `<div class="statusrow">${chips.join('')}</div>` : '';
}

export function enemyPositions(count) {
  if (count === 1) return [{ x: 862, size: 252 }];
  if (count === 2) return [{ x: 672, size: 218 }, { x: 958, size: 218 }];
  return [{ x: 578, size: 196 }, { x: 798, size: 206 }, { x: 1024, size: 196 }];
}

export function combatHtml(run) {
  const c = run.combat;
  const positions = enemyPositions(c.enemies.length);
  const enemies = c.enemies.map((enemy, i) => {
    const pos = positions[i];
    const intent = intentLabel(enemy.intent);
    return `<div class="fighter enemy ${enemy.hp <= 0 ? 'dead' : ''} ${c.target === i && enemy.hp > 0 ? 'targeted' : ''}"
        id="enemy-fighter-${i}"
        style="left:${pos.x}px;bottom:220px;width:${pos.size + 34}px" data-action="target" data-index="${i}"
        title="Click to target ${esc(enemy.name)}">
      ${enemy.hp > 0 ? `<div class="intent ${intent.cls}" title="Intent: what ${esc(enemy.name)} will do next"><small>INTENT</small>${intent.text}</div>` : ''}
      <div class="body bob" style="animation-delay:${i * 0.4}s">${enemyArt(enemy.art, pos.size)}</div>
      ${enemy.block > 0 ? `<div class="blockbadge">${enemy.block}<small>BLOCK</small></div>` : ''}
      <div class="nameplate"><div class="nm">${esc(enemy.name)}</div>
        <div class="bar"><i style="width:${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%"></i>
        <span>♥ ${Math.max(0, enemy.hp)} / ${enemy.maxHp}</span></div></div>
      ${statusChips(enemy, false)}
    </div>`;
  }).join('');
  const hand = c.hand.map((inst, i) => {
    const cost = cardCost(run, inst);
    const mid = (c.hand.length - 1) / 2;
    return cardHtml(inst, {
      action: 'card', index: i, cost, key: i + 1, unafford: cost > c.energy,
      style: `transform:rotate(${(i - mid) * 2.6}deg) translateY(${Math.abs(i - mid) * 6}px);z-index:${i + 1}`,
    });
  }).join('');
  const powers = c.powers.map((p) => `<span class="chip" title="${esc(p.name)}">${p.icon} ${esc(p.name)}</span>`).join(' ');
  return `<div class="arena">
    <div class="turnbanner">⚔️ TURN ${c.turn} · ${c.nodeType === 'boss' ? '👹 BOSS FIGHT' : c.nodeType === 'elite' ? '👑 ELITE FIGHT' : 'BATTLE'} · Act ${run.act}</div>
    <div class="logline">${esc(run.log)}</div>
    ${powers ? `<div style="position:absolute;top:152px;left:26px;z-index:18;display:flex;flex-direction:column;gap:6px">${powers}</div>` : ''}
    <div class="fighter hero" id="hero-fighter">
      <div class="body bob">${heroArt(252)}</div>
      ${c.hero.block > 0 ? `<div class="blockbadge">${c.hero.block}<small>BLOCK</small></div>` : ''}
      <div class="nameplate"><div class="nm">🍜 Noodle Knight</div>
        <div class="bar"><i style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></i>
        <span>♥ ${run.hp} / ${run.maxHp}</span></div></div>
      ${statusChips(c.hero, true)}
    </div>
    ${enemies}
    <div class="energy"><b>${c.energy}</b><small>⚡ ENERGY</small></div>
    <div class="pile draw"><b>${c.drawPile.length}</b><small>DRAW PILE</small></div>
    <div class="pile exhaust"><b>${c.exhaustPile.length}</b><small>EXHAUST</small></div>
    <div class="pile discard"><b>${c.discardPile.length}</b><small>DISCARD</small></div>
    <div class="hand${c.hand.length > 5 ? ' tight' : ''}">${hand || '<div class="chip" style="font-size:18px;padding:12px 24px">Hand empty — End Turn (E)</div>'}</div>
    <button class="bigbtn endturn" data-action="end-turn">END TURN ▶<br><small style="font-size:13px">press E</small></button>
  </div>`;
}

export function rewardHtml(run) {
  const reward = run.combat.reward;
  const cards = reward.cards.map((id, i) =>
    `<div class="buyitem">${cardHtml({ id, up: false }, { action: 'reward-card', index: i })}
     <div class="price"><span class="chip">⬆️ Add to deck</span></div></div>`).join('');
  return `<div class="screenhead"><h2>🎉 VICTORY!</h2>
    <p>+${reward.gold} 🪙 Gold${reward.potion ? ` · +1 potion ${POTION_BY_ID[reward.potion].icon}` : ''}
    ${reward.relic ? ` · RELIC ${reward.relic.icon} ${esc(reward.relic.name)}!` : ''} — choose 1 card for your deck</p></div>
    <div class="rewardrow">${cards}</div>
    <div style="position:absolute;left:0;right:0;bottom:52px;text-align:center;z-index:14">
      <button class="smallbtn" data-action="reward-skip" style="font-size:18px;padding:12px 34px">Skip — keep the deck lean ▶</button>
    </div>`;
}

export function shopHtml(run, stock) {
  const cards = stock.cards.map((item, i) => `<div class="buyitem">
    ${item.sold ? '<div class="card mini static" style="display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900;color:#a52a1e">SOLD!</div>'
      : cardHtml({ id: item.id, up: false }, { mini: true, static: true })}
    <div class="price"><button class="smallbtn" data-action="buy-card" data-index="${i}"
      ${item.sold || run.gold < item.price ? 'disabled' : ''}>🪙 ${item.price} Buy</button></div></div>`).join('');
  const relics = stock.relics.map((item, i) => {
    const r = RELIC_BY_ID[item.id];
    return `<div class="goods"><div class="ic">${item.sold ? '✔️' : r.icon}</div>
      <div class="gn">${esc(r.name)}</div><div class="gd">${esc(r.desc)}</div>
      <button class="smallbtn" data-action="buy-relic" data-index="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>🪙 ${item.price}</button></div>`;
  }).join('');
  const potions = stock.potions.map((item, i) => {
    const p = POTION_BY_ID[item.id];
    return `<div class="goods"><div class="ic">${item.sold ? '✔️' : p.icon}</div>
      <div class="gn">${esc(p.name)}</div><div class="gd">${esc(p.desc)}</div>
      <button class="smallbtn" data-action="buy-potion" data-index="${i}" ${item.sold || run.gold < item.price || run.potions.length >= 3 ? 'disabled' : ''}>🪙 ${item.price}</button></div>`;
  }).join('');
  return `<div class="screenhead"><h2>🛒 MAMA MOCHI'S STALL</h2>
    <p>Cards, relics and potions — you carry 🪙 ${run.gold} Gold</p></div>
    <div class="merchant bob">${enemyArt('merchant', 210)}</div>
    <div class="speech">“Fresh cards, brave knight! The dragon soup is <i>not</i> a metaphor.”</div>
    <div class="shoprow" style="left:250px">${cards}</div>
    <div class="shopside">
      <div class="shelf"><h4>RELICS</h4>${relics}</div>
      <div class="shelf"><h4>POTIONS</h4>${potions}</div>
      <div class="shelf"><div class="goods"><div class="ic">✂️</div><div class="gn">Card Removal</div>
        <div class="gd">Trim one card from your deck forever.</div>
        <button class="smallbtn" data-action="remove-open" ${run.gold < stock.removePrice ? 'disabled' : ''}>🪙 ${stock.removePrice}</button></div></div>
      <button class="bigbtn" data-action="leave-room" style="align-self:center">LEAVE ▶</button>
    </div>`;
}

export function eventHtml(run, event, result) {
  return `<div class="screenhead"><h2>${event.icon} ${esc(event.title)}</h2></div>
    <div class="eventart bob">${event.icon}</div>
    <div class="panel" style="position:absolute;left:50%;top:392px;transform:translateX(-50%);width:820px;padding:18px 30px;z-index:13;text-align:center">
      <p style="font-size:19px;font-weight:800;color:#5e3a14;line-height:1.45">${esc(result || event.text)}</p>
    </div>
    ${result
      ? `<div style="position:absolute;left:0;right:0;bottom:56px;text-align:center;z-index:14">
           <button class="bigbtn" data-action="leave-room">ONWARD ▶</button></div>`
      : `<div class="choices">${event.choices.map((choice, i) => `
          <button class="choice" data-action="event-choice" data-index="${i}">
            <h3>${esc(choice.label)}</h3><p>${esc(choice.desc)}</p></button>`).join('')}</div>`}`;
}

export function restHtml(run, done) {
  return `<div class="screenhead"><h2>🔥 REST SITE</h2>
    <p>A crackling campfire, a bubbling pot, a moment to breathe. HP ${run.hp}/${run.maxHp}</p></div>
    <div class="eventart bob">🔥</div>
    <div style="position:absolute;left:180px;bottom:150px;width:230px;z-index:10" class="bob">${heroArt(230)}</div>
    ${done
      ? `<div class="panel" style="position:absolute;left:50%;top:430px;transform:translateX(-50%);padding:18px 34px;z-index:13">
           <p style="font-size:19px;font-weight:800;color:#5e3a14">${esc(done)}</p></div>
         <div style="position:absolute;left:0;right:0;bottom:56px;text-align:center;z-index:14">
           <button class="bigbtn" data-action="leave-room">ONWARD ▶</button></div>`
      : `<div class="choices">
          <button class="choice" data-action="rest-heal"><h3>🍲 Feast &amp; Rest</h3>
            <p>Heal ${Math.round(run.maxHp * 0.3)} HP (30% of max) by the fire.</p></button>
          <button class="choice" data-action="rest-upgrade"><h3>🔨 Sharpen a Recipe</h3>
            <p>Upgrade one card in your deck to its stronger + form.</p></button>
        </div>`}`;
}

export function treasureHtml(run, relic, gold) {
  return `<div class="screenhead"><h2>💎 TREASURE!</h2><p>The chest was guarded only by a very polite sign.</p></div>
    <div class="eventart bob">🧰</div>
    <div class="panel" style="position:absolute;left:50%;top:420px;transform:translateX(-50%);padding:20px 40px;z-index:13;text-align:center">
      <p style="font-size:22px;font-weight:900;color:#6b3a00">🪙 +${gold} Gold
      ${relic ? `<br>${relic.icon} ${esc(relic.name)} — <span style="font-size:17px">${esc(relic.desc)}</span>` : ''}</p>
    </div>
    <div style="position:absolute;left:0;right:0;bottom:56px;text-align:center;z-index:14">
      <button class="bigbtn" data-action="leave-room">TAKE IT &amp; GO ▶</button></div>`;
}

export function summaryHtml(run, won, newMedals) {
  const s = run.stats;
  const medalLine = newMedals.length
    ? `<p style="font-size:19px;font-weight:900;color:#b96a00;margin-top:6px">🏅 New medal${newMedals.length > 1 ? 's' : ''}: ${newMedals.map((m) => `${m.icon} ${m.name}`).join(' · ')}</p>` : '';
  return `<div style="position:absolute;left:90px;bottom:110px;width:300px;z-index:9" class="bob">${heroArt(300)}</div>
    <div style="position:absolute;right:70px;bottom:170px;z-index:9" class="bob">${enemyArt(won ? 'dumpling' : 'maw', 230)}</div>
    <div class="panel summary">
      <h2>${won ? '🏆 BANQUET CHAMPION!' : '💀 THE POT BOILS OVER…'}</h2>
      <p style="font-size:18px;font-weight:800;color:#5e3a14;margin-top:8px">
        ${won ? 'The Banquet Maw is seasoned, served and defeated. Dawn breaks over the market!'
              : `Act ${run.act} · ${esc(ACTS[run.act - 1].name)} claimed another knight. The deck remembers.`}
        <br>Seed <b>${esc(run.seed)}</b> · Spice Level ${run.spice}</p>
      ${medalLine}
      <div class="stats">
        <div>🗺️ Floors cleared: ${s.floors}</div><div>👹 Foes defeated: ${s.kills}</div>
        <div>👑 Elites beaten: ${s.elites}</div><div>👹 Bosses beaten: ${s.bosses}/3</div>
        <div>🃏 Cards played: ${s.cardsPlayed}</div><div>⚔️ Damage dealt: ${s.damageDealt}</div>
        <div>🪙 Gold earned: ${s.goldEarned}</div><div>🃏 Final deck: ${run.deck.length} cards · ${run.relics.length} relics</div>
      </div>
      <button class="bigbtn" data-action="again">▶ NEW RUN</button>
      <button class="smallbtn" data-action="retry-seed" style="margin-left:12px;font-size:17px;padding:12px 24px">🎲 Retry seed ${esc(run.seed)}</button>
    </div>`;
}

export function overlayHtml(run, ui) {
  if (!ui.overlay) return '';
  if (ui.overlay === 'help') {
    return `<div class="panel overlaypanel"><h2>❓ How to play Noodle Knight</h2>
      <ul>
        <li><b>Goal:</b> climb 3 acts of branching rooms — Dawn Market, Chili Volcano, Midnight Banquet — and defeat the Banquet Maw. HP 0 ends the run.</li>
        <li><b>Map:</b> glowing rooms are reachable. ⚔️ battle · 👑 elite (relic!) · ❓ event · 🛒 shop · 🔥 rest (heal or upgrade) · 💎 treasure · 👹 boss.</li>
        <li><b>Combat:</b> you have <b>⚡ 3 Energy</b> and draw <b>5 cards</b> each turn. Click a card (or press <b>1–9</b>) to play it; click an enemy to target it. <b>E</b> ends your turn.</li>
        <li><b>Intents:</b> the bubble over each enemy shows its next move — ⚔️ attack, 🛡️ block, 💪 Might, 💧 Soggy, ♨️ Simmer. Plan around it!</li>
        <li><b>Status:</b> 💪 Might +damage · 🛡️ Block absorbs hits · 💥 Cracked +50% damage taken · 💧 Soggy −25% damage dealt · ♨️ Simmer burns each turn.</li>
        <li><b>Build:</b> after battles pick 1 of 3 cards; buy relics and potions; remove weak cards; upgrade at rest sites. Powers stay active all combat.</li>
        <li><b>Keys:</b> 1–9 play card · E end turn · D deck · H help · M mute · Esc pause.</li>
      </ul>
      <button class="bigbtn" data-action="close-overlay" style="font-size:20px;padding:11px 36px">GOT IT ▶</button></div>`;
  }
  if (ui.overlay === 'pause') {
    return `<div class="panel overlaypanel" style="width:520px"><h2>⏸️ Paused</h2>
      <p style="text-align:center">Seed <b>${esc(run.seed)}</b> · Spice ${run.spice} · Act ${run.act} · HP ${run.hp}/${run.maxHp}</p>
      <div style="display:flex;flex-direction:column;gap:14px;margin-top:22px;align-items:center">
        <button class="bigbtn" data-action="close-overlay" style="font-size:20px">▶ RESUME</button>
        <button class="smallbtn" data-action="help">❓ How to play</button>
        <button class="smallbtn" data-action="again">🏳️ Abandon run — back to title</button>
      </div></div>`;
  }
  if (ui.overlay === 'deck' || ui.overlay === 'upgrade' || ui.overlay === 'remove') {
    const title = ui.overlay === 'deck' ? `🃏 Your deck (${run.deck.length} cards)`
      : ui.overlay === 'upgrade' ? '🔨 Choose a card to upgrade' : '✂️ Choose a card to remove forever';
    const cards = run.deck.map((inst, i) => {
      const pickable = ui.overlay === 'remove' || (ui.overlay === 'upgrade' && !inst.up);
      return cardHtml(inst, {
        mini: true, static: !pickable,
        action: pickable ? (ui.overlay === 'upgrade' ? 'upgrade-pick' : 'remove-pick') : null, index: i,
      });
    }).join('');
    return `<div class="panel overlaypanel" style="width:1060px"><h2>${title}</h2>
      <div class="deckgrid">${cards}</div>
      <button class="smallbtn" data-action="close-overlay" style="font-size:16px">✖ Close (Esc)</button></div>`;
  }
  return '';
}
