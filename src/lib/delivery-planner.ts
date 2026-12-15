/**
 * Deterministic Eastern Oregon & SE Washington delivery distance & route planner.
 * Origin: 810 Inkwood St, Elgin, OR 97827 (zero external API dependency, zero fabricated pricing).
 */

export const ELGIN_YARD_ORIGIN = {
  address: "810 Inkwood St, Elgin, OR 97827",
  lat: 45.5582,
  lng: -117.9184,
} as const;

export type DeliveryZone = "local" | "regional" | "extended";

export interface DeliveryRouteInfo {
  slug: string;
  town: string;
  state: "OR" | "WA";
  zips: string[];
  aliases?: string[];
  county: string;
  roadMiles: number;
  altRoadMiles?: number;
  driveTime: string;
  corridor: string;
  zone: DeliveryZone;
  zoneLabel: string;
  pickupGuidance: string;
  flatbedGuidance: string;
  seasonalNote?: string;
  locationPageSlug?: string;
}

const TOLLGATE_WINTER_NOTE =
  "OR-204 (Tollgate Pass, 5,045 ft) is the shortest seasonal route, but steep grades and winter snow/chain rules mean heavy loaded lumber flatbeds frequently detour via OR-82 South to La Grande and I-84 West.";

const WALLOWA_CANYON_NOTE =
  "Wallowa Canyon along OR-82 East has winding river curves and winter snowpack. Confirm clear driveway turnaround space ahead of full-length flatbed drops.";

const CABBAGE_HILL_NOTE =
  "I-84 over Cabbage Hill / Deadman Pass carries winter chain and traction advisories. We coordinate flatbed dispatch around ODOT pass conditions.";

const LADD_CANYON_NOTE =
  "I-84 through Ladd Canyon south of La Grande sees winter snow, fog, and wind advisories. We schedule flatbed drops around pass conditions.";

const ANATONE_GRADE_NOTE =
  "OR-3 / WA-129 over Rattlesnake / Anatone Grade features tight switchbacks and steep grades; commercial heavy flatbeds typically route via I-84 and US-12 instead.";

