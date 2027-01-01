// Kuznechnaya: what can be forged and how well, who orders weapons, what the fall hides, and who lives there. The rules are in src/smithy.js.

// ---------- your own fire ----------
export const RENT = 3, HEATS = 2, PER_DAY = 2, BEAT = 1.6, STROKES = 10; // rounds a day, reheats in one piece, pieces a day, seconds between the strokes on the rail
export const FORMS = {
  tesak: { need: { scrap: 8, wood: 1 }, w: 'A short blade. Quick, and forgiving to make.' },
  rogatina: { need: { scrap: 9, wood: 4 }, w: 'A boar spear. There are no boars. There are other things.' },
  kuvalda: { need: { scrap: 14, wood: 2 }, w: 'A sledgehammer. Slow, and it only has to happen once.' },
  samopal: { need: { scrap: 10, wood: 3, gunpart: 3 }, w: 'A pistol for one rifle cartridge. Everything about it is slightly too much.' },
};
export const METAL = { // up = helps, top = the best it can ever be without water
  plain: { n: 'Plain scrap', add: {}, up: 0, top: 2, d: 'It becomes something. Rarely something good.' },
  spring: { n: 'With pre-war parts', add: { core: 2 }, up: 0.05, top: 3, d: 'Old springs. They want to go back to being straight.' },
  old: { n: 'With old steel', add: { bloom: 3 }, up: 0.1, top: 4, d: 'From the fall. A whole city has come down on it, and it is still here.' },
};
export const GRADE = [0.3, 0.5, 0.66, 0.84]; // how well you have to strike for each step
export const HOTNESS = [0.2, 0.2, 0.6, 0.85, 1, 1]; // what a stroke is worth, from cold to white
export const FIT = { tesak: ['slick', 'thirsty', 'lucky'], rogatina: ['long', 'bore', 'lucky'], kuvalda: ['bore', 'burst', 'greedy'], samopal: ['pierce', 'true', 'fire'] }; // the first gift depends on what it is
export const WORDS = ['It is bent. It is yours.', 'It is straight, from most sides.', 'Ignat looks at it for a while, and then he puts it down carefully.', 'Two people have stopped working to look at it.', 'It rings when you put it down, and it goes on ringing.'];

// ---------- who gets them? ----------
// Each side orders something every day. g = [what, how many, at least this grade]. The handcart goes once a day.
export const WANTS = {
  des: [['rev', 24], ['bandage', 3], ['shell', 12], ['arm', 1, 0], ['tushonka', 3], ['long', 8]],
  fin: [['shell', 15], ['arm', 1, 1], ['gunpart', 5], ['rev', 30], ['spirit', 2], ['arm', 1, 0]],
  col: [['long', 14], ['arm', 1, 2], ['gunpart', 7], ['filter', 2], ['rev', 40], ['arm', 1, 1]],
};
export const PAYS = { des: 0.85, fin: 1.05, col: 1.25 }; // the poor ones pay badly, and remember it longer
export const LIKE = { des: 11, fin: 8, col: 6 };
export const ASKS = {
  des: ['"We do not want to win. We want to be left alone, and that costs cartridges too."', '"Only so that they see we have them. That is usually enough."'],
  fin: ['"We have lost ours. All of them. At the same time. It was a very sad day."', '"It is for a collection."'],
  col: ['"Form eleven. The Colonel requires. Quantity as below."', '"To be delivered. To be signed for. Not to be discussed."'],
};
export const TOOK = {
  des: 'Two men with white armbands carry it off between them, carefully, the way you carry somebody who is asleep.',
  fin: 'They have opened it before you let go of it. One of them has already lost his.',
  col: 'It is counted, weighed and stamped. So are you, very nearly.',
};
export const WON = { des: 'The Deserters stood still last night, and this time nobody walked over them.', fin: 'The Finders had new things to find with last night.', col: 'The Column had enough of everything last night. You could hear it.' };

// ---------- what came down the escalator shaft ----------
export const SLAG = { w: 7, h: 5, duds: 5, max: 12, cool: 6 };
export const DEPTH = [ // what lies how deep: [item or caps/rounds, weight, from, to]
  [['', 3], ['scrap', 6, 1, 3], ['wire', 1, 1, 1]],
  [['', 2], ['scrap', 5, 2, 3], ['wire', 2, 1, 2], ['rev', 2, 3, 6]],
  [['', 2], ['scrap', 3, 2, 4], ['gunpart', 3, 1, 2], ['shell', 1, 2, 4], ['caps', 1, 5, 12]],
  [['', 1], ['scrap', 2, 3, 5], ['gunpart', 3, 1, 3], ['bloom', 3, 1, 1], ['core', 1, 1, 1]],
  [['scrap', 1, 4, 6], ['bloom', 5, 1, 2], ['core', 2, 1, 1], ['gunpart', 2, 2, 3], ['medal', 0.4, 1, 1]],
];

