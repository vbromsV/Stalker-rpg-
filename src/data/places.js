// Rybachya, Kuznechnaya, and what the three lines remember about you.
import { S, B, R, G, U, E, A } from '../palette.js';

export const LINE = {
  amber: { n: 'Rynochnaya', l: 'The Amber Line', c: '#c98a35', d: 'Traders. They remember what you owe and what you paid.', face: 'gleb' },
  blue: { n: 'Rybachya', l: 'The Blue Line', c: '#5b83bd', d: 'Fishers. They remember who keeps their word.', face: 'lavr' },
  rust: { n: 'Kuznechnaya', l: 'The Rust Line', c: '#b0492f', d: 'Smiths and soldiers. They remember whose side you stood on.', face: 'bronya' },
};
// from this standing upwards, what they call you, what it does to prices there
export const STANDING = [[-100, 'Unwelcome', 1.3, 'They will not trade with you.'], [-40, 'Not liked', 1.15, 'Everything costs 15% more.'], [-12, 'A stranger', 1, 'Ordinary prices.'], [12, 'Known', 0.95, 'A little cheaper. Better goods on the shelf.'], [40, 'Trusted', 0.88, '12% cheaper, everything they have, and they send a hand when raiders come.'], [75, 'One of theirs', 0.82, '18% cheaper. There is a mug here with your name on it.']];

// What people heard about you. t = the note under Station, then what they say about it, by line.
export const HEARD = {
  toll: { t: 'You cleared the toll road at km 4.', amber: "The switch room at km 4 is empty, I hear. We have walked past it for two years with our purses in our boots. Thank you.", rust: "One of the men at that toll was my sister's. He was an idiot. He was also my sister's." },
  vod: { t: 'You killed the Old Man of the Water in Tikhaya.', blue: "So it is dead, the one in Tikhaya. People here left bread for it, you know. Not out of love. Now they do not know where to put the bread.", amber: 'They say you killed something in the grey water. I said it was a pipe. I say that about everything.' },
  van_salt: { t: 'You brought salt home for the Amber Line.', amber: 'There was salt on the table this week. I heard who paid for the walk.' },
  van_fish: { t: 'Your caravan reached Rybachya.', blue: 'Your caravan came through. The porters slept here. One of them cried when he saw the fish, and then he ate it.' },
  van_iron: { t: 'Your caravan reached the Rust Line.', rust: 'Your carts came in with all their wheels on. That does not happen often. The Colonel wrote it down.' },
  freight: { t: 'You carry freight on the handcar.', amber: 'You are the one with the handcar. My aunt got her mirrors. Four of them were still mirrors.' },
  ram: { t: 'You drove straight through the roadblock at km 14.', rust: 'You are the one who drove through our barricade. It took Kolun three hours to nail it together. He talks about you.' },
  told: { t: 'You told the Colonel when the salt caravan leaves.', amber: 'Four men came home without their boots. Somebody had told the Rust Line which day. I look at everybody a little longer now.', rust: 'The day was right, and so was the hour. We remember that kind of thing here.' },
  lied: { t: 'You gave the Colonel the wrong day.', rust: 'Our people lay in a side tunnel for two nights, waiting for a caravan that did not exist. It was cold. They have your name.', amber: 'I heard about the wrong day. I laughed until I had to sit down. Do not tell anybody I said that.' },
  warned: { t: 'You warned Marfa about the ambush.', amber: 'Marfa says you came to her instead of taking the money. She does not say that kind of thing about people.', rust: 'You had an offer from the Colonel, and you walked it straight to the market. Well. Now we know.' },
  scale: { t: "You proved that Gleb's weight was hollow.", blue: 'A kilo a week, for nine years. That is a boat. That is two boats. We know who found it out.', amber: 'Gleb has a new weight. He puts it down very quietly when you walk by.' },
  bribe: { t: 'You let Gleb pay you to forget the weight.', blue: 'So it weighed five, did it. We have hung it on the wall, the weight. We look at it sometimes, when we think of you.', amber: 'You are a person who can forget things. That is worth more than salt here.' },
  bell_warn: { t: 'You warned Rybachya about the bell.', blue: 'There are two of us by the bell at night now. That is because of you. It is dull, but the tea is good.', rust: 'They had men around the bell when we came to look at it. How strange. As if they knew.' },
  bell_sold: { t: 'You talked Rybachya into selling the bell.', blue: 'It is very quiet here at ten in the evening now. You get used to it. That is what we say to the children.', rust: 'Eleven hundred cartridges we got from that bell. The first box went to the wall guard. They were told whose idea it was.' },
  bell_swap: { t: 'You found the Colonel another bell.', blue: 'I heard you gave the Rust Line a bell with no clapper so that we could keep ours. I do not know if that is clever or stupid. I like it.', rust: 'The Colonel tried to ring it. She stood there with a hammer. That is the closest to a joke we have had in years.' },
  lesh_peace: { t: 'You left bread in the Low Wood.', amber: "Somebody puts mushrooms outside the west gate at night, good ones, with the best side up. Lukerya says it is because of you. She says it as if it were quite normal." },
  lesh_dead: { t: 'You killed the one in the Low Wood.', amber: 'We found our way out of the fungus corner for the first time, me and my cousin. Nothing grows there now. I do not know which was worse.' },
  rus_peace: { t: 'You gave the girl at km 11 her name back.', blue: "It is quiet at km 11. My brother walked there alone, and came home, and was only a little sad. They say you knew her name." },
  rus_dead: { t: 'You shot the one who sang at km 11.', blue: 'She does not sing any more, no. And we do not catch anything there any more. Lavr has not said a word since. I just wanted you to know both things.' },
  wolf_peace: { t: 'You pulled out the knife at km 14.', rust: "Zhanna's brother is back. Officially he has been counting stock in the lower hall for a year. The Colonel signed it. She signed it twice, she pressed so hard." },
  wolf_dead: { t: 'You killed the wolf at km 14.', rust: 'We can walk home after six now. That is your doing. Zhanna at the hatch did not want to hear about it. She counted the whole time.' },
  fish: { t: 'You fish at Rybachya.', blue: 'You sit like a townsman, but you wait like a fisher. That is the hard part.' },
};

