// Rybachya: what swims where, what it likes, who else weighs fish, and everybody who lives there.
// ---- the pots: [id, name, x, y, what the water is like]
export const POTS = [
  ['lofts', 'Under the net lofts', 5.7, 32.6, 'Shallow and still. Things grow on the piles, and other things come to eat them.'],
  ['wheel', 'By the big wheel', 57.4, 21.8, 'The water runs here, and it is cold. Whatever stands still in it is strong.'],
  ['gut', 'Below the gutting tables', 47.4, 48.6, 'Everything nobody wants goes over the edge here. It never reaches the bottom.'],
  ['deep', 'The middle of the harbour', 36, 35.9, 'The line runs out and out. You stop before it does.'],
  ['car', 'Along the drowned carriage', 69.8, 44.9, 'You can see a row of windows down there. One of them is open.'],
];
export const KG = { carp: [0.5, 3.2], eel: [0.4, 2.6], cray: [0.1, 0.5], pike: [1.6, 7], som: [4, 14], grandad: [11, 13] };
// how much of each there is in each place
export const SWIM = { lofts: { carp: 6, eel: 1, cray: 2, pike: 0.4 }, wheel: { carp: 1.5, eel: 1.5, pike: 4, cray: 0.5 }, gut: { cray: 6, eel: 2.5, carp: 1, som: 0.3 }, deep: { carp: 1, pike: 2, som: 1.6, eel: 1 }, car: { eel: 6, cray: 1, som: 0.6, pike: 0.6 } };
export const TIDE = { high: { pike: 1.7, som: 1.4, cray: 0.6, eel: 0.8 }, low: { cray: 1.8, eel: 1.5, pike: 0.6, som: 0.6 } };
// bait: what kind it is, and who cares for that kind
export const BAIT = { pale: 'green', potato: 'green', onion: 'green', beet: 'green', tomato: 'green', tail: 'meat', pork: 'meat', carp: 'fish', cray: 'fish', glowcap: 'light' };
export const LIKES = { green: { carp: 3, cray: 1, eel: 0.4, pike: 0.15, som: 0.2 }, meat: { cray: 3, eel: 2.4, carp: 0.4, pike: 0.8, som: 0.7 }, fish: { pike: 3.2, eel: 1.6, som: 1.3, cray: 1, carp: 0.1 }, light: { som: 2.8, pike: 1, eel: 1.2, carp: 0.6, cray: 0.4 } };
export const KINDS = { green: 'something that grew', meat: 'meat', fish: 'fish', light: 'something that glows' };
export const ODD = [['bottle', 1], ['wetboot', 1], ['scrap', 2], ['cloth', 2], ['oldradio', 1], ['medal', 1]];
// ---- the weighing. kg: from, to. at: when they come with it
export const RIVALS = [
  { n: 'Little Fedka', kg: [0.8, 4], at: 1150, out: 'Little Fedka looks at his fish, and then at yours, and says a word he is too young for.' },
  { n: 'Old Kondrat', kg: [2, 6.5], at: 1170, out: 'Old Kondrat says that they were bigger before. He says it to the fish.' },
  { n: 'Marusya from the yard', kg: [2.5, 9], at: 1225, out: 'Marusya from the yard shakes your hand hard, and holds it a little too long.' },
  { n: 'The one who never says anything', kg: [1, 13], at: 1270, out: 'The one who never says anything does not say anything.' },
];
export const RECORD = { n: 'Vadim\'s father', kg: 14.6 };
// ---- the night boat: what you notice when it is this near
export const NEAR = [
  'Behind the boat there is only water.',
  'A ring spreads on the water, over there. Something was up to breathe.',
  'It is quiet. The drops have stopped falling from the roof, or you have stopped hearing them.',
  'The water behind the boat is smooth, in a long stripe. The stripe turns when you turn.',
  'Something strokes along the bottom of the boat, from one end to the other. It takes a long time.',
];
export const OUT = ['The jetty. You can touch it.', 'The lamps of the village lie in a row behind you.', 'You hear somebody laugh back there, but not who it is.', 'The village is one single light now.', 'The columns stand in the water without a roof over them that you can see.', 'There is a station out here. Nobody has printed it on any map. The clock shows five past ten.', 'There are no walls. You shout, and nothing comes back.'];
// ---- everybody: [id, who, where or a way, facing (0 = towards you), what they say, 'n' = up at night, 'e' = in the evening]
export const FOLK = [
  ['scale', 'Trofim at the scale', [38.4, 34.4], 0, ['I only read what it says.', 'Hands off the pan. HANDS OFF THE PAN.'], 'n'],
  ['ferry', 'Matryona', [39.2, 38.2], 2, ['It is not the dark you should mind. It is when the dark moves.', 'I had two brothers with better boats.'], 'n'],
  ['wash', 'Washerwoman', [56.4, 33.4], 0, ['Everything dries in the end. Everything smells of fish in the end.', 'One sock short again. I do not blame the current.']],
  ['boat', 'Boatman', [22.2, 32.6], 1, ['Two rounds to the far jetty. Three if you want me to row back.', 'I had a tram once. Same work. Fewer eels.']],
  ['gut', 'Fish gutter with an apron', [43.8, 46.6], 0, ['Look away if you like. The fish does not mind.', 'The blind ones have the best livers. Do not ask me why.']],
  ['gut2', 'Woman with an apron and a knife', [44.6, 47.4], 1, ['She talks. I cut. It is a good marriage, and we are not even married.', 'The heads go in the soup. The eyes would too, if they had any.']],
  ['plank', 'Carpenter', [[8.38, 15.88], [29.38, 15.88], [47.88, 15.88], [61.38, 15.88]], 0, ['That board is new. That one is old. That one I would not stand on.', 'I nail it, the water loosens it. We respect each other.']],
  ['kid1', 'Boy with a jar', [[13.63, 24.63], [10.63, 25.88], [10.63, 28.88], [14.63, 28.88], [14.63, 29.38], [14.88, 32.38], [14.88, 32.63], [14.88, 32.88]], 0, ['There is a fish in here. It is very small. You have to believe in it.', 'I can swim. Nobody has seen it, but I can.']],
  ['kid2', 'Girl with a stick', [[45.13, 24.88], [49.63, 24.63], [49.88, 24.88], [50.88, 24.63], [51.38, 24.63], [51.38, 23.38], [50.13, 23.38], [46.13, 22.63], [46.13, 22.38], [34.88, 22.38], [34.88, 22.63], [34.13, 29.88], [34.13, 31.13], [35.38, 31.13], [42.13, 31.38], [42.13, 30.88], [45.13, 30.88], [47.38, 30.63], [47.63, 30.63]], 0, ['I am measuring. It is one stick deep. It was one stick yesterday too.', 'Vadim says there is a train down there with the lights on. I said wave to it.']],
  ['old', 'Old woman', [24.2, 23], 0, ['My son went up to look at the river. It is still there, he said. That was the last thing.', 'Sit. It is dry on this side.']],
  ['smoke', 'Smoker', [35.2, 47], 1, ['Alder chips. Do not ask where I find alder.', 'Smoke gets into everything. It is the nicest thing that does.']],
  ['net', 'Net hauler', [66.8, 35.4], 2, ['Heavy. It is always a boot, but it is always heavy.', 'Quiet out here. That is why I took this end.']],
  ['two', 'Newcomer from another line', [61.4, 22.6], 0, ['We came by boat. I did not know there was a way to come by boat.', 'I have slept in a barrel for a month. When I lie in a bed I fall out of it.']],
  ['eel', 'Eel seller', [48.6, 23.3], 0, ['Eels! Mostly eels!', 'It is dead. It is only stubborn.']],
  ['mend', 'Boat mender', [57.4, 44.8], 1, ['Tar, cloth, tar. Then you pray, and then more tar.', 'Every boat here has been a door at some point.']],
  ['sis', 'Net girl', [17, 34.8], 0, ['Over, under, pull. Over, under, pull. Now I have lost count, thank you.', 'Glasha rings the bell. I would have rung it louder.']],
  ['cust', 'Customer', [51.6, 24.4], 2, ['Is it fresh? Is it fish?', 'I walked from Rynochnaya for this. On boards.']],
  ['carry', 'Water porter', [[67.63, 25.13], [67.63, 29.13], [67.63, 30.38], [66.63, 31.13], [66.63, 32.63]], 0, ['Water everywhere, and I carry water. I have heard that joke.', 'Boiled twice. Three times for the children.']],
  ['hut', 'Man on his doorstep', [9, 36.4], 0, ['The house goes up and down with me. I sleep like a baby.', 'Upstairs is new. Upstairs is also on top of my bed.']],
  ['guard', 'Watchman', [10.6, 23.2], 2, ['Weapons down. Boots off if you sleep here.', 'If the marker goes over the red line you hear the bell. If you do not hear the bell, run anyway.'], 'n'],
  ['barrel', 'Man half out of a barrel', [47.4, 24.8], 0, ['One metre eighty long. I am one eighty-four. In the end you get used to it.', 'It held herring. Three hundred of them. Now it holds me, and it complains more.']],
  ['berth', 'Night fisher who cannot sleep', [27.4, 21.8], 0, ['I sleep by day. I would sleep by day, if they stopped ringing things.', 'You hear them under the floor, if you lie still. Do not lie still.']],
  ['roof', 'Woman on the carriage roof', [71.4, 45], 0, ['The carriage is ours. The roof, that is. The rest is let.', 'Somebody knocks from below sometimes. We knock back. One has to be polite.']],
  ['roof2', 'Boy with a line', [74.4, 44.9], 0, ['I have a bite. I have had it since Thursday.', 'Do not look through the window. Mama says.']],
  ['tar', 'Tar boiler', [55.2, 45], 2, ['Do not lean on anything until tomorrow.', 'It is the same tar in the boats, on the roofs, and in the coffee.']],
  ['oar', 'Oar carver', [60, 37], 3, ['An oar is a plank that has understood something.', 'Left ones cost more. People drop the left one.']],
  ['wheelm', 'Wheel minder', [53.6, 21.8], 3, ['When it stops, the lamps go out. When the lamps go out, I run. That is the job.', 'Eleven buckets. There were twelve. The twelfth is somewhere it likes better.']],
  ['cook', 'Soup cook with an apron', [40.6, 45.2], 1, ['Today there is fish. Tomorrow I plan fish.', 'You may stir. Everybody who eats has stirred.']],
  ['eat1', 'Hungry boatman', [22.8, 46.8], UP(), ['I had a bone in there, I was saving it.', 'Salt? He asks for SALT.']],
  ['eat2', 'Girl who does not eat fish', [26, 46.4], UP(), ['I do not eat fish. It is hard for me here.', 'There was a potato in here last week. I think of it.']],
  ['scale1', 'Man who bets', [35.2, 34.8], UP(), ['I bet on the quiet one. The quiet one always wins, or he does not.', 'He has put a bolt in it. They all put a bolt in it.'], 'e'],
  ['scale2', 'Woman with a fish under her arm', [36.8, 35.4], UP(), ['Four kilos! With the head!', 'It was bigger when it was angry.'], 'e'],
  ['scale3', 'Boy on his toes', [40.6, 33.4], 3, ['Is it dead? Can I touch it? Is it dead NOW?', 'One day I shall have mine on the board.'], 'e'],
  ['scale4', 'Old boatman with an opinion', [32.6, 34], 2, ['That is not a fish. In my day that was bait.', 'The scale is right. It is the fish that are wrong.'], 'e'],
  ['pray1', 'Widow by the ropes', [49.6, 8], UP(), ['The third row, the ninth loop. I tied it myself. It is a bad knot. He would have laughed.', 'You may stand here. You do not have to say anything.'], 'n'],
  ['pray2', 'Woman who ties loops', [52.6, 8.4], UP(), ['One loop for each. We leave them open. In case.', 'I have made three too many. I do not know why. My hands did it.']],
  ['walk1', 'Fishwife', [[19.38, 32.13], [31.38, 32.88], [34.38, 32.88], [34.63, 32.38], [34.88, 32.38], [41.38, 32.38], [41.38, 32.63], [41.63, 33.88], [42.38, 33.88], [43.63, 33.63], [56.38, 33.63]], 0, ['Mind the edge. Everybody minds the edge, until they do not.', 'Fresh! Yesterday was fresh too!']],
  ['walk2', 'Loader', [[39.13, 36.63], [39.13, 41.63], [39.63, 42.63], [38.88, 44.13], [38.88, 45.13]], 0, ['Coming through! It drips!', 'Up with the full ones, down with the empty ones. That is all there is to it.']],
  ['walk3', 'Woman with a basket', [[34.88, 26.38], [34.13, 31.13], [34.88, 31.13]], 0, ['Three smoked, one eel, one that I do not know.', 'It moved. It is not supposed to move.']],
  ['bunk', 'Traveller who sleeps in his boots', [28, 7.6], 0, ['They rock you to sleep here, and I am not even on a boat.', 'I am going to Kuznechnaya. I have been going there since March.'], 'n'],
  ['yard', 'Boat builder', [66.4, 32.4], 0, ['It floats, or it is a table. Both sell.', 'I need one more door.']],
  ['yard2', 'Boy with a tar brush', [68, 37.2], 1, ['I am not allowed to paint the cat. I have asked.', 'It is on my hands. It has been on my hands since I was six.']],
];
function UP() { return 1; }
