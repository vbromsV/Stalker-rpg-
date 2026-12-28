// Kuznechnaya: what can be forged and how well, who orders weapons, what the slag hides, and who lives there. The rules are in src/smithy.js.

// ---------- your own fire ----------
export const RENT = 3, HEATS = 2, PER_DAY = 2, BEAT = 1.6, STROKES = 10; // rounds a day, reheats in one piece, pieces a day, seconds between the blows of the big hammer
export const FORMS = {
  tesak: { need: { scrap: 8, wood: 1 }, w: 'A short blade. Quick, and forgiving to make.' },
  rogatina: { need: { scrap: 9, wood: 4 }, w: 'A boar spear. There are no boars. There are other things.' },
  kuvalda: { need: { scrap: 14, wood: 2 }, w: 'A sledgehammer. Slow, and it only has to happen once.' },
  samopal: { need: { scrap: 10, wood: 3, gunpart: 3 }, w: 'A pistol for one rifle cartridge. Everything about it is slightly too much.' },
};
export const METAL = { // up = helps, top = the best it can ever be without water
  plain: { n: 'Plain scrap', add: {}, up: 0, top: 2, d: 'It becomes something. Rarely something good.' },
  spring: { n: 'With pre-war parts', add: { core: 2 }, up: 0.05, top: 3, d: 'Old springs. They want to go back to being straight.' },
  old: { n: 'With old steel', add: { bloom: 3 }, up: 0.1, top: 4, d: 'From the slag. Somebody has already been angry at it once, and it is still here.' },
};
export const GRADE = [0.3, 0.5, 0.66, 0.84]; // how well you have to strike for each step
export const HOTNESS = [0.2, 0.2, 0.6, 0.85, 1, 1]; // what a stroke is worth, from cold to white
export const FIT = { tesak: ['slick', 'thirsty', 'lucky'], rogatina: ['long', 'bore', 'lucky'], kuvalda: ['bore', 'burst', 'greedy'], samopal: ['pierce', 'true', 'fire'] }; // the first gift depends on what it is
export const WORDS = ['It is bent. It is yours.', 'It is straight, from most sides.', 'Ignat looks at it for a while, and then he puts it down carefully.', 'Two people have stopped working to look at it.', 'It rings when you put it down, and it goes on ringing.'];

// ---------- who gets them? ----------
// Each side orders something every day. g = [what, how many, at least this grade]. The wagon goes once a day.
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

