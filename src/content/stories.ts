// Listening and reading passages, plus vocabulary sets for the listening and reading games.
// Picture answers are written "emoji words" (first space separates the emoji from its name).

export interface PicQuestion {
  q: string;
  a: string;
  wrong: string[];
}

export interface ListenStory {
  grade: 0 | 1;
  lines: string[];
  qs: PicQuestion[];
}

export const LISTEN_STORIES: ListenStory[] = [
  {
    grade: 0,
    lines: ['Max has a big red ball.', 'He kicks it to his dog.'],
    qs: [
      { q: 'What does Max kick?', a: '⚽ ball', wrong: ['🦴 bone', '🧦 sock'] },
      { q: 'Who gets the ball?', a: '🐶 dog', wrong: ['🐱 cat', '🐦 bird'] },
    ],
  },
  {
    grade: 0,
    lines: ['A little duck went for a swim.', 'Then it ate a bug.'],
    qs: [
      { q: 'What did the duck eat?', a: '🐛 bug', wrong: ['🍎 apple', '🧀 cheese'] },
      { q: 'Who went for a swim?', a: '🦆 duck', wrong: ['🐷 pig', '🐻 bear'] },
    ],
  },
  {
    grade: 0,
    lines: ['It is cold outside.', 'Mia puts on her hat and coat.'],
    qs: [
      { q: 'What does Mia put on?', a: '🧥 coat', wrong: ['🩳 shorts', '🕶️ sunglasses'] },
      { q: 'Is it hot or cold outside?', a: '🥶 cold', wrong: ['🥵 hot'] },
    ],
  },
  {
    grade: 0,
    lines: ['Ben planted a seed.', 'Rain fell, and the sun came out.', 'Soon a flower grew!'],
    qs: [
      { q: 'What grew?', a: '🌸 flower', wrong: ['🌳 tree', '🍄 mushroom'] },
      { q: 'What fell from the sky?', a: '🌧️ rain', wrong: ['❄️ snow', '🍃 leaf'] },
    ],
  },
  {
    grade: 0,
    lines: ['The cat saw a mouse.', 'The mouse ran into a hole.'],
    qs: [
      { q: 'What did the cat see?', a: '🐭 mouse', wrong: ['🐟 fish', '🐦 bird'] },
      { q: 'Who saw the mouse?', a: '🐱 cat', wrong: ['🐶 dog', '🦉 owl'] },
    ],
  },
  {
    grade: 0,
    lines: ['Sam was hungry.', 'Dad made him a sandwich.'],
    qs: [{ q: 'What did Dad make?', a: '🥪 sandwich', wrong: ['🍕 pizza', '🍰 cake'] }],
  },
  {
    grade: 0,
    lines: ['A bee flew to a flower.', 'It buzzed and buzzed.'],
    qs: [{ q: 'Who flew to the flower?', a: '🐝 bee', wrong: ['🐌 snail', '🐢 turtle'] }],
  },
  {
    grade: 0,
    lines: ['Lily went to the beach.', 'She dug in the sand and found a shell.'],
    qs: [
      { q: 'What did Lily find?', a: '🐚 shell', wrong: ['⭐ star', '🪨 rock'] },
      { q: 'Where did Lily go?', a: '🏖️ beach', wrong: ['🏫 school', '🏠 house'] },
    ],
  },
  {
    grade: 0,
    lines: ['Grandpa read a book to me.', 'It was about a big green frog.'],
    qs: [
      { q: 'What was the book about?', a: '🐸 frog', wrong: ['🐍 snake', '🐢 turtle'] },
      { q: 'Who read the book?', a: '👴 grandpa', wrong: ['👶 baby', '👧 girl'] },
    ],
  },
  {
    grade: 0,
    lines: ['The bus stopped at the corner.', 'The children got on to go to school.'],
    qs: [
      { q: 'Where did the children go?', a: '🏫 school', wrong: ['🏥 hospital', '🏖️ beach'] },
      { q: 'What did they ride?', a: '🚌 bus', wrong: ['🚲 bike', '⛵ boat'] },
    ],
  },
  {
    grade: 0,
    lines: ['Tom wanted to fly his kite.', 'But there was no wind.'],
    qs: [{ q: 'What did Tom want to fly?', a: '🪁 kite', wrong: ['✈️ plane', '🎈 balloon'] }],
  },
  {
    grade: 0,
    lines: ['A hen sat on her eggs.', 'Crack! Out came three chicks.'],
    qs: [
      { q: 'What came out of the eggs?', a: '🐤 chicks', wrong: ['🐍 snakes', '🐢 turtles'] },
      { q: 'Who sat on the eggs?', a: '🐔 hen', wrong: ['🐶 dog', '🐮 cow'] },
    ],
  },
  {
    grade: 0,
    lines: ['Ana got a gift for her birthday.', 'Inside the box was a teddy bear.'],
    qs: [{ q: 'What was in the box?', a: '🧸 teddy bear', wrong: ['🚗 car', '📖 book'] }],
  },
  {
    grade: 0,
    lines: ['It started to rain.', 'Leo opened his umbrella.'],
    qs: [
      { q: 'What did Leo open?', a: '☂️ umbrella', wrong: ['🚪 door', '📦 box'] },
      { q: 'What was the weather?', a: '🌧️ rain', wrong: ['☀️ sun', '❄️ snow'] },
    ],
  },
  {
    grade: 0,
    lines: ['The monkey climbed up the tree.', 'He picked a banana and ate it.'],
    qs: [
      { q: 'What did the monkey eat?', a: '🍌 banana', wrong: ['🍎 apple', '🥕 carrot'] },
      { q: 'Who climbed the tree?', a: '🐒 monkey', wrong: ['🐘 elephant', '🦒 giraffe'] },
    ],
  },
  {
    grade: 0,
    lines: ['Zoe brushed her teeth.', 'Then she went to bed.'],
    qs: [{ q: 'What did Zoe do last?', a: '🛏️ went to bed', wrong: ['🪥 brushed her teeth', '🛁 took a bath'] }],
  },
  {
    grade: 0,
    lines: ['The fire truck went fast.', 'Its siren was very loud.'],
    qs: [{ q: 'What went fast?', a: '🚒 fire truck', wrong: ['🚜 tractor', '🚲 bike'] }],
  },
  {
    grade: 0,
    lines: ['We went to the farm.', 'We saw a cow, and we fed a goat.'],
    qs: [{ q: 'Which animal did we feed?', a: '🐐 goat', wrong: ['🐄 cow', '🐷 pig'] }],
  },
  {
    grade: 0,
    lines: ['The snowman had a carrot nose.', 'When the sun came out, he melted.'],
    qs: [
      { q: 'What was the nose?', a: '🥕 carrot', wrong: ['🍎 apple', '🪨 rock'] },
      { q: 'What made the snowman melt?', a: '☀️ sun', wrong: ['🌧️ rain', '🌬️ wind'] },
    ],
  },
  {
    grade: 0,
    lines: ['Pat lost her shoe.', 'She found it under the bed.'],
    qs: [
      { q: 'What did Pat lose?', a: '👟 shoe', wrong: ['🧦 sock', '🧢 cap'] },
      { q: 'Where was it?', a: '🛏️ under the bed', wrong: ['🪑 under the chair', '📦 in the box'] },
    ],
  },
  {
    grade: 1,
    lines: ['Kim made a card for her mom.', 'She drew a big red heart on it.', 'Mom smiled and gave her a hug.'],
    qs: [
      { q: 'What did Kim draw?', a: '❤️ heart', wrong: ['⭐ star', '🌸 flower'] },
      { q: 'How did Mom feel?', a: '😊 happy', wrong: ['😢 sad', '😠 angry'] },
    ],
  },
  {
    grade: 1,
    lines: ['The frog sat on a log.', 'A fly buzzed past.', 'Zap! The frog caught it with its long tongue.'],
    qs: [
      { q: 'What did the frog catch?', a: '🪰 fly', wrong: ['🐟 fish', '🍃 leaf'] },
      { q: 'Where did the frog sit?', a: '🪵 on a log', wrong: ['🪨 on a rock', '🍃 on a leaf'] },
    ],
  },
  {
    grade: 1,
    lines: ['At night, the sky was dark.', 'Nora looked out the window.', 'She saw the moon and many stars.'],
    qs: [
      { q: 'When did this happen?', a: '🌃 at night', wrong: ['🌞 in the day'] },
      { q: 'What did Nora see?', a: '🌙 moon', wrong: ['☀️ sun', '🌈 rainbow'] },
    ],
  },
  {
    grade: 1,
    lines: ["Jack's dog likes to dig.", 'Today he dug a big hole in the yard.', 'At the bottom, he found an old bone.'],
    qs: [
      { q: 'What did the dog find?', a: '🦴 bone', wrong: ['⚽ ball', '👟 shoe'] },
      { q: 'Where did the dog dig?', a: '🏡 in the yard', wrong: ['🏖️ at the beach', '🛏️ in the bed'] },
    ],
  },
  {
    grade: 1,
    lines: ['The farmer got up early.', 'He fed the pigs and milked the cow.', 'Then he ate his breakfast.'],
    qs: [
      { q: 'Which animal did the farmer milk?', a: '🐄 cow', wrong: ['🐷 pig', '🐑 sheep'] },
      { q: 'What did the farmer do last?', a: '🍳 ate breakfast', wrong: ['🐷 fed the pigs', '⏰ got up'] },
    ],
  },
  {
    grade: 1,
    lines: ['Ella packed a lunch for the park.', 'She took an apple, a sandwich and some juice.', 'But she forgot her cookie!'],
    qs: [
      { q: 'What did Ella forget?', a: '🍪 cookie', wrong: ['🍎 apple', '🧃 juice'] },
      { q: 'Where was Ella going?', a: '🏞️ the park', wrong: ['🏫 school', '🏥 the doctor'] },
    ],
  },
  {
    grade: 1,
    lines: ['A big wind blew.', "It took Ben's hat right off his head!", 'The hat landed in a tree.'],
    qs: [
      { q: 'Where did the hat land?', a: '🌳 in a tree', wrong: ['🌊 in the water', '🏠 on the roof'] },
      { q: 'What took the hat?', a: '🌬️ the wind', wrong: ['🐦 a bird', '🐶 a dog'] },
    ],
  },
  {
    grade: 1,
    lines: ['Ruby has a goldfish.', 'She feeds it every morning.', 'The fish swims round and round its bowl.'],
    qs: [
      { q: 'What pet does Ruby have?', a: '🐠 fish', wrong: ['🐱 cat', '🐹 hamster'] },
      { q: 'When does Ruby feed her pet?', a: '🌅 in the morning', wrong: ['🌙 at night'] },
    ],
  },
  {
    grade: 1,
    lines: ['Dan and his sister made a snowman.', 'They gave it a hat and a scarf.', 'Then they went inside for hot cocoa.'],
    qs: [
      { q: 'What did they make?', a: '⛄ snowman', wrong: ['🏰 castle', '🪁 kite'] },
      { q: 'What did they drink?', a: '☕ hot cocoa', wrong: ['🥛 milk', '🧃 juice'] },
    ],
  },
  {
    grade: 1,
    lines: ['Owen saw dark clouds in the sky.', 'Boom! He heard thunder.', 'He ran inside before the storm began.'],
    qs: [
      { q: 'What did Owen hear?', a: '⛈️ thunder', wrong: ['🐶 a dog', '🔔 a bell'] },
      { q: 'Why did Owen run inside?', a: '🌧️ a storm was coming', wrong: ['🍕 it was lunch time', '😴 he was sleepy'] },
    ],
  },
];

