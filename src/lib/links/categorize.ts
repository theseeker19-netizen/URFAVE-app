/** Lightweight keyword routing until AI categorization is wired in. */

const RULES: { category: string; patterns: RegExp[] }[] = [
  {
    category: "Music",
    patterns: [/spotify/, /soundcloud/, /music\.apple/, /bandcamp/, /deezer/, /tidal/],
  },
  {
    category: "Movies",
    patterns: [/imdb/, /letterboxd/, /netflix/, /hulu/, /disneyplus/, /primevideo/],
  },
  {
    category: "Programming",
    patterns: [/github/, /gitlab/, /stackoverflow/, /npmjs/, /dev\.to/, /hashnode/],
  },
  {
    category: "AI",
    patterns: [/openai/, /anthropic/, /claude\.ai/, /chatgpt/, /perplexity/, /midjourney/],
  },
  {
    category: "Books",
    patterns: [/goodreads/, /amazon\.[^/]+\/.*books/, /scribd/, /kindle/],
  },
  {
    category: "Shopping",
    patterns: [/amazon\./, /ebay/, /etsy/, /shopify/, /aliexpress/],
  },
  {
    category: "Social Media",
    patterns: [/instagram/, /twitter/, /x\.com/, /facebook/, /tiktok/, /reddit/, /linkedin/],
  },
  {
    category: "Education",
    patterns: [/coursera/, /edx/, /udemy/, /khanacademy/, /mit\.edu/, /edx\.org/],
  },
];

export function guessCategoryFromUrl(url: string): string {
  const u = url.toLowerCase();
  for (const { category, patterns } of RULES) {
    if (patterns.some((p) => p.test(u))) return category;
  }
  return "General";
}

export function guessTagsFromUrl(url: string, title?: string | null): string[] {
  const blob = `${url} ${title ?? ""}`.toLowerCase();
  const tags = new Set<string>();

  const pushWord = (w: string) => {
    if (w.length >= 3 && w.length <= 24) tags.add(w);
  };

  try {
    const host = new URL(url).hostname.replace(/^www\./, "").split(".")[0];
    if (host) pushWord(host);
  } catch {
    /* ignore */
  }

  const tokens = blob.split(/[^a-zA-Z0-9]+/).filter(Boolean);
  for (const t of tokens) {
    if (t.length >= 4 && t.length <= 20) tags.add(t);
  }

  return Array.from(tags).slice(0, 8);
}
