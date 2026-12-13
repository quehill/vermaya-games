// Dolch sight word lists (public domain), by level.
const split = (s: string) => s.trim().split(/\s+/);

export const SIGHT_WORDS: { name: string; words: string[] }[] = [
  {
    name: 'Pre-K words',
    words: split(`a and away big blue can come down find for funny go help here I in is it jump little look make
      me my not one play red run said see the three to two up we where yellow you`),
  },
  {
    name: 'Kindergarten words',
    words: split(`all am are at ate be black brown but came did do eat four get good have he into like must new no
      now on our out please pretty ran ride saw say she so soon that there they this too under want was well went
      what white who will with yes`),
  },
  {
    name: '1st grade words',
    words: split(`after again an any as ask by could every fly from give going had has her him his how just know let
      live may of old once open over put round some stop take thank them then think walk were when`),
  },
  {
    name: '2nd grade words',
    words: split(`always around because been before best both buy call cold does don't fast first five found gave goes
      green its made many off or pull read right sing sit sleep tell their these those upon us use very wash which
      why wish work would write your`),
  },
  {
    name: '3rd grade words',
    words: split(`about better bring carry clean cut done draw drink eight fall far full got grow hold hot hurt if keep
      kind laugh light long much myself never only own pick seven shall show six small start ten today together try
      warm`),
  },
];

export const ALL_SIGHT_WORDS = SIGHT_WORDS.flatMap((l) => l.words);

export interface SightSentence {
  level: number;
  /** Sentence with ___ where the sight word goes. */
  text: string;
  answer: string;
  /** Words that clearly do not fit the sentence. */
  wrong: [string, string];
  emoji?: string;
}

const s = (level: number, text: string, answer: string, wrong: [string, string], emoji?: string): SightSentence => ({ level, text, answer, wrong, emoji });