/** Short sentences with one clear picture, for reading → picture matching. */
export const READ_SENTENCES: { text: string; emoji: string; word: string }[] = [
  { text: 'The frog can jump.', emoji: '🐸', word: 'frog' },
  { text: 'A fish swims in the pond.', emoji: '🐟', word: 'fish' },
  { text: 'The bird sings a song.', emoji: '🐦', word: 'bird' },
  { text: 'Mom made a cake.', emoji: '🎂', word: 'cake' },
  { text: 'The dog digs for a bone.', emoji: '🐶', word: 'dog' },
  { text: 'I ride my bike to school.', emoji: '🚲', word: 'bike' },
  { text: 'The ship sails on the sea.', emoji: '🚢', word: 'ship' },
  { text: 'A bee buzzes by.', emoji: '🐝', word: 'bee' },
  { text: 'The moon is up at night.', emoji: '🌙', word: 'moon' },
  { text: 'We had corn for lunch.', emoji: '🌽', word: 'corn' },
  { text: 'The duck swims in the lake.', emoji: '🦆', word: 'duck' },
  { text: 'I wear a hat on my head.', emoji: '🎩', word: 'hat' },
  { text: 'The snake is very long.', emoji: '🐍', word: 'snake' },
  { text: 'Rain falls from the clouds.', emoji: '🌧️', word: 'rain' },
  { text: 'The train goes on the tracks.', emoji: '🚆', word: 'train' },
  { text: 'A goat eats the grass.', emoji: '🐐', word: 'goat' },
  { text: 'The tree has green leaves.', emoji: '🌳', word: 'tree' },
  { text: 'The king has a gold crown.', emoji: '👑', word: 'crown' },
  { text: 'A spider makes a web.', emoji: '🕷️', word: 'spider' },
  { text: 'I can see a star.', emoji: '⭐', word: 'star' },
  { text: 'The pig rolls in the mud.', emoji: '🐷', word: 'pig' },
  { text: 'Dad drives the big truck.', emoji: '🚚', word: 'truck' },
  { text: 'The cow says moo.', emoji: '🐄', word: 'cow' },
  { text: 'The sheep has soft wool.', emoji: '🐑', word: 'sheep' },
  { text: 'My kite flies up high.', emoji: '🪁', word: 'kite' },
  { text: 'The baby is asleep.', emoji: '👶', word: 'baby' },
  { text: 'A shark has sharp teeth.', emoji: '🦈', word: 'shark' },
  { text: 'The robot can talk.', emoji: '🤖', word: 'robot' },
  { text: 'The rabbit hops away.', emoji: '🐰', word: 'rabbit' },
  { text: 'I eat a red apple.', emoji: '🍎', word: 'apple' },
];