// ---------- the slag ----------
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
  ['hearth', 'Prokhor, who rents out the fire', [27.8, 17], 0, ['Three rounds a day. The fire is included. The fingers are your own.', 'Listen for Matushka. When she lands, you land.'], 'n'],
  ['order', 'Order clerk', [64.6, 17], 0, ['One wagon a day. ONE.', 'I do not decide who gets them. I am only the one who knows.'], 'n'],
  ['slag', 'Slag woman', [41.4, 53.8], 0, ['It is new every morning. Like bread, only worse.', 'If it ticks, it is not a clock.'], 'n'],
  ['boy', 'Apprentice', [[24.5, 30], [47, 35.25]], 0, ['I carry the hot ones. The others carry the heavy ones.', 'WHAT? Oh. I thought you said something.']],
  ['grind', 'Grinder', [19.8, 18.4], 2, ['Everything has an edge. You only have to take the rest away.', 'Do not stand in the sparks. Or do. It is a free station.']],
  ['cook', 'Woman cooking soup', [80.2, 31.2], 2, ['Soup. There is iron in it. That is not a joke, I found a nut.', 'They eat with their gloves on.'], 'n'],
  ['old', 'Old deserter', [73, 29.6], 0, ['I was on the other side. It looked just like this one.', 'Nobody asks here. That is the whole point of here.']],
  ['shift', 'Night shift', [[34, 41], [29.75, 40.75], [29, 43.75], [30.25, 44.5], [30.5, 44.75], [30.5, 45.25], [28.5, 46.75], [28.5, 48.5]], 0, ['My shift ended. I do not know what to do with my hands.', 'Count the strokes on the way out. It gets you to the door.'], 'n'],
  ['wife', 'Rivet woman', [43.4, 43.4], 0, ['Long ones. Short ones. Ones that somebody has bitten.', 'I had a piano. Now I have rivets. It is the same fingers.']],
  ['des', 'Man with a white armband', [75, 29.2], 0, ['The one next to me shot at me on Tuesday. He says it was Wednesday.', 'I am only here for a spring.']],
  ['fin', 'Man with a red scarf', [76.8, 29.2], 0, ['I found some money. It is good money. Do not ask.', 'Nice boots. I am only saying.']],
  ['col', 'Soldier in a mask', [78.6, 29.4], 0, ['Two hundred. Sign here. No. HERE.', 'I am not talking to those people. I am standing next to them.']],
  ['sell', 'Gun seller', [67.8, 30.8], 0, ['Used once. By somebody who missed.', 'It does not come with a story. Stories cost extra.']],
  ['sell2', 'Woman selling guns', [77.6, 24.8], 0, ['Hold it. Heavy? That is how you know.', 'I sell to all three. That is what I call peace.']],
  ['turn', 'Turner', [48.8, 41.4], 3, ['Bring me parts. I do not ask who they are from.', 'A hundredth of a millimetre. That is how close I like people.']],
  ['cart', 'Porter', [[15, 28.75], [13.5, 44.25], [14.75, 45.25], [26, 49]], 0, ['Three tolls. I paid three tolls to carry one barrel.', 'Mind your knees!']],
  ['kid', 'Cartridge girl', [[56.5, 21], [58.25, 30.25], [60.25, 31.5]], 0, ['Forty-one. Forty-two. You made me lose count.', 'The one in the mask gave me a button.']],
  ['drunk', 'Man on leave', [76, 32.4], 1, ['Tomorrow we shoot at each other again. Tonight he is paying.', 'I have a sister. Had. Have.'], 'n'],
  ['guard', 'Sentry', [13, 28.8], 0, ['Weapons on the wall. All of them. The one in the boot too.', 'It hangs there until you leave. Nothing has ever been missing. Twice something was added.'], 'n'],
  ['tag', 'Woman at the weapon wall', [17.6, 28], 0, ['Number sixty-one. Do not lose the number.', 'I have kept one here for nine years. He said he would be back for it.']],
  ['new', 'Newcomer', [18.4, 29.2], 1, ['Is it always this loud?', 'I came to buy a stove.']],
  ['warm', 'Man in from the cold', [18.8, 47.2], 1, ['Top row is for married people. It is warmer.', 'I had number seven. Then I snored.'], 'n'],
  ['mum', 'Mother of two', [22.6, 47.4], 0, ['They sleep through the hammer. They wake up when it stops.', 'Feel the wall. No, with your back.']],
  ['kid2', 'Boy', [[21, 48.25], [19, 48.25]], 0, ['I can sleep standing up. Want to see?', 'My father is the third stroke from the left.']],
  ['soup', 'Widow with a ladle', [16.2, 51.6], 0, ['Beet. Or it was next to a beet.', 'One bowl, one story. Short ones are fine.']],
  ['coal', 'Coal carrier with an apron', [[26.25, 36.5], [26.5, 36.5], [32, 36.75]], 0, ['It is not coal. It is chairs. But we say coal.', 'I was a dancer. Do not laugh.']],
  ['bell', 'Bellows man', [35, 30.4], 3, ['In. Out. In. Out. It is not difficult. It is only long.', 'If I stop, everybody turns round.']],
  ['oil', 'Quencher', [53.8, 36], 3, ['Oil forgives. Water does not.', 'That hiss? That is it saying thank you.']],
  ['wash', 'Washerwoman', [41, 16.8], 0, ['White does not exist here. We have three kinds of grey.', 'I hang it out black and take it in black.']],
  ['play', 'Woman with a hammer', [49.4, 32.6], 0, ['Matushka does the hard part. I do the pretty part.', 'My arm is thicker than my husband.']],
  ['deaf', 'Old smith', [37.6, 35.6], 0, ['YES. IT IS A NICE DAY.', 'Thirty years beside her. I hear her when I sleep. I hear nothing else.']],
  ['spy', 'Man reading a newspaper', [51, 16.8], 0, ['I am not listening.', 'This paper is from before. I like how it ends.']],
  ['clerk2', 'Counting woman', [61, 19.8], 1, ['Nine cases out, eight cases in. So somebody has a birthday.', 'Zhanna counts what goes out. I count Zhanna.']],
  ['shot', 'Man testing a rifle', [73.6, 50.6], 2, ['Low and left. It is always low and left.', 'I am not aiming at you. That is the problem with it.']],
  ['bet', 'Man taking bets', [70.4, 53.8], 1, ['Two caps on the round one. Nobody ever takes the square one.', 'I bet against myself, to be on the safe side.']],
  ['fix', 'Loader', [[67, 51], [58.25, 51.5]], 0, ['Up the hill it is iron, down the hill it is slag.', 'Do not touch the cart. It is thinking about falling over.']],
];
// and the hands of the place, who have no time to be anybody
export const HANDS = [[42, 34.6], [40, 37], [44.6, 38.6], [31.6, 30.8], [30.6, 40.6], [54.2, 31], [53.8, 40.8], [48.8, 40.4], [28.6, 32.6], [56.8, 36.6], [36.6, 40.8], [21.8, 33.6], [17.4, 18.6], [24.4, 19], [25.6, 17.8], [12.6, 18.4], [36, 18.8], [44.2, 16.6], [48.4, 16.4], [58.6, 17.6], [61.6, 17.6], [67.6, 17.4], [69, 21], [61.6, 31.6], [69.6, 32], [60.8, 36.4], [71.6, 30], [73.8, 33], [79.4, 33.4], [76, 25.2], [80, 25.4], [36.6, 53.8], [44.4, 51.6], [49.8, 53.2], [47.6, 57.2], [64.8, 50], [69.6, 50], [66, 53], [38, 48.8], [47.4, 47.6], [14.8, 47], [11.8, 34.6]];
export const GRUNTS = ['Mind your back.', 'Hot. HOT.', 'Not now.', 'Is it lunch yet?', 'You are standing in my light.', 'Hold this. No. Give it back.', 'It was square when I got it.', 'Seven more. Then seven more.', 'I have sparks in my beard again.', 'Who took my tongs?', 'Matushka is in a good mood today.', 'If it smokes, blow on it. If it screams, let go.', 'My ears went in the spring.', 'It will hold. It will hold for a while.', 'That one goes to the Column. That one too. That one is a spoon.', 'Say it again, after the stroke.', 'I dream in time with her.', 'Do not look into it.'];
