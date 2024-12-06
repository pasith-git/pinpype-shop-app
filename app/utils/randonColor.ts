export function textHexColor(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }

  const r = (hash >> 16) & 0xff;
  const g = (hash >> 8) & 0xff;
  const b = hash & 0xff;
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()}`;
}

export function bgHexColor(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }

  const r = (hash >> 16) & 0xff;
  const g = (hash >> 8) & 0xff;
  const b = hash & 0xff;

  const lighten = (color: number, factor: number) =>
    Math.min(255, Math.round(color + (255 - color) * factor));

  const rLightened = lighten(r, 0.8);
  const gLightened = lighten(g, 0.8);
  const bLightened = lighten(b, 0.8);

  return `#${((1 << 24) | (rLightened << 16) | (gLightened << 8) | bLightened).toString(16).slice(1).toUpperCase()}`;
}
