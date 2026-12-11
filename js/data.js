window.WQ=window.WQ||{};
/* Wand Quest data: items, zones, quests, story and word content, scenarios. Plain classic script. */
WQ.data={
  SKINS:['#ffe0c2','#f1c27d','#c68642','#8d5524'],
  HAIRC:['#7a4a21','#1d1d1d','#e8c15a','#c2502b','#6b4bd1','#3aa8d8'],
  ROBES:[{id:'r0',n:'Sky robe',c:'#3a7bd5',p:0},{id:'r1',n:'Ember robe',c:'#e8553d',p:0},{id:'r2',n:'Forest robe',c:'#2f9e5b',p:0},{id:'r3',n:'Royal robe',c:'#7b4bd1',p:0},{id:'r4',n:'Sunny robe',c:'#f2a81d',p:50},{id:'r5',n:'Midnight robe',c:'#26324f',p:80},{id:'r6',n:'Bubblegum robe',c:'#ff6fae',p:80},{id:'r7',n:'Ocean robe',c:'#12a3a3',p:100}],
  HATS:[{id:'h0',n:'Classic hat',p:0},{id:'h4',n:'Cozy hood',p:0},{id:'hx',n:'No hat',p:0},{id:'h1',n:'Star hat',p:70},{id:'h3',n:'Top hat',p:90},{id:'h5',n:'Viking helmet',p:110},{id:'h2',n:'Golden crown',p:160}],
  TOOLS:[{id:'w0',n:'Oak wand',t:'wand',c:'#ffd23f',p:0},{id:'s0',n:'Wizard staff',t:'staff',c:'#9fe7ff',p:0},{id:'o0',n:'Crystal orb',t:'orb',c:'#c58bff',p:0},{id:'b0',n:'Spell book',t:'book',c:'#ff7b39',p:0},
 {id:'w1',n:'Frost wand',t:'wand',c:'#7fe3ff',p:60},{id:'w3',n:'Pixie wand',t:'wand',c:'#ff5fd2',p:80},{id:'s2',n:'Leaf staff',t:'staff',c:'#7cf26a',p:100},{id:'s1',n:'Dragon staff',t:'staff',c:'#ff5a3c',p:120},{id:'o1',n:'Sun orb',t:'orb',c:'#ffd23f',p:120},{id:'b1',n:'Star book',t:'book',c:'#5b3fb5',p:140}],
  ELEMS:[
 {id:'fire',n:'Fire',c:'#ff6b2c',spell:'Fireball',perk:'Super spells hit extra hard.',lv:1},
 {id:'ice',n:'Ice',c:'#7fe3ff',spell:'Ice Shard',perk:'A frost shield blocks your first mistake in each battle.',lv:1},
 {id:'nature',n:'Nature',c:'#6fdc5a',spell:'Vine Whip',perk:'Heal one heart every 4 right answers.',lv:1},
 {id:'storm',n:'Storm',c:'#ffe14d',spell:'Lightning Bolt',perk:'Super spells after only 2 right in a row.',lv:3},
 {id:'star',n:'Star',c:'#ff7ad9',spell:'Star Burst',perk:'Win 50% more coins.',lv:5}],
  ZONES:[
 {id:'woods',n:'Mossy Woods',subj:'math',d:'Number spells',bg:['#c9f5c4','#3f8f4f'],deco:'trees',
  m:[['slime','#6fd36b','Blip the Slime'],['mush','#e8553d','Spotty Shroom'],['slime','#4fc3e8','Wobble Slime'],['mush','#b06be0','Fizzy Shroom'],['rock','#8a8f98','Pebble Golem']]},
 {id:'lake',n:'Story Lake',subj:'read',d:'Word and story spells',bg:['#c7ecff','#2f86b5'],deco:'waves',
  m:[['frog','#59c38a','Ribbit'],['ghost','#dbe8ff','Boo Bubble'],['frog','#f2a81d','Croaky'],['ghost','#ffd1e8','Misty'],['frog','#7b4bd1','King Toad']]},
 {id:'caves',n:'Crystal Caves',subj:'mix',d:'Math and reading',bg:['#e6dcff','#4b3a8a'],deco:'crystals',
  m:[['bat','#8c6be0','Flapper'],['bat','#e05a8c','Squeaky'],['rock','#5ea7a0','Gem Golem'],['bat','#3d4a7a','Night Wing'],['rock','#c9853d','Boulder Boss']]},
 {id:'peak',n:'Dragon Peak',subj:'mix',d:'The final battle',bg:['#ffdcc0','#b5452f'],deco:'lava',boss:true,
  m:[['dragon','#e8553d','Ember the Dragon']]}],
  QUESTS:[
 {id:'q1',n:'Number Wizard',d:'Get 15 math answers right',k:'math',goal:15,r:40},
 {id:'q2',n:'Bookworm',d:'Answer 5 story questions right',k:'story',goal:5,r:40},
 {id:'q3',n:'Hot Streak',d:'Get 5 right in a row',k:'streak5',goal:1,r:30},
 {id:'q4',n:'Perfect Battle',d:'Win a battle without losing a heart',k:'perfect',goal:1,r:50},
 {id:'q5',n:'Word Master',d:'Get 8 spelling, rhyme or word questions right',k:'word',goal:8,r:40},
 {id:'q6',n:'Slime Squasher',d:'Beat 3 slimes',k:'slime',goal:3,r:30},
 {id:'q7',n:'Bat Catcher',d:'Beat 3 bats',k:'bat',goal:3,r:40},
 {id:'q8',n:'Ghost Friend',d:'Beat 2 ghosts',k:'ghost',goal:2,r:30},
 {id:'q9',n:'Frog Hopper',d:'Beat 3 frogs',k:'frog',goal:3,r:30},
 {id:'q10',n:'Speedy Spells',d:'Win a speed round in the Arena',k:'speedwin',goal:1,r:50},
 {id:'q11',n:'Endless Hero',d:'Beat 5 monsters in one endless battle',k:'endless5',goal:1,r:60},
 {id:'q12',n:'Super Caster',d:'Cast 5 super spells',k:'super',goal:5,r:40},
 {id:'q13',n:'Shopper',d:'Buy something in the shop',k:'buy',goal:1,r:20},
 {id:'q14',n:'Dragon Tamer',d:'Beat Ember the Dragon',k:'dragon',goal:1,r:150}],
  STORIES:[
{t:"Sam has a red kite. He takes it to the park. The wind is strong. The kite flies up high over the trees.",q:[["What color is Sam's kite?","red","blue","green"],["Where does Sam go?","the park","the shop","the beach"]]},
{t:"Mia found a little bird on the grass. It could not fly. She gave it water and a soft bed in a box. The next day, the bird sang and flew away.",q:[["What did Mia give the bird?","water and a bed","a ball","a hat"],["How did the bird feel the next day?","better","sad","sleepy"]]},
{t:"It rained all day. Ben could not play outside. He built a big fort with pillows and blankets. Then he read a book inside his fort.",q:[["Why could Ben not play outside?","It was raining.","It was night.","He lost his shoes."],["What did Ben build?","a fort","a car","a boat"]]},
{t:"The frog sat on a log by the pond. A fly buzzed past. Zip! The frog's long tongue shot out. Now the frog was not hungry.",q:[["Where did the frog sit?","on a log","in a tree","on a rock"],["Why was the frog not hungry anymore?","It ate the fly.","It took a nap.","It went swimming."]]},
{t:"Lily and her dad baked cookies. They mixed flour, sugar and eggs. The kitchen smelled sweet. Lily's favorite part was eating the first warm cookie.",q:[["Who baked cookies?","Lily and her dad","Lily and her mom","Lily's friend"],["What was Lily's favorite part?","eating the first cookie","mixing the eggs","washing the bowls"]]},
{t:"A turtle and a rabbit had a race. The rabbit ran fast, but he stopped to take a nap. The turtle walked slowly and never stopped. The turtle crossed the finish line first!",q:[["Who won the race?","the turtle","the rabbit","nobody"],["Why did the rabbit lose?","He took a nap.","He hurt his foot.","He got lost."]]},
{t:"Max has a dog named Rocket. Rocket loves to dig holes in the yard. One day Rocket dug up an old shoe! Max laughed and threw it like a ball.",q:[["What is the dog's name?","Rocket","Max","Buddy"],["What did Rocket dig up?","an old shoe","a bone","a toy car"]]},
{t:"The moon was big and bright. Owl opened her yellow eyes. While the other animals slept, Owl flew over the quiet forest looking for food.",q:[["When does Owl wake up?","at night","in the morning","at lunch time"],["What color are Owl's eyes?","yellow","green","blue"]]},
{t:"Zoe planted a tiny seed in a pot. Every day she gave it water and put it in the sun. After two weeks, a green sprout popped up. Soon it grew into a tall sunflower.",q:[["What did the seed grow into?","a sunflower","a tree","a carrot"],["What helped the seed grow?","water and sun","music","a blanket"]]},
{t:"Leo wanted to ride his bike without help. He fell down two times. He felt like giving up, but he tried again. On the third try, he rode all the way down the street!",q:[["How many times did Leo fall?","two","one","five"],["What does this story teach us?","Keep trying.","Bikes are bad.","Stay inside."]]},
{t:"The snowman had a carrot nose and two button eyes. Then the sun came out and it got warm. Drip, drip, drip! By lunch time, the snowman was a puddle.",q:[["What was the snowman's nose?","a carrot","a button","a stick"],["Why did the snowman melt?","The sun made it warm.","A dog ate it.","It was windy."]]},
{t:"Ava's cat, Pepper, likes to hide. Ava looked under the bed. She looked in the closet. At last she found Pepper sleeping in the laundry basket!",q:[["Where was Pepper?","in the laundry basket","under the bed","in the closet"],["What kind of animal is Pepper?","a cat","a dog","a bird"]]},
{t:"The class went on a trip to the zoo. They saw a tall giraffe eating leaves. They saw monkeys swinging on ropes. Noah's favorite animal was the sleepy lion.",q:[["Which animal was eating leaves?","the giraffe","the lion","the monkey"],["What was Noah's favorite animal?","the lion","the giraffe","the zebra"]]},
{t:"Grandpa took Ella fishing on the lake. They sat in a small boat and waited, and waited. Suddenly, Ella's line pulled hard. She caught a big, shiny fish!",q:[["Who took Ella fishing?","Grandpa","her sister","her teacher"],["How did Ella feel when she caught the fish?","excited","bored","angry"]]},
{t:"Pip the young wizard waved his wand. He wanted to make a flower. Pop! Instead, a purple frog appeared on his hat. Pip giggled and said, \"I need more practice!\"",q:[["What did Pip want to make?","a flower","a frog","a hat"],["What appeared on Pip's hat?","a purple frog","a red flower","a cat"]]},
{t:"Ants are very small, but they are very strong. An ant can carry things much heavier than its own body. Ants live together in big groups called colonies.",q:[["What is a big group of ants called?","a colony","a herd","a team"],["Ants are small, but they are very...","strong","slow","loud"]]},
{t:"An octopus lives in the ocean. It has eight long arms. An octopus can change its color to hide from danger.",q:[["How many arms does an octopus have?","eight","six","ten"],["Why does an octopus change color?","to hide","to sleep","to sing"]]},
{t:"Jack's tooth was loose. He wiggled it all day. At dinner he bit into an apple, and out came the tooth! That night he put it under his pillow.",q:[["What did Jack bite into?","an apple","a carrot","a sandwich"],["Where did Jack put his tooth?","under his pillow","in his shoe","in a cup"]]},
{t:"Nora's family went camping. They put up a green tent near a river. At night they sat by the fire and ate warm marshmallows. Nora could see hundreds of stars.",q:[["Where did they put the tent?","near a river","on a roof","in a cave"],["What did they eat by the fire?","marshmallows","pizza","ice cream"]]},
{t:"Bees fly from flower to flower. They drink a sweet juice called nectar. Bees take the nectar back to their hive and turn it into honey.",q:[["What do bees make from nectar?","honey","milk","bread"],["Where do bees take the nectar?","to their hive","to the river","to a nest"]]}],
  BLANKS:[["I wear a ___ on my head.","hat","cup","fish"],["The fish swims in the ___.","water","sky","bed"],["We sleep in a ___.","bed","tree","shoe"],["A bird can ___ in the sky.","fly","bark","dig"],["I eat soup with a ___.","spoon","sock","book"],["The baby is crying because she is ___.","hungry","green","tall"],["Please ___ the door.","close","eat","sing"],["Ice cream is cold and ___.","sweet","loud","angry"],["The dog wagged its ___.","tail","hat","wing"],["Mom reads me a ___ at bedtime.","story","plate","rock"],["It is dark at ___.","night","noon","lunch"],["He kicked the ___ into the goal.","ball","cake","moon"],["I brush my ___ every morning.","teeth","shoes","chair"],["The cow says ___.","moo","quack","meow"]],
  OPP:[["hot","cold"],["big","small"],["up","down"],["happy","sad"],["fast","slow"],["day","night"],["open","closed"],["full","empty"],["wet","dry"],["loud","quiet"],["old","new"],["in","out"],["hard","soft"],["first","last"]],
  RHY:[["cat","hat"],["dog","log"],["sun","run"],["cake","lake"],["bee","tree"],["ball","tall"],["ring","sing"],["star","car"],["fish","dish"],["boat","goat"],["bed","red"],["mouse","house"],["moon","spoon"],["night","kite"]],
  SPELL:[["friend","frend","freind","My best friend is kind."],["because","becuz","becaus","I smiled because it was sunny."],["said","sed","siad","\"Hello,\" said the wizard."],["where","wear","whare","Where is my wand?"],["house","hous","howse","My house has a red door."],["happy","hapy","happey","The puppy is happy."],["little","litle","littel","A little mouse ran by."],["people","peeple","peopel","Many people came to the party."],["water","watter","woter","Fish live in water."],["school","skool","shcool","I ride a bus to school."],["could","cud","coud","I could see the moon."],["there","thare","ther","There is a frog on the log."],["night","nite","nihgt","Owls hunt at night."],["want","wont","whant","I want to play outside."]],
  WP:[
 ['add','{n} has {a} magic stones and finds {b} more. How many stones now?'],
 ['add','There are {a} owls in a tree. {b} more owls fly in. How many owls now?'],
 ['sub','There are {a} frogs on a log. {b} frogs hop away. How many frogs are left?'],
 ['sub','{n} baked {a} cookies, then {b} cookies got eaten. How many cookies are left?'],
 ['add','A dragon has {a} red gems and {b} blue gems. How many gems in all?'],
 ['sub','{a} bats were in a cave. {b} bats flew out. How many bats are still inside?'],
 ['add','{n} saw {a} slimes in the woods and {b} slimes by the lake. How many slimes in all?']],
  EYEC:['#2fa4ff','#3fbf6b','#8a5a2b','#7b4bd1','#e8553d','#12a3a3'],
  HAIRS:[['short','Short'],['long','Long'],['spiky','Spiky'],['buns','Buns'],['ponytail','Ponytail']],
  NPCS:{owl:{n:'Professor Hoot'},toad:{n:'Mayor Ribbons'},fairy:{n:'Glimmer'},fox:{n:'Sir Bramble'},bunny:{n:'Baker Bun'}},
  SCENARIOS:[
  /* ---------- Mossy Woods (math) ---------- */
  {id:'woods1',zone:'woods',n:'The Broken Bridge',npc:'fox',unlock:{zone:'woods',prog:0},steps:[
    {t:'talk',who:'fox',text:'Hello, {name}! The bridge over the creek fell down today.'},
    {t:'talk',who:'hero',text:'Oh no! {name} will help fix it right away.'},
    {t:'talk',who:'fox',text:'Planks are missing from the bridge. Each answer puts one back!'},
    {t:'puzzle',scene:'bridge',title:'Fix the bridge',text:'Answer 3 questions to put the planks back!',goal:3,pool:'add10'},
    {t:'battle',m:['slime','#6fd36b','Bandit Slime'],pool:'add10',max:6},
    {t:'talk',who:'fox',text:'Hooray! The bridge is strong again. Thank you, {name}!'},
    {t:'reward',coins:40,item:null,text:'Sir Bramble gives you 40 coins for being brave!'}
  ]},
  {id:'woods2',zone:'woods',n:'The Mushroom Market',npc:'bunny',unlock:{zone:'woods',prog:2},steps:[
    {t:'talk',who:'bunny',text:'Welcome, {name}! My mushroom stall needs help today.'},
    {t:'puzzle',scene:'bakery',title:'Bake the cookies',text:'Count the cookies on each tray to fill the jar!',goal:3,pool:'sub10'},
    {t:'talk',who:'bunny',text:'Oh no, a sneaky Spotty Shroom grabbed my mushrooms!'},
    {t:'battle',m:['mush','#e8553d','Spotty Shroom'],pool:'add20',max:8},
    {t:'talk',who:'hero',text:'Hooray! The mushrooms are safe again, thanks to {name}.'},
    {t:'puzzle',scene:'garden',title:'Grow the garden',text:'Answer 3 questions to make the flowers bloom!',goal:3,pool:'add20'},
    {t:'reward',coins:60,item:null,text:'Baker Bun gives you 60 coins and a yummy cookie!'}
  ]},
  {id:'woods3',zone:'woods',n:'The Stone Circle',npc:'owl',unlock:{zone:'woods',prog:4},steps:[
    {t:'talk',who:'owl',text:'Hoo hoo, {name}! Welcome to the old stone circle.'},
    {t:'talk',who:'owl',text:'Magic stones are glowing, but some have gone missing.'},
    {t:'puzzle',scene:'tower',title:'Build the stone tower',text:'Answer 4 questions to build the tower higher!',goal:4,pool:'missing'},
    {t:'talk',who:'hero',text:'Wow! The tower is taller than the trees, thanks to {name}.'},
    {t:'battle',m:['rock','#8a8f98','Stone Grumbler'],pool:'sub20',max:10},
    {t:'talk',who:'owl',text:'Hoo! You beat the golem with math. Clever work!'},
    {t:'puzzle',scene:'stars',title:'Light the stars',text:'Answer 3 questions to light up the night sky!',goal:3,pool:'compare'},
    {t:'reward',coins:80,item:'h1',text:'Professor Hoot gives you 80 coins and a Star hat!'}
  ]},
  /* ---------- Story Lake (reading) ---------- */
  {id:'lake1',zone:'lake',n:'The Silent Frog',npc:'toad',unlock:{zone:'lake',prog:0},steps:[
    {t:'talk',who:'toad',text:'Ribbit! Welcome to Story Lake, {name}. Our letters are all mixed up.'},
    {t:'puzzle',scene:'boat',title:'Build a boat',text:'Read 3 words to build the boat for the lake!',goal:3,pool:'phonics'},
    {t:'talk',who:'hero',text:'Off we go! {name} will sail to find the grumpy frog.'},
    {t:'battle',m:['frog','#59c38a','Ribbit'],pool:'read',max:6},
    {t:'talk',who:'toad',text:'Ribbit! Croaky got grumpy because a sign was lost in the reeds.'},
    {t:'puzzle',scene:'potion',title:'Brew the reading potion',text:'Read each word right to fill the bottle!',goal:3,pool:'sightwords'},
    {t:'reward',coins:45,item:null,text:'Mayor Ribbons gives you 45 coins for your good reading!'}
  ]},
  {id:'lake2',zone:'lake',n:'The Story Page',npc:'fairy',unlock:{zone:'lake',prog:2},steps:[
    {t:'talk',who:'fairy',text:'Sparkle sparkle! I am Glimmer, and I need your help.'},
    {t:'talk',who:'fairy',text:'The words on my story page flew off! Let us catch them.'},
    {t:'puzzle',scene:'stars',title:'Catch the story stars',text:'Read the short story and answer 3 questions!',goal:3,pool:'story'},
    {t:'talk',who:'hero',text:'Wonderful! Every word is back in its place, thanks to {name}.'},
    {t:'battle',m:['ghost','#dbe8ff','Boo Bubble'],pool:'spelling',max:8},
    {t:'talk',who:'fairy',text:'The bubble popped! That was a sparkly win for {name}.'},
    {t:'puzzle',scene:'chest',title:'Open the story chest',text:'Answer 3 questions to open the magic chest!',goal:3,pool:'sentence'},
    {t:'reward',coins:70,item:null,text:'Glimmer gives you 70 coins and a shower of sparkles!'}
  ]},
  {id:'lake3',zone:'lake',n:'The Ghost Ferry',npc:'owl',unlock:{zone:'lake',prog:4},steps:[
    {t:'talk',who:'owl',text:'Hoo! The ghost ferry needs a captain to take riders across.'},
    {t:'talk',who:'hero',text:'A captain must read the ferry signs. {name} can do it!'},
    {t:'puzzle',scene:'boat',title:'Sail the ghost ferry',text:'Read 3 signs right to launch the boat!',goal:3,pool:'punctuation'},
    {t:'battle',m:['ghost','#ffd1e8','Misty'],pool:'read',max:10},
    {t:'talk',who:'owl',text:'Hoo hoo! Misty drifted away, and you helped the boat sail.'},
    {t:'puzzle',scene:'garden',title:'Grow the lily pads',text:'Find the opposite words to grow the lily pads!',goal:3,pool:'opposites'},
    {t:'battle',m:['frog','#f2a81d','Croaky'],pool:'mix',max:10},
    {t:'reward',coins:90,item:null,text:'Professor Hoot gives you 90 coins for a safe crossing!'}
  ]},
  /* ---------- Crystal Caves (mixed) ---------- */
  {id:'caves1',zone:'caves',n:'Light in the Crystals',npc:'fox',unlock:{zone:'caves',prog:0},steps:[
    {t:'talk',who:'fox',text:'Brrr! The Crystal Caves are dark, {name}. Stay close to me.'},
    {t:'puzzle',scene:'stars',title:'Light the crystals',text:'Answer 3 questions to make the crystals glow!',goal:3,pool:'sub10'},
    {t:'battle',m:['bat','#8c6be0','Flapper'],pool:'mix',max:6},
    {t:'talk',who:'fox',text:'Phew! The crystals are glowing brighter than ever now.'},
    {t:'puzzle',scene:'chest',title:'Find the gem chest',text:'Match words that rhyme to open the chest!',goal:3,pool:'rhyme'},
    {t:'battle',m:['rock','#5ea7a0','Gem Golem'],pool:'mix',max:8},
    {t:'talk',who:'hero',text:'Hooray! {name} found a sparkly gem in the chest.'},
    {t:'reward',coins:55,item:null,text:'Sir Bramble gives you 55 coins for your sharp eyes!'}
  ]},
  {id:'caves2',zone:'caves',n:'Bats in the Dark',npc:'owl',unlock:{zone:'caves',prog:2},steps:[
    {t:'talk',who:'owl',text:'Hoo! Bats are sleeping in this cave, so we must be quiet.'},
    {t:'talk',who:'hero',text:'Shh! {name} will tiptoe past the sleepy bats without a sound.'},
    {t:'puzzle',scene:'tower',title:'Climb the cave tower',text:'Answer 4 questions to climb higher!',goal:4,pool:'skipcount'},
    {t:'battle',m:['bat','#e05a8c','Squeaky'],pool:'add20',max:8},
    {t:'talk',who:'owl',text:'Squeaky is a tiny bat with a big voice. Well done!'},
    {t:'puzzle',scene:'chest',title:'Open the bat chest',text:'Read 3 words right to unlock the chest!',goal:3,pool:'spelling'},
    {t:'battle',m:['bat','#3d4a7a','Night Wing'],pool:'sub20',max:10},
    {t:'reward',coins:70,item:'w3',text:'Professor Hoot gives you 70 coins and a Pixie wand!'}
  ]},
  {id:'caves3',zone:'caves',n:'The Boulder Boss',npc:'fox',unlock:{zone:'caves',prog:4},steps:[
    {t:'talk',who:'fox',text:'The Boulder Boss blocks the cave exit! Brave {name}, help!'},
    {t:'puzzle',scene:'potion',title:'Mix the strength potion',text:'Answer 3 questions to fill the potion!',goal:3,pool:'money'},
    {t:'talk',who:'hero',text:'The strength potion is ready, and {name} feels brave!'},
    {t:'battle',m:['rock','#c9853d','Boulder Boss'],pool:'mix',max:12},
    {t:'talk',who:'fox',text:'The boss crumbles into pebbles! The exit is clear.'},
    {t:'puzzle',scene:'garden',title:'Plant the path',text:'Read the clock to plant each flower!',goal:3,pool:'time'},
    {t:'battle',m:['wisp','#9fe7ff','Glow Wisp'],pool:'compare',max:10},
    {t:'reward',coins:100,item:'o1',text:'Sir Bramble gives you 100 coins and a Sun orb!'}
  ]},
  /* ---------- Dragon Peak (final) ---------- */
  {id:'peak1',zone:'peak',n:'Stairs of Smoke',npc:'toad',unlock:{zone:'peak',prog:0},steps:[
    {t:'talk',who:'toad',text:'Welcome to Dragon Peak, {name}! The air is warm up here.'},
    {t:'talk',who:'toad',text:'Smoke hides the path, so we need quick thinking and clever counting.'},
    {t:'puzzle',scene:'boat',title:'Cross the lava',text:'Answer 3 questions to build a boat over the lava!',goal:3,pool:'add20'},
    {t:'battle',m:['wisp','#ffd34d','Ember Wisp'],pool:'mix',max:10},
    {t:'talk',who:'hero',text:'The wisp fizzles out, and the path ahead glows bright.'},
    {t:'puzzle',scene:'tower',title:'Climb the smoke stairs',text:'Answer 3 questions to climb the stairs of smoke!',goal:3,pool:'placevalue'},
    {t:'battle',m:['wisp','#ff7a2a','Flame Wisp'],pool:'sub20',max:12},
    {t:'reward',coins:120,item:null,text:'Mayor Ribbons gives you 120 coins for braving the peak!'}
  ]},
  {id:'peak2',zone:'peak',n:'Ember the Dragon',npc:'fox',unlock:{zone:'peak',prog:2},steps:[
    {t:'talk',who:'fox',text:'Sir Bramble here! The mighty Ember guards the top of the peak.'},
    {t:'talk',who:'fox',text:'Ember has lost its treasure. Help us find it before the dragon wakes!'},
    {t:'puzzle',scene:'chest',title:'Find the treasure',text:'Answer 4 questions to open the treasure chest!',goal:4,pool:'patterns'},
    {t:'talk',who:'hero',text:'The treasure is back, and the dragon begins to stir.'},
    {t:'puzzle',scene:'stars',title:'Light the summit stars',text:'Answer 3 questions to light the path to the summit!',goal:3,pool:'mix'},
    {t:'talk',who:'fairy',text:'Ember is coming! Stand tall and get ready for the final battle!'},
    {t:'reward',coins:60,item:null,text:'Glimmer gives you 60 coins and a sparkly boost for the fight!'},
    {t:'battle',m:['dragon','#e8553d','Ember the Dragon'],pool:'mix',max:14}
  ]}
  ]
};
