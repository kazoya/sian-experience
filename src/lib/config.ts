/** Factory-style site contract (aligned with portfolio factory sites). */

export const siteConfig = {
  id: "sian-experience",
  nameAr: "تجربة سيان",
  nameEn: "SIAN Experience",
  sloganAr: "جرّبها، عِش التجربة، شارك رأيك.",
  sloganEn: "Try it. Experience it. Share it.",
  brand: {
    navy: "#0b1f3a",
    cyan: "#22d3ee",
    turquoise: "#2dd4bf",
  },
  assetsDrive:
    "https://drive.google.com/drive/folders/1ZWn4DRRw7EQR0NPRMJ0zClTolwllmHuS?usp=sharing",
} as const;

export function getSiteUrl(): string {
  return (
    process.env.SIAN_APP_URL ??
    process.env.NEXTAUTH_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000")
  );
}