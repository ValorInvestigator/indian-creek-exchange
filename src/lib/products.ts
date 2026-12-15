/**
 * Single source of truth for the Indian Creek Exchange product catalog.
 * Shared across /products, /specialty-orders, and the multi-SKU Quote List drawer.
 */

export type ProductQuoteProject =
  | "Beams & Structural"
  | "Cedar Siding"
  | "Cedar Decking"
  | "Cedar Fencing"
  | "Cabin Package"
  | "Custom Milling";

export interface ProductItem {
  id: string;
  name: string;
  spec: string;
  sizes?: string;
  featured?: boolean;
  keywords?: string;
  image?: string;
  imageAlt?: string;
}

export interface ProductGalleryImage {
  src: string;
  alt: string;
  caption: string;
  objectPosition?: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  quoteProject: ProductQuoteProject;
  images: ProductGalleryImage[];
  products: ProductItem[];
}

export interface ProductVideo {
  title: string;
  video: string;
  poster: string;
  category: string;
  description: string;
  quoteProject: ProductQuoteProject;
}

export type CatalogProductEntry = ProductItem & {
  categoryId: string;
  categoryName: string;
  categoryShortName: string;
  quoteProject: ProductQuoteProject;
};

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: "lumber",
    shortName: "Timbers & Lumber",
    name: "Cedar Timbers, Beams & Dimension",
    tagline: "1×4 boards through 8×8 timbers in WRC & Incense Cedar",
    quoteProject: "Beams & Structural",
    description:
      "Rough-sawn and surfaced Western Red Cedar and Incense Cedar across every working dimension — posts, heavy timbers, structural beams, planking, and trim from 1×4 boards through 8×8 timbers (plus 1×2/1×3 clear trim and 6×12 feature beams).",
    images: [
      {
        src: "/images/yard/ICE-10.jpg",
        alt: "Overhead view of heavy rough-sawn pecky cedar beams, square timbers, and dimension lumber at Indian Creek Exchange in Elgin, Oregon",
        caption: "Heavy rough-sawn cedar timbers & beams staged in Elgin",
      },
      {
        src: "/images/yard/ICE-2.jpg",
        alt: "Mill-direct wrapped lumber units stacked in the Indian Creek Exchange yard in Elgin, Oregon",
        caption: "Mill-direct wholesale lumber units at our Elgin yard",
      },
      {
        src: "/images/products/cedar-beams.jpg",
        alt: "Heavy stained cedar structural beams and rafters installed in exposed timber-frame roof construction",
        caption: "Exposed structural cedar beam & rafter styling",
      },
      {
        src: "/images/yard/ICE-11.jpg",
        alt: "Aerial view of open cedar lumber stacks and forklift loading area at Indian Creek Exchange in Elgin, Oregon",
        caption: "Forklift-ready timber & dimension stacks in Elgin",
      },
      {
        src: "/images/products/primed-cedar-trim.webp",
        alt: "Factory-primed Incense Cedar S4S eased-edge exterior trim and fascia boards ready for finish paint",
        caption: "Factory-primed Incense Cedar S4S exterior trim boards",
      },
    ],
    products: [
      {
        id: "lumber-1x2-1x3-wrc-clear",
        name: "1x2 & 1x3 WRC Clear S4S Dry",
        spec: "Clear Western Red Cedar surfaced four sides trim, batten, and lattice stock",
        sizes: "1x2, 1x3",
        keywords: "1x2 1x3 wrc clear trim batten lattice s4s dry",
      },
      {
        id: "lumber-1x3-1x6-primed-ic",
        name: "1x3 & 1x6 Primed Incense Cedar (S4S EE)",
        spec: "Factory-primed surfaced Incense Cedar exterior trim and fascia boards ready for finish paint",
        sizes: "1x3, 1x6",
        featured: true,
        keywords: "1x3 1x6 primed incense cedar trim fascia s4s ee",
        image: "/images/products/primed-cedar-trim.webp",
        imageAlt:
          "Factory-primed Incense Cedar S4S eased-edge trim and fascia boards ready for paint",
      },
      {
        id: "lumber-1x6-wrc-outs",
        name: "1x6 WRC Outs S4S SE Dry",
        spec: "Western Red Cedar surfaced four sides board, budget-friendly economy grade",
        sizes: "1x6",
        keywords: "1x6 wrc outs s4s se dry economy",
      },
      {
        id: "lumber-1x10-ic-stk-shim",
        name: "1x10 IC STK Shim S1S2E Dry",
        spec: "Incense Cedar select tight knot shim stock, kiln-dried and surfaced",
        sizes: "1x10",
        keywords: "1x10 ic stk select tight knot shim s1s2e dry",
      },
      {
        id: "lumber-1x12-ic-shim",
        name: "1x12 IC Shim S1S2E Dry",
        spec: "Wide Incense Cedar surfaced shim and trim stock",
        sizes: "1x12",
        keywords: "1x12 ic shim s1s2e dry wide trim",
      },
      {
        id: "lumber-1x4-wrc-dimensional",
        name: "1x4 WRC Dimensional",
        spec: "Western Red Cedar 1x4 trim, fascia, and utility boards in Clear and STK grades",
        sizes: "1x4",
        keywords: "1x4 wrc dimensional trim fascia clear stk",
      },
      {
        id: "lumber-1x6-wrc-dimensional",
        name: "1x6 WRC Dimensional",
        spec: "Western Red Cedar 1x6 dimensional boards for trim, fascia, and siding accents",
        sizes: "1x6",
        keywords: "1x6 wrc dimensional trim fascia",
      },
      {
        id: "lumber-1x8-wrc-dimensional",
        name: "1x8 WRC Dimensional",
        spec: "Western Red Cedar 1x8 wide dimensional lumber",
        sizes: "1x8",
        keywords: "1x8 wrc dimensional wide boards",
      },
      {
        id: "lumber-1x10-1x12-cedar-dimensional",
        name: "1x10 & 1x12 Cedar Dimensional (WRC & IC)",
        spec: "Wide Western Red Cedar and Incense Cedar 1x10 and 1x12 boards in S4S and rough-sawn dry grades",
        sizes: "1x10, 1x12",
        keywords: "1x10 1x12 wrc ic wide boards fascia s4s rough",
      },
      {
        id: "lumber-2x2-2x3-baluster",
        name: "2x2 & 2x3 Cedar Baluster & Shim Stock",
        spec: "Incense Cedar and Redwood 2x2 and 2x3 surfaced and rough-sawn balusters, rail spindles, and shims",
        sizes: "2x2, 2x3",
        keywords: "2x2 2x3 baluster spindle railing shim cedar redwood",
      },
      {
        id: "lumber-2x4-ic-dimensional",
        name: "2x4 IC Dimensional",
        spec: "Incense Cedar 2x4 outdoor landscape and structure lumber",
        sizes: "2x4",
        keywords: "2x4 ic incense cedar dimensional outdoor landscape",
      },
      {
        id: "lumber-2x6-ic-dimensional",
        name: "2x6 IC Dimensional",
        spec: "Incense Cedar 2x6 bench, pergola, and outdoor structural lumber",
        sizes: "2x6",
        keywords: "2x6 ic incense cedar dimensional pergola bench",
      },
      {
        id: "lumber-2x8-ic-dimensional",
        name: "2x8 IC Dimensional",
        spec: "Incense Cedar 2x8 structural outdoor joists, rafters, and rough pecky stock",
        sizes: "2x8",
        keywords: "2x8 ic incense cedar joists rafters pecky",
      },
      {
        id: "lumber-2x10-wrc-ic-dimensional",
        name: "2x10 WRC & IC Dimensional",
        spec: "Western Red and Incense Cedar 2x10 heavy exterior beams, joists, and stair stringers",
        sizes: "2x10",
        keywords: "2x10 wrc ic beams joists stair stringers",
      },
      {
        id: "lumber-2x12-ic-dimensional",
        name: "2x12 IC Dimensional",
        spec: "Incense Cedar 2x12 heavy beams, stair stringers, and raised bed planking",
        sizes: "2x12",
        keywords: "2x12 ic beams planking raised bed",
      },
      {
        id: "lumber-3x3-3x6-3x8-heavy",
        name: "3x3, 3x6 & 3x8 Cedar Heavy Dimension",
        spec: "Western Red and Incense Cedar 3x3 posts and heavy 3x6 / 3x8 pergola rafters and rails",
        sizes: "3x3, 3x6, 3x8",
        keywords: "3x3 3x6 3x8 cedar posts rafters heavy dimension pergola",
      },
      {
        id: "lumber-3x12-ic-dimensional",
        name: "3x12 IC Dimensional",
        spec: "Heavy Incense Cedar 3x12 thick architectural planking",
        sizes: "3x12",
        keywords: "3x12 ic heavy architectural planking",
      },
      {
        id: "lumber-4x6-4x8-timbers",
        name: "4x6 & 4x8 Cedar Timbers",
        spec: "Western Red and Incense Cedar 4x6 and 4x8 timbers in rough green and surfaced dry eased-edge finishes",
        sizes: "4x6, 4x8",
        keywords: "4x6 4x8 cedar timbers beams posts pergola",
      },
      {
        id: "lumber-4x10-wrc-timbers",
        name: "4x10 WRC Timbers",
        spec: "Western Red Cedar 4x10 structural beams for porches, pavilions, and ridge spans",
        sizes: "4x10",
        keywords: "4x10 western red cedar beam timber pergola porch",
      },
      {
        id: "lumber-6x6-cedar-timbers",
        name: "6x6 Cedar Timbers",
        spec: "Heavy cedar 6x6 timbers in rough and S4S for structural posts and porch columns",
        sizes: "6x6",
        keywords: "6x6 cedar timbers posts columns s4s rough",
      },
      {
        id: "lumber-6x8-pecky-beams",
        name: "6x8 Cedar & Pecky Fence Beams",
        spec: "Cedar 6x8 timbers for exposed beams, headers, and rustic pecky fence beams",
        sizes: "6x8",
        featured: true,
        keywords: "6x8 cedar pecky fence beams headers timbers",
        image: "/images/products/cedar-beams.jpg",
        imageAlt:
          "Heavy 6x8 and 8x8 stained structural cedar and pecky cedar beams in timber construction",
      },
      {
        id: "lumber-6x10-cedar-timbers",
        name: "6x10 Cedar Timbers",
        spec: "Massive cedar 6x10 exposed structural beams for custom cabins",
        sizes: "6x10",
        keywords: "6x10 cedar timbers beams custom cabins",
      },
      {
        id: "lumber-6x12-8x8-pecky-beams",
        name: "6x12 & 8x8 Cedar & Pecky Beams",
        spec: "Our largest cedar 6x12 timbers and 8x8 pecky feature beams for timber-frame builds and entryways",
        sizes: "6x12, 8x8",
        featured: true,
        keywords: "6x12 8x8 pecky beams heavy timbers entryway",
        image: "/images/products/cedar-beams.jpg",
        imageAlt:
          "Massive 6x12 and 8x8 structural cedar and pecky feature beams",
      },
      {
        id: "lumber-4x6-6x6-pt-posts",
        name: "4x6 & 6x6 Pressure-Treated Posts",
        spec: "Ground-contact pressure-treated structural posts for below-grade deck footings and heavy gate corners",
        sizes: "4x6, 6x6",
        keywords: "4x6 6x6 pressure treated pt posts ground contact footings",
      },
      {
        id: "lumber-live-edge-cedar-slabs",
        name: "Live-Edge Cedar Slabs",
        spec: "Thick natural live-edge cedar slabs for fireplace mantels, bar tops, benches, and custom signage",
        featured: true,
        keywords: "cedar slabs live edge mantel bartop woodworking slab",
        image: "/images/products/cedar-live-edge-slab.webp",
        imageAlt:
          "Thick natural live-edge Pacific Northwest cedar slab showing organic waney edges and rich heartwood figure",
      },
    ],
  },
  {
    id: "siding",
    shortName: "Siding & Lap Siding",
    name: "Cedar Siding, Bevel Lap Siding & Paneling",
    tagline: "WRC, Incense & Alaskan Yellow Cedar siding and T&G paneling",
    quoteProject: "Cedar Siding",
    description:
      "Multiple precision-milled exterior and interior profiles including Western Red Cedar, Incense Cedar, and Alaskan Yellow Cedar bevel lap siding, channel siding, board-and-batten, shiplap, log cabin siding, WP4, WP11, and T&G paneling in clear, knotty STK, and rustic pecky grades.",
    images: [
      {
        src: "/images/products/cedar-shiplap-channel.webp",
        alt: "Exterior mountain home wall clad in wide horizontal Incense Cedar WP11 channel and shiplap siding",
        caption: "Wide horizontal Incense Cedar WP11 channel & shiplap profile",
      },
      {
        src: "/images/products/bevel-siding.jpg",
        alt: "Western Red Cedar horizontal bevel lap siding installed on an exterior home gable",
        caption: "Western Red Cedar horizontal bevel lap siding",
      },
      {
        src: "/images/products/board-batten.jpg",
        alt: "Vertical cedar board-and-batten siding installed on a modern mountain cabin exterior",
        caption: "Vertical board-and-batten exterior cladding",
      },
      {
        src: "/images/yard/ICE-3.jpg",
        alt: "Indoor showroom wall display of wide pecky cedar shiplap and circle-sawn pine strip at Indian Creek Exchange in Elgin, Oregon",
        caption: "Elgin showroom wall — wide pecky cedar shiplap & pine",
      },
      {
        src: "/images/yard/ICE-4.jpg",
        alt: "Indoor showroom sample panels of clear vertical-grain cedar bevel and channel siding at Indian Creek Exchange in Elgin, Oregon",
        caption: "Elgin showroom — Clear VG bevel & channel siding samples",
      },
      {
        src: "/images/products/alaskan-yellow-cedar.webp",
        alt: "Freshly milled pale-golden Alaskan Yellow Cedar 1x6 clear Micro-V tongue-and-groove boards showing fine uniform vertical grain",
        caption: "Alaskan Yellow Cedar 1×6 Clear Micro-V T&G",
      },
      {
        src: "/images/products/poplar-wp4-paneling.webp",
        alt: "Smooth paint-grade Poplar WP4 tongue-and-groove interior wall paneling boards",
        caption: "Paint-grade Poplar WP4 interior T&G paneling",
      },
      {
        src: "/images/products/aged-circle-sawn-pine.webp",
        alt: "Rustic 8-inch aged circle-sawn Ponderosa Pine WP4 tongue-and-groove accent wall paneling",
        caption: "Aged circle-sawn Ponderosa Pine WP4 paneling",
      },
      {
        src: "/images/products/cabin-exterior.jpg",
        alt: "Mountain cabin exterior finished with curved horizontal log cabin siding and timber porch beams",
        caption: "Curved horizontal log cabin siding styling",
      },
    ],
    products: [
      {
        id: "siding-1x4-wrc-bevel-clear-vg",
        name: "1x4 WRC Cedar Bevel & Lap Siding (Clear VG)",
        spec: "Premium Western Red Cedar clear vertical grain thin bevel lap siding (Pattern #400) for crisp, timeless shadow lines",
        sizes: "1x4",
        keywords:
          "1x4 lap siding bevel wrc clear vertical grain clapboard pattern 400",
      },
      {
        id: "siding-1x6-ic-bevel-rbhb",
        name: "1x6 IC Cedar Bevel & Lap Siding (RBHB)",
        spec: "Incense Cedar 1x6 rabbeted bevel lap siding for tight, weather-shedding horizontal exterior cladding",
        sizes: "1x6",
        keywords: "1x6 lap siding bevel rabbeted rbhb incense cedar",
      },
      {
        id: "siding-1x8-wrc-ic-bevel",
        name: "1x8 WRC & IC Cedar Bevel & Lap Siding",
        spec: "Western Red Cedar plain bevel (STK rough dry) and Incense Cedar rabbeted bevel (RBHB) and pre-stained lap siding",
        sizes: "1x8",
        featured: true,
        keywords:
          "1x8 lap siding bevel rabbeted plain stained exterior cladding stk",
        image: "/images/products/bevel-siding.jpg",
        imageAlt:
          "Western Red Cedar horizontal bevel lap siding exterior profile",
      },
      {
        id: "siding-1x10-wrc-bevel",
        name: "1x10 WRC Cedar Bevel & Lap Siding",
        spec: "Wide Western Red Cedar bevel lap siding for bold Pacific Northwest exterior architecture",
        sizes: "1x10",
        keywords: "1x10 lap siding bevel wrc clapboard",
      },
      {
        id: "siding-1x12-ic-bevel-rough",
        name: "1x12 IC Cedar Bevel & Lap Siding (Rough)",
        spec: "Extra-wide rough-sawn Incense Cedar bevel lap siding for rustic cabins and barns",
        sizes: "1x12",
        keywords: "1x12 lap siding bevel rough rustic exterior",
      },
      {
        id: "siding-1x12-board-batten",
        name: "1x12 Board & Batten Siding",
        spec: "Vertical board-and-batten siding in cedar and Ponderosa Pine for mountain homes and shops",
        sizes: "1x12",
        featured: true,
        keywords: "1x12 board and batten vertical siding cedar pine",
        image: "/images/products/board-batten.jpg",
        imageAlt:
          "Vertical cedar board-and-batten siding on a mountain cabin exterior",
      },
      {
        id: "siding-shiplap-pecky-logcabin",
        name: "Cedar Shiplap, Pecky Shiplap & Log Cabin Siding",
        spec: "Precision-milled shiplap, thick 5/4x12 pecky Incense Cedar shiplap, and curved log cabin cedar siding",
        sizes: "5/4x12",
        featured: true,
        keywords: "shiplap 5/4x12 pecky log cabin siding cladding wp11",
        image: "/images/products/cedar-shiplap-channel.webp",
        imageAlt:
          "Wide horizontal Incense Cedar shiplap and WP11 channel siding facade",
      },
      {
        id: "siding-alaskan-yellow-cedar",
        name: "Alaskan Yellow Cedar (AYC) Clear T&G & Siding",
        spec: "Fine-grained Alaskan Yellow Cedar in 1x6 Clear Micro-V T&G, 3/8x6 Clear S1S siding/soffit stock, and 1x6 STK WP11 channel siding",
        sizes: "1x6, 3/8x6",
        featured: true,
        keywords:
          "alaskan yellow cedar ayc clear micro-v t&g siding wp11 1x6 3/8x6 stk",
        image: "/images/products/alaskan-yellow-cedar.webp",
        imageAlt:
          "Freshly milled pale-golden Alaskan Yellow Cedar 1x6 clear Micro-V tongue-and-groove boards",
      },
      {
        id: "siding-1x4-cedar-wp4",
        name: "1x4 Cedar WP4 T&G Paneling",
        spec: 'Cedar WP4 tongue-and-groove paneling in Clear, Clear VG, STK, Outs, and 1/2" Match STK',
        sizes: "1x4",
        keywords: "1x4 t&g tongue and groove paneling wp4 clear stk outs",
      },
      {
        id: "siding-1x6-cedar-wp4",
        name: "1x6 Cedar WP4 T&G Paneling",
        spec: "Cedar WP4 tongue-and-groove paneling in Clear, Clear VG, STK, Pecky, and Wormy grades",
        sizes: "1x6",
        keywords: "1x6 t&g tongue and groove paneling wp4 clear stk pecky wormy",
      },
      {
        id: "siding-1x8-cedar-wp4-fj",
        name: "1x8 Cedar WP4 & Clear Finger-Joint T&G Paneling",
        spec: "Wide Western Red and Incense Cedar WP4 paneling plus stable 1x8 WRC Clear finger-jointed T&G for ceilings and soffits",
        sizes: "1x8",
        keywords: "1x8 wp4 finger joint fj clear t&g paneling soffit",
      },
      {
        id: "siding-2x6-ic-wp4-heavy",
        name: "2x6 Incense Cedar WP4 Heavy Tongue & Groove",
        spec: "Heavy 2x6 STK Incense Cedar WP4 tongue-and-groove decking for exposed cabin ceilings, lofts, and porch roofs",
        sizes: "2x6",
        keywords: "2x6 wp4 heavy t&g roof decking loft ceiling stk",
      },
      {
        id: "siding-1x4-1x6-cedar-wp11",
        name: "1x4 & 1x6 Cedar WP11 Channel Siding",
        spec: "Incense Cedar, Western Red Cedar, and Alaskan Yellow Cedar WP11 exterior channel siding",
        sizes: "1x4, 1x6",
        keywords: "1x4 1x6 wp11 channel siding ic wrc ayc",
      },
      {
        id: "siding-1x8-1x10-1x12-wp11",
        name: "1x8, 1x10 & 1x12 Cedar WP11 Channel Siding",
        spec: "Wide-format Incense Cedar WP11 channel siding for bold exterior shadow lines",
        sizes: "1x8, 1x10, 1x12",
        featured: true,
        keywords: "1x8 1x10 1x12 wp11 channel rustic siding shiplap",
        image: "/images/products/cedar-shiplap-channel.webp",
        imageAlt:
          "Incense Cedar WP11 channel siding with deep horizontal shadow reveals",
      },
      {
        id: "siding-2x10-ic-heavy-channel",
        name: "2x10 Incense Cedar Heavy Channel Siding",
        spec: "Extra-thick 2x10 Incense Cedar exterior channel siding for dramatic mountain cabin walls",
        sizes: "2x10",
        keywords: "2x10 channel exterior siding heavy cabin",
      },
      {
        id: "siding-5-4x6-pecky-wp11",
        name: "5/4x6 Pecky Cedar WP11 Siding",
        spec: "Thick pecky cedar siding with natural Western character marks",
        sizes: "5/4x6",
        keywords: "5/4x6 pecky cedar wp11 siding",
      },
      {
        id: "siding-5-4x8-cedar-wp11",
        name: "5/4x8 Cedar WP11 Siding",
        spec: "Heavy 5/4 wide channel cedar siding for harsh Eastern Oregon winters",
        sizes: "5/4x8",
        keywords: "5/4x8 cedar wp11 channel siding",
      },
      {
        id: "siding-5-4x12-pecky-wp11",
        name: "5/4x12 Pecky Cedar WP11 Siding",
        spec: "Extra-wide dramatic pecky cedar siding for statement cabin exteriors",
        sizes: "5/4x12",
        keywords: "5/4x12 pecky cedar wp11 siding",
      },
      {
        id: "siding-1x6-redwood-siding-trim",
        name: "1x6 Redwood Siding & Trim Boards",
        spec: "California Redwood 1x6 STK surfaced and #3 rough-sawn dry exterior boards",
        sizes: "1x6",
        keywords: "1x6 redwood rwd siding trim boards stk",
      },
    ],
  },
  {
    id: "decking",
    shortName: "Decking",
    name: "Cedar & Redwood Decking",
    tagline: "Kiln-dried Incense Cedar & California Redwood deck boards",
    quoteProject: "Cedar Decking",
    description:
      "Architectural knotty Incense Cedar, #3 & Better cedar, and California Redwood decking — surfaced, kiln-dried, and ready for Eastern Oregon decks and wrap-around porches.",
    images: [
      {
        src: "/images/products/cedar-decking.jpg",
        alt: "Finished natural wood deck installation showcasing surfaced cedar and redwood decking aesthetics",
        caption: "Surfaced natural cedar & redwood patio decking",
      },
      {
        src: "/images/gallery/fb-15.jpg",
        alt: "Outdoor stack of California Redwood and cedar 2x6 and 2x8 decking boards at Indian Creek Exchange in Elgin, Oregon",
        caption: "Redwood & cedar 2×6 / 2×8 decking stack in Elgin",
      },
      {
        src: "/images/gallery/fb-20.jpg",
        alt: "Close-up of clear surfaced California Redwood and cedar decking boards on forklift forks at Indian Creek Exchange in Elgin, Oregon",
        caption: "Clear surfaced redwood & cedar decking staged on forklift",
      },
    ],
    products: [
      {
        id: "decking-5-4x6-ic-3btr",
        name: "5/4x6 Incense Cedar #3 & Btr Decking (S4S)",
        spec: "Surfaced Incense Cedar #3 & Better decking for smooth, classic, naturally rot-resistant outdoor decks",
        sizes: "5/4x6",
        featured: true,
        keywords: "5/4x6 incense cedar decking s4s standard",
        image: "/images/products/cedar-decking.jpg",
        imageAlt:
          "Finished outdoor wood deck illustrating surfaced 5/4x6 cedar decking boards",
      },
      {
        id: "decking-5-4x6-arch-knotty",
        name: "5/4x6 Architectural Knotty Cedar Patio Decking",
        spec: "Tight-knot architectural grade cedar patio decking prized for warm rustic mountain character",
        sizes: "5/4x6",
        keywords: "knotty patio decking cedar 5/4x6 stk",
      },
      {
        id: "decking-2x6-cedar",
        name: "2x6 Cedar Decking",
        spec: "Heavy-duty 2x6 cedar decking available in S4S Eased Edge, Unideck Back, V-Back, K/B STK, and Premium grades",
        sizes: "2x6",
        keywords: "2x6 cedar decking unideck v-back premium stk",
      },
      {
        id: "decking-2x8-cedar",
        name: "2x8 Cedar Decking",
        spec: "Wide 2x8 cedar deck boards available in S4S and Premium 1F&Btr grades for bold wrap-around porches",
        sizes: "2x8",
        keywords: "2x8 cedar decking s4s premium",
      },
      {
        id: "decking-2x6-redwood",
        name: "2x6 Redwood Decking",
        spec: "Premium California Redwood 2x6 decking in Unideck, V-Back, and S4S (Construction Common, Premium & Merch grades)",
        sizes: "2x6",
        keywords: "2x6 redwood decking unideck v-back construction common premium",
      },
      {
        id: "decking-2x8-redwood",
        name: "2x8 Redwood Decking",
        spec: "Wide 2x8 Redwood decking, S4S eased edge (Construction Common, Premium & Merch grades)",
        sizes: "2x8",
        keywords: "2x8 redwood decking s4s premium",
      },
    ],
  },
  {
    id: "fencing",
    shortName: "Fencing",
    name: "Cedar Fencing, Posts & Rails",
    tagline: "Thick Incense Cedar pickets, 4×4 posts, rails & privacy trellises",
    quoteProject: "Cedar Fencing",
    description:
      "Complete Eastern Oregon fencing systems: thick Incense Cedar pickets in dog-ear and straight-top profiles, 4x4 Western Cedar posts, grassboards, privacy trellises, and 2x4 through 3x8 horizontal fence rails.",
    images: [
      {
        src: "/images/gallery/fb-11.jpg",
        alt: "Installed dog-ear Incense Cedar privacy fence and handcrafted cedar lounge chairs at Indian Creek Exchange in Elgin, Oregon",
        caption: "Real Incense Cedar privacy fence display at our Elgin yard",
      },
      {
        src: "/images/yard/ICE-5.jpg",
        alt: "Close-up of rough-sawn cedar grain and tight knots on freshly milled lumber at Indian Creek Exchange in Elgin, Oregon",
        caption: "Rough-sawn cedar board texture & tight natural knots",
      },
      {
        src: "/images/products/cedar-privacy-trellis.webp",
        alt: "Pre-built 4-foot by 8-foot natural cedar privacy trellis panel with heavy perimeter framing and square lattice slats",
        caption: "4'×8' natural cedar privacy trellis & patio lattice panel",
      },
    ],
    products: [
      {
        id: "fencing-1x6-ic-3-pickets",
        name: "1x6 Incense Cedar #3 Fencing Pickets",
        spec: "Mill-direct 1x6 Incense Cedar #3 privacy fence boards stocked in volume for contractors and homeowners",
        sizes: "1x6",
        featured: true,
        keywords: "1x6 incense cedar fencing pickets privacy dog ear",
        image: "/images/gallery/fb-11.jpg",
        imageAlt:
          "Installed dog-ear Incense Cedar privacy fence panels at Indian Creek Exchange in Elgin, Oregon",
      },
      {
        id: "fencing-5-4x6-pickets",
        name: "5/4x6 Cedar Fencing Pickets",
        spec: "Extra-thick 5/4x6 pickets available in Dog Ear & Straight Top (Standard, Premium, and Pecky grades)",
        sizes: "5/4x6",
        keywords: "5/4x6 cedar fencing pickets dog ear straight top standard premium pecky",
      },
      {
        id: "fencing-5-4x8-pickets",
        name: "5/4x8 Cedar Fencing Pickets",
        spec: "Wide 5/4x8 cedar fence pickets in Dog Ear & Straight Top (Standard & Premium grades)",
        sizes: "5/4x8",
        keywords: "5/4x8 cedar fencing pickets dog ear straight top standard premium",
      },
      {
        id: "fencing-3-4x6-pickets",
        name: "3/4x6 Cedar Fencing Pickets",
        spec: "Rough-sawn traditional 3/4x6 cedar fencing pickets in Dog Ear & Straight Top",
        sizes: "3/4x6",
        keywords: "3/4x6 cedar fencing pickets rough sawn dog ear straight top",
      },
      {
        id: "fencing-3-4x8-pickets",
        name: "3/4x8 Cedar Fencing Pickets",
        spec: "Wide rough-sawn 3/4x8 fencing pickets in Dog Ear & Straight Top",
        sizes: "3/4x8",
        keywords: "3/4x8 cedar fencing pickets rough sawn dog ear straight top",
      },
      {
        id: "fencing-1x12-grassboard",
        name: "1x12 Incense Cedar Grassboard (Kickboard)",
        spec: "Rough-sawn dry 1x12 Incense Cedar bottom rot-boards to protect privacy fence pickets from ground moisture",
        sizes: "1x12",
        keywords: "1x12 grassboard kickboard rot board fence",
      },
      {
        id: "fencing-4x4-western-cedar-posts",
        name: "4x4 Western Cedar Fence Posts",
        spec: "Naturally rot-resistant 4x4 Western Cedar posts milled straight for privacy and ranch fencing",
        sizes: "4x4",
        keywords: "4x4 posts western cedar fence",
      },
      {
        id: "fencing-2x4-ic-rails-staves",
        name: "2x4 Incense Cedar Fence Rails & Staves",
        spec: "Straight 2x4 Incense Cedar horizontal fence stringers (Standard, Premium Rough, and S4S) and fence staves",
        sizes: "2x4",
        keywords: "2x4 fence rails incense cedar stringers staves standard premium",
      },
      {
        id: "fencing-3x6-rails",
        name: "3x6 Cedar Fencing Rails",
        spec: "Heavy 3x6 horizontal ranch fence rails available in Standard, S4S, and Rough finishes",
        sizes: "3x6",
        keywords: "3x6 ranch fence rails standard s4s rough",
      },
      {
        id: "fencing-3x8-rails",
        name: "3x8 Cedar Fencing Rails",
        spec: "Extra-heavy 3x8 horizontal ranch and estate fence rails (Standard & S4S)",
        sizes: "3x8",
        keywords: "3x8 ranch estate fence rails standard s4s",
      },
      {
        id: "fencing-2x3-ic-staves",
        name: "2x3 IC Fencing Staves",
        spec: "Incense Cedar staves for custom fence infill, trellises, and architectural detailing",
        sizes: "2x3",
        keywords: "2x3 ic fencing staves infill trellis",
      },
      {
        id: "fencing-4x8-privacy-trellis",
        name: "4'x8' Cedar Privacy Trellis Panels",
        spec: "Pre-built 4'x8' cedar privacy trellis panels for garden screens, patio dividers, and climbing vines",
        featured: true,
        keywords: "trellis privacy screen lattice cedar patio",
        image: "/images/products/cedar-privacy-trellis.webp",
        imageAlt:
          "Pre-built 4-foot by 8-foot natural cedar privacy trellis panel with square wood lattice",
      },
    ],
  },
  {
    id: "custom",
    shortName: "Custom & Builds",
    name: "Custom Milling, Cedar Builds & Wood Care",
    tagline: "Cedar planter boxes, outbuilding packages, Eco Wood Treatment & milling",
    quoteProject: "Custom Milling",
    description:
      "Mill-direct cedar packages for cabins, raised planter boxes, garden beds, and chicken coops, plus natural Eco Wood Treatment, custom resawing, and flatbed delivery across Eastern Oregon & SE Washington.",
    images: [
      {
        src: "/images/gallery/fb-01.jpg",
        alt: "Handcrafted 2x4 cedar raised planter box with integrated vertical lattice trellis inside the Indian Creek Exchange showroom in Elgin, Oregon",
        caption: "Elgin-built cedar raised planter box with vertical trellis",
      },
      {
        src: "/images/products/cedar-live-edge-slab.webp",
        alt: "Thick natural live-edge Pacific Northwest cedar slab showing organic waney edges and warm heartwood grain",
        caption: "Live-edge cedar slabs for mantels, bar tops & benches",
      },
      {
        src: "/images/products/chicken-coop.jpg",
        alt: "Custom backyard cedar chicken coop built on the gravel yard at Indian Creek Exchange in Elgin, Oregon",
        caption: "Custom cedar chicken coop built at our Elgin yard",
      },
      {
        src: "/images/gallery/fb-08.jpg",
        alt: "Vertical close-up of milled Blue Stain Pine and Ponderosa Pine boards showing vivid natural mineral streaks at Indian Creek Exchange in Elgin, Oregon",
        caption: "Specialty milled pine & custom accent profiles",
      },
    ],
    products: [
      {
        id: "custom-cedar-planter-boxes",
        name: "Cedar Raised Garden Beds & Planter Boxes",
        spec: "Chemical-free, naturally rot-resistant 2x4 cedar raised planter boxes (with or without trellis lattice) and custom-sized garden beds",
        featured: true,
        keywords: "garden bed planter box raised bed lattice 2x4",
        image: "/images/gallery/fb-01.jpg",
        imageAlt:
          "Handcrafted cedar raised planter box with integrated lattice trellis at Indian Creek Exchange in Elgin, Oregon",
      },
      {
        id: "custom-chicken-coops-outbuildings",
        name: "Chicken Coops & Outbuilding Materials",
        spec: "Complete mill-direct cedar siding, posts, and trim lumber packages for backyard coops, woodsheds, and ranch structures",
        keywords: "chicken coop shed outbuilding diy package",
      },
      {
        id: "custom-eco-wood-treatment",
        name: "Eco Wood Treatment (5-Gallon Natural Finish)",
        spec: "Non-toxic, zero-VOC mineral wood treatment that accelerates a rich natural weathered patina while protecting exterior cedar",
        featured: true,
        keywords: "eco wood treatment stain finish sealer 5 gal zero voc patina",
        image: "/images/products/eco-wood-treatment-patina.webp",
        imageAlt:
          "Natural silver-grey weathered cedar siding patina achieved with Eco Wood Treatment",
      },
      {
        id: "custom-milling-resawing",
        name: "Custom Milling & Resawing",
        spec: "Custom cedar siding profiles, resawing, and specialty dimension cuts milled to your contractor or architectural specs",
        keywords: "custom milling resaw millwork specialty cuts",
      },
      {
        id: "custom-regional-flatbed-delivery",
        name: "Regional Flatbed Delivery",
        spec: "Direct job-site flatbed delivery from Elgin to La Grande, Enterprise, Joseph, Baker City, Pendleton, Walla Walla, and Tri-Cities",
        keywords: "delivery flatbed freight shipping regional",
      },
    ],
  },
  {
    id: "specialty",
    shortName: "Pine & Specialty",
    name: "Pine Pattern, Poplar & Blue Stain Specialty",
    tagline: "Beetle-kill Blue Stain Pine, Poplar WP4 & Ponderosa Pine patterns",
    quoteProject: "Custom Milling",
    description:
      "Blue Stain Pine flooring and accent paneling, Poplar WP4 interior tongue-and-groove, and Ponderosa Pine pattern boards — WP4, WP7, WP11, WP18, primed & aged circle-sawn walls, ceiling profiles, and wide board-and-batten stock.",
    images: [
      {
        src: "/images/products/bluestain-pine-2.jpg",
        alt: "Blue stain pine wide-plank flooring and interior door trim showcasing natural beetle-kill mineral streaking",
        caption: "Blue stain pine wide-plank flooring & interior trim",
        objectPosition: "50% 82%",
      },
      {
        src: "/images/products/eco-wood-treatment-patina.webp",
        alt: "Weathered silvery-grey cedar exterior siding treated with zero-VOC Eco Wood Treatment mineral finish",
        caption: "Eco Wood Treatment natural weathered exterior patina",
      },
      {
        src: "/images/gallery/fb-17.jpg",
        alt: "Wide 1x12 beetle-kill Blue Stain Pine board stack showing dramatic slate-blue streaks at Indian Creek Exchange in Elgin, Oregon",
        caption: "Wide 1×12 Blue Stain Pine boards at our Elgin yard",
      },
      {
        src: "/images/gallery/fb-10.jpg",
        alt: "Horizontal Blue Stain Pine tongue-and-groove interior paneling wall at Indian Creek Exchange in Elgin, Oregon",
        caption: "Horizontal Blue Stain Pine T&G accent wall display",
      },
      {
        src: "/images/yard/ICE-7.jpg",
        alt: "Low-angle view of rough-sawn wide live-edge cedar slab grain texture at Indian Creek Exchange in Elgin, Oregon",
        caption: "Rough-sawn wide live-edge specialty slab grain",
      },
    ],
    products: [
      {
        id: "specialty-blue-stain-pine",
        name: "Blue Stain Pine Paneling & Flooring (WP11, WP18 & S4S)",
        spec: "Distinctive beetle-kill blue stain Ponderosa Pine in 1x6 S4S, 1x12 WP11, 1x12 WP18, and heavy 2x6 clear blue stain profiles",
        sizes: "1x6, 1x12, 2x6",
        featured: true,
        keywords:
          "blue stain pine beetle kill wp18 wp11 s4s 1x6 1x12 2x6 clear flooring paneling",
        image: "/images/products/bluestain-pine-2.jpg",
        imageAlt:
          "Blue stain pine wide-plank flooring and interior trim with natural mineral streaks",
      },
      {
        id: "specialty-poplar-wp4",
        name: "Poplar WP4 Tongue & Groove Paneling (1x2 to 1x6)",
        spec: "Smooth, paint-ready Poplar WP4 interior tongue-and-groove paneling and trim in 1x2, 1x3, 1x4, and 1x6 widths",
        sizes: "1x2, 1x3, 1x4, 1x6",
        featured: true,
        keywords:
          "poplar wp4 t&g interior paneling paint grade trim 1x2 1x3 1x4 1x6",
        image: "/images/products/poplar-wp4-paneling.webp",
        imageAlt:
          "Smooth paint-ready Poplar WP4 tongue-and-groove interior wall paneling",
      },
      {
        id: "specialty-4in-pine-pattern",
        name: '4" Pine Pattern & Ceiling (WP4, WP11 & E+CB)',
        spec: "Ponderosa Pine 1x4 WP4, WP11, and E+CB tongue-and-groove ceiling pattern stock",
        sizes: "1x4",
        keywords: "4 inch 1x4 pine ceiling e+cb wp4 wp11",
      },
      {
        id: "specialty-6in-pine-spf-pattern",
        name: '6" Pine & SPF Pattern (WP4 & WP11)',
        spec: "Available in Ponderosa Pine and select SPF WP4 and WP11 profiles for cabin walls and ceilings",
        sizes: "1x6",
        keywords: "6 inch 1x6 pine spf wp4 wp11 paneling",
      },
      {
        id: "specialty-8in-pine-aged-primed",
        name: '8" Pine Pattern — Primed & Aged Circle-Sawn WP4 / WP11',
        spec: "Wide 1x8 Ponderosa Pine in WP11, factory-primed WP4, and rustic aged circle-sawn WP4 accent wall paneling",
        sizes: "1x8",
        featured: true,
        keywords: "8 inch 1x8 pine wp4 primed aged circle sawn wp11",
        image: "/images/products/aged-circle-sawn-pine.webp",
        imageAlt:
          "8-inch aged circle-sawn Ponderosa Pine WP4 rustic accent wall paneling",
      },
      {
        id: "specialty-10in-pine-wp4",
        name: '10" Pine Pattern (WP4)',
        spec: "Extra-wide 1x10 Ponderosa Pine WP4 tongue-and-groove boards",
        sizes: "1x10",
        keywords: "10 inch 1x10 pine wp4 tongue and groove paneling",
      },
      {
        id: "specialty-12in-pine-pattern",
        name: '12" Pine Pattern (WP7, WP11 & Board & Batten)',
        spec: "Wide 1x12 Ponderosa Pine in WP7, WP11 (Clear & Common), and S4S Board & Batten profiles",
        sizes: "1x12",
        keywords: "12 inch 1x12 pine wp7 wp11 clear board and batten",
      },
      {
        id: "specialty-4in-pine-moulding",
        name: '4" Pine Moulding',
        spec: "Clean pine edge detail, casing, and interior trim moulding",
        sizes: "1x4",
        keywords: "4 inch 1x4 pine moulding casing interior trim",
      },
    ],
  },
];

