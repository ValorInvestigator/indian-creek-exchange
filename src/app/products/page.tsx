"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

interface ProductItem {
  name: string;
  description: string;
  keywords?: string;
}

interface GalleryImage {
  src: string;
  alt: string;
}

interface ProductCategory {
  id: string;
  shortLabel: string;
  name: string;
  quoteProject:
    | "Beams & Structural"
    | "Cedar Siding"
    | "Cedar Decking"
    | "Cedar Fencing"
    | "Cabin Package"
    | "Custom Milling";
  description: string;
  items: ProductItem[];
  gallery: GalleryImage[];
}

interface YardVideo {
  slug: string;
  title: string;
  categoryTag: string;
  caption: string;
  quoteProject: ProductCategory["quoteProject"];
}

interface LightboxPhoto {
  src: string;
  alt: string;
  caption?: string;
}

const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: "lumber",
    shortLabel: "Timbers & Lumber",
    name: "Cedar Timbers, Beams & Dimension",
    quoteProject: "Beams & Structural",
    description:
      "Rough-sawn and surfaced Western Red Cedar and Incense Cedar in every dimension. Posts, heavy timbers, structural beams, planking, and trim from 1x4 through 6x12.",
    items: [
      {
        name: "1x2 & 1x3 WRC Clear S4S Dry",
        description:
          "Clear Western Red Cedar surfaced four sides trim, batten, and lattice stock",
        keywords: "1x2 1x3 wrc clear trim batten lattice",
      },
      {
        name: "1x3 & 1x6 Primed Incense Cedar (S4S EE)",
        description:
          "Factory-primed surfaced Incense Cedar exterior trim and fascia boards ready for finish paint",
        keywords: "1x3 1x6 primed incense cedar trim fascia",
      },
      {
        name: "1x6 WRC Outs S4S SE Dry",
        description:
          "Western Red Cedar surfaced four sides board, budget-friendly economy grade",
      },
      {
        name: "1x10 IC STK Shim S1S2E Dry",
        description:
          "Incense Cedar select tight knot shim stock, kiln-dried and surfaced",
      },
      {
        name: "1x12 IC Shim S1S2E Dry",
        description: "Wide Incense Cedar surfaced shim and trim stock",
      },
      {
        name: "1x4 WRC Dimensional",
        description: "Western Red Cedar 1x4 trim, fascia, and utility boards in Clear and STK grades",
      },
      {
        name: "1x6 WRC Dimensional",
        description: "Western Red Cedar 1x6 dimensional boards for trim, fascia, and siding accents",
      },
      {
        name: "1x8 WRC Dimensional",
        description: "Western Red Cedar 1x8 wide dimensional lumber",
      },
      {
        name: "1x10 & 1x12 Cedar Dimensional (WRC & IC)",
        description:
          "Wide Western Red Cedar and Incense Cedar 1x10 and 1x12 boards in S4S and rough-sawn dry grades",
        keywords: "1x10 1x12 wrc ic wide boards fascia",
      },
      {
        name: "2x2 & 2x3 Cedar Baluster & Shim Stock",
        description:
          "Incense Cedar and Redwood 2x2 and 2x3 surfaced and rough-sawn balusters, rail spindles, and shims",
        keywords: "2x2 2x3 baluster spindle railing shim cedar redwood",
      },
      {
        name: "2x4 IC Dimensional",
        description: "Incense Cedar 2x4 outdoor framing and landscape lumber",
      },
      {
        name: "2x6 IC Dimensional",
        description: "Incense Cedar 2x6 framing, benches, and pergola lumber",
      },
      {
        name: "2x8 IC Dimensional",
        description: "Incense Cedar 2x8 structural outdoor joists, rafters, and rough pecky stock",
      },
      {
        name: "2x10 WRC & IC Dimensional",
        description: "Western Red and Incense Cedar 2x10 heavy exterior beams, joists, and stair stringers",
      },
      {
        name: "2x12 IC Dimensional",
        description: "Incense Cedar 2x12 heavy framing, beams, and raised bed planking",
      },
      {
        name: "3x3, 3x6 & 3x8 Cedar Heavy Dimension",
        description:
          "Western Red and Incense Cedar 3x3 posts and heavy 3x6 / 3x8 pergola rafters and rails",
        keywords: "3x3 3x6 3x8 cedar posts rafters heavy dimension",
      },
      {
        name: "3x12 IC Dimensional",
        description: "Heavy Incense Cedar 3x12 thick architectural planking",
      },
      {
        name: "4x6 & 4x8 Cedar Timbers",
        description:
          "Western Red and Incense Cedar 4x6 and 4x8 timbers in rough green and surfaced dry eased-edge finishes",
        keywords: "4x6 4x8 cedar timbers beams posts pergola",
      },
      {
        name: "4x10 WRC Timbers",
        description:
          "Western Red Cedar 4x10 structural beams for porches, pavilions, and ridge spans",
        keywords: "western red cedar beam timber pergola",
      },
      {
        name: "6x6 Cedar Timbers",
        description: "Heavy cedar 6x6 timbers in rough and S4S for structural posts and porch columns",
      },
      {
        name: "6x8 Cedar & Pecky Fence Beams",
        description: "Cedar 6x8 timbers for exposed beams, headers, and rustic pecky fence beams",
      },
      {
        name: "6x10 Cedar Timbers",
        description: "Massive cedar 6x10 exposed structural beams for custom cabins",
      },
      {
        name: "6x12 & 8x8 Cedar & Pecky Beams",
        description: "Our largest cedar 6x12 timbers and 8x8 pecky feature beams for timber-frame builds and entryways",
        keywords: "6x12 8x8 pecky beams heavy timbers",
      },
      {
        name: "4x6 & 6x6 Pressure-Treated Posts",
        description:
          "Ground-contact pressure-treated structural posts for below-grade deck footings and heavy gate corners",
        keywords: "4x6 6x6 pressure treated pt posts ground contact footings",
      },
      {
        name: "Live-Edge Cedar Slabs",
        description:
          "Thick natural live-edge cedar slabs for fireplace mantels, bar tops, benches, and custom signage",
        keywords: "cedar slabs live edge mantel bartop woodworking",
      },
    ],
    gallery: [
      {
        src: "/images/yard/ICE-10.jpg",
        alt: "Raw golden Western Red and Incense Cedar timbers stacked at Indian Creek Exchange in Elgin, Oregon",
      },
      {
        src: "/images/yard/ICE.jpg",
        alt: "Stacked mill-direct cedar lumber bundles at our Elgin yard",
      },
      {
        src: "/images/yard/ICE-5.jpg",
        alt: "Fresh-cut cedar dimension boards ready for contractor pickup",
      },
      {
        src: "/images/yard/ICE-7.jpg",
        alt: "End-grain perspective of thick cedar timbers and planking",
      },
      {
        src: "/images/products/cedar-beams.jpg",
        alt: "Heavy structural cedar beams installed in timber-frame architecture",
      },
    ],
  },
  {
    id: "siding",
    shortLabel: "Siding & Lap Siding",
    name: "Cedar Siding, Bevel Lap Siding & Paneling",
    quoteProject: "Cedar Siding",
    description:
      "Multiple precision-milled exterior and interior profiles including Western Red Cedar, Incense Cedar, and Alaskan Yellow Cedar bevel lap siding, channel siding, board-and-batten, shiplap, log cabin siding, WP4, WP11, and T&G paneling in clear, knotty STK, and rustic pecky grades.",
    items: [
      {
        name: "1x4 WRC Cedar Bevel & Lap Siding (Clear VG)",
        description:
          "Premium Western Red Cedar clear vertical grain thin bevel lap siding (Pattern #400) for crisp, timeless shadow lines",
        keywords: "lap siding bevel wrc clear vertical grain clapboard pattern 400",
      },
      {
        name: "1x6 IC Cedar Bevel & Lap Siding (RBHB)",
        description:
          "Incense Cedar 1x6 rabbeted bevel lap siding for tight, weather-shedding horizontal exterior cladding",
        keywords: "1x6 lap siding bevel rabbeted rbhb",
      },
      {
        name: "1x8 WRC & IC Cedar Bevel & Lap Siding",
        description:
          "Western Red Cedar plain bevel (STK rough dry) and Incense Cedar rabbeted bevel (RBHB) and pre-stained lap siding",
        keywords: "1x8 lap siding bevel rabbeted plain stained exterior cladding",
      },
      {
        name: "1x10 WRC Cedar Bevel & Lap Siding",
        description:
          "Wide Western Red Cedar bevel lap siding for bold Pacific Northwest exterior architecture",
        keywords: "lap siding bevel 1x10 wrc clapboard",
      },
      {
        name: "1x12 IC Cedar Bevel & Lap Siding (Rough)",
        description:
          "Extra-wide rough-sawn Incense Cedar bevel lap siding for rustic cabins and barns",
        keywords: "lap siding bevel rough rustic exterior",
      },
      {
        name: "1x12 Board & Batten Siding",
        description:
          "Vertical board-and-batten siding in cedar and Ponderosa Pine for mountain homes and shops",
        keywords: "board and batten vertical siding",
      },
      {
        name: "Cedar Shiplap, Pecky Shiplap & Log Cabin Siding",
        description:
          "Precision-milled shiplap, thick 5/4x12 pecky Incense Cedar shiplap, and curved log cabin cedar siding",
        keywords: "shiplap 5/4x12 pecky log cabin siding cladding",
      },
      {
        name: "Alaskan Yellow Cedar (AYC) Clear T&G & Siding",
        description:
          "Fine-grained Alaskan Yellow Cedar in 1x6 Clear Micro-V T&G, 3/8x6 Clear S1S siding/soffit stock, and 1x6 STK WP11 channel siding",
        keywords: "alaskan yellow cedar ayc clear micro-v t&g siding wp11",
      },
      {
        name: "1x4 Cedar WP4 T&G Paneling",
        description:
          "Cedar WP4 tongue-and-groove paneling in Clear, Clear VG, STK, Outs, and 1/2\" Match STK",
        keywords: "t&g tongue and groove paneling wp4",
      },
      {
        name: "1x6 Cedar WP4 T&G Paneling",
        description:
          "Cedar WP4 tongue-and-groove paneling in Clear, Clear VG, STK, Pecky, and Wormy grades",
        keywords: "t&g tongue and groove paneling wp4 pecky wormy",
      },
      {
        name: "1x8 Cedar WP4 & Clear Finger-Joint T&G Paneling",
        description:
          "Wide Western Red and Incense Cedar WP4 paneling plus stable 1x8 WRC Clear finger-jointed T&G for ceilings and soffits",
        keywords: "1x8 wp4 finger joint fj clear t&g paneling soffit",
      },
      {
        name: "2x6 Incense Cedar WP4 Heavy Tongue & Groove",
        description:
          "Heavy 2x6 STK Incense Cedar WP4 tongue-and-groove decking for exposed cabin ceilings, lofts, and porch roofs",
        keywords: "2x6 wp4 heavy t&g roof decking loft ceiling",
      },
      {
        name: "1x4 & 1x6 Cedar WP11 Channel Siding",
        description: "Incense Cedar, Western Red Cedar, and Alaskan Yellow Cedar WP11 exterior channel siding",
      },
      {
        name: "1x8, 1x10 & 1x12 Cedar WP11 Channel Siding",
        description: "Wide-format Incense Cedar WP11 channel siding for bold exterior shadow lines",
        keywords: "1x8 1x10 1x12 wp11 channel rustic siding",
      },
      {
        name: "2x10 Incense Cedar Heavy Channel Siding",
        description: "Extra-thick 2x10 Incense Cedar exterior channel siding for dramatic mountain cabin walls",
        keywords: "2x10 channel exterior siding heavy cabin",
      },
      {
        name: "5/4x6 Pecky Cedar WP11 Siding",
        description: "Thick pecky cedar siding with natural Western character marks",
      },
      {
        name: "5/4x8 Cedar WP11 Siding",
        description: "Heavy 5/4 wide channel cedar siding for harsh Eastern Oregon winters",
      },
      {
        name: "5/4x12 Pecky Cedar WP11 Siding",
        description: "Extra-wide dramatic pecky cedar siding for statement cabin exteriors",
      },
      {
        name: "1x6 Redwood Siding & Trim Boards",
        description: "California Redwood 1x6 STK surfaced and #3 rough-sawn dry exterior boards",
        keywords: "1x6 redwood rwd siding trim boards",
      },
    ],
    gallery: [
      {
        src: "/images/products/bevel-siding.jpg",
        alt: "Western Red Cedar bevel lap siding installed on an exterior home facade",
      },
      {
        src: "/images/products/board-batten.jpg",
        alt: "Vertical board-and-batten wood siding installation",
      },
      {
        src: "/images/products/shiplap-siding.jpg",
        alt: "Horizontal cedar shiplap wall cladding profile",
      },
      {
        src: "/images/products/tg-paneling.jpg",
        alt: "Tongue-and-groove cedar interior paneling with warm grain",
      },
      {
        src: "/images/products/logcabin-siding.jpg",
        alt: "Curved log cabin siding milled from Pacific Northwest cedar",
      },
      {
        src: "/images/products/bluestain-pine-2.jpg",
        alt: "Blue stain pine interior paneling with distinctive mineral streaks",
      },
    ],
  },
  {
    id: "decking",
    shortLabel: "Decking",
    name: "Cedar & Redwood Decking",
    quoteProject: "Cedar Decking",
    description:
      "Architectural knotty Incense Cedar, #3 & Better cedar, and California Redwood decking — surfaced, kiln-dried, and ready for Eastern Oregon decks and wrap-around porches.",
    items: [
      {
        name: "5/4x6 Incense Cedar #3 & Btr Decking (S4S)",
        description:
          "Surfaced Incense Cedar #3 & Better decking for smooth, classic, naturally rot-resistant outdoor decks",
        keywords: "5/4x6 incense cedar decking s4s",
      },
      {
        name: "5/4x6 Architectural Knotty Cedar Patio Decking",
        description:
          "Tight-knot architectural grade cedar patio decking prized for warm rustic mountain character",
        keywords: "knotty patio decking cedar 5/4x6",
      },
      {
        name: "2x6 Cedar Decking",
        description:
          "Heavy-duty 2x6 cedar decking available in S4S Eased Edge, Unideck Back, V-Back, K/B STK, and Premium grades",
        keywords: "2x6 cedar decking unideck v-back premium stk",
      },
      {
        name: "2x8 Cedar Decking",
        description:
          "Wide 2x8 cedar deck boards available in S4S and Premium 1F&Btr grades for bold wrap-around porches",
      },
      {
        name: "2x6 Redwood Decking",
        description:
          "Premium California Redwood 2x6 decking in Unideck, V-Back, and S4S (Construction Common, Premium & Merch grades)",
        keywords: "2x6 redwood decking unideck v-back construction common",
      },
      {
        name: "2x8 Redwood Decking",
        description:
          "Wide 2x8 Redwood decking, S4S eased edge (Construction Common, Premium & Merch grades)",
      },
    ],
    gallery: [
      {
        src: "/images/products/cedar-decking.jpg",
        alt: "Outdoor cedar deck built with mill-direct decking boards from Indian Creek Exchange",
      },
      {
        src: "/images/products/deck-boards.jpg",
        alt: "Close-up of surfaced cedar deck boards ready for staining",
      },
      {
        src: "/images/yard/ICE-8.jpg",
        alt: "Stacks of mill-direct cedar decking stock at our Elgin lumber yard",
      },
    ],
  },
  {
    id: "fencing",
    shortLabel: "Fencing",
    name: "Cedar Fencing, Posts & Rails",
    quoteProject: "Cedar Fencing",
    description:
      "Complete Eastern Oregon fencing systems: thick Incense Cedar pickets in dog-ear and straight-top profiles, 4x4 Western Cedar posts, grassboards, privacy trellises, and 2x4 through 3x8 horizontal fence rails.",
    items: [
      {
        name: "1x6 Incense Cedar #3 Fencing Pickets",
        description:
          "Mill-direct 1x6 Incense Cedar #3 privacy fence boards stocked in volume for contractors and homeowners",
        keywords: "1x6 incense cedar fencing pickets privacy",
      },
      {
        name: "5/4x6 Cedar Fencing Pickets",
        description:
          "Extra-thick 5/4x6 pickets available in Dog Ear & Straight Top (Standard, Premium, and Pecky grades)",
      },
      {
        name: "5/4x8 Cedar Fencing Pickets",
        description:
          "Wide 5/4x8 cedar fence pickets in Dog Ear & Straight Top (Standard & Premium grades)",
      },
      {
        name: "3/4x6 Cedar Fencing Pickets",
        description:
          "Rough-sawn traditional 3/4x6 cedar fencing pickets in Dog Ear & Straight Top",
      },
      {
        name: "3/4x8 Cedar Fencing Pickets",
        description:
          "Wide rough-sawn 3/4x8 fencing pickets in Dog Ear & Straight Top",
      },
      {
        name: "1x12 Incense Cedar Grassboard (Kickboard)",
        description:
          "Rough-sawn dry 1x12 Incense Cedar bottom rot-boards to protect privacy fence pickets from ground moisture",
        keywords: "1x12 grassboard kickboard rot board fence",
      },
      {
        name: "4x4 Western Cedar Fence Posts",
        description:
          "Naturally rot-resistant 4x4 Western Cedar posts milled straight for privacy and ranch fencing",
        keywords: "4x4 posts western cedar fence",
      },
      {
        name: "2x4 Incense Cedar Fence Rails & Staves",
        description:
          "Straight 2x4 Incense Cedar horizontal fence stringers (Standard, Premium Rough, and S4S) and fence staves",
        keywords: "2x4 fence rails incense cedar stringers staves",
      },
      {
        name: "3x6 Cedar Fencing Rails",
        description:
          "Heavy 3x6 horizontal ranch fence rails available in Standard, S4S, and Rough finishes",
      },
      {
        name: "3x8 Cedar Fencing Rails",
        description: "Extra-heavy 3x8 horizontal ranch and estate fence rails (Standard & S4S)",
      },
      {
        name: "2x3 IC Fencing Staves",
        description: "Incense Cedar staves for custom fence infill, trellises, and architectural detailing",
      },
      {
        name: "4'x8' Cedar Privacy Trellis Panels",
        description:
          "Pre-built 4'x8' cedar privacy trellis panels for garden screens, patio dividers, and climbing vines",
        keywords: "4x8 privacy trellis lattice panel cedar",
      },
    ],
    gallery: [
      {
        src: "/images/yard/ICE-3.jpg",
        alt: "Stacked cedar fencing panels and pickets at Indian Creek Exchange in Elgin, Oregon",
      },
      {
        src: "/images/products/fence-pickets.jpg",
        alt: "Close-up of dog-ear and straight-top cedar fence pickets",
      },
      {
        src: "/images/yard/ICE-4.jpg",
        alt: "Cedar fencing material bundles stacked in the Elgin lumber yard",
      },
      {
        src: "/images/yard/ICE-9.jpg",
        alt: "Western Cedar fence posts and rails staged for job-site pickup",
      },
    ],
  },
  {
    id: "custom",
    shortLabel: "Custom & Builds",
    name: "Custom Milling, Cedar Builds & Wood Care",
    quoteProject: "Custom Milling",
    description:
      "Mill-direct cedar packages for cabins, raised planter boxes, garden beds, and chicken coops, plus natural Eco Wood Treatment, custom resawing, and flatbed delivery across Eastern Oregon & SE Washington.",
    items: [
      {
        name: "Cedar Raised Garden Beds & Planter Boxes",
        description:
          "Chemical-free, naturally rot-resistant 2x4 cedar raised planter boxes (with or without trellis lattice) and custom-sized garden beds",
        keywords: "garden bed planter box raised bed lattice",
      },
      {
        name: "Chicken Coops & Outbuilding Materials",
        description:
          "Complete mill-direct cedar siding, posts, and trim lumber packages for backyard coops, woodsheds, and ranch structures",
        keywords: "chicken coop shed outbuilding diy",
      },
      {
        name: "Eco Wood Treatment (5-Gallon Natural Finish)",
        description:
          "Non-toxic, zero-VOC mineral wood treatment that accelerates a rich natural weathered patina while protecting exterior cedar",
        keywords: "eco wood treatment stain finish sealer 5 gal",
      },
      {
        name: "Custom Milling & Resawing",
        description:
          "Custom cedar siding profiles, resawing, and specialty dimension cuts milled to your contractor or architectural specs",
        keywords: "custom milling resaw millwork",
      },
      {
        name: "Regional Flatbed Delivery",
        description:
          "Direct job-site flatbed delivery from Elgin to La Grande, Enterprise, Joseph, Baker City, Pendleton, Walla Walla, and Tri-Cities",
        keywords: "delivery flatbed freight shipping",
      },
    ],
    gallery: [
      {
        src: "/images/products/cabin-exterior.jpg",
        alt: "Custom cabin exterior built with mill-direct Pacific Northwest cedar",
      },
      {
        src: "/images/products/garden-bed.jpg",
        alt: "Naturally rot-resistant cedar raised garden bed",
      },
      {
        src: "/images/products/chicken-coop.jpg",
        alt: "Backyard chicken coop crafted with mill-direct cedar lumber",
      },
      {
        src: "/images/yard/ICE-11.jpg",
        alt: "Custom-milled cedar bundles staged for regional flatbed delivery in Elgin",
      },
    ],
  },
  {
    id: "specialty",
    shortLabel: "Pine & Specialty",
    name: "Pine Pattern, Poplar & Blue Stain Specialty",
    quoteProject: "Custom Milling",
    description:
      "Blue Stain Pine flooring and accent paneling, Poplar WP4 interior tongue-and-groove, and Ponderosa Pine pattern boards — WP4, WP7, WP11, WP18, primed & aged circle-sawn walls, ceiling profiles, and wide board-and-batten stock.",
    items: [
      {
        name: "Blue Stain Pine Paneling & Flooring (WP11, WP18 & S4S)",
        description:
          "Distinctive beetle-kill blue stain Ponderosa Pine in 1x6 S4S, 1x12 WP11, 1x12 WP18, and heavy 2x6 clear blue stain profiles",
        keywords: "blue stain pine beetle kill wp18 wp11 2x6 flooring paneling",
      },
      {
        name: "Poplar WP4 Tongue & Groove Paneling (1x2 to 1x6)",
        description:
          "Smooth, paint-ready Poplar WP4 interior tongue-and-groove paneling and trim in 1x2, 1x3, 1x4, and 1x6 widths",
        keywords: "poplar wp4 t&g interior paneling paint grade trim",
      },
      {
        name: '4" Pine Pattern & Ceiling (WP4, WP11 & E+CB)',
        description:
          "Ponderosa Pine 1x4 WP4, WP11, and E+CB tongue-and-groove ceiling pattern stock",
        keywords: "4 inch pine ceiling e+cb wp4 wp11",
      },
      {
        name: '6" Pine & SPF Pattern (WP4 & WP11)',
        description:
          "Available in Ponderosa Pine and select SPF WP4 and WP11 profiles for cabin walls and ceilings",
        keywords: "6 inch pine spf wp4 wp11 paneling",
      },
      {
        name: '8" Pine Pattern — Primed & Aged Circle-Sawn WP4 / WP11',
        description:
          "Wide 1x8 Ponderosa Pine in WP11, factory-primed WP4, and rustic aged circle-sawn WP4 accent wall paneling",
        keywords: "8 inch 1x8 pine wp4 primed aged circle sawn wp11",
      },
      {
        name: '10" Pine Pattern (WP4)',
        description: "Extra-wide 1x10 Ponderosa Pine WP4 tongue-and-groove boards",
      },
      {
        name: '12" Pine Pattern (WP7, WP11 & Board & Batten)',
        description:
          "Wide 1x12 Ponderosa Pine in WP7, WP11 (Clear & Common), and S4S Board & Batten profiles",
        keywords: "12 inch 1x12 pine wp7 wp11 board and batten",
      },
      {
        name: '4" Pine Moulding',
        description: "Clean pine edge detail, casing, and interior trim moulding",
      },
    ],
    gallery: [
      {
        src: "/images/yard/ICE-11.jpg",
        alt: "Milled specialty cedar and pine pattern lumber stacked under cover in Elgin, Oregon",
      },
      {
        src: "/images/yard/ICE-12.jpg",
        alt: "Clean lumber stacks organized for quick contractor loading at Indian Creek Exchange",
      },
      {
        src: "/images/yard/aerial-yard.jpg",
        alt: "Aerial view of the Indian Creek Exchange lumber yard at 810 Inkwood St in Elgin, Oregon",
      },
    ],
  },
];