export const GREET = { // the first thing they say when nothing special has happened, by standing
  amber: { low: ['The scale is closed for you today.', 'I can sell you air. It is stale.'], high: ['There you are. I put something aside.', 'For you I put my thumb on the other side of the scale.'] },
  blue: { low: ['We have fish. For others.', 'The rope is short tonight. There is no room.'], high: ['Sit. There is soup. There is always soup when you come.', 'We tied a loop for you on the rope.'] },
  rust: { low: ['Hands where I can see them.', 'You have some nerve. I respect that. Leave.'], high: ['Let that one through. That one is with us.', 'The Colonel asked about you. In a good way. I think.'] },
};

// Wanted: [item, how many, what is written on the note, who dislikes it]
export const WANTED = {
  amber: [['tail', 4, 'Rat tails. CLEAN ones. Do not ask.'], ['cloth', 8, 'Cloth for lamp wicks and for the poor. Mostly wicks.'], ['stew', 2, 'Two bowls of hot stew for the gate, before the gate gets ideas.'], ['bandage', 3, 'Bandages. Doctor Osip is using his shirt.'], ['smoked', 3, 'Smoked fish for a wedding. The bride insists. The groom has not been told.'], ['pale', 10, 'Mushrooms for the soup line.'], ['rev', 20, 'Cartridges for the west gate.', 'rust'], ['clock', 1, 'A clock. Any clock. Ours disagree.']],
  blue: [['wood', 8, 'Planks. The second boat has become a sieve.'], ['cloth', 6, 'Cloth for sails. Yes, sails. Leave us alone.'], ['onion', 5, 'Onions. We have forgotten what is not fish.'], ['wire', 5, 'Wire for hooks.'], ['spirit', 2, 'Spirit. For the lamps. (Somebody has drawn a face here.)'], ['potato', 5, 'Potatoes. Real ones, with dirt on.'], ['pie', 1, 'One mushroom pie. Glasha turns ten.'], ['filter', 2, 'Filters for the divers.']],
  rust: [['scrap', 15, 'Scrap. All of it. Any of it.'], ['powder', 8, 'Powder, dry.', 'amber'], ['stew', 2, 'Hot food. The night shift has eaten the soap.'], ['potato', 6, 'Potatoes for the forge crew.'], ['elec', 2, 'Electronics for the lamps on the platform. They have begun to stutter.'], ['shell', 10, 'Shells.', 'amber'], ['tushonka', 2, 'Tushonka. Unopened this time.'], ['bandage', 3, 'Bandages. The hammer again.']],
};