export const PRODUCT_VIDEOS: ProductVideo[] = [
  {
    title: "1×10 Cedar Bevel / Lap Siding",
    video: "/videos/1x10-cedar-bevel-siding.mp4",
    poster: "/videos/1x10-cedar-bevel-siding-poster.jpg",
    category: "Siding & Lap Siding",
    description:
      "Visual profile preview of wide 1×10 Western Red Cedar bevel lap siding proportions and grain character.",
    quoteProject: "Cedar Siding",
  },
  {
    title: "1×12 Ponderosa Pine Board & Batten",
    video: "/videos/1x12-board-and-batten.mp4",
    poster: "/videos/1x12-board-and-batten-poster.jpg",
    category: "Siding & Pine",
    description:
      "Visual dimension preview of wide 1×12 Ponderosa Pine vertical board-and-batten exterior boards.",
    quoteProject: "Cedar Siding",
  },
  {
    title: "1×6 Incense Cedar #3 Fencing",
    video: "/videos/1x6-incense-cedar-fencing.mp4",
    poster: "/videos/1x6-incense-cedar-fencing-poster.jpg",
    category: "Fencing",
    description:
      "Profile preview of our 1×6 Incense Cedar privacy fence boards stocked in volume in Elgin.",
    quoteProject: "Cedar Fencing",
  },
  {
    title: "2×4 Incense Cedar Fence Rails",
    video: "/videos/2x4-cedar-fence-rails.mp4",
    poster: "/videos/2x4-cedar-fence-rails-poster.jpg",
    category: "Fencing",
    description:
      "Dimension preview of 2×4 Incense Cedar horizontal fence rails and structural stringers.",
    quoteProject: "Cedar Fencing",
  },
  {
    title: "4×10 Western Red Cedar Timbers",
    video: "/videos/4x10-wrc-timbers.mp4",
    poster: "/videos/4x10-wrc-timbers-poster.jpg",
    category: "Timbers",
    description:
      "Heavy 4×10 Western Red Cedar structural timber preview for custom porches, pergolas, and cabins.",
    quoteProject: "Beams & Structural",
  },
  {
    title: "4×4 Western Cedar Posts",
    video: "/videos/4x4-cedar-posts.mp4",
    poster: "/videos/4x4-cedar-posts-poster.jpg",
    category: "Fencing & Posts",
    description:
      "Profile preview of full-length 4×4 Western Cedar fence and pergola posts stocked in Elgin.",
    quoteProject: "Cedar Fencing",
  },
  {
    title: "5/4×6 Incense Cedar #3 & Btr Decking",
    video: "/videos/5-4x6-cedar-decking.mp4",
    poster: "/videos/5-4x6-cedar-decking-poster.jpg",
    category: "Cedar Decking",
    description:
      "Surfaced 5/4×6 Incense Cedar #3 & Better deck board profile preview for Eastern Oregon decks.",
    quoteProject: "Cedar Decking",
  },
  {
    title: "5/4×6 Architectural Knotty Patio Decking",
    video: "/videos/5-4x6-cedar-patio-knotty.mp4",
    poster: "/videos/5-4x6-cedar-patio-knotty-poster.jpg",
    category: "Cedar Decking",
    description:
      "Tight-knot 5/4×6 architectural cedar patio decking preview showcasing warm mountain character.",
    quoteProject: "Cedar Decking",
  },
];

export const ALL_PRODUCT_ITEMS: CatalogProductEntry[] = PRODUCT_CATEGORIES.flatMap(
  (category) =>
    category.products.map((product) => ({
      ...product,
      categoryId: category.id,
      categoryName: category.name,
      categoryShortName: category.shortName,
      quoteProject: category.quoteProject,
    }))
);