const YARD_VIDEOS: YardVideo[] = [
  {
    slug: "1x10-cedar-bevel-siding",
    title: "1×10 Cedar Bevel / Lap Siding",
    categoryTag: "Siding & Lap Siding",
    caption:
      "Close-up yard inspection of our 1×10 Western Red Cedar bevel lap siding grain and milled taper.",
    quoteProject: "Cedar Siding",
  },
  {
    slug: "1x12-board-and-batten",
    title: "1×12 Ponderosa Pine Board & Batten",
    categoryTag: "Siding & Pine",
    caption:
      "Wide 1×12 Ponderosa Pine vertical board-and-batten siding boards pulled fresh from the stack.",
    quoteProject: "Cedar Siding",
  },
  {
    slug: "1x6-incense-cedar-fencing",
    title: "1×6 Incense Cedar #3 Fencing",
    categoryTag: "Fencing",
    caption:
      "Actual bundle walk-through of our 1×6 Incense Cedar #3 privacy fence boards in Elgin.",
    quoteProject: "Cedar Fencing",
  },
  {
    slug: "2x4-cedar-fence-rails",
    title: "2×4 Incense Cedar Fence Rails",
    categoryTag: "Fencing",
    caption:
      "2×4 Incense Cedar horizontal fence stringers and rails milled for crisp, straight fence lines.",
    quoteProject: "Cedar Fencing",
  },
  {
    slug: "4x10-wrc-timbers",
    title: "4×10 Western Red Cedar Timbers",
    categoryTag: "Timbers",
    caption:
      "Heavy 4×10 Western Red Cedar structural timbers for custom porches, pergolas, and cabins.",
    quoteProject: "Beams & Structural",
  },
  {
    slug: "4x4-cedar-posts",
    title: "4×4 Western Cedar Posts",
    categoryTag: "Fencing & Posts",
    caption:
      "Full-length 4×4 Western Cedar fence and pergola posts stocked in volume at our Elgin yard.",
    quoteProject: "Cedar Fencing",
  },
  {
    slug: "5-4x6-cedar-decking",
    title: "5/4×6 Incense Cedar #3 & Btr Decking",
    categoryTag: "Cedar Decking",
    caption:
      "Surfaced 5/4×6 Incense Cedar #3 & Better deck boards ready for Eastern Oregon decks.",
    quoteProject: "Cedar Decking",
  },
  {
    slug: "5-4x6-cedar-patio-knotty",
    title: "5/4×6 Architectural Knotty Patio Decking",
    categoryTag: "Cedar Decking",
    caption:
      "Tight-knot 5/4×6 architectural cedar patio decking with warm rustic mountain character.",
    quoteProject: "Cedar Decking",
  },
];

