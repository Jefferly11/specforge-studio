const loadedFonts = new Set<string>([
  "Space Grotesk",
  "Plus Jakarta Sans",
  "JetBrains Mono",
]);

/**
 * Dynamically injects a Google Fonts stylesheet so the Live Design Playground
 * renders actual chosen typefaces without blocking initial document load.
 */
export function loadGoogleFont(family: string): void {
  if (typeof document === "undefined") return;
  const clean = family.trim();
  if (!clean || loadedFonts.has(clean)) return;
  loadedFonts.add(clean);

  const id = `sf-gfont-${clean.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  if (document.getElementById(id)) return;

  const encoded = encodeURIComponent(clean).replace(/%20/g, "+");
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${encoded}:wght@400;500;600;700&display=swap`;
  document.head.appendChild(link);
}
