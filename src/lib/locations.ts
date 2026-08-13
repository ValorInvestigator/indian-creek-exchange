/**
 * Service-area landing pages.
 *
 * Single source of truth for /locations/[city]: drives generateStaticParams,
 * per-city metadata, AND the sitemap. Keep it that way -- these pages were
 * previously missing from sitemap.ts because the list lived in two places.
 */
export type ServiceLocation = {
  slug: string;
  name: string;
  region: string;
  keywords: string;
};

export const locations: ServiceLocation[] = [
  { slug: "la-grande", name: "La Grande", region: "the Grande Ronde Valley", keywords: "cedar fencing supply La Grande, cedar lumber La Grande, deck boards La Grande OR" },
  { slug: "elgin", name: "Elgin", region: "Eastern Oregon", keywords: "lumber yard Elgin OR, Elgin cedar lumber, local mill Elgin" },
  { slug: "enterprise", name: "Enterprise", region: "Wallowa County", keywords: "Enterprise OR lumber, cedar supply Enterprise, cabin materials Enterprise" },
  { slug: "wallowas", name: "The Wallowas", region: "the Wallowa Mountains", keywords: "custom milling Wallowa Mountains, cabin builds Wallowas, timber framing Wallowa Lake" },
  { slug: "pendleton", name: "Pendleton", region: "Umatilla County", keywords: "Pendleton OR lumber, cedar fencing Pendleton, deck packages Pendleton" },
  { slug: "baker-city", name: "Baker City", region: "Baker County", keywords: "fence and lumber Baker City, cedar lumber Baker City OR, building materials Baker City, deck boards Baker County" },
];