export interface StoryQuestion {
  q: string;
  a: string;
  wrong: string[];
}

export interface ReadStory {
  grade: 1 | 2 | 3;
  title: string;
  emoji: string;
  lines: string[];
  /** Lines are in time order, so they can be used for sequencing. */
  ordered: boolean;
  qs: StoryQuestion[];
}

export const READ_STORIES: ReadStory[] = [
  {
    grade: 1,
    title: 'Pip the Pup',
    emoji: '🐶',
    ordered: true,
    lines: ['Pip is a pup.', 'Pip has a red ball.', 'The ball rolls down the hill.', 'Pip runs fast and gets it.'],
    qs: [
      { q: 'Who is Pip?', a: 'a pup', wrong: ['a cat', 'a pig'] },
      { q: 'What color is the ball?', a: 'red', wrong: ['blue', 'green'] },
      { q: 'Where does the ball roll?', a: 'down the hill', wrong: ['up a tree', 'into the pond'] },
    ],
  },
  {
    grade: 1,
    title: 'The Big Fish',
    emoji: '🐟',
    ordered: true,
    lines: ['Dad and Jen went to the pond.', 'Jen got a fish on her line.', 'It was a big fish!', 'They let it go back in the pond.'],
    qs: [
      { q: 'Where did Dad and Jen go?', a: 'to the pond', wrong: ['to the shop', 'to the zoo'] },
      { q: 'Who got a fish?', a: 'Jen', wrong: ['Dad', 'Mom'] },
      { q: 'What did they do with the fish?', a: 'let it go', wrong: ['ate it', 'took it home'] },
    ],
  },
  {
    grade: 1,
    title: 'Snack Time',
    emoji: '🍎',
    ordered: true,
    lines: ['Tim was hungry.', 'He got an apple from the box.', 'He cut it in half.', 'He gave half to his sister.'],
    qs: [
      { q: 'How did Tim feel?', a: 'hungry', wrong: ['sleepy', 'sad'] },
      { q: 'What did Tim get?', a: 'an apple', wrong: ['a cake', 'a bun'] },
      { q: 'Who got half?', a: 'his sister', wrong: ['his dad', 'his dog'] },
    ],
  },
  {
    grade: 1,
    title: 'The Red Hen',
    emoji: '🐔',
    ordered: true,
    lines: ['The red hen sat on her nest.', 'She sat and sat.', 'Then the eggs went crack!', 'Six little chicks came out.'],
    qs: [
      { q: 'Where did the hen sit?', a: 'on her nest', wrong: ['on a log', 'in the mud'] },
      { q: 'How many chicks came out?', a: 'six', wrong: ['two', 'ten'] },
      { q: 'What went crack?', a: 'the eggs', wrong: ['the nest', 'the log'] },
    ],
  },
  {
    grade: 1,
    title: 'Splash!',
    emoji: '🌧️',
    ordered: true,
    lines: ['It began to rain.', 'Kit put on her boots.', 'She jumped in a big puddle.', 'Splash! Her socks got wet.'],
    qs: [
      { q: 'What did Kit put on?', a: 'her boots', wrong: ['her hat', 'her coat'] },
      { q: 'What did Kit jump in?', a: 'a puddle', wrong: ['a pond', 'a box'] },
      { q: 'What got wet?', a: 'her socks', wrong: ['her hat', 'her dog'] },
    ],
  },
  {
    grade: 1,
    title: 'Bus Ride',
    emoji: '🚌',
    ordered: true,
    lines: ['Sam got on the bus.', 'He sat next to his pal Max.', 'They talked about frogs.', 'Then the bus stopped at school.'],
    qs: [
      { q: 'Who sat next to Sam?', a: 'Max', wrong: ['Kit', 'Dad'] },
      { q: 'What did they talk about?', a: 'frogs', wrong: ['cats', 'cake'] },
      { q: 'Where did the bus stop?', a: 'at school', wrong: ['at the park', 'at the shop'] },
    ],
  },
  {
    grade: 2,
    title: 'The Lost Mitten',
    emoji: '🧤',
    ordered: true,
    lines: [
      'Maya lost her blue mitten at the park.',
      'She looked under the slide and behind the swings.',
      'Her hand was getting cold.',
      'At last, her dog found the mitten in the grass.',
      'Maya gave him a big hug.',
    ],
    qs: [
      { q: 'What did Maya lose?', a: 'her mitten', wrong: ['her hat', 'her ball'] },
      { q: 'Who found the mitten?', a: 'her dog', wrong: ['her mom', 'her friend'] },
      { q: "Why was Maya's hand getting cold?", a: 'she had lost her mitten', wrong: ['she was eating ice cream', 'she was swimming'] },
      { q: 'Where was the mitten?', a: 'in the grass', wrong: ['under the slide', 'behind the swings'] },
    ],
  },
  {
    grade: 2,
    title: 'Sunflower Seeds',
    emoji: '🌻',
    ordered: true,
    lines: [
      'Leo planted sunflower seeds in a pot.',
      'He watered them every day.',
      'After a week, tiny green sprouts came up.',
      'By summer, the sunflowers were taller than Leo!',
    ],
    qs: [
      { q: 'What did Leo plant?', a: 'sunflower seeds', wrong: ['bean seeds', 'apple trees'] },
      { q: 'What did Leo do every day?', a: 'watered the seeds', wrong: ['picked the flowers', 'dug a hole'] },
      { q: 'What came up after a week?', a: 'tiny sprouts', wrong: ['big flowers', 'red apples'] },
      { q: 'How tall were the sunflowers by summer?', a: 'taller than Leo', wrong: ['as small as a cup', 'as tall as his knee'] },
    ],
  },
  {
    grade: 2,
    title: 'Our Class Pet',
    emoji: '🐹',
    ordered: false,
    lines: [
      'Our class has a pet hamster named Nibbles.',
      'Each week, a different student takes care of him.',
      'This week it is my turn.',
      'I give Nibbles fresh water and seeds.',
      'He stuffs the seeds in his cheeks!',
    ],
    qs: [
      { q: 'What kind of pet is Nibbles?', a: 'a hamster', wrong: ['a fish', 'a rabbit'] },
      { q: 'Who takes care of Nibbles this week?', a: 'the child telling the story', wrong: ['the teacher', 'the whole class'] },
      { q: 'Where does Nibbles put the seeds?', a: 'in his cheeks', wrong: ['in his bed', 'in the water'] },
      { q: 'What does Nibbles get to eat?', a: 'seeds', wrong: ['cheese', 'grass'] },
    ],
  },
  {
    grade: 2,
    title: 'Camping',
    emoji: '⛺',
    ordered: true,
    lines: [
      'Ava and her dad went camping in the woods.',
      'First, they set up the tent.',
      'Next, they built a small fire.',
      'Then they cooked hot dogs for dinner.',
      'At night, they heard an owl hoot.',
    ],
    qs: [
      { q: 'Where did they go camping?', a: 'in the woods', wrong: ['at the beach', 'in a city'] },
      { q: 'What did they do first?', a: 'set up the tent', wrong: ['built a fire', 'cooked hot dogs'] },
      { q: 'What did they hear at night?', a: 'an owl', wrong: ['a dog', 'a train'] },
      { q: 'What did they eat for dinner?', a: 'hot dogs', wrong: ['pizza', 'soup'] },
    ],
  },
  {
    grade: 2,
    title: 'The Big Race',
    emoji: '🏃',
    ordered: true,
    lines: [
      'Jay and Kim had a race to the big oak tree.',
      'Jay ran fast, but he tripped on a rock.',
      'Kim stopped to help him up.',
      'They walked to the tree together, laughing.',
    ],
    qs: [
      { q: 'Where was the race to?', a: 'the oak tree', wrong: ['the pond', 'the school'] },
      { q: 'Why did Jay fall?', a: 'he tripped on a rock', wrong: ['Kim pushed him', 'he was tired'] },
      { q: 'What did Kim do?', a: 'helped Jay up', wrong: ['kept running', 'went home'] },
      { q: 'What kind of friend is Kim?', a: 'kind', wrong: ['mean', 'lazy'] },
    ],
  },
  {
    grade: 2,
    title: 'Snow Day',
    emoji: '❄️',
    ordered: false,
    lines: [
      'When Noah woke up, everything was white.',
      'Snow had fallen all night!',
      'School was closed, so Noah went sledding with his sister.',
      'Later they drank warm cocoa by the fire.',
    ],
    qs: [
      { q: 'Why was everything white?', a: 'snow fell all night', wrong: ['someone painted it', 'the lights were on'] },
      { q: "Why didn't Noah go to school?", a: 'school was closed', wrong: ['he was sick', 'he missed the bus'] },
      { q: 'What did Noah do with his sister?', a: 'went sledding', wrong: ['went swimming', 'played soccer'] },
      { q: 'What did they drink?', a: 'warm cocoa', wrong: ['cold milk', 'orange juice'] },
    ],
  },
  {
    grade: 3,
    title: 'Busy Beavers',
    emoji: '🦫',
    ordered: false,
    lines: [
      'Beavers are busy builders.',
      'They use their strong front teeth to cut down trees.',
      'Then they pile up sticks and mud to make a dam across a stream.',
      'The dam makes a pond, where the beavers build a home called a lodge.',
      'The lodge keeps them safe from animals that hunt them.',
    ],
    qs: [
      { q: 'What do beavers use to cut down trees?', a: 'their strong teeth', wrong: ['their tails', 'their paws'] },
      { q: 'What is a lodge?', a: 'a beaver home', wrong: ['a kind of tree', 'a stream'] },
      { q: 'Why do beavers build a lodge?', a: 'to stay safe', wrong: ['to catch fish', 'to dry their fur'] },
      { q: 'What is this passage mostly about?', a: 'how beavers build', wrong: ['how fish swim', 'why trees grow'] },
      { q: 'What does a beaver dam make?', a: 'a pond', wrong: ['a river', 'a forest'] },
    ],
  },
  {
    grade: 3,
    title: 'The Lemonade Stand',
    emoji: '🍋',
    ordered: true,
    lines: [
      'On a hot Saturday, Rosa and Eli opened a lemonade stand.',
      'They squeezed lemons, added sugar and water, and stirred.',
      'At first, nobody stopped to buy a cup.',
      'Then Eli made a bright sign that said "Cold Lemonade!"',
      'Soon a line of thirsty people waited at their table.',
      'They used the money to buy a gift for their grandma.',
    ],
    qs: [
      { q: 'Why did people start buying lemonade?', a: 'Eli made a bright sign', wrong: ['the price went down', 'it started to rain'] },
      { q: 'What does "thirsty" mean?', a: 'needing a drink', wrong: ['very tired', 'very hungry'] },
      { q: 'What did they do with the money?', a: 'bought a gift for Grandma', wrong: ['bought toys', 'gave it to Eli'] },
      { q: 'What was the weather like?', a: 'hot', wrong: ['snowy', 'rainy'] },
    ],
  },
  {
    grade: 3,
    title: 'Monarch Journey',
    emoji: '🦋',
    ordered: false,
    lines: [
      'Every fall, millions of monarch butterflies fly south to Mexico.',
      'Some of them travel more than two thousand miles.',
      'They spend the winter resting in tall fir trees, where it is warmer.',
      'In spring, they fly north again and lay eggs on milkweed plants.',
      'The caterpillars that hatch eat only milkweed leaves.',
    ],
    qs: [
      { q: 'Where do monarchs go in the fall?', a: 'south to Mexico', wrong: ['north to Canada', 'into the ocean'] },
      { q: 'Why do monarchs fly south?', a: 'to spend winter where it is warmer', wrong: ['to find snow', 'to visit the ocean'] },
      { q: 'What do monarch caterpillars eat?', a: 'milkweed leaves', wrong: ['fir needles', 'other bugs'] },
      { q: 'What does "travel" mean?', a: 'go from place to place', wrong: ['stay very still', 'sleep all day'] },
    ],
  },
  {
    grade: 3,
    title: 'The Bouncing Ball Test',
    emoji: '🏀',
    ordered: true,
    lines: [
      'Ming wanted to know which kind of ball bounced highest.',
      'She dropped a tennis ball, a rubber ball and a golf ball from the same height.',
      'Her brother measured each bounce with a meter stick.',
      'The rubber ball bounced the highest every time.',
      'Ming made a poster to share her results at the science fair.',
    ],
    qs: [
      { q: 'What did Ming want to find out?', a: 'which ball bounced highest', wrong: ['which ball was heaviest', 'which ball was prettiest'] },
      { q: 'Who helped Ming measure?', a: 'her brother', wrong: ['her teacher', 'her friend'] },
      { q: 'Which ball bounced highest?', a: 'the rubber ball', wrong: ['the tennis ball', 'the golf ball'] },
      { q: 'Why did Ming drop each ball from the same height?', a: 'to make it a fair test', wrong: ['to save time', 'because she was tired'] },
    ],
  },
  {
    grade: 3,
    title: "Grandpa's Garden",
    emoji: '🥕',
    ordered: false,
    lines: [
      'Every summer, I help Grandpa in his vegetable garden.',
      'We pull weeds so the plants have room to grow.',
      'Grandpa says carrots are sneaky because they hide under the ground.',
      'In August, we dig them up and wash off the dirt.',
      'Grandpa makes carrot soup, and it is the best soup ever.',
    ],
    qs: [
      { q: 'Why do they pull weeds?', a: 'so plants have room to grow', wrong: ['to make soup', 'to feed the birds'] },
      { q: 'Why does Grandpa call carrots sneaky?', a: 'they grow under the ground', wrong: ['they run away', 'they change color'] },
      { q: 'When do they dig up the carrots?', a: 'in August', wrong: ['in winter', 'in spring'] },
      { q: "How does the writer feel about Grandpa's soup?", a: 'it is the best', wrong: ['it is too hot', 'it is yucky'] },
    ],
  },
  {
    grade: 3,
    title: 'Tilly the Tugboat',
    emoji: '🚢',
    ordered: true,
    lines: [
      'A huge ship could not fit through the narrow harbor by itself.',
      'A little tugboat named Tilly hurried over to help.',
      'Tilly pushed and pulled with all her might.',
      'Slowly, the huge ship moved safely to the dock.',
      'Everyone cheered for the small but mighty tugboat.',
    ],
    qs: [
      { q: 'Why did the ship need help?', a: 'the harbor was narrow', wrong: ['it ran out of gas', 'it was sinking'] },
      { q: 'What does "mighty" mean?', a: 'strong', wrong: ['tiny', 'sleepy'] },
      { q: 'What is the lesson of the story?', a: 'small things can do big jobs', wrong: ['big ships are slow', 'boats need gas'] },
      { q: 'Who helped the ship?', a: 'Tilly the tugboat', wrong: ['a whale', 'the captain'] },
    ],
  },
];