export const DELIVERY_ROUTES: DeliveryRouteInfo[] = [
  {
    slug: "elgin",
    town: "Elgin",
    state: "OR",
    zips: ["97827"],
    county: "Union County",
    roadMiles: 0,
    driveTime: "Local Yard",
    corridor: "From Elgin Yard: 810 Inkwood St (just off OR-82)",
    zone: "local",
    zoneLabel: "Elgin Yard & Local Union County",
    pickupGuidance:
      "Pull directly into our yard at 810 Inkwood St to inspect cedar bundles in person with complimentary forklift loading onto pickups and trailers.",
    flatbedGuidance:
      "Fast local flatbed drops across Elgin, Cricket Flat, and surrounding Union County properties. Call for scheduling with your material list.",
    locationPageSlug: "elgin",
  },
  {
    slug: "imbler",
    town: "Imbler",
    state: "OR",
    zips: ["97841"],
    aliases: ["alicel"],
    county: "Union County",
    roadMiles: 8,
    driveTime: "10 min",
    corridor: "From Elgin Yard: OR-82 South",
    zone: "local",
    zoneLabel: "Local Union County (0–25 mi)",
    pickupGuidance:
      "Quick 10-minute trailer run north on OR-82 with fast forklift loading at our Elgin yard.",
    flatbedGuidance:
      "Easy local flatbed delivery directly to residential driveways, ranches, and job sites in Imbler and Alicel.",
  },
  {
    slug: "summerville",
    town: "Summerville",
    state: "OR",
    zips: ["97876"],
    county: "Union County",
    roadMiles: 9,
    driveTime: "12 min",
    corridor: "From Elgin Yard: OR-82 South to Summerville Rd",
    zone: "local",
    zoneLabel: "Local Union County (0–25 mi)",
    pickupGuidance:
      "Easy 12-minute pickup run via OR-82 with forklift loading for fence, deck, and barn material bundles.",
    flatbedGuidance:
      "Direct local flatbed delivery available for full fence runs, siding orders, and heavy timber packages.",
  },
  {
    slug: "island-city",
    town: "Island City",
    state: "OR",
    zips: ["97850"],
    county: "Union County",
    roadMiles: 18,
    driveTime: "18 min",
    corridor: "From Elgin Yard: OR-82 South",
    zone: "local",
    zoneLabel: "Local Union County (0–25 mi)",
    pickupGuidance:
      "18 minutes up OR-82 from Island City for direct bundle selection and forklift loading onto your trailer.",
    flatbedGuidance:
      "Routine Grande Ronde Valley flatbed drops for contractors and homeowners — delivery quoted directly with your material takeoff.",
    locationPageSlug: "la-grande",
  },
  {
    slug: "la-grande",
    town: "La Grande",
    state: "OR",
    zips: ["97850"],
    county: "Union County",
    roadMiles: 20,
    driveTime: "20 min",
    corridor: "From Elgin Yard: OR-82 South",
    zone: "local",
    zoneLabel: "Local Union County (0–25 mi)",
    pickupGuidance:
      "A straightforward 20-minute highway drive up OR-82 — our yard crew forklift-loads pickups and flatbeds.",
    flatbedGuidance:
      "Scheduled local flatbed delivery to La Grande driveways, commercial yards, and active build sites.",
    locationPageSlug: "la-grande",
  },
  {
    slug: "cove",
    town: "Cove",
    state: "OR",
    zips: ["97824"],
    county: "Union County",
    roadMiles: 24,
    driveTime: "26 min",
    corridor: "From Elgin Yard: OR-82 South to OR-237 East",
    zone: "local",
    zoneLabel: "Local Union County (0–25 mi)",
    pickupGuidance:
      "Under 30 minutes to Elgin via OR-237 and OR-82 for same-day will-call pickup and forklift loading.",
    flatbedGuidance:
      "Scheduled Grande Ronde Valley flatbed delivery for residential decks, fencing, and foothill home builds.",
  },
  {
    slug: "union",
    town: "Union",
    state: "OR",
    zips: ["97883"],
    county: "Union County",
    roadMiles: 34,
    driveTime: "35 min",
    corridor: "From Elgin Yard: OR-82 South to OR-203 South",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "35-minute drive via OR-203 and OR-82 to inspect bundles in person and load straight onto your trailer.",
    flatbedGuidance:
      "Direct flatbed delivery available for project packages, ranch fencing, and contractor lumber orders.",
  },
  {
    slug: "north-powder",
    town: "North Powder",
    state: "OR",
    zips: ["97867"],
    county: "Union County",
    roadMiles: 42,
    driveTime: "40 min",
    corridor: "From Elgin Yard: OR-82 South to I-84 East",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "40-minute highway pickup via I-84 and OR-82 with quick forklift loading in Elgin.",
    flatbedGuidance:
      "Coordinated flatbed delivery along the I-84 corridor for ranch fence packages, timbers, and decking loads.",
    seasonalNote: LADD_CANYON_NOTE,
  },
  {
    slug: "haines",
    town: "Haines",
    state: "OR",
    zips: ["97833"],
    county: "Baker County",
    roadMiles: 54,
    driveTime: "50 min",
    corridor: "From Elgin Yard: OR-82 South to I-84 East & US-30",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "Easy 50-minute highway pickup north on US-30/I-84 and OR-82 — bring a utility or flatbed trailer for forklift loading.",
    flatbedGuidance:
      "Scheduled regional flatbed drops into Baker Valley ranches and job sites — priced directly with your material quote.",
    seasonalNote: LADD_CANYON_NOTE,
  },
  {
    slug: "baker-city",
    town: "Baker City",
    state: "OR",
    zips: ["97814"],
    county: "Baker County",
    roadMiles: 65,
    driveTime: "60 min",
    corridor: "From Elgin Yard: OR-82 South to I-84 East",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "One-hour highway drive up I-84 and OR-82 — popular for Baker County builders loading full fence and deck trailers.",
    flatbedGuidance:
      "Scheduled regional flatbed delivery to Baker City job sites and residential addresses on full project orders.",
    seasonalNote: LADD_CANYON_NOTE,
    locationPageSlug: "baker-city",
  },
  {
    slug: "halfway",
    town: "Halfway",
    state: "OR",
    zips: ["97834"],
    county: "Baker County",
    roadMiles: 118,
    driveTime: "2 hr 10 min",
    corridor: "From Elgin Yard: OR-82 South to I-84 East & OR-86 East",
    zone: "extended",
    zoneLabel: "Extended Regional & Bulk Freight (71+ mi)",
    pickupGuidance:
      "Worth staging a full-project trailer pickup in Elgin on cabin or ranch builds to lock in mill-direct material savings.",
    flatbedGuidance:
      "Full project and bulk flatbed freight quoted directly with your material list — let us know if steep/gravel driveway access applies.",
    seasonalNote:
      "I-84 through Ladd Canyon and OR-86 toward Pine Valley experience winter snow and traction rules; we coordinate flatbed dates around weather windows.",
  },
  {
    slug: "wallowa",
    town: "Wallowa",
    state: "OR",
    zips: ["97885"],
    county: "Wallowa County",
    roadMiles: 30,
    driveTime: "32 min",
    corridor: "From Elgin Yard: OR-82 East through Wallowa Canyon",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "Just over 30 minutes west on OR-82 to load mill-direct cedar directly from our Elgin yard.",
    flatbedGuidance:
      "Regular Wallowa Valley flatbed delivery for fencing, siding, decking, and timber packages.",
    seasonalNote: WALLOWA_CANYON_NOTE,
  },
  {
    slug: "lostine",
    town: "Lostine",
    state: "OR",
    zips: ["97857"],
    county: "Wallowa County",
    roadMiles: 38,
    driveTime: "40 min",
    corridor: "From Elgin Yard: OR-82 East through Wallowa Canyon",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "40 minutes down OR-82 to our Elgin yard with forklift loading for contractor and homeowner trailers.",
    flatbedGuidance:
      "Scheduled flatbed delivery along the OR-82 corridor for complete cabin, deck, and ranch packages.",
    seasonalNote: WALLOWA_CANYON_NOTE,
  },
  {
    slug: "enterprise",
    town: "Enterprise",
    state: "OR",
    zips: ["97828"],
    county: "Wallowa County",
    roadMiles: 44,
    driveTime: "45 min",
    corridor: "From Elgin Yard: OR-82 East through Wallowa Canyon",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "45 minutes west on OR-82 — contractors routinely stage cabin and siding packages in Elgin on their drive through the canyon.",
    flatbedGuidance:
      "Direct flatbed project delivery into Enterprise and surrounding Wallowa Valley build sites.",
    seasonalNote: WALLOWA_CANYON_NOTE,
    locationPageSlug: "enterprise",
  },
  {
    slug: "joseph",
    town: "Joseph",
    state: "OR",
    zips: ["97846"],
    aliases: ["wallowa lake", "wallowas", "the wallowas"],
    county: "Wallowa County",
    roadMiles: 50,
    driveTime: "52 min",
    corridor: "From Elgin Yard: OR-82 East through Wallowa Canyon",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "Convenient western gateway pickup in Elgin on OR-82 — load timbers, siding, and paneling before heading up to Joseph or Wallowa Lake.",
    flatbedGuidance:
      "Scheduled flatbed delivery to Joseph and Wallowa Lake build sites as seasonal mountain road access permits.",
    seasonalNote: WALLOWA_CANYON_NOTE,
    locationPageSlug: "wallowas",
  },
  {
    slug: "imnaha",
    town: "Imnaha",
    state: "OR",
    zips: ["97842"],
    county: "Wallowa County",
    roadMiles: 80,
    driveTime: "1 hr 35 min",
    corridor: "From Elgin Yard: OR-82 East to Joseph, then OR-350 East",
    zone: "extended",
    zoneLabel: "Extended Regional & Bulk Freight (71+ mi)",
    pickupGuidance:
      "Most Imnaha ranch and cabin builders pull a flatbed trailer to Elgin for forklift loading to handle narrow canyon ranch roads.",
    flatbedGuidance:
      "Custom regional delivery quoted case-by-case based on truck length, road grade, and offload access along OR-350.",
    seasonalNote:
      "Combines Wallowa Canyon (OR-82) and narrow canyon curves on OR-350; heavy long-length flatbeds require advance access verification.",
  },
  {
    slug: "weston",
    town: "Weston",
    state: "OR",
    zips: ["97886"],
    county: "Umatilla County",
    roadMiles: 43,
    driveTime: "50 min",
    corridor: "From Elgin Yard: OR-204 West (Tollgate Hwy)",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "50-minute seasonal pickup over OR-204 (Tollgate) with fast forklift loading at 810 Inkwood St.",
    flatbedGuidance:
      "Coordinated flatbed delivery for fence, deck, and barn packages — routing confirmed based on load weight and pass conditions.",
    seasonalNote: TOLLGATE_WINTER_NOTE,
  },
  {
    slug: "athena",
    town: "Athena",
    state: "OR",
    zips: ["97813"],
    county: "Umatilla County",
    roadMiles: 47,
    driveTime: "55 min",
    corridor: "From Elgin Yard: OR-204 West to OR-11",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "Under an hour via Tollgate (OR-204) in clear months for trailer pickup directly from our Elgin yard.",
    flatbedGuidance:
      "Regional flatbed delivery available on project packages — freight quoted directly alongside your material takeoff.",
    seasonalNote: TOLLGATE_WINTER_NOTE,
  },
  {
    slug: "adams",
    town: "Adams",
    state: "OR",
    zips: ["97810"],
    county: "Umatilla County",
    roadMiles: 52,
    driveTime: "60 min",
    corridor: "From Elgin Yard: OR-204 West to OR-11 South",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "About 60 minutes from Adams via OR-11 and OR-204 in good weather, or via I-84 and OR-82 year-round.",
    flatbedGuidance:
      "Scheduled regional flatbed drops available for full fencing, siding, and rural shop lumber orders.",
    seasonalNote: TOLLGATE_WINTER_NOTE,
  },
  {
    slug: "milton-freewater",
    town: "Milton-Freewater",
    state: "OR",
    zips: ["97862"],
    county: "Umatilla County",
    roadMiles: 54,
    driveTime: "1 hr 2 min",
    corridor: "From Elgin Yard: OR-204 West to OR-11 North",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "Just over an hour via OR-11 and OR-204 during open pass months for direct trailer loading in Elgin.",
    flatbedGuidance:
      "Regional flatbed delivery available for contractor, orchard, and residential fencing/decking loads.",
    seasonalNote: TOLLGATE_WINTER_NOTE,
  },
  {
    slug: "pendleton",
    town: "Pendleton",
    state: "OR",
    zips: ["97801"],
    county: "Umatilla County",
    roadMiles: 56,
    altRoadMiles: 72,
    driveTime: "1 hr 15 min",
    corridor:
      "From Elgin Yard: OR-204 West to OR-11 South (56 mi) or OR-82 South to I-84 West (72 mi)",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "Straightforward 75-minute pickup via OR-204 in clear weather or all-season I-84 & OR-82 with forklift trailer loading.",
    flatbedGuidance:
      "Regular flatbed delivery into Pendleton for fencing crews, deck packages, and bulk contractor orders.",
    seasonalNote: `${TOLLGATE_WINTER_NOTE} ${CABBAGE_HILL_NOTE}`,
    locationPageSlug: "pendleton",
  },
  {
    slug: "pilot-rock",
    town: "Pilot Rock",
    state: "OR",
    zips: ["97868"],
    county: "Umatilla County",
    roadMiles: 71,
    altRoadMiles: 87,
    driveTime: "1 hr 30 min",
    corridor:
      "From Elgin Yard: OR-204 West to Pendleton & US-395 South (or OR-82 S → I-84 W → US-395 S)",
    zone: "extended",
    zoneLabel: "Extended Regional & Bulk Freight (71+ mi)",
    pickupGuidance:
      "Pickup via US-395, I-84, and OR-82 (or OR-204 in summer) — call ahead so we can stage your units for quick forklift loading.",
    flatbedGuidance:
      "Project and bulk flatbed delivery quoted directly with your material list.",
    seasonalNote: `${TOLLGATE_WINTER_NOTE} ${CABBAGE_HILL_NOTE}`,
  },
  {
    slug: "hermiston",
    town: "Hermiston",
    state: "OR",
    zips: ["97838"],
    aliases: ["stanfield"],
    county: "Umatilla County",
    roadMiles: 102,
    driveTime: "1 hr 40 min",
    corridor: "From Elgin Yard: OR-82 South to I-84 West & US-395 North",
    zone: "extended",
    zoneLabel: "Extended Regional & Bulk Freight (71+ mi)",
    pickupGuidance:
      "All-highway pickup via I-84 and OR-82 — call ahead so bundles are pulled and ready for immediate forklift loading.",
    flatbedGuidance:
      "Scheduled flatbed and full-unit contractor delivery across Hermiston and western Umatilla County — freight priced directly with your material quote.",
    seasonalNote: `${CABBAGE_HILL_NOTE} Heavy commercial flatbeds use I-84 rather than OR-204 (Tollgate).`,
  },
  {
    slug: "umatilla",
    town: "Umatilla",
    state: "OR",
    zips: ["97882"],
    county: "Umatilla County",
    roadMiles: 109,
    driveTime: "1 hr 45 min",
    corridor: "From Elgin Yard: OR-82 South to I-84 West & I-82 North",
    zone: "extended",
    zoneLabel: "Extended Regional & Bulk Freight (71+ mi)",
    pickupGuidance:
      "All-highway pickup via I-82, I-84, and OR-82 for contractors hauling full fence or decking packages.",
    flatbedGuidance:
      "Direct flatbed freight available for multi-unit, subdivision fencing, and bulk cedar packages.",
    seasonalNote: CABBAGE_HILL_NOTE,
  },
  {
    slug: "boardman",
    town: "Boardman",
    state: "OR",
    zips: ["97818"],
    county: "Morrow County",
    roadMiles: 125,
    driveTime: "2 hr",
    corridor: "From Elgin Yard: OR-82 South to I-84 West",
    zone: "extended",
    zoneLabel: "Extended Regional & Bulk Freight (71+ mi)",
    pickupGuidance:
      "Direct I-84 corridor access to our Elgin yard; call ahead for pre-pulled will-call staging.",
    flatbedGuidance:
      "Full-package and bulk truckload flatbed delivery along I-84 — freight quoted directly with your material list.",
    seasonalNote: CABBAGE_HILL_NOTE,
  },
  {
    slug: "walla-walla",
    town: "Walla Walla",
    state: "WA",
    zips: ["99362"],
    county: "Walla Walla County",
    roadMiles: 63,
    driveTime: "1 hr 15 min",
    corridor: "From Elgin Yard: OR-204 West to OR-11 North / WA-125",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "75-minute run over Tollgate (OR-204) in clear weather for trailer pickup — mill-direct cedar with zero retail markup.",
    flatbedGuidance:
      "Scheduled flatbed delivery for Walla Walla residential decks, fencing, pergola timbers, and winery builds.",
    seasonalNote: TOLLGATE_WINTER_NOTE,
    locationPageSlug: "walla-walla",
  },
  {
    slug: "college-place",
    town: "College Place",
    state: "WA",
    zips: ["99324"],
    county: "Walla Walla County",
    roadMiles: 66,
    driveTime: "1 hr 15 min",
    corridor: "From Elgin Yard: OR-204 West to OR-11 North / WA-125",
    zone: "regional",
    zoneLabel: "Regional Direct Corridor (26–70 mi)",
    pickupGuidance:
      "75-minute pickup drive across OR-204 with quick forklift loading in Elgin.",
    flatbedGuidance:
      "Coordinated flatbed delivery into College Place and Walla Walla Valley job sites on project orders.",
    seasonalNote: TOLLGATE_WINTER_NOTE,
    locationPageSlug: "walla-walla",
  },
  {
    slug: "dayton",
    town: "Dayton",
    state: "WA",
    zips: ["99328"],
    aliases: ["waitsburg"],
    county: "Columbia County",
    roadMiles: 93,
    driveTime: "1 hr 45 min",
    corridor: "From Elgin Yard: OR-204 West to OR-11 North & US-12 East",
    zone: "extended",
    zoneLabel: "Extended Regional & Bulk Freight (71+ mi)",
    pickupGuidance:
      "Call ahead so our Elgin yard stages your cedar bundles for quick trailer loading on your trip over.",
    flatbedGuidance:
      "Regional flatbed delivery for full fencing, decking, and cabin material orders across Dayton and Waitsburg.",
    seasonalNote: TOLLGATE_WINTER_NOTE,
  },
  {
    slug: "tri-cities",
    town: "Tri-Cities (Kennewick / Pasco / Richland)",
    state: "WA",
    zips: ["99336", "99337", "99338", "99301", "99352", "99354", "99353"],
    aliases: [
      "kennewick",
      "pasco",
      "richland",
      "west richland",
      "tricities",
      "tri cities",
      "burbank",
    ],
    county: "Benton & Franklin Counties",
    roadMiles: 114,
    altRoadMiles: 125,
    driveTime: "1 hr 50 min",
    corridor:
      "From Elgin Yard: OR-82 South to I-84 West & I-82 North (125 mi commercial flatbed) or OR-204 W → US-12 W (114 mi seasonal)",
    zone: "extended",
    zoneLabel: "Extended Regional & Bulk Freight (71+ mi)",
    pickupGuidance:
      "Many Tri-Cities contractors haul flatbed trailers to Elgin on full fence and deck builds; we forklift-load pre-pulled units.",
    flatbedGuidance:
      "Scheduled regional flatbed and truckload delivery across Kennewick, Richland, Pasco, and West Richland — mill-direct unit pricing outweighs freight on project orders.",
    seasonalNote: `${TOLLGATE_WINTER_NOTE} ${CABBAGE_HILL_NOTE}`,
    locationPageSlug: "tri-cities",
  },
  {
    slug: "clarkston",
    town: "Clarkston",
    state: "WA",
    zips: ["99403", "99402", "83501"],
    aliases: ["lewiston", "asotin", "clarkston lewiston"],
    county: "Asotin County",
    roadMiles: 128,
    driveTime: "2 hr 35 min",
    corridor:
      "From Elgin Yard: OR-82 East to Enterprise & OR-3 / WA-129 North (passenger/light trailer) or I-84 & US-12 (heavy flatbed)",
    zone: "extended",
    zoneLabel: "Extended Regional & Bulk Freight (71+ mi)",
    pickupGuidance:
      "Call ahead for pre-staged will-call bundles if hauling a trailer between the LC Valley and Elgin.",
    flatbedGuidance:
      "Bulk and full-project flatbed freight quoted directly with your material takeoff — commercial trucks use US-12 corridor routing.",
    seasonalNote: ANATONE_GRADE_NOTE,
  },
];

