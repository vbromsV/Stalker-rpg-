// The things people only whisper about: who they are, what is said of them, and what they cost.
import { S, B, R, G, U, E, A } from '../palette.js';

// How they fight. The rules for each of them are in src/lore.js.
export const FOES = {
  kik: { hp: 64, v: 116, dmg: 4, xp: 60, r: 8, h: 16 },
  rus: { hp: 230, v: 78, dmg: 15, xp: 130, r: 13, h: 20, boss: 'Rusalka, who sings at km 11' },
  lesh: { hp: 330, v: 60, dmg: 22, xp: 160, r: 13, h: 40, boss: 'Leshy, who planted this' },
  wolf: { hp: 240, v: 92, dmg: 17, xp: 140, r: 14, h: 14, boss: 'The Wolf at km 14' },
};

// said = what everybody says. know = what Lukerya says, once you have asked her. Both are half true.
export const BEASTS = {
  vod: { n: 'Vodyanoy', w: 'Tikhaya, in the grey water', said: 'The Old Man of the Water. He was there before the station, people say, and the station was only rented.', know: 'He sleeps under. He comes up to look at whoever is walking. When he is up he can be hurt, and he knows it.', end: { dead: 'You killed him. The water in Tikhaya has gone still.' } },
  domo: { n: 'Domovoi', w: 'Polynnaya, in the wall', said: 'Every house has one. A station is only a long house.', know: 'Feed him, do not count the buttons, and be up late one night.', end: { peace: 'He lives in your wall. You know each other now.' } },
  kik: { n: 'Kikimora', w: 'Service Duct 4-B, in the pipes', said: 'She spins at night. If something is missing in the morning, nobody was careless.', know: 'She steals because she has nothing to spin. Find where she sleeps and leave her cloth, three good pieces. Do not shout at her. Everybody has shouted at her.', end: { peace: 'She has cloth now. Now and then something lies by your bed that was not yours.', dead: 'You killed her. The pipes are quiet. The dolls sit in a row, with nobody to dress them.' } },
  lesh: { n: 'Leshy', w: 'The Low Wood, behind the fungus at km 4', said: 'He leads people in circles until they sit down. In spring you find the baskets.', know: 'Never walk towards the whistling. If you are lost, turn your coat inside out and swap your boots, so that he does not know you. Do not pick more than three of his mushrooms in a day, he counts. Bring bread and salt, put it on his stump, and when somebody breathes behind you: do not turn round.\n\nAnd if it goes wrong, put out your lamp. In the light he is only wood, and you cannot kill wood.', end: { peace: 'He took the bread. In the wood, all paths go straight for you.', dead: 'You killed him. Nothing grows in the Low Wood any more.' } },
  rus: { n: 'Rusalka', w: 'Blue Line, km 11, in the drowned siding', said: 'A girl sings at km 11. It is very beautiful. That is how you know that you should turn round.', know: 'Keep wormwood in your pocket and the song goes past you. If you come close she will ask: wormwood or parsley? Say wormwood, and have it with you.\n\nBut she had a name once. All of them did. Ask the man who holds the rope.', end: { peace: 'She heard her name, and the bell. Nobody sings at km 11 now.', dead: 'You killed her. The water at km 11 is empty. So are the nets.' } },
  wolf: { n: 'Volkolak', w: 'Rust Line, km 14, after six in the evening', said: 'A wolf in the Metro. What would it eat? Do not answer that.', know: 'A man who jumps over a knife in a stump becomes a wolf when it gets dark. He does not attack a person who looks at him. Never turn your back, and do not reload where he can see it. The clean rounds hurt him most.\n\nPull out the knife by day, when he is a man, and he stays a man. Pull it out at night, and he stays a wolf.', end: { peace: 'Radimir is home with his sister. He has kept the scarf.', dead: 'You killed him. He looked smaller lying down.' } },
};
export const FOUR = ['kik', 'lesh', 'rus', 'wolf'];

export const FOLK = {
  lukerya: { n: 'Lukerya', r: 'Knows what it is called', look: { coat: E, ci: 1, hat: 'kerchief', hatc: S, skirt: 1, scarf: A[1], hair: S[7], skin: 2 } },
  radimir: { n: 'Radimir', r: 'Looks at the clock a lot', look: { coat: U, ci: 1, hair: B[1], beard: B[1], scarf: E[2], skin: 1, pants: S[2] } },
};

export const LUK = { // Lukerya, when nothing special has happened
  idle: ['Do not whistle indoors. No, there is no reason. That is the reason.', 'They came down with us. Did you think only people were afraid of what was up there?', 'Doctor Osip says they are gas and nerves. Doctor Osip also puts his left boot on first. Ask him why.', 'My mother left bread for the one in the bathhouse. There is no bathhouse now. I wonder where he washes.'],
  done: { kik: { peace: 'I hear the pipes are humming. That is not wind. She is content.', dead: 'So the pipes are quiet. I will not say anything. But I will not thank you either.' }, lesh: { peace: 'You did not turn round. Most people turn round. I would have turned round.', dead: 'You put out your lamp and killed a wood. I did tell you how. I have been thinking about that.' }, rus: { peace: 'You gave her the name back. That is the only thing they ever want, and nobody ever has it with them.', dead: 'She was nineteen. Did you know that? No. Nobody asks before.' }, wolf: { peace: 'Zhanna was here and bought bread for two. She did not say anything. She bought bread for two.', dead: 'A wolf less, and a brother less. Same body. It is always like that with them.' } },
};

export const LOST = ['You have seen that mushroom before.', 'Your own footprints, coming towards you.', 'The path ends where it began.', 'Somebody laughs, quietly, like dry leaves.'];
export const TAKEN = ['Something quick has been in your pockets.', 'Somebody giggles inside a pipe.'];
