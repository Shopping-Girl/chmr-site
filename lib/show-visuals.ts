/**
 * Deterministic colour-gradient placeholder for shows without artwork — most
 * of them, until hosts supply real images (brief §5: "Falls back to a
 * coloured tile with the show name"). Same five-gradient system as the
 * design mockups (mock/base.css .thumb.a–e).
 */
const GRADIENTS = [
  'from-[#8B1A1A] to-[#3d0d0d]', // maroon
  'from-[#2E5266] to-[#12303d]', // blue
  'from-[#5B7553] to-[#2c3a28]', // green
  'from-[#8a6d3b] to-[#4a3a1e]', // gold
  'from-[#6B4A6B] to-[#33203a]', // purple
];

export function gradientFor(key: string): string {
  if (key === 'open-door') return GRADIENTS[1]; // consistent teal/blue for the flagship show
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}