/** Picture opposites: [word, emoji, opposite, emoji]. */
export const OPPOSITES: [string, string, string, string][] = [
  ['hot', '🔥', 'cold', '🧊'],
  ['day', '🌞', 'night', '🌜'],
  ['happy', '😀', 'sad', '😢'],
  ['up', '⬆️', 'down', '⬇️'],
  ['big', '🐘', 'little', '🐭'],
  ['fast', '🐇', 'slow', '🐢'],
  ['loud', '📢', 'quiet', '🤫'],
  ['stop', '🛑', 'go', '🟢'],
  ['left', '⬅️', 'right', '➡️'],
  ['summer', '🏖️', 'winter', '⛄'],
  ['old', '👴', 'young', '👶'],
  ['awake', '🌅', 'asleep', '😴'],
];

export const CATEGORIES: { name: string; emoji: string; ask: string; items: string[] }[] = [
  { name: 'animals', emoji: '🐾', ask: 'Which one is an animal?', items: ['🐶 dog', '🐱 cat', '🐷 pig', '🦁 lion', '🐸 frog', '🐰 rabbit', '🐒 monkey', '🐻 bear'] },
  { name: 'food', emoji: '🍽️', ask: 'Which one can you eat?', items: ['🍎 apple', '🍌 banana', '🧀 cheese', '🍞 bread', '🥕 carrot', '🍪 cookie', '🍕 pizza', '🌽 corn'] },
  { name: 'things that go', emoji: '🚦', ask: 'Which one can take you places?', items: ['🚗 car', '🚌 bus', '🚲 bike', '✈️ plane', '🚆 train', '⛵ boat', '🚚 truck', '🚁 helicopter'] },
  { name: 'clothes', emoji: '👚', ask: 'Which one can you wear?', items: ['👕 shirt', '🧦 sock', '🧢 cap', '🧥 coat', '👟 shoe', '👗 dress', '🧤 gloves', '👖 pants'] },
  { name: 'body parts', emoji: '🧍', ask: 'Which one is a part of your body?', items: ['👃 nose', '👂 ear', '✋ hand', '🦶 foot', '👁️ eye', '🦵 leg', '👄 mouth', '🦷 tooth'] },
  { name: 'toys', emoji: '🧸', ask: 'Which one is a toy?', items: ['🪀 yo-yo', '🪁 kite', '🧸 teddy bear', '🎈 balloon', '🧩 puzzle', '🤖 robot', '🪅 piñata'] },
];

