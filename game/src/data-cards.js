// The 48-card pool: attacks, skills and powers in three rarities, each with an upgraded form.
// fx keys: dmg, hits, aoe, block, draw, energy, heal, might, weak, cracked, simmer, gold,
//          selfDmg, exhaust (card exhausts itself), retainEnergyNext. `up` overrides fx when upgraded.
const C = (id, name, type, rarity, cost, icon, text, fx, up) =>
  ({ id, name, type, rarity, cost, icon, text, fx, up });

export const CARDS = [
  // ---- starter & common attacks ----
  C('ladle-swing', 'Ladle Swing', 'attack', 'common', 1, '🥄', 'Deal <b>6</b> damage.', { dmg: 6 }, { dmg: 9 }),
  C('wok-bash', 'Wok Bash', 'attack', 'common', 1, '🍳', 'Deal <b>8</b> damage. Gain <b>3</b> Block.', { dmg: 8, block: 3 }, { dmg: 11, block: 5 }),
  C('chop-chop', 'Chop Chop', 'attack', 'common', 1, '🔪', 'Deal <b>4</b> damage <b>2</b> times.', { dmg: 4, hits: 2 }, { dmg: 6, hits: 2 }),
  C('chili-toss', 'Chili Toss', 'attack', 'common', 0, '🌶️', 'Deal <b>4</b> damage. Apply <b>2</b> Simmer.', { dmg: 4, simmer: 2 }, { dmg: 6, simmer: 3 }),
  C('dumpling-drop', 'Dumpling Drop', 'attack', 'common', 1, '🥟', 'Deal <b>7</b> damage. Draw <b>1</b> card.', { dmg: 7, draw: 1 }, { dmg: 10, draw: 1 }),
  C('noodle-whip', 'Noodle Whip', 'attack', 'common', 1, '🍜', 'Deal <b>5</b> damage. Apply <b>1</b> Cracked.', { dmg: 5, cracked: 1 }, { dmg: 8, cracked: 2 }),
  C('pepper-spray', 'Pepper Spray', 'attack', 'common', 1, '🧂', 'Deal <b>3</b> damage to ALL enemies. Apply <b>1</b> Soggy to all.', { dmg: 3, aoe: 1, weak: 1 }, { dmg: 5, aoe: 1, weak: 1 }),
  C('skewer-thrust', 'Skewer Thrust', 'attack', 'common', 2, '🍢', 'Deal <b>14</b> damage.', { dmg: 14 }, { dmg: 19 }),
  C('ginger-jab', 'Ginger Jab', 'attack', 'common', 0, '🫚', 'Deal <b>3</b> damage. Gain <b>1</b> Energy next turn.', { dmg: 3, retainEnergyNext: 1 }, { dmg: 5, retainEnergyNext: 1 }),
  C('rice-hammer', 'Rice Hammer', 'attack', 'common', 2, '🍚', 'Deal <b>11</b> damage. Apply <b>2</b> Soggy.', { dmg: 11, weak: 2 }, { dmg: 15, weak: 2 }),
  // ---- common skills ----
  C('broth-shield', 'Broth Shield', 'skill', 'common', 1, '🍲', 'Gain <b>8</b> Block.', { block: 8 }, { block: 12 }),
  C('steam-veil', 'Steam Veil', 'skill', 'common', 1, '♨️', 'Gain <b>6</b> Block. Draw <b>1</b> card.', { block: 6, draw: 1 }, { block: 9, draw: 1 }),
  C('taste-test', 'Taste Test', 'skill', 'common', 0, '👅', 'Draw <b>2</b> cards. Exhaust.', { draw: 2, exhaust: 1 }, { draw: 3, exhaust: 1 }),
  C('second-helping', 'Second Helping', 'skill', 'common', 1, '🍽️', 'Heal <b>4</b> HP. Gain <b>5</b> Block.', { heal: 4, block: 5 }, { heal: 7, block: 7 }),
  C('spice-rack', 'Spice Rack', 'skill', 'common', 1, '🧄', 'Gain <b>2</b> Might.', { might: 2 }, { might: 3 }),
  C('market-haggle', 'Market Haggle', 'skill', 'common', 0, '🪙', 'Gain <b>12</b> Gold. Exhaust.', { gold: 12, exhaust: 1 }, { gold: 20, exhaust: 1 }),
  C('quick-sip', 'Quick Sip', 'skill', 'common', 0, '🍵', 'Gain <b>1</b> Energy. Exhaust.', { energy: 1, exhaust: 1 }, { energy: 2, exhaust: 1 }),
  C('apron-armor', 'Apron Armor', 'skill', 'common', 2, '🦺', 'Gain <b>16</b> Block.', { block: 16 }, { block: 22 }),
  // ---- uncommon attacks ----
  C('flame-wok-toss', 'Flame Wok Toss', 'attack', 'uncommon', 2, '🔥', 'Deal <b>10</b> damage to ALL enemies.', { dmg: 10, aoe: 1 }, { dmg: 14, aoe: 1 }),
  C('sichuan-storm', 'Sichuan Storm', 'attack', 'uncommon', 2, '🌪️', 'Deal <b>3</b> damage <b>4</b> times.', { dmg: 3, hits: 4 }, { dmg: 4, hits: 4 }),
  C('cleaver-arc', 'Cleaver Arc', 'attack', 'uncommon', 1, '🪓', 'Deal <b>9</b> damage. If it kills, gain <b>15</b> Gold.', { dmg: 9, goldOnKill: 15 }, { dmg: 13, goldOnKill: 20 }),
  C('broth-geyser', 'Broth Geyser', 'attack', 'uncommon', 1, '⛲', 'Deal <b>6</b> damage. Apply <b>4</b> Simmer.', { dmg: 6, simmer: 4 }, { dmg: 9, simmer: 6 }),
  C('tempura-counter', 'Tempura Counter', 'attack', 'uncommon', 1, '🍤', 'Gain <b>7</b> Block. Deal <b>7</b> damage.', { block: 7, dmg: 7 }, { block: 10, dmg: 10 }),
  C('wasabi-rush', 'Wasabi Rush', 'attack', 'uncommon', 1, '💚', 'Deal <b>12</b> damage. Take <b>3</b> damage.', { dmg: 12, selfDmg: 3 }, { dmg: 17, selfDmg: 3 }),
  C('rolling-pin', 'Rolling Pin', 'attack', 'uncommon', 2, '🪵', 'Deal <b>8</b> damage to ALL. Apply <b>1</b> Cracked to all.', { dmg: 8, aoe: 1, cracked: 1 }, { dmg: 11, aoe: 1, cracked: 2 }),
  C('knife-dance', 'Knife Dance', 'attack', 'uncommon', 1, '🗡️', 'Deal <b>2</b> damage <b>3</b> times. Draw <b>1</b>.', { dmg: 2, hits: 3, draw: 1 }, { dmg: 3, hits: 3, draw: 1 }),
  // ---- uncommon skills ----
  C('golden-broth', 'Golden Broth', 'skill', 'uncommon', 1, '✨', 'Gain <b>2</b> Energy. Draw <b>1</b>. Exhaust.', { energy: 2, draw: 1, exhaust: 1 }, { energy: 2, draw: 2, exhaust: 1 }),
  C('iron-stomach', 'Iron Stomach', 'skill', 'uncommon', 1, '🛡️', 'Gain <b>10</b> Block. Heal <b>3</b> HP.', { block: 10, heal: 3 }, { block: 14, heal: 5 }),
  C('recipe-memory', 'Recipe Memory', 'skill', 'uncommon', 1, '📖', 'Draw <b>3</b> cards.', { draw: 3 }, { draw: 4 }),
  C('soothing-tea', 'Soothing Tea', 'skill', 'uncommon', 1, '🫖', 'Heal <b>8</b> HP. Exhaust.', { heal: 8, exhaust: 1 }, { heal: 12, exhaust: 1 }),
  C('pepper-cloud', 'Pepper Cloud', 'skill', 'uncommon', 1, '☁️', 'Apply <b>2</b> Soggy and <b>2</b> Cracked to ALL enemies.', { weak: 2, cracked: 2, aoe: 1 }, { weak: 3, cracked: 3, aoe: 1 }),
  C('mise-en-place', 'Mise en Place', 'skill', 'uncommon', 0, '🔪', 'Gain <b>1</b> Might. Draw <b>1</b> card.', { might: 1, draw: 1 }, { might: 2, draw: 1 }),
  C('crust-wall', 'Crust Wall', 'skill', 'uncommon', 2, '🧱', 'Gain <b>14</b> Block. Gain <b>1</b> Might.', { block: 14, might: 1 }, { block: 19, might: 2 }),
  // ---- powers ----
  C('simmering-pot', 'Simmering Pot', 'power', 'uncommon', 1, '🍯', 'At the start of your turn, apply <b>2</b> Simmer to ALL enemies.', { power: 'simmerAll', powerN: 2 }, { power: 'simmerAll', powerN: 3 }),
  C('chef-hat-pride', 'Chef Hat Pride', 'power', 'uncommon', 1, '👨‍🍳', 'At the start of your turn, gain <b>4</b> Block.', { power: 'blockTurn', powerN: 4 }, { power: 'blockTurn', powerN: 6 }),
  C('spice-alchemy', 'Spice Alchemy', 'power', 'uncommon', 2, '⚗️', 'Whenever you play an Attack, gain <b>1</b> Might.', { power: 'mightOnAttack', powerN: 1 }, { power: 'mightOnAttack', powerN: 1, draw: 1 }),
  C('endless-noodles', 'Endless Noodles', 'power', 'uncommon', 1, '♾️', 'At the start of your turn, draw <b>1</b> extra card.', { power: 'drawTurn', powerN: 1 }, { power: 'drawTurn', powerN: 1, energy: 1 }),
  C('ember-heart', 'Ember Heart', 'power', 'rare', 2, '❤️‍🔥', 'At the start of your turn, gain <b>1</b> Energy.', { power: 'energyTurn', powerN: 1 }, { power: 'energyTurn', powerN: 1, heal: 6 }),
  C('grand-banquet', 'Grand Banquet', 'power', 'rare', 3, '🎉', 'At the start of your turn, heal <b>4</b> and gain <b>1</b> Might.', { power: 'banquet', powerN: 4 }, { power: 'banquet', powerN: 6 }),
  // ---- rare attacks & skills ----
  C('dragon-breath-soup', 'Dragon Breath Soup', 'attack', 'rare', 2, '🐲', 'Deal <b>16</b> damage to ALL. Apply <b>3</b> Simmer to all.', { dmg: 16, aoe: 1, simmer: 3 }, { dmg: 21, aoe: 1, simmer: 4 }),
  C('thousand-cuts', 'Thousand Cuts', 'attack', 'rare', 2, '⚔️', 'Deal <b>4</b> damage <b>5</b> times.', { dmg: 4, hits: 5 }, { dmg: 5, hits: 6 }),
  C('meteor-meatball', 'Meteor Meatball', 'attack', 'rare', 3, '☄️', 'Deal <b>30</b> damage. Apply <b>2</b> Cracked.', { dmg: 30, cracked: 2 }, { dmg: 40, cracked: 3 }),
  C('phoenix-feast', 'Phoenix Feast', 'skill', 'rare', 2, '🔆', 'Heal <b>14</b> HP. Gain <b>10</b> Block. Exhaust.', { heal: 14, block: 10, exhaust: 1 }, { heal: 20, block: 14, exhaust: 1 }),
  C('time-to-plate', 'Time to Plate!', 'skill', 'rare', 0, '⏰', 'Gain <b>2</b> Energy. Draw <b>2</b>. Exhaust.', { energy: 2, draw: 2, exhaust: 1 }, { energy: 3, draw: 2, exhaust: 1 }),
  C('secret-ingredient', 'Secret Ingredient', 'skill', 'rare', 1, '🌟', 'Gain <b>3</b> Might. Draw <b>2</b> cards.', { might: 3, draw: 2 }, { might: 4, draw: 3 }),
  C('golden-dumpling', 'Golden Dumpling', 'skill', 'rare', 1, '🏆', 'Gain <b>40</b> Gold. Heal <b>6</b> HP. Exhaust.', { gold: 40, heal: 6, exhaust: 1 }, { gold: 60, heal: 9, exhaust: 1 }),
  C('volcano-curry', 'Volcano Curry', 'attack', 'rare', 2, '🌋', 'Deal <b>12</b> damage to ALL. Take <b>4</b> damage.', { dmg: 12, aoe: 1, selfDmg: 4 }, { dmg: 17, aoe: 1, selfDmg: 4 }),
  C('sunrise-omelette', 'Sunrise Omelette', 'skill', 'common', 1, '🍳', 'Gain <b>7</b> Block. Gain <b>8</b> Gold.', { block: 7, gold: 8 }, { block: 10, gold: 12 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function cardFx(card, upgraded) {
  return upgraded ? { ...card.fx, ...card.up } : { ...card.fx };
}

export function starterDeck() {
  return [
    ...Array(5).fill('ladle-swing'),
    ...Array(4).fill('broth-shield'),
    'chop-chop',
  ].map((id) => ({ id, up: false }));
}
