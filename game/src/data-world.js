// Enemies (with telegraphed intent patterns), relics, potions and branching events.
// Intent kinds: attack n | multi n x hits | defend n | buff (gain Might) | debuff (Soggy on hero)
//               simmer (Simmer on hero) | summon is folded into boss attack turns for clarity.
const E = (id, name, act, hp, art, moves) => ({ id, name, act, hp, art, moves });

export const ENEMIES = [
  // Act 1 — Dawn Market
  E('grumpy-dumpling', 'Grumpy Dumpling', 1, 28, 'dumpling',
    [{ k: 'attack', n: 7 }, { k: 'defend', n: 8 }, { k: 'attack', n: 9 }]),
  E('chili-imp', 'Chili Imp', 1, 24, 'chili',
    [{ k: 'attack', n: 6 }, { k: 'simmer', n: 3 }, { k: 'multi', n: 3, hits: 2 }]),
  E('broth-slime', 'Broth Slime', 1, 34, 'slime',
    [{ k: 'debuff', n: 2 }, { k: 'attack', n: 8 }, { k: 'defend', n: 10 }]),
  E('crab-cake', 'Crab Cake Snapper', 1, 32, 'crab',
    [{ k: 'multi', n: 4, hits: 2 }, { k: 'attack', n: 10 }, { k: 'defend', n: 9 }]),
  E('leek-lancer', 'Leek Lancer', 1, 30, 'leek',
    [{ k: 'attack', n: 9 }, { k: 'buff', n: 2 }, { k: 'attack', n: 11 }]),
  E('mushroom-monk', 'Mushroom Monk', 1, 38, 'mushroom',
    [{ k: 'defend', n: 12 }, { k: 'attack', n: 8 }, { k: 'buff', n: 2 }, { k: 'attack', n: 12 }]),
  E('elite-wok-golem', 'ELITE · Wok Golem', 1, 78, 'golem',
    [{ k: 'attack', n: 13 }, { k: 'defend', n: 16 }, { k: 'multi', n: 6, hits: 2 }, { k: 'buff', n: 2 }]),
  E('boss-market-tyrant', 'BOSS · Baron von Brine', 1, 96, 'baron',
    [{ k: 'attack', n: 14 }, { k: 'debuff', n: 2 }, { k: 'multi', n: 5, hits: 3 }, { k: 'defend', n: 18 }, { k: 'buff', n: 2 }]),
  // Act 2 — Chili Volcano
  E('ember-egg', 'Ember Egg', 2, 42, 'egg',
    [{ k: 'attack', n: 11 }, { k: 'simmer', n: 4 }, { k: 'attack', n: 13 }]),
  E('magma-meatball', 'Magma Meatball', 2, 52, 'meatball',
    [{ k: 'attack', n: 14 }, { k: 'defend', n: 14 }, { k: 'multi', n: 6, hits: 2 }]),
  E('smoke-serpent', 'Smoke Serpent', 2, 46, 'serpent',
    [{ k: 'debuff', n: 2 }, { k: 'multi', n: 5, hits: 3 }, { k: 'attack', n: 12 }]),
  E('pepper-knight', 'Pepper Knight', 2, 58, 'pepperknight',
    [{ k: 'defend', n: 16 }, { k: 'attack', n: 15 }, { k: 'buff', n: 2 }]),
  E('lava-lobster', 'Lava Lobster', 2, 56, 'lobster',
    [{ k: 'multi', n: 7, hits: 2 }, { k: 'attack', n: 16 }, { k: 'defend', n: 12 }]),
  E('elite-furnace-chef', 'ELITE · Furnace Chef', 2, 96, 'furnace',
    [{ k: 'attack', n: 17 }, { k: 'simmer', n: 5 }, { k: 'multi', n: 7, hits: 3 }, { k: 'buff', n: 3 }]),
  E('boss-volcano-queen', 'BOSS · Volcano Queen', 2, 138, 'queen',
    [{ k: 'attack', n: 18 }, { k: 'multi', n: 6, hits: 3 }, { k: 'defend', n: 22 }, { k: 'simmer', n: 5 }, { k: 'buff', n: 2 }]),
  // Act 3 — Midnight Banquet
  E('sugar-gargoyle', 'Sugar Gargoyle', 3, 64, 'gargoyle',
    [{ k: 'defend', n: 18 }, { k: 'attack', n: 17 }, { k: 'buff', n: 2 }]),
  E('midnight-mochi', 'Midnight Mochi', 3, 58, 'mochi',
    [{ k: 'debuff', n: 3 }, { k: 'attack', n: 15 }, { k: 'multi', n: 6, hits: 3 }]),
  E('velvet-vampire-cake', 'Velvet Cake Count', 3, 72, 'cake',
    [{ k: 'attack', n: 18 }, { k: 'buff', n: 3 }, { k: 'multi', n: 7, hits: 2 }, { k: 'defend', n: 16 }]),
  E('elite-grand-sommelier', 'ELITE · Grand Sommelier', 3, 126, 'sommelier',
    [{ k: 'debuff', n: 3 }, { k: 'attack', n: 21 }, { k: 'multi', n: 8, hits: 3 }, { k: 'defend', n: 24 }]),
  E('boss-banquet-maw', 'FINAL BOSS · The Banquet Maw', 3, 192, 'maw',
    [{ k: 'attack', n: 22 }, { k: 'multi', n: 8, hits: 3 }, { k: 'buff', n: 3 }, { k: 'simmer', n: 6 }, { k: 'defend', n: 28 }, { k: 'attack', n: 26 }]),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

export const ACTS = [
  { n: 1, name: 'Dawn Market', tag: '☀️ ACT I · DAWN MARKET', color: '#ff7b3f',
    sky: ['#7fe3f2', '#b8f3e2', '#ffe9b8'], boss: 'boss-market-tyrant', elite: 'elite-wok-golem' },
  { n: 2, name: 'Chili Volcano', tag: '🌋 ACT II · CHILI VOLCANO', color: '#c63a2e',
    sky: ['#ffd98f', '#ffb27d', '#ff8a6b'], boss: 'boss-volcano-queen', elite: 'elite-furnace-chef' },
  { n: 3, name: 'Midnight Banquet', tag: '🌙 ACT III · MIDNIGHT BANQUET', color: '#7b3fa0',
    sky: ['#8fb8f2', '#c9a7f2', '#ffd9ec'], boss: 'boss-banquet-maw', elite: 'elite-grand-sommelier' },
];

// Relic hooks are read by the engine by id.
const R = (id, name, icon, desc) => ({ id, name, icon, desc });
export const RELICS = [
  R('golden-ladle', 'Golden Ladle', '🥄', 'Start each combat with 1 Might.'),
  R('wok-lid', 'Wok Lid', '🛡️', 'Start each combat with 10 Block.'),
  R('lucky-coin-purse', 'Lucky Coin Purse', '👛', 'Gain 25% more Gold from battles.'),
  R('ember-pepper', 'Ember Pepper', '🌶️', 'Your first Attack each combat deals +6 damage.'),
  R('bottomless-teapot', 'Bottomless Teapot', '🫖', 'Heal 3 HP after every battle.'),
  R('chef-scarf', 'Chef Scarf', '🧣', 'Draw 1 extra card on turn 1 of each combat.'),
  R('iron-apron', 'Iron Apron', '🦺', '+12 Max HP.'),
  R('spice-wheel', 'Spice Wheel', '🎡', 'Every 3rd card you play each turn draws 1 card.'),
  R('dragon-chopsticks', 'Dragon Chopsticks', '🥢', 'Multi-hit Attacks deal +1 damage per hit.'),
  R('market-bell', 'Market Bell', '🔔', 'Shop prices are 20% lower.'),
  R('phoenix-egg', 'Phoenix Egg', '🥚', 'Once per run, survive fatal damage at 20 HP.'),
  R('salt-crystal', 'Salt Crystal', '🧂', 'Enemies start combat with 1 Cracked.'),
  R('honey-jar', 'Honey Jar', '🍯', 'Potions heal 8 extra HP when used.'),
  R('star-anise', 'Star Anise', '⭐', 'Gain 1 Energy on turn 1 of each combat.'),
  R('turtle-shell-pot', 'Turtle Shell Pot', '🐢', 'At end of your turn, gain 4 Block.'),
  R('feast-banner', 'Feast Banner', '🚩', 'Elite and Boss rewards include a bonus relic choice of Gold +60.'),
  R('moon-mortar', 'Moon Mortar', '🌙', 'Rest sites heal 15 extra HP.'),
  R('sun-spatula', 'Sun Spatula', '☀️', 'Your Powers cost 1 less Energy (min 0).'),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

const P = (id, name, icon, desc, fx) => ({ id, name, icon, desc, fx });
export const POTIONS = [
  P('hearty-broth', 'Hearty Broth', '🍲', 'Heal 18 HP.', { heal: 18 }),
  P('fire-tonic', 'Fire Tonic', '🔥', 'Deal 14 damage to a random enemy.', { dmgRandom: 14 }),
  P('swift-tea', 'Swift Tea', '🍵', 'Gain 2 Energy and draw 2 cards.', { energy: 2, draw: 2 }),
  P('stone-soup', 'Stone Soup', '🪨', 'Gain 16 Block.', { block: 16 }),
  P('rage-ramen', 'Rage Ramen', '🍜', 'Gain 3 Might.', { might: 3 }),
  P('golden-elixir', 'Golden Elixir', '✨', 'Gain 45 Gold and heal 8 HP.', { gold: 45, heal: 8 }),
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

// Branching events: each choice resolves through the engine's event outcome table.
export const EVENTS = [
  { id: 'wandering-taster', icon: '👅', title: 'The Wandering Taster',
    text: 'A hooded taster sniffs your broth. "Bold. Dangerous. I can make it bolder — for a price."',
    choices: [
      { label: 'Pay 40 Gold', desc: 'Upgrade a random card in your deck.', fx: { gold: -40, upgradeRandom: 1 } },
      { label: 'Offer a taste', desc: 'Heal 10 HP, but gain a Soggy start next fight.', fx: { heal: 10, soggyNext: 2 } },
      { label: 'Walk away', desc: 'Nothing happens.', fx: {} },
    ] },
  { id: 'golden-fountain', icon: '⛲', title: 'Fountain of Golden Broth',
    text: 'Steam curls off a fountain that smells like every good meal you have ever had, at once.',
    choices: [
      { label: 'Drink deeply', desc: 'Heal 22 HP.', fx: { heal: 22 } },
      { label: 'Bottle it', desc: 'Gain a random potion and 25 Gold.', fx: { potion: 1, gold: 25 } },
      { label: 'Dive for coins', desc: 'Gain 70 Gold, take 8 damage.', fx: { gold: 70, dmg: 8 } },
    ] },
  { id: 'sleeping-giant', icon: '😴', title: 'The Sleeping Giant',
    text: 'A giant snores beside a picnic the size of a village. His pocket glitters.',
    choices: [
      { label: 'Pick the pocket', desc: 'Gain a random relic, take 12 damage.', fx: { relic: 1, dmg: 12 } },
      { label: 'Share your lunch', desc: 'Gain 30 Gold and heal 8 HP.', fx: { gold: 30, heal: 8 } },
      { label: 'Tiptoe past', desc: 'Nothing happens.', fx: {} },
    ] },
  { id: 'cursed-cookbook', icon: '📕', title: 'The Whispering Cookbook',
    text: 'Its pages turn themselves. The recipes are incredible. The margins are… hungry.',
    choices: [
      { label: 'Read the last page', desc: 'Add a random Rare card, lose 6 Max HP.', fx: { rareCard: 1, maxHp: -6 } },
      { label: 'Copy one recipe', desc: 'Add a random Uncommon card.', fx: { uncommonCard: 1 } },
      { label: 'Close it gently', desc: 'Gain 20 Gold for your restraint.', fx: { gold: 20 } },
    ] },
  { id: 'spice-auction', icon: '🔨', title: 'Midnight Spice Auction',
    text: '"Lot 7: a pepper that once made a dragon apologize!" The bidding is fierce.',
    choices: [
      { label: 'Bid 60 Gold', desc: 'Gain a random relic.', fx: { gold: -60, relic: 1 } },
      { label: 'Bid 25 Gold', desc: 'Gain 2 random potions.', fx: { gold: -25, potion: 2 } },
      { label: 'Just watch', desc: 'Heal 6 HP in the warm crowd.', fx: { heal: 6 } },
    ] },
  { id: 'hungry-shrine', icon: '⛩️', title: 'Shrine of the Hungry Star',
    text: 'Offerings of rice cakes pile before a smiling stone star. It seems to be waiting.',
    choices: [
      { label: 'Offer 30 Gold', desc: 'Heal 18 HP and gain 6 Max HP.', fx: { gold: -30, heal: 18, maxHp: 6 } },
      { label: 'Offer a card', desc: 'Remove a random card, gain 45 Gold.', fx: { removeRandom: 1, gold: 45 } },
      { label: 'Bow and leave', desc: 'Gain 12 Gold.', fx: { gold: 12 } },
    ] },
  { id: 'dueling-chefs', icon: '👨‍🍳', title: 'Dueling Chefs',
    text: 'Two chefs argue over whose soup could knock out a knight. They look at you. Uh oh.',
    choices: [
      { label: 'Judge both soups', desc: 'Heal 12 HP, take 5 damage from the spice.', fx: { heal: 12, dmg: 5 } },
      { label: 'Challenge the winner', desc: 'Gain a random Rare card, take 10 damage.', fx: { rareCard: 1, dmg: 10 } },
      { label: 'Sell them spoons', desc: 'Gain 55 Gold.', fx: { gold: 55 } },
    ] },
  { id: 'starlight-picnic', icon: '🧺', title: 'Starlight Picnic',
    text: 'Someone left a perfect picnic under the stars, with a note: "For whoever is brave and hungry."',
    choices: [
      { label: 'Feast', desc: 'Heal 16 HP.', fx: { heal: 16 } },
      { label: 'Pack it up', desc: 'Gain a potion and 35 Gold.', fx: { potion: 1, gold: 35 } },
      { label: 'Train instead', desc: 'Upgrade a random card.', fx: { upgradeRandom: 1 } },
    ] },
];

export const MEDALS = [
  { id: 'first-win', icon: '🏆', name: 'Banquet Champion', desc: 'Win a run' },
  { id: 'elite-slayer', icon: '👑', name: 'Elite Slayer', desc: 'Beat 3 elites in one run' },
  { id: 'rich', icon: '💰', name: 'Market Tycoon', desc: 'Hold 300 Gold at once' },
  { id: 'big-deck', icon: '🃏', name: 'Grand Menu', desc: 'Grow your deck to 25 cards' },
  { id: 'spicy', icon: '🌶️', name: 'Spice Survivor', desc: 'Win on Spice Level 3+' },
  { id: 'flawless-boss', icon: '✨', name: 'Untouched', desc: 'Beat a boss without losing HP' },
];