const CITY_SLUG_MAP: Record<string, string> = {
  elgin: "elgin",
  "la-grande": "la-grande",
  enterprise: "enterprise",
  pendleton: "pendleton",
  "baker-city": "baker-city",
  "walla-walla": "walla-walla",
  hermiston: "hermiston",
  "tri-cities": "tri-cities",
  wallowas: "joseph",
};

function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Look up an Eastern OR / SE WA delivery route by town name, alias, or 5-digit ZIP.
 */
export function lookupDeliveryRoute(query: string): DeliveryRouteInfo | null {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const zipMatch = trimmed.match(/\b(\d{5})\b/);
  if (zipMatch) {
    const zip = zipMatch[1];
    // Prefer La Grande over Island City on shared 97850 ZIP lookup
    if (zip === "97850") {
      return (
        DELIVERY_ROUTES.find((route) => route.slug === "la-grande") ?? null
      );
    }
    const zipHit = DELIVERY_ROUTES.find((route) => route.zips.includes(zip));
    if (zipHit) return zipHit;
  }

  const normalized = normalizeQuery(trimmed);
  if (!normalized || normalized.length < 2) return null;

  // Strip trailing state abbreviations like "la grande or" or "walla walla wa"
  const withoutState = normalized.replace(/\s+(?:or|oregon|wa|washington|id|idaho)$/, "").trim();
  const candidates = withoutState && withoutState !== normalized ? [withoutState, normalized] : [normalized];

  // 1. Exact slug, town, or alias match
  for (const candidate of candidates) {
    const exact = DELIVERY_ROUTES.find((route) => {
      const townNorm = normalizeQuery(route.town);
      const slugNorm = route.slug.replace(/-/g, " ");
      if (townNorm === candidate || slugNorm === candidate || route.slug === candidate) {
        return true;
      }
      return Boolean(
        route.aliases?.some((alias) => normalizeQuery(alias) === candidate)
      );
    });
    if (exact) return exact;
  }

  // 2. Prefix or substring match (require >= 3 chars to avoid stray hits)
  for (const candidate of candidates) {
    if (candidate.length < 3) continue;
    const partial = DELIVERY_ROUTES.find((route) => {
      const townNorm = normalizeQuery(route.town);
      if (townNorm.startsWith(candidate) || townNorm.includes(candidate)) {
        return true;
      }
      return Boolean(
        route.aliases?.some((alias) => {
          const aliasNorm = normalizeQuery(alias);
          return aliasNorm.startsWith(candidate) || aliasNorm.includes(candidate);
        })
      );
    });
    if (partial) return partial;
  }

  return null;
}

/**
 * Look up a delivery route directly from a /locations/[city] slug.
 */
export function getDeliveryRouteByCitySlug(
  citySlug: string
): DeliveryRouteInfo | null {
  const normalized = citySlug.trim().toLowerCase();
  if (!normalized) return null;
  const mappedSlug = CITY_SLUG_MAP[normalized] ?? normalized;
  return DELIVERY_ROUTES.find((route) => route.slug === mappedSlug) ?? null;
}