/** Describing words: each picture clearly has its quality; `group` keeps distractors from sharing it. */
export const DESCRIBE: { word: string; pic: string; group: string; grade: 0 | 1 }[] = [
  { word: 'hot', pic: '🔥 fire', group: 'temp', grade: 0 },
  { word: 'cold', pic: '🧊 ice', group: 'temp', grade: 0 },
  { word: 'big', pic: '🐘 elephant', group: 'size', grade: 0 },
  { word: 'small', pic: '🐭 mouse', group: 'size', grade: 0 },
  { word: 'tall', pic: '🦒 giraffe', group: 'size', grade: 0 },
  { word: 'fast', pic: '🚀 rocket', group: 'speed', grade: 0 },
  { word: 'slow', pic: '🐌 snail', group: 'speed', grade: 0 },
  { word: 'wet', pic: '💧 water drop', group: 'wet', grade: 0 },
  { word: 'loud', pic: '🥁 drum', group: 'sound', grade: 0 },
  { word: 'soft', pic: '🧸 teddy bear', group: 'touch', grade: 0 },
  { word: 'sweet', pic: '🍭 lollipop', group: 'taste', grade: 0 },
  { word: 'sharp', pic: '✂️ scissors', group: 'touch', grade: 0 },
  { word: 'enormous', pic: '🐋 whale', group: 'size', grade: 1 },
  { word: 'tiny', pic: '🐜 ant', group: 'size', grade: 1 },
  { word: 'gigantic', pic: '🦕 dinosaur', group: 'size', grade: 1 },
  { word: 'prickly', pic: '🌵 cactus', group: 'touch', grade: 1 },
  { word: 'sticky', pic: '🍯 honey', group: 'taste', grade: 1 },
  { word: 'fluffy', pic: '🐑 sheep', group: 'touch', grade: 1 },
  { word: 'sour', pic: '🍋 lemon', group: 'taste', grade: 1 },
  { word: 'spicy', pic: '🌶️ pepper', group: 'temp', grade: 1 },
  { word: 'heavy', pic: '🪨 rock', group: 'size', grade: 1 },
  { word: 'shiny', pic: '💎 diamond', group: 'look', grade: 1 },
  { word: 'speedy', pic: '🏎️ race car', group: 'speed', grade: 1 },
  { word: 'noisy', pic: '📯 horn', group: 'sound', grade: 1 },
  { word: 'freezing', pic: '⛄ snowman', group: 'temp', grade: 1 },
];

