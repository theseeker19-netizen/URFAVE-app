export const LINK_CATEGORIES = [
  "General",
  "Music",
  "Movies",
  "Programming",
  "AI",
  "Books",
  "Shopping",
  "Social Media",
  "Education",
] as const;

export type LinkCategory = (typeof LINK_CATEGORIES)[number];