// ---------- everybody ----------
export const FOLK = [
  ['hearth', 'Prokhor, who rents out the fire', [56.6, 30.8], 0, ['Three rounds a day. The fire is included. The fingers are your own.', 'Listen for Matushka. When she rings, you land.'], 'n'],
  ['order', 'Order clerk', [49.8, 30.5], 0, ['One handcart a day. ONE.', 'I do not decide who gets them. I am only the one who knows.'], 'n'],
  ['slag', 'Woman at the fall', [69, 32.4], 0, ['More comes down every night. Nobody has ever heard it stop.', 'If it ticks, it is not a clock.'], 'n'],
  ['boy', 'Apprentice', [[54, 31.5], [60.25, 33], [60.5, 33.25], [60.75, 33.5], [60.75, 37.25], [60.5, 37.5], [59.75, 37.5], [59.5, 37.75], [51, 37.75]], 0, ['I carry the hot ones. The others carry the heavy ones.', 'WHAT? Oh. I thought you said something.']],
  ['grind', 'Grinder', [34, 32.4], 2, ['Everything has an edge. You only have to take the rest away.', 'Do not stand in the sparks. Or do. It is a free station.']],
  ['cook', 'Woman cooking soup', [48.8, 32.8], 2, ['Soup. There is iron in it. That is not a joke, I found a nut.', 'They eat with their gloves on.'], 'n'],
  ['old', 'Old deserter', [46.6, 12.8], 0, ['I was on the other side. It looked just like this one.', 'Nobody asks here. That is the whole point of here.']],
  ['shift', 'Night shift', [[60, 39.5], [71.25, 42], [71.5, 42]], 0, ['My shift ended. I do not know what to do with my hands.', 'Count the strokes on the way out. It gets you to the door.'], 'n'],
  ['wife', 'Rivet woman', [52.4, 38.6], 0, ['Long ones. Short ones. Ones that somebody has bitten.', 'I had a piano. Now I have rivets. It is the same fingers.']],
  ['des', 'Man with a white armband', [41.8, 31.3], 0, ['The one next to me shot at me on Tuesday. He says it was Wednesday.', 'I am only here for a spring.']],
  ['fin', 'Man with a red scarf', [43.4, 31.3], 0, ['I found some money. It is good money. Do not ask.', 'Nice boots. I am only saying.']],
  ['col', 'Soldier in a mask', [45, 31.3], 0, ['Two hundred. Sign here. No. HERE.', 'I am not talking to those people. I am standing next to them.']],
  ['sell', 'Gun seller', [62.6, 32.4], 0, ['Used once. By somebody who missed.', 'It does not come with a story. Stories cost extra.']],
  ['sell2', 'Woman selling guns', [62.8, 30.8], 0, ['Hold it. Heavy? That is how you know.', 'I sell to all three. That is what I call peace.']],
  ['turn', 'Turner', [57, 32.1], 3, ['Bring me parts. I do not ask who they are from.', 'A hundredth of a millimetre. That is how close I like people.']],
  ['cart', 'Porter', [[12.75, 31], [13.5, 38.5], [13, 43]], 0, ['Three tolls. I paid three tolls to carry one barrel.', 'Mind your knees!']],
  ['kid', 'Cartridge girl', [[57, 24.5], [57.25, 30.25]], 0, ['Forty-one. Forty-two. You made me lose count.', 'The one in the mask gave me a button.']],
  ['drunk', 'Man on leave', [40.4, 32.2], 1, ['Tomorrow we shoot at each other again. Tonight he is paying.', 'I have a sister. Had. Have.'], 'n'],
  ['guard', 'Sentry', [10.6, 30.4], 0, ['Weapons on the wall. All of them. The one in the boot too.', 'It hangs there until you leave. Nothing has ever been missing. Twice something was added.'], 'n'],
  ['tag', 'Woman at the weapon wall', [8.6, 30.4], 0, ['Number sixty-one. Do not lose the number.', 'I have kept one here for nine years. He said he would be back for it.']],
  ['new', 'Newcomer', [16.6, 29], 1, ['Is it always this loud?', 'I came to buy a stove.']],
  ['warm', 'Man in from the cold', [48.8, 38.4], 1, ['Top bunk is for married people. It is warmer.', 'I had number seven. Then I snored.'], 'n'],
  ['mum', 'Mother of two', [43, 38], 0, ['They sleep through the ringing. They wake up when it stops.', 'Three in one bunk. Then nobody can fall out.']],
  ['kid2', 'Boy', [[41, 39], [37.5, 39.25]], 0, ['I can sleep standing up. Want to see?', 'My father is the third stroke from the left.']],
  ['soup', 'Widow with a ladle', [45.4, 38.8], 0, ['Beet. Or it was next to a beet.', 'One bowl, one story. Short ones are fine.']],
  ['coal', 'Coal carrier with an apron', [[80, 31.25], [90, 31]], 0, ['It is not coal. It is chairs. But we say coal.', 'I was a dancer. Do not laugh.']],
  ['bell', 'Bellows man', [53.2, 30.3], 3, ['In. Out. In. Out. It is not difficult. It is only long.', 'If I stop, everybody turns round.']],
  ['oil', 'Quencher', [55.4, 32.7], 3, ['Oil forgives. Water does not.', 'That hiss? That is it saying thank you.']],
  ['wash', 'Washerwoman', [62.6, 39.6], 0, ['White does not exist here. We have three kinds of grey.', 'I hang it out black and take it in black.']],
  ['play', 'Woman with a hammer', [55.4, 31.1], 0, ['Matushka says when. I say where.', 'My arm is thicker than my husband.']],
  ['deaf', 'Old man with a stick', [50.9, 30.8], 0, ['YES. IT IS A NICE DAY. Move, I have to hit her again.', 'She is a piece of rail. I hit her, and then they all hit theirs. Otherwise nobody could hold the time.']],
  ['spy', 'Man reading a newspaper', [35.4, 32.8], 0, ['I am not listening.', 'This paper is from before. I like how it ends.']],
  ['clerk2', 'Counting woman', [79.6, 20.2], 1, ['Nine cases out, eight cases in. So somebody has a birthday.', 'Zhanna counts what goes out. I count Zhanna.']],
  ['shot', 'Man testing a rifle', [92.6, 29], 2, ['Low and left. It is always low and left.', 'I am not aiming at you. That is the problem with it.']],
  ['bet', 'Man taking bets', [90.4, 36.4], 1, ['Two caps on the round one. Nobody ever takes the square one.', 'I bet against myself, to be on the safe side.']],
  ['fix', 'Loader', [[65, 31.8], [58.6, 31.4]], 0, ['The escalator used to go up. Now everything else comes down.', 'Do not touch the heap. It is thinking about falling over.']],
];
// and those who only pass the time here: on nobody's side, or on somebody's
export const HANDS = [[34.6, 15.1, 'des'], [39.6, 13.5, 'des'], [44.4, 11.8, 'des'], [56, 11.9, 'des'], [49, 12.4, 'des'], [32.8, 30.8, 'des'], [70, 21.5, 'col'], [76, 19.4, 'col'], [81, 20.1, 'col'], [86, 21.2, 'col'], [91.6, 26, 'col'], [61.6, 31.6, 'col'], [31, 52.3, 'fin'], [38, 54.3, 'fin'], [46, 54.3, 'fin'], [49, 55.2, 'fin'], [53, 54.3, 'fin'], [58, 53.4, 'fin'], [47, 30.4, 'fin'], [20.6, 27.1], [30.4, 24.1], [36, 24.5], [47, 24.4], [51, 23.7], [59.6, 23.3], [24, 41.6], [30.4, 39.7], [34.6, 39.7], [56.6, 39], [68.8, 41], [76, 42.3], [86.6, 40.7], [72.6, 31.8], [64.6, 31.6], [53.4, 32.8], [34.2, 28], [13.4, 34.8], [49.8, 18]];
export const GRUNTS = ['Mind your back.', 'Hot. HOT.', 'Not now.', 'Is it lunch yet?', 'You are standing in my light.', 'Hold this. No. Give it back.', 'It was square when I got it.', 'Seven more. Then seven more.', 'I have sparks in my beard again.', 'Who took my tongs?', 'Matushka is in a good mood today.', 'If it smokes, blow on it. If it screams, let go.', 'My ears went in the spring.', 'It will hold. It will hold for a while.', 'That one goes to the Column. That one too. That one is a spoon.', 'Say it again, after the stroke.', 'I dream in time with her.', 'Do not look into it.'];