/** Smallest to biggest. */
export const SIZE_ORDER = ['🐜 ant', '🐭 mouse', '🐱 cat', '🐶 dog', '🐴 horse', '🐘 elephant', '🐋 whale'];

/** Animals for "first / last / next to" line-up questions. */
export const LINE_UP = ['🐶 dog', '🐱 cat', '🐷 pig', '🐮 cow', '🐸 frog', '🦆 duck', '🐝 bee', '🦉 owl', '🦊 fox', '🐭 mouse', '🐰 rabbit', '🦁 lion', '🐒 monkey', '🐼 panda', '🐢 turtle'];

export const SYNONYMS: [string, string][] = [
  ['big', 'large'],
  ['small', 'little'],
  ['happy', 'glad'],
  ['fast', 'quick'],
  ['start', 'begin'],
  ['shut', 'close'],
  ['sick', 'ill'],
  ['angry', 'mad'],
  ['shout', 'yell'],
  ['smart', 'clever'],
  ['scared', 'afraid'],
  ['end', 'finish'],
  ['rock', 'stone'],
  ['gift', 'present'],
  ['tired', 'sleepy'],
  ['pretty', 'beautiful'],
  ['laugh', 'giggle'],
  ['look', 'see'],
];

export const ANTONYMS: [string, string][] = [
  ['hot', 'cold'],
  ['up', 'down'],
  ['wet', 'dry'],
  ['full', 'empty'],
  ['early', 'late'],
  ['loud', 'quiet'],
  ['near', 'far'],
  ['first', 'last'],
  ['push', 'pull'],
  ['light', 'dark'],
  ['win', 'lose'],
  ['give', 'take'],
  ['float', 'sink'],
  ['buy', 'sell'],
  ['open', 'shut'],
  ['young', 'old'],
  ['day', 'night'],
  ['in', 'out'],
];