export const SIGHT_SENTENCES: SightSentence[] = [
  s(0, 'I ___ a cat.', 'see', ['big', 'up'], '🐱'),
  s(0, 'The sun is ___.', 'yellow', ['jump', 'where'], '☀️'),
  s(0, 'Can you ___ me?', 'help', ['blue', 'three']),
  s(0, 'We like to ___.', 'play', ['the', 'my'], '⚽'),
  s(0, 'The ball is ___.', 'red', ['said', 'to'], '🔴'),
  s(0, 'I have ___ dogs.', 'two', ['go', 'said'], '🐶🐶'),
  s(0, '___ is my cat?', 'Where', ['Jump', 'Red'], '🐱'),
  s(0, 'The frog can ___.', 'jump', ['yellow', 'the'], '🐸'),
  s(0, 'I see ___ bird.', 'a', ['me', 'we'], '🐦'),
  s(0, 'This is ___ hat.', 'my', ['go', 'said'], '🎩'),
  s(0, 'Mom ___, "Come here!"', 'said', ['look', 'big']),
  s(0, 'The dog ran ___ the hill.', 'down', ['is', 'yellow'], '🐶'),
  s(0, 'I can ___ fast.', 'run', ['the', 'funny'], '🏃'),
  s(0, 'A bug is ___ the box.', 'in', ['said', 'two'], '📦'),
  s(1, 'I ___ six.', 'am', ['are', 'do']),
  s(1, 'We ___ to the park.', 'went', ['ate', 'she']),
  s(1, 'The cat is ___ the bed.', 'under', ['who', 'they'], '🐱'),
  s(1, '___ is my mom.', 'She', ['They', 'Have']),
  s(1, 'I ___ a bike.', 'ride', ['under', 'yes'], '🚲'),
  s(1, 'Can I ___ a cookie?', 'have', ['white', 'into'], '🍪'),
  s(1, 'The dog ___ a bone.', 'ate', ['our', 'please'], '🦴'),
  s(1, '___ you help me?', 'Will', ['Under', 'Black']),
  s(1, 'I like ___ red hat.', 'that', ['are', 'went'], '🎩'),
  s(1, 'The snow is ___.', 'white', ['say', 'into'], '❄️'),
  s(1, '___ is at the door?', 'Who', ['Ate', 'Good'], '🚪'),
  s(1, 'I have ___ cats.', 'four', ['get', 'he'], '🐱'),
  s(1, 'He ___ a big dog.', 'saw', ['soon', 'there'], '🐶'),
  s(1, 'They ___ happy.', 'are', ['am', 'this'], '😀'),
  s(1, 'I ___ to go home.', 'want', ['black', 'yes'], '🏠'),
  s(2, '___ you for the gift.', 'Thank', ['Walk', 'Over'], '🎁'),
  s(2, 'Birds can ___.', 'fly', ['of', 'them'], '🐦'),
  s(2, 'She ___ a red bike.', 'has', ['were', 'know'], '🚲'),
  s(2, 'Please ___ the door.', 'open', ['from', 'every'], '🚪'),
  s(2, 'I ate ___ apple.', 'an', ['by', 'were'], '🍎'),
  s(2, 'We ___ to school.', 'walk', ['of', 'any'], '🏫'),
  s(2, 'The cat jumped ___ the fence.', 'over', ['thank', 'were'], '🐱'),
  s(2, '___ old are you?', 'How', ['When', 'Them']),
  s(2, 'Can I have ___ milk?', 'some', ['once', 'him'], '🥛'),
  s(2, 'He gave the ball to ___.', 'her', ['of', 'could'], '⚽'),
  s(2, 'I ___ a dog when I was little.', 'had', ['them', 'every'], '🐶'),
  s(2, '___ upon a time, there was a king.', 'Once', ['Then', 'From'], '👑'),
  s(2, 'Wash your hands ___ you play outside.', 'after', ['of', 'her'], '🧼'),
  s(2, 'I ___ the answer!', 'know', ['were', 'every']),
  s(3, 'I ___ brush my teeth at night.', 'always', ['around', 'those'], '🪥'),
  s(3, 'Put on a coat ___ it is cold.', 'because', ['which', 'upon'], '🧥'),
  s(3, 'Please ___ your hands before lunch.', 'wash', ['very', 'their'], '🧼'),
  s(3, 'The grass is ___.', 'green', ['goes', 'those'], '🌱'),
  s(3, 'I ___ you were here.', 'wish', ['been', 'first']),
  s(3, '___ shoes are mine.', 'These', ['Upon', 'Does'], '👟'),
  s(3, 'She ___ to bed at eight.', 'goes', ['very', 'green'], '🛏️'),
  s(3, 'Can you ___ me a story?', 'tell', ['found', 'both'], '📖'),
  s(3, 'Turn the light ___.', 'off', ['why', 'sing'], '💡'),
  s(3, 'He ran very ___.', 'fast', ['upon', 'which'], '🏃'),
  s(3, '___ are you sad?', 'Why', ['Been', 'Made'], '😢'),
  s(3, 'They washed ___ dog.', 'their', ['there', 'them'], '🐶'),
  s(3, 'I will ___ a letter to Grandma.', 'write', ['right', 'would'], '✉️'),
  s(4, 'Please ___ your lunch to school.', 'bring', ['laugh', 'only'], '🥪'),
  s(4, 'Leaves ___ from the trees in autumn.', 'fall', ['kind', 'myself'], '🍂'),
  s(4, 'I can tie my shoes by ___.', 'myself', ['never', 'much'], '👟'),
  s(4, 'Seeds need water to ___.', 'grow', ['eight', 'far'], '🌱'),
  s(4, 'The soup is too ___ to eat.', 'hot', ['bring', 'myself'], '🍲'),
  s(4, "Let's work ___ on this puzzle.", 'together', ['draw', 'shall'], '🧩'),
  s(4, 'My cup is ___ of juice.', 'full', ['start', 'light'], '🧃'),
  s(4, 'The jokes made us ___.', 'laugh', ['seven', 'about'], '😂'),
  s(4, 'Use a pencil to ___ a picture.', 'draw', ['eight', 'warm'], '✏️'),
  s(4, 'I have ___ been to the moon.', 'never', ['small', 'start'], '🌙'),
  s(4, 'Please ___ the baby gently.', 'hold', ['far', 'ten'], '👶'),
  s(4, 'Two plus six is ___.', 'eight', ['ate', 'got']),
  s(4, 'Wear a coat to stay ___.', 'warm', ['pick', 'own'], '🧥'),
  s(4, 'I will ___ my room.', 'clean', ['long', 'if'], '🧹'),
];
