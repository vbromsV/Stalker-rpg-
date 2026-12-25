// What else lives in the tunnels: things that were rats, things that were people, and things that were never either.
export const FOES8 = {
  ghoul: { hp: 58, v: 88, dmg: 13, xp: 18, r: 8, h: 15 },
  brood: { hp: 300, v: 58, dmg: 24, xp: 90, r: 17, h: 18 },
  scav: { hp: 125, v: 100, dmg: 19, xp: 32, r: 10, h: 20 },
  echo: { hp: 82, v: 122, dmg: 22, xp: 40, r: 9, h: 20 },
  shade: { hp: 88, v: 70, dmg: 20, xp: 46, r: 8, h: 24 },
};
export const FIRST = { // said once, the first time you meet one
  ghoul: 'It was a passenger once. It still has its ticket. Do not shine your lamp in its face.',
  brood: 'A rat the size of a handcar. The small ones are not afraid while she lives.',
  scav: 'The Undertaker. It comes for the dead. Do not look like one of them.',
  echo: 'It has somebody\'s coat, and somebody\'s voice. It has no face.',
  shade: 'It stands still in the light. Only in the light. Bullets go through it in the dark.',
};
export const WHY = { ghoul: 'They used to wait for trains here.', brood: 'The mother of all of them.', scav: 'The Undertaker decided you were ready.', echo: 'You answered.', shade: 'You looked away.' };
export const MUTTER = ['Is this the last train?', 'I had a ticket.', 'Masha, put the kettle on.', 'Mind the doors...', 'Is it morning?', 'I only sat down for a minute.', 'Which side do the doors open?'];
export const CALLS = ['Hello? Over here.', 'Wait. Do not go.', 'Is somebody there?', 'I have a lamp for you.', 'It is safe here.'];

// Who goes for whom, when they meet.
export const EATS = {
  ghoul: ['bandit', 'dog', 'scav'], brood: ['ghoul', 'scav', 'bandit'], blind: ['bandit', 'ghoul', 'brood'], bandit: ['ghoul', 'blind', 'brood', 'dog', 'boar'],
  dog: ['ghoul', 'bandit', 'rat'], bear: ['dog', 'boar', 'ghoul', 'bandit'], boar: ['ghoul', 'bandit'],
};
export const CARRION = ['rat', 'dog', 'brood', 'scav']; // who comes to a body

// Who can move in on a line, how likely, and from which day. A few days later somebody else has.
export const LODGERS = {
  line4: [['ghoul', 4, 3], ['scav', 2, 3], ['brood', 2, 5], ['echo', 2, 6]],
  ducts: [['shade', 3, 5], ['scav', 2, 3], ['ghoul', 2, 3]],
  bluerun: [['ghoul', 3, 3], ['echo', 4, 4], ['scav', 2, 3]],
  rustrun: [['brood', 3, 4], ['ghoul', 3, 3], ['shade', 2, 6]],
};
export const LEFT = [['caps', 3, 9], ['rev', 1, 4], ['scrap', 1, 3], ['bandage', 1, 1], ['round', 1, 2], ['cloth', 1, 2]]; // what the Undertaker has no use for