/** Multiple-meaning words: each sense has a sentence and a picture. */
export const MULTI_MEANING: { word: string; senses: { sentence: string; pic: string }[] }[] = [
  {
    word: 'bat',
    senses: [
      { sentence: 'The bat flew out of the dark cave.', pic: '🦇 bat animal' },
      { sentence: 'She hit the ball with a bat.', pic: '🏏 bat for hitting' },
    ],
  },
  {
    word: 'bow',
    senses: [
      { sentence: 'She tied a bow in her hair.', pic: '🎀 hair bow' },
      { sentence: 'He shot an arrow with his bow.', pic: '🏹 bow and arrow' },
    ],
  },
  {
    word: 'watch',
    senses: [
      { sentence: 'I wear a watch on my wrist.', pic: '⌚ wrist watch' },
      { sentence: 'We like to watch the birds.', pic: '👀 eyes looking' },
    ],
  },
  {
    word: 'ring',
    senses: [
      { sentence: 'Mom wears a gold ring.', pic: '💍 ring' },
      { sentence: 'The bell will ring at noon.', pic: '🔔 bell' },
    ],
  },
  {
    word: 'glasses',
    senses: [
      { sentence: 'Grandpa needs his glasses to read.', pic: '👓 eye glasses' },
      { sentence: 'We poured two glasses of milk.', pic: '🥛 glass of milk' },
    ],
  },
  {
    word: 'fly',
    senses: [
      { sentence: 'A fly landed on my sandwich.', pic: '🪰 fly bug' },
      { sentence: 'The pilot will fly the plane.', pic: '✈️ plane flying' },
    ],
  },
  {
    word: 'bark',
    senses: [
      { sentence: 'The tree has rough brown bark.', pic: '🌳 tree' },
      { sentence: 'Dogs bark at the mail carrier.', pic: '🐕 dog' },
    ],
  },
  {
    word: 'seal',
    senses: [
      { sentence: 'The seal swam in the cold sea.', pic: '🦭 seal' },
      { sentence: 'Lick the envelope to seal the letter.', pic: '✉️ letter' },
    ],
  },
  {
    word: 'duck',
    senses: [
      { sentence: 'The duck paddled across the pond.', pic: '🦆 duck' },
      { sentence: 'Duck down so the ball does not hit you!', pic: '🙇 bending down' },
    ],
  },
  {
    word: 'light',
    senses: [
      { sentence: 'Turn on the light so we can see.', pic: '💡 light bulb' },
      { sentence: 'A feather is very light.', pic: '🪶 feather' },
    ],
  },
];

/** Splits "emoji words" into its picture and spoken name. */
export function splitPic(s: string): { emoji: string; name: string } {
  const i = s.indexOf(' ');
  return { emoji: s.slice(0, i), name: s.slice(i + 1) };
}