const SIDING_PROFILES_LEGEND = [
  {
    name: "Bevel / Lap Siding",
    note: "Overlapping tapered horizontal boards — classic shedding & deep shadow lines.",
  },
  {
    name: "Board & Batten",
    note: "Wide vertical boards with narrow battens over seams — iconic ranch & barn look.",
  },
  {
    name: "Shiplap & WP11",
    note: "Rabbeted channel profiles with uniform reveal gaps for modern or rustic walls.",
  },
  {
    name: "WP4 T&G Paneling",
    note: "Interlocking tongue-and-groove V-edge boards for ceilings, soffits, and walls.",
  },
] as const;

const COMMON_GRADES = [
  "All",
  "Clear",
  "STK",
  "Pecky",
  "Standard",
  "Premium",
  "Outs",
] as const;

export default function ProductsPage() {
  const [selectedPhoto, setSelectedPhoto] = useState<LightboxPhoto | null>(
    null
  );
  const [activeCategory, setActiveCategory] = useState<string>("lumber");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeDimFilter, setActiveDimFilter] = useState<string>("All");
  const [activeGradeFilter, setActiveGradeFilter] = useState<string>("All");
  const [showProfileDetails, setShowProfileDetails] = useState<boolean>(true);
  const [playingVideos, setPlayingVideos] = useState<Record<string, boolean>>(
    {}
  );

  // Extract all unique dimensions from product names (e.g., 1x6, 5/4x6, 4x8, 6x12, 8x8)
  const availableDimensions = useMemo(() => {
    const dims = new Set<string>();
    PRODUCT_CATEGORIES.forEach((cat) => {
      cat.items.forEach((item) => {
        for (const m of item.name.matchAll(/(?<![\d/'])(\d+(?:\/\d+)?x\d+)(?!\d)/gi)) {
          dims.add(m[1].toLowerCase());
        }
        const inchMatch = item.name.match(/^(\d+")\s+Pine/i);
        if (inchMatch) dims.add(inchMatch[1]);
      });
    });
    return ["All", ...Array.from(dims).sort()];
  }, []);

  const totalSkuCount = useMemo(
    () => PRODUCT_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0),
    []
  );

  // Filter products based on keyword search, size, and grade
  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    const hasFilter =
      normalizedSearch.length > 0 ||
      activeDimFilter !== "All" ||
      activeGradeFilter !== "All";

    if (!hasFilter) return PRODUCT_CATEGORIES;

    const escapedDim = activeDimFilter.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const dimRegex = new RegExp(`(?<![\\d/'])${escapedDim}(?!\\d)`, "i");

    return PRODUCT_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter((item) => {
        let matchDim = true;
        let matchGrade = true;
        let matchSearch = true;

        if (activeDimFilter !== "All") {
          const dimHaystack = `${item.name} ${item.keywords ?? ""}`;
          matchDim = dimRegex.test(dimHaystack);
        }

        if (activeGradeFilter !== "All") {
          const gradeStr = `${item.name} ${item.description} ${
            item.keywords ?? ""
          }`.toLowerCase();
          matchGrade = gradeStr.includes(activeGradeFilter.toLowerCase());

          if (activeGradeFilter === "STK") {
            matchGrade =
              matchGrade || gradeStr.includes("select tight knot");
          }
          if (activeGradeFilter === "Clear") {
            matchGrade = matchGrade || gradeStr.includes("clr");
          }
        }

        if (normalizedSearch.length > 0) {
          const haystack = `${cat.name} ${item.name} ${item.description} ${
            item.keywords ?? ""
          }`.toLowerCase();
          const tokens = normalizedSearch.split(/\s+/).filter(Boolean);
          matchSearch = tokens.every((token) => haystack.includes(token));
        }

        return matchDim && matchGrade && matchSearch;
      }),
    })).filter((cat) => cat.items.length > 0);
  }, [searchQuery, activeDimFilter, activeGradeFilter]);

  const matchingSkuCount = useMemo(
    () => filteredProducts.reduce((sum, cat) => sum + cat.items.length, 0),
    [filteredProducts]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    activeDimFilter !== "All" ||
    activeGradeFilter !== "All";

  // Observe visible sections — re-sync whenever filteredProducts updates
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveCategory(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-22% 0px -60% 0px",
        threshold: 0,
      }
    );

    const idsToObserve = [
      ...filteredProducts.map((cat) => cat.id),
      "yard-videos",
    ];
    idsToObserve.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [filteredProducts]);

  // Smooth scroll to hash anchor on initial page load (for Google Ads deep links)
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;

    const timer = setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 165;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        setActiveCategory(hash);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, []);

  // Lightbox Escape handler & scroll lock
  useEffect(() => {
    if (!selectedPhoto) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedPhoto(null);
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedPhoto]);

  const handleScrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 165;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      setActiveCategory(id);
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  const resetFilters = () => {
    setSearchQuery("");
    setActiveDimFilter("All");
    setActiveGradeFilter("All");
  };

  const handlePlayVideo = (slug: string) => {
    setPlayingVideos((prev) => ({ ...prev, [slug]: true }));
  };

  return (
    <div className="bg-offwhite">
      {/* Hero */}
      <section className="bg-forest-800 py-14 lg:py-20 relative overflow-hidden">
        <Image
          src="/images/yard/ICE.jpg"
          alt="Mill-direct Western Red and Incense Cedar lumber stocked at Indian Creek Exchange in Elgin, Oregon"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <p className="text-amber-300 text-xs sm:text-sm font-bold uppercase tracking-[0.2em] mb-2">
            Mill-Direct Inventory &bull; Elgin, Oregon
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl lg:text-6xl font-bold text-white uppercase tracking-wide">
            Cedar &amp; Lumber Products
          </h1>
          <p className="mt-4 text-forest-100 text-lg md:text-xl max-w-3xl leading-relaxed">
            50+ Western Red Cedar, Incense Cedar, redwood, and specialty pine
            products stocked on site at mill-direct pricing &mdash; from
            rough-sawn timbers and fencing to precision-milled bevel lap siding
            and decking.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link
              href="/quote"
              className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-6 py-3 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase text-sm transition-colors shadow-sm"
            >
              Request Material Quote
            </Link>
            <a
              href="#yard-videos"
              onClick={(e) => handleScrollToSection(e, "yard-videos")}
              className="border-2 border-white/60 hover:border-amber-300 text-white hover:text-amber-300 px-6 py-3 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase text-sm transition-colors"
            >
              Watch Yard Video Previews ({YARD_VIDEOS.length})
            </a>
            <a
              href="tel:+15418051190"
              className="text-white hover:text-amber-300 font-[family-name:var(--font-heading)] font-bold text-lg tracking-wide transition-colors ml-1"
            >
              Call (541) 805-1190
            </a>
          </div>
        </div>
      </section>

      {/* Sticky Quick-Nav + Real-Time Search & Filters */}
      <section
        aria-label="Product catalog navigation and filters"
        className="bg-forest-900/95 backdrop-blur-md border-b border-forest-800 py-3.5 sticky top-[72px] sm:top-[104px] z-30 shadow-md"
      >
        <div className="max-w-7xl mx-auto px-4 space-y-3">
          {/* Category jump links */}
          <ul className="flex flex-row overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 gap-1.5 sm:flex-wrap hide-scrollbar whitespace-nowrap">
            {filteredProducts.map((cat) => (
              <li key={cat.id} className="shrink-0">
                <a
                  href={`#${cat.id}`}
                  onClick={(e) => handleScrollToSection(e, cat.id)}
                  className={`block text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded transition-colors ${
                    activeCategory === cat.id
                      ? "bg-amber-500 text-forest-900 shadow-sm"
                      : "text-forest-100 hover:text-white hover:bg-forest-800"
                  }`}
                >
                  {cat.shortLabel}
                </a>
              </li>
            ))}
            <li className="shrink-0">
              <a
                href="#yard-videos"
                onClick={(e) => handleScrollToSection(e, "yard-videos")}
                className={`block text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded transition-colors ${
                  activeCategory === "yard-videos"
                    ? "bg-amber-500 text-forest-900 shadow-sm"
                    : "text-amber-300 hover:text-forest-900 hover:bg-amber-400"
                }`}
              >
                Yard Videos
              </a>
            </li>
          </ul>

          {/* Search + Size + Grade Filters */}
          <div className="flex flex-col md:flex-row gap-2.5 md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <label htmlFor="productSearch" className="sr-only">
                Search lumber products by keyword
              </label>
              <svg
                className="w-4 h-4 text-forest-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>
              <input
                id="productSearch"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search (e.g. lap siding, 4x4, decking, bevel, pecky)..."
                className="w-full bg-forest-800 text-white placeholder:text-forest-300 text-sm rounded-lg pl-9 pr-3 py-2 border border-forest-700 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-3 items-center">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="dimFilter"
                  className="text-xs uppercase font-bold text-forest-200 tracking-wider"
                >
                  Size:
                </label>
                <select
                  id="dimFilter"
                  value={activeDimFilter}
                  onChange={(e) => setActiveDimFilter(e.target.value)}
                  className="bg-forest-800 text-white text-sm border border-forest-700 rounded-lg py-1.5 pl-2.5 pr-7 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 cursor-pointer"
                >
                  {availableDimensions.map((dim) => (
                    <option key={dim} value={dim}>
                      {dim}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="gradeFilter"
                  className="text-xs uppercase font-bold text-forest-200 tracking-wider"
                >
                  Grade:
                </label>
                <select
                  id="gradeFilter"
                  value={activeGradeFilter}
                  onChange={(e) => setActiveGradeFilter(e.target.value)}
                  className="bg-forest-800 text-white text-sm border border-forest-700 rounded-lg py-1.5 pl-2.5 pr-7 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 cursor-pointer"
                >
                  {COMMON_GRADES.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilters && (
                <div className="flex items-center gap-2.5">
                  <span className="text-xs text-forest-200 font-medium">
                    {matchingSkuCount} / {totalSkuCount} shown
                  </span>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-2"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Product Sections */}
      {filteredProducts.map((category) => (
        <section
          key={category.id}
          id={category.id}
          className="py-14 md:py-20 border-b border-gray-200 scroll-mt-44"
        >
          <div className="max-w-7xl mx-auto px-4">
            {/* Section Banner */}
            <button
              type="button"
              onClick={() =>
                setSelectedPhoto({
                  src: category.gallery[0].src,
                  alt: category.gallery[0].alt,
                  caption: `${category.name} — Indian Creek Exchange`,
                })
              }
              aria-label={`Enlarge ${category.name} banner photo`}
              className="relative w-full h-60 sm:h-80 rounded-2xl overflow-hidden shadow-lg mb-10 block text-left cursor-zoom-in group bg-forest-900"
            >
              <Image
                src={category.gallery[0].src}
                alt={category.gallery[0].alt}
                fill
                sizes="(max-width: 1280px) 100vw, 1248px"
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-900/65 via-forest-900/15 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                <span className="text-white font-[family-name:var(--font-heading)] text-xl sm:text-2xl font-bold uppercase tracking-wide drop-shadow">
                  {category.name}
                </span>
                <span className="text-white/90 text-xs font-bold uppercase tracking-widest bg-forest-900/70 px-3 py-1.5 rounded-full shrink-0">
                  Click to enlarge
                </span>
              </div>
            </button>

            <div className="grid lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_390px] gap-10 lg:gap-14 items-start">
              {/* Left column — product list */}
              <div>
                <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide mb-3">
                  {category.name}
                </h2>
                <p className="text-gray-700 leading-relaxed text-base sm:text-lg mb-7 max-w-3xl">
                  {category.description}
                </p>

                {/* Millwork Profile Reference Card inside #siding */}
                {category.id === "siding" && (
                  <div className="mb-8 bg-white rounded-2xl border border-forest-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-4 bg-forest-50 border-b border-forest-100 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
                          Millwork Profile Reference Card
                        </p>
                        <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-charcoal uppercase tracking-wide">
                          Compare Cedar Lap Siding, Board &amp; Batten, Shiplap &amp; T&amp;G Profiles
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedPhoto({
                              src: "/images/diagrams/siding-profiles-guide.webp",
                              alt: "Cedar siding and millwork profile comparison diagram showing bevel lap siding, board-and-batten, shiplap, WP4, WP11, and T&G paneling",
                              caption:
                                "Millwork Profile Reference Guide — Bevel Lap Siding, Board & Batten, Shiplap, WP4 & WP11",
                            })
                          }
                          className="text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-lg bg-forest-700 hover:bg-forest-800 text-white transition-colors"
                        >
                          Zoom Full Guide
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setShowProfileDetails((prev) => !prev)
                          }
                          aria-expanded={showProfileDetails}
                          className="text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-lg border border-forest-300 text-forest-800 hover:bg-forest-100 transition-colors"
                        >
                          {showProfileDetails ? "Hide Notes" : "Show Notes"}
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedPhoto({
                          src: "/images/diagrams/siding-profiles-guide.webp",
                          alt: "Cedar siding and millwork profile comparison diagram showing bevel lap siding, board-and-batten, shiplap, WP4, WP11, and T&G paneling",
                          caption:
                            "Millwork Profile Reference Guide — Bevel Lap Siding, Board & Batten, Shiplap, WP4 & WP11",
                        })
                      }
                      aria-label="Enlarge Siding Profiles Reference Guide diagram"
                      className="block w-full bg-offwhite cursor-zoom-in group"
                    >
                      <Image
                        src="/images/diagrams/siding-profiles-guide.webp"
                        alt="Cedar siding and millwork profile comparison diagram showing bevel lap siding, board-and-batten, shiplap, WP4, WP11, and T&G paneling"
                        width={1600}
                        height={900}
                        sizes="(max-width: 1024px) 100vw, 66vw"
                        className="w-full h-auto block group-hover:scale-[1.01] transition-transform duration-300"
                      />
                    </button>

                    {showProfileDetails && (
                      <div className="p-5 grid sm:grid-cols-2 gap-3.5 bg-white border-t border-gray-100">
                        {SIDING_PROFILES_LEGEND.map((prof) => (
                          <div
                            key={prof.name}
                            className="rounded-lg bg-offwhite p-3.5 border border-gray-100"
                          >
                            <p className="font-bold text-sm text-forest-900">
                              {prof.name}
                            </p>
                            <p className="text-xs text-gray-700 mt-1 leading-relaxed">
                              {prof.note}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-3.5">
                  {category.items.map((item) => (
                    <div
                      key={item.name}
                      className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-gray-100 hover:shadow-md hover:border-forest-200 transition-all group"
                    >
                      <h3 className="font-bold text-charcoal text-base md:text-lg mb-1 group-hover:text-forest-700 transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <Link
                    href={`/quote?project=${encodeURIComponent(
                      category.quoteProject
                    )}`}
                    className="inline-block bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold text-sm uppercase tracking-wider transition-all shadow-sm hover:shadow-md w-full sm:w-auto text-center"
                  >
                    Get a Quote for {category.shortLabel}
                  </Link>
                  {category.id === "decking" && (
                    <Link
                      href="/estimators?tab=deck"
                      className="inline-block border-2 border-forest-700 text-forest-800 hover:bg-forest-700 hover:text-white px-6 py-3 rounded-lg font-[family-name:var(--font-heading)] font-bold text-sm uppercase tracking-wider transition-colors w-full sm:w-auto text-center"
                    >
                      Calculate Deck Boards
                    </Link>
                  )}
                  {category.id === "fencing" && (
                    <Link
                      href="/estimators?tab=fence"
                      className="inline-block border-2 border-forest-700 text-forest-800 hover:bg-forest-700 hover:text-white px-6 py-3 rounded-lg font-[family-name:var(--font-heading)] font-bold text-sm uppercase tracking-wider transition-colors w-full sm:w-auto text-center"
                    >
                      Calculate Fence Materials
                    </Link>
                  )}
                  {category.id === "siding" && (
                    <Link
                      href="/estimators?tab=siding"
                      className="inline-block border-2 border-forest-700 text-forest-800 hover:bg-forest-700 hover:text-white px-6 py-3 rounded-lg font-[family-name:var(--font-heading)] font-bold text-sm uppercase tracking-wider transition-colors w-full sm:w-auto text-center"
                    >
                      Calculate Siding Square Footage
                    </Link>
                  )}
                </div>
              </div>

              {/* Right column — sticky photo gallery (skip index 0, shown in banner above) */}
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-4 lg:sticky lg:top-52">
                {category.gallery.slice(1).map((photo, idx) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() =>
                      setSelectedPhoto({
                        src: photo.src,
                        alt: photo.alt,
                        caption: photo.alt,
                      })
                    }
                    aria-label={`Enlarge photo: ${photo.alt}`}
                    className={`relative w-full rounded-xl overflow-hidden shadow-md border border-gray-200 cursor-zoom-in group bg-forest-900 ${
                      idx === 0
                        ? "col-span-2 lg:col-span-1 h-56 sm:h-64"
                        : "h-40 sm:h-48"
                    }`}
                  >
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 1024px) 50vw, 390px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* Empty Filter State */}
      {filteredProducts.length === 0 && (
        <section className="py-24 text-center">
          <div className="max-w-md mx-auto px-4">
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-charcoal mb-3 uppercase">
              No Matching Products Found
            </h2>
            <p className="text-gray-600 mb-6">
              Try adjusting your search or filter selections, or call us at{" "}
              <a
                href="tel:+15418051190"
                className="font-bold text-forest-700 hover:underline"
              >
                (541) 805-1190
              </a>{" "}
              for special orders.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="bg-forest-700 hover:bg-forest-800 text-white px-6 py-2.5 rounded-lg font-bold text-sm tracking-wider uppercase transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </section>
      )}

      {/* Real Yard Video Previews */}
      <section
        id="yard-videos"
        className="py-16 md:py-24 bg-white border-t border-gray-200 scroll-mt-44"
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-3xl mb-10">
            <p className="text-amber-700 font-bold text-xs uppercase tracking-[0.2em] mb-2">
              Filmed Straight From Our Stacks in Elgin, OR
            </p>
            <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide mb-3">
              See Our Actual Lumber &mdash; Yard Video Previews
            </h2>
            <p className="text-gray-700 text-base sm:text-lg leading-relaxed">
              No stock photos &mdash; inspect real grain, tight knots, bevel
              tapers, and mill finishes on the exact cedar and pine boards
              stacked in our yard. Click any preview to play.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {YARD_VIDEOS.map((video) => {
              const isPlaying = Boolean(playingVideos[video.slug]);
              return (
                <article
                  key={video.slug}
                  className="bg-offwhite rounded-xl overflow-hidden shadow-sm border border-gray-200 flex flex-col"
                >
                  <div className="relative aspect-[464/688] bg-forest-900 overflow-hidden">
                    {isPlaying ? (
                      <video
                        src={`/videos/${video.slug}.mp4`}
                        poster={`/videos/${video.slug}-poster.jpg`}
                        controls
                        autoPlay
                        muted
                        playsInline
                        preload="none"
                        aria-label={video.title}
                        className="w-full h-full object-cover bg-black"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePlayVideo(video.slug)}
                        aria-label={`Play yard video preview: ${video.title}`}
                        className="relative w-full h-full block group cursor-pointer text-left"
                      >
                        <Image
                          src={`/videos/${video.slug}-poster.jpg`}
                          alt={`${video.title} yard video preview`}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 20vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-900/15 to-transparent" />
                        <span className="absolute top-3 left-3 bg-forest-900/85 text-amber-300 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                          {video.categoryTag}
                        </span>
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="w-14 h-14 rounded-full bg-amber-500 group-hover:bg-amber-400 text-forest-900 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                            <svg
                              className="w-6 h-6 ml-0.5"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </span>
                        </span>
                        <span className="absolute bottom-3 left-3 right-3 text-white text-xs font-semibold uppercase tracking-wider">
                          Tap to Play Clip
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-grow">
                    <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-charcoal uppercase leading-snug">
                      {video.title}
                    </h3>
                    <p className="text-gray-600 text-xs leading-relaxed mt-1.5 flex-grow">
                      {video.caption}
                    </p>
                    <Link
                      href={`/quote?project=${encodeURIComponent(
                        video.quoteProject
                      )}`}
                      className="mt-4 block w-full text-center bg-amber-500 hover:bg-amber-400 text-forest-900 py-2.5 px-3 rounded-lg font-[family-name:var(--font-heading)] font-bold text-xs uppercase tracking-wider transition-colors"
                    >
                      Request Quote for This Stock
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 bg-forest-700 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.22) 0%, rgba(0,0,0,0) 70%)",
          }}
        />
        <div className="relative z-10 max-w-3xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-white uppercase tracking-wide mb-5">
            Don&apos;t See What You Need?
          </h2>
          <p className="text-forest-100 text-lg mb-8 leading-relaxed">
            Most of what you see here is on site at{" "}
            <strong className="text-white">810 Inkwood St, Elgin, OR</strong>{" "}
            and ready to load. Anything we don&apos;t have in the yard, we can
            special-order &mdash; usually on the next mill truck. Call{" "}
            <a
              href="tel:+15418051190"
              className="text-amber-300 font-bold hover:underline"
            >
              (541) 805-1190
            </a>{" "}
            or request a quote online.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/quote"
              className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-all shadow-md hover:shadow-lg block w-full sm:w-auto text-center"
            >
              Request a Custom Quote
            </Link>
            <Link
              href="/resources"
              className="bg-forest-800 hover:bg-forest-900 border-2 border-forest-500 text-white px-8 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors block w-full sm:w-auto text-center"
            >
              Product Guides &amp; Specs
            </Link>
          </div>
        </div>
      </section>

      {/* Accessible Image Lightbox */}
      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product photo"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-forest-900/95 backdrop-blur-sm p-4 lg:p-10 cursor-zoom-out"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            type="button"
            className="absolute top-4 right-4 bg-black/60 hover:bg-black/85 text-white rounded-full p-2.5 transition-colors z-10"
            onClick={() => setSelectedPhoto(null)}
            aria-label="Close enlarged photo"
          >
            <svg
              className="w-7 h-7"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          <div
            className="relative w-full max-w-6xl h-[75vh] sm:h-[82vh] rounded-xl overflow-hidden shadow-2xl bg-black cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={selectedPhoto.src}
              alt={selectedPhoto.alt}
              fill
              sizes="95vw"
              className="object-contain"
              priority
            />
          </div>

          {selectedPhoto.caption && (
            <p className="mt-4 text-sm text-forest-100 text-center max-w-3xl px-4">
              {selectedPhoto.caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
