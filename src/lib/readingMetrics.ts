export function countWords(text: string): number {
  return text
    .replace(/<[^>]*>/g, "")
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
}

export function estimateReadingMinutes(wordCount: number, wordsPerMinute = 200): number {
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}

export function summariseArchive<T extends { date: Date; words: number }>(entries: T[]) {
  const ordered = [...entries].sort((a, b) => a.date.getTime() - b.date.getTime());
  const first = ordered[0]?.date.getTime() ?? 0;
  const span = (ordered.at(-1)?.date.getTime() ?? first) - first;
  let words = 0;
  let minutes = 0;

  // Each post has a position in calendar time and a range in reading time.
  const posts = ordered.map((post) => {
    const position = span ? (post.date.getTime() - first) / span : 0;
    const start = minutes;
    const duration = estimateReadingMinutes(post.words);
    words += post.words;
    minutes += duration;
    return { ...post, position, start, minutes: duration };
  });

  const elapsedMinutes = span / 60_000;
  const compression = minutes ? elapsedMinutes / minutes : 0;
  return { posts, words, minutes, elapsedMinutes, compression };
}
