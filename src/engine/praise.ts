// Process praise (effort, strategy, persistence) rather than person praise ("you're smart").
export const PRAISE_CORRECT = [
  'Nice thinking!',
  'You looked carefully!',
  'Your practice is paying off!',
  'You worked that out!',
  'Great focus!',
  'You used a smart strategy!',
];

export const PRAISE_FIXED = ['You fixed it!', 'You kept trying. That is how brains grow!', 'Great job learning from that!'];

export const ENCOURAGE_WRONG = [
  "Let's look at it together.",
  'Mistakes help us learn. Look here:',
  'Almost! Here is how it works:',
];

export const SUMMARY_PRAISE = [
  'You practiced hard today!',
  'Your brain got stronger!',
  'Great effort, keep it up!',
  'You stuck with it!',
];

export function pick(list: string[]): string {
  return list[Math.floor(Math.random() * list.length)];
}
