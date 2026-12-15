/**
 * Service-area landing pages.
 *
 * Single source of truth for /locations/[city]: drives generateStaticParams,
 * per-city metadata, footer links, AND the sitemap.
 */
export type ServiceLocation = {
  slug: string;
  name: string;
  state: "OR" | "WA";
  region: string;
  driveTime: string;
  distanceMiles: number;
  route: string;
  keywords: string;
  localContext: string;
  deliveryNote: string;
  headlineLocation: string;
};

export const locations: ServiceLocation[] = [
  {
    slug: "elgin",
    name: "Elgin",
    state: "OR",
    region: "Northern Union County",
    driveTime: "Local Yard",
    distanceMiles: 0,
    route: "810 Inkwood St, Elgin (just off OR-82)",
    keywords:
      "lumber yard Elgin OR, Elgin cedar lumber, local cedar mill Elgin, cedar fence boards Elgin Oregon, building materials 97827",
    localContext:
      "Right here in Elgin along the Grande Ronde River and Highway 82, Indian Creek Exchange is your neighborhood mill-direct cedar yard. Whether you are replacing ranch perimeter fencing after a hard Union County winter, rebuilding a porch deck, or siding an outbuilding off Cricket Flat, pull directly into our yard to inspect bundles in person and load mill-direct Western Red and Incense Cedar with zero retail markup.",
    deliveryNote:
      "Same-day pickup at 810 Inkwood St with forklift loading onto trucks and trailers, plus local flatbed delivery across Elgin, Imbler, and Summerville.",
    headlineLocation: "Elgin, OR",
  },
  {
    slug: "la-grande",
    name: "La Grande",
    state: "OR",
    region: "the Grande Ronde Valley",
    driveTime: "20 minutes",
    distanceMiles: 20,
    route: "OR-82 North",
    keywords:
      "cedar fencing supply La Grande, cedar lumber La Grande, deck boards La Grande OR, lumber yard near La Grande, cedar siding Island City",
    localContext:
      "Just 20 minutes north of La Grande and Island City on OR-82, local contractors and homeowners across the Grande Ronde Valley make the quick run to Elgin to skip retail markups and picked-over racks. Strong valley winds and steep freeze-thaw swings punish bargain softwood fencing and decking—our Western Red Cedar, Incense Cedar, and heavy cedar timbers are graded to hold straight through decades of Eastern Oregon weather.",
    deliveryNote:
      "Quick 20-minute pickup up OR-82 or scheduled flatbed delivery directly to residential driveways and job sites across La Grande, Island City, Union, and Cove.",
    headlineLocation: "La Grande, OR",
  },
  {
    slug: "enterprise",
    name: "Enterprise",
    state: "OR",
    region: "Wallowa County",
    driveTime: "45 minutes",
    distanceMiles: 44,
    route: "OR-82 East",
    keywords:
      "Enterprise OR lumber, cedar supply Enterprise, cabin materials Enterprise, cedar siding Wallowa County, timber framing Enterprise",
    localContext:
      "At 3,750 feet in the Wallowa Valley, builds around Enterprise, Lostine, and Wallowa endure heavy winter snow loads, intense high-altitude sun, and abrupt seasonal swings. Builders and ranch owners count on our mill-direct tight-knot cedar siding, heavy rough-sawn timbers, and kiln-dried decking that perform through mountain winters without coastal freight surcharges.",
    deliveryNote:
      "Direct trailer pickup via OR-82 or coordinated flatbed delivery into Enterprise, Lostine, and Wallowa on full-unit and project packages.",
    headlineLocation: "Enterprise, OR",
  },
  {
    slug: "wallowas",
    name: "The Wallowas",
    state: "OR",
    region: "the Wallowa Mountains",
    driveTime: "45–60 minutes",
    distanceMiles: 50,
    route: "OR-82 East through Wallowa Canyon",
    keywords:
      "custom milling Wallowa Mountains, cabin builds Wallowas, timber framing Wallowa Lake, cedar siding Joseph OR, log cabin lumber",
    localContext:
      "Building or remodeling a cabin near Joseph, Wallowa Lake, or the Eagle Cap foothills calls for real mountain-grade material—true-dimension cedar beams, heavy rafters, tongue-and-groove interior paneling, and weather-tight bevel siding. Positioned right at the western gateway to the Wallowas, our Elgin yard lets you stage and load complete cabin packages on your drive up the canyon.",
    deliveryNote:
      "Convenient gateway will-call loading in Elgin on OR-82, or scheduled flatbed delivery into Joseph, Wallowa Lake, and mountain build sites as road conditions permit.",
    headlineLocation: "the Wallowas & Wallowa County, OR",
  },
  {
    slug: "baker-city",
    name: "Baker City",
    state: "OR",
    region: "Baker County",
    driveTime: "60 minutes",
    distanceMiles: 65,
    route: "I-84 West to La Grande, then OR-82 North",
    keywords:
      "fence and lumber Baker City, cedar lumber Baker City OR, building materials Baker City, deck boards Baker County, Halfway OR lumber",
    localContext:
      "From historic porch restorations in Baker City to ranch fencing across Baker Valley, Haines, and Halfway, Baker County projects face dry high-desert summers and sub-zero Elkhorn winters that split inferior lumber. Making the one-hour drive up I-84 and OR-82—or booking a project delivery—delivers substantial mill-direct savings on full fence runs, cedar and redwood decking, and heavy cedar beams.",
    deliveryNote:
      "Easy forklift trailer loading in Elgin one hour north of Baker City, plus scheduled flatbed delivery across Baker City, Haines, Sumpter, and Baker County on bulk orders.",
    headlineLocation: "Baker City, OR",
  },
  {
    slug: "pendleton",
    name: "Pendleton",
    state: "OR",
    region: "Umatilla County",
    driveTime: "75 minutes",
    distanceMiles: 72,
    route: "OR-204 (Tollgate) or I-84 East & OR-82",
    keywords:
      "Pendleton OR lumber, cedar fencing Pendleton, deck packages Pendleton, Hermiston cedar lumber, Umatilla County building supply",
    localContext:
      "Across Pendleton, Pilot Rock, Athena, and Hermiston, triple-digit Columbia Basin heat and dry canyon winds quickly cup thin retail fence boards and warp cheap lumber. Fencing crews and homeowners throughout Umatilla County source mill-direct Western Red and Incense Cedar pickets, solid posts, and dense decking from our Elgin yard for cleaner boards at direct-from-mill unit pricing.",
    deliveryNote:
      "Direct pickup over Tollgate (OR-204) or I-84/OR-82, with regional flatbed delivery available to Pendleton, Athena, Weston, and Hermiston for bulk and contractor orders.",
    headlineLocation: "Pendleton, OR",
  },
  {
    slug: "walla-walla",
    name: "Walla Walla",
    state: "WA",
    region: "the Walla Walla Valley",
    driveTime: "75 minutes",
    distanceMiles: 65,
    route: "OR-11 South to OR-204 (Tollgate Hwy)",
    keywords:
      "fencing materials Walla Walla, cedar lumber Walla Walla WA, pergola timbers Walla Walla, cedar decking College Place, vineyard lumber WA",
    localContext:
      "Walla Walla, College Place, and Milton-Freewater custom homebuilders, homeowners, and estate wineries choose true Western Red Cedar, Incense Cedar, and California Redwood for architectural pergolas, privacy fencing, tongue-and-groove soffits, and entertaining decks. Just over the Blue Mountains via Tollgate, our mill-direct yard gives Washington builders higher-grade cedar at prices big-box yards cannot match.",
    deliveryNote:
      "Straightforward 75-minute run over OR-204 for trailer pickup, or coordinated flatbed delivery into Walla Walla, College Place, Waitsburg, and Milton-Freewater on bulk loads.",
    headlineLocation: "Walla Walla, WA",
  },
  {
    slug: "tri-cities",
    name: "Tri-Cities",
    state: "WA",
    region: "Southeastern Washington",
    driveTime: "1 hr 45 min",
    distanceMiles: 112,
    route: "US-395 / I-84 East & OR-82 North",
    keywords:
      "lumber Tri-Cities, cedar lumber Kennewick, cedar fencing Richland WA, Pasco decking lumber, bulk cedar contractor Tri-Cities",
    localContext:
      "Contractors and custom builders in Kennewick, Richland, Pasco, and West Richland build in 100°F+ desert summers and strong Columbia River winds that demand dense, straight-milled cedar fencing, heavy pergola timbers, and durable decking. On subdivision fence runs, multi-unit projects, and full custom home packages, ordering mill-direct from Indian Creek Exchange beats Tri-Cities retail yard pricing even after freight.",
    deliveryNote:
      "Scheduled regional flatbed and truckload delivery direct to Kennewick, Richland, Pasco, and Benton/Franklin County job sites, plus forklift trailer loading in Elgin.",
    headlineLocation: "Tri-Cities, WA (Kennewick, Richland & Pasco)",
  },
];

export function getLocationBySlug(slug: string): ServiceLocation | undefined {
  return locations.find((loc) => loc.slug === slug);
}