// Everyone who lives out there, or stands in the way.
export const LOCALS = {
  arkady: { n: 'Arkady', r: 'Keeps the east gate shut', look: { coat: S, ci: 3, hat: 'cap', hatc: R, scarf: R[4], beard: S[5], skin: 2 } },
  // Rybachya
  lavr: { n: 'Lavr', r: 'Holds the end of the rope', look: { coat: U, ci: 1, hat: 'cap', hatc: S, beard: S[6], hair: S[6], scarf: A[1], skin: 2 } },
  nonna: { n: 'Nonna', r: 'Smokes everything', look: { coat: R, ci: 2, hat: 'kerchief', hatc: U.concat(U[3]), skirt: 1, apron: 1, skin: 3 } },
  glasha: { n: 'Glasha', r: 'Rings the bell', look: { coat: U, ci: 2, hair: B[3], long: 1, scarf: R[4], skin: 3, small: 1 } },
  vadim: { n: 'Vadim', r: 'Diver', look: { coat: S, ci: 1, hat: 'balaclava', hatc: S, armor: 1, skin: 1 } },
  timokha: { n: 'Timokha', r: 'Not here to talk', look: { coat: G, ci: 1, hat: 'ushanka', hatc: B, beard: B[3], skin: 1 } },
  fish1: { n: 'Net mender', r: '', look: { coat: S, ci: 4, hat: 'kerchief', hatc: E, skirt: 1, skin: 1 } },
  fish2: { n: 'Old fisher', r: '', look: { coat: B, ci: 3, hat: 'hood', hatc: U.concat(U[3]), hi: 1, beard: S[6], skin: 2 } },
  // Kuznechnaya
  bronya: { n: 'Colonel Bronya', r: 'Commands Kuznechnaya, this week', look: { coat: S, ci: 2, hair: S[6], hat: 'cap', hatc: E, armor: 1, scarf: E[2], skin: 2 } },
  ignat: { n: 'Ignat', r: 'Gunsmith. Talks to them, not to you', look: { coat: B, ci: 2, hair: S[5], beard: S[5], glasses: 1, apron: 1, skin: 2 } },
  zhanna: { n: 'Zhanna', r: 'Counts what goes out', look: { coat: G, ci: 2, hair: R[3], hat: 'bun', armor: 1, skin: 3 } },
  kolun: { n: 'Sergeant Kolun', r: 'Has nailed the roadblock together himself', look: { coat: S, ci: 2, hat: 'helmet', armor: 1, beard: R[2], scarf: E[2], skin: 1 } },
  rust1: { n: 'Smith', r: '', look: { coat: B, ci: 1, hat: 'cap', hatc: B, apron: 1, beard: B[1], skin: 1 } },
  rust2: { n: 'Stoker', r: '', look: { coat: R, ci: 1, hat: 'balaclava', hatc: S, skin: 0 } },
  rust3: { n: 'Town guard', r: 'Looks past you', look: { coat: S, ci: 2, hat: 'helmet', armor: 1, scarf: E[2] } },
  lyova: { n: 'Lyova', r: 'Eight. Counts cartridges', look: { coat: S, ci: 3, hat: 'cap', hatc: E, small: 1, skin: 3 } },
};

export const CHAT = {
  fish1: ['Every knot is a fish that did not get away.', 'I mend it in the morning. Something opens it in the night. We have an arrangement.', 'The water is a hand higher than last year. We moved the beds. We did not discuss it.'],
  fish2: ['Before, this was the station for the Fisheries Ministry. Now it is one.', 'Never say how many you have caught. It listens.', 'A blind fish turns towards you all the same. I respect that.'],
  rust1: ['WHAT?', 'He has hit that rail every other second since the doors closed. When it stops, everybody wakes up.', 'They say somebody hammers here at night. After the shift. We have counted ourselves. We are all in bed.'],
  rust2: ['Warmest place in the Metro. You can have my job.', 'We burn sleepers from the lines nobody uses. Some of them scream. It is only the tar.', 'Do not look into it too long. It starts to look like a window.'],
  rust3: ['Move along.', 'The Colonel says peace. The Colonel said that last week as well, the other Colonel.', 'Good boots. No, I am only saying.'],
  lyova: ['Four thousand and eleven. You made me lose count. No, you did not. Four thousand and twelve.', 'I am not allowed to touch the ones with red on. There are nine hundred and six with red on.', 'My brother is on the wall. He has thirty. I gave him thirty-one.'],
  glasha: ['I ring at ten. If I do not, it thinks nobody is home.', 'It answered once. Not with a bell.', 'Grandfather Lavr says it is a pipe. He says it very loudly.'],
};
export const CATCH = [['carp', 0.56], ['eel', 0.2], ['wetboot', 0.1], ['bottle', 0.08], ['caps', 0.06]]; // what bites, and how often
