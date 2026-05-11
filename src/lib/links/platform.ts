export function detectPlatform(url: string): { name: string; color: string } | null {
  const u = url.toLowerCase();
  if (u.includes("youtube") || u.includes("youtu.be")) return { name: "YouTube", color: "#FF0000" };
  if (u.includes("spotify")) return { name: "Spotify", color: "#1DB954" };
  if (u.includes("instagram")) return { name: "Instagram", color: "#E1306C" };
  if (u.includes("amazon")) return { name: "Amazon", color: "#FF9900" };
  if (u.includes("tiktok")) return { name: "TikTok", color: "#69C9D0" };
  if (u.includes("pinterest")) return { name: "Pinterest", color: "#E60023" };
  if (u.includes("twitter") || u.includes("x.com")) return { name: "X", color: "#1DA1F2" };
  try {
    new URL(url);
    return { name: "Link", color: "#7C3AED" };
  } catch {
    return null;
  }
}
