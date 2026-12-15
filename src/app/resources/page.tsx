import Image from "next/image";
import Link from "next/link";

const SITE_URL = "https://www.indian-creek-exchange.com";

const visualGuides = [
  {
    id: "siding-profiles",
    title: "Cedar Siding & Decking Profiles Chart",
    subtitle: "Sheet M-101 · Mill-Direct Architectural Profiles",
    image: "/images/diagrams/siding-profiles-guide.webp",
    alt: "Cedar siding and decking profiles chart comparing Bevel Lap Siding, WP4 Tongue and Groove, WP11 Channel Rustic, Shiplap, Board and Batten, and 5/4x6 Eased-Edge Decking",
    summary:
      "Side-by-side millwork cross-sections comparing Bevel/Lap Siding, WP4 Tongue & Groove, WP11 Channel Rustic, Shiplap, Board & Batten, and 5/4x6 Eased-Edge Decking.",
    surfaceClass: "bg-wood-50",
    links: [
      { label: "Browse Siding Products", href: "/products#siding" },
      { label: "Open Siding Estimator", href: "/estimators?tab=siding" },
    ],
  },
  {
    id: "deck-anatomy",
    title: "Cedar Deck Framing & Ledger Anatomy",
    subtitle: "Structural Callouts · 16 in. O.C. Joists & 5/4x6 Decking",
    image: "/images/diagrams/deck-anatomy.webp",
    alt: "Cedar deck framing and ledger anatomy diagram labeling ledger board and flashing, 2x8 joists at 16 inches on center, 4x10 cedar beam, 6x6 posts on concrete footings, and 5/4x6 cedar decking with 1/8 inch gap",
    summary:
      "Clear cutaway of a residential cedar deck showing ledger board flashing, 2x8 joists at 16\" O.C., 4x10 cedar support beam, 6x6 posts on concrete footings, and 5/4x6 decking spacing.",
    surfaceClass: "bg-white",
    links: [
      { label: "Open Deck Estimator", href: "/estimators?tab=deck" },
      { label: "View Cedar Decking", href: "/products#decking" },
    ],
  },
  {
    id: "fence-anatomy",
    title: "Privacy vs. Ranch Cedar Fence Anatomy",
    subtitle: "6–8 ft Privacy Fence & 3–5 ft Ranch Rail Layouts",
    image: "/images/diagrams/fence-anatomy.webp",
    alt: "Privacy versus ranch cedar fence anatomy diagram comparing a 6 to 8 foot privacy fence with 8 foot post spacing, 3 rails, 1x6 dog-ear pickets, and 2x6 top cap against a 3 to 5 foot ranch rail fence with 10 foot post spacing and 6x6 posts",
    summary:
      "Visual comparison of a 6–8 ft cedar privacy fence (8 ft post spacing, three 2x4 rails, 1x6 dog-ear pickets, 2x6 top cap) and a 3–5 ft ranch rail fence (10 ft post spacing, 6x6 posts, 2x6 rails).",
    surfaceClass: "bg-white",
    links: [
      { label: "Open Fence Estimator", href: "/estimators?tab=fence" },
      { label: "View Cedar Fencing", href: "/products#fencing" },
    ],
  },
];

const verifiedPdfs = [
  {
    title: "Installing Western Red Cedar Siding — WRCLA Guide",
    source: "Western Red Cedar Lumber Association",
    description:
      "Authoritative installation manual covering bevel, channel, tongue-and-groove, and vertical cedar siding, rainscreen air gaps, corrosion-resistant fasteners, and moisture control.",
    file: "/pdfs/wrcla-cedar-siding-guide.pdf",
  },
  {
    title: "Standard Lumber Patterns",
    source: "Western Wood Products Association",
    description:
      "Reference catalog of standard Western wood milling patterns, dimensions, and cross-section profiles for siding, paneling, and decking.",
    file: "/pdfs/standardpatterns.pdf",
  },
  {
    title: "Paneling Basics (T&G, Shiplap & Board-and-Batten)",
    source: "Western Wood Products Association",
    description:
      "Practical guide to wood paneling acclimation, nailing schedules, and installation techniques for tongue-and-groove, shiplap, and board-and-batten layouts.",
    file: "/pdfs/panelingbasics.pdf",
  },
  {
    title: "Natural Wood Siding Selection & Installation Guide",
    source: "Western Wood Products Association",
    description:
      "Comprehensive reference for selecting grades, moisture conditioning, siding patterns, and exterior installation best practices for natural wood siding.",
    file: "/pdfs/naturalwoodsiding.pdf",
  },
  {
    title: "Jobsite Lumber Storage & Handling Guide",
    source: "Western Wood Products Association",
    description:
      "Best practices for storing, stickering, and protecting delivered cedar, timbers, and structural lumber on site to prevent moisture uptake, staining, and warping before build day.",
    file: "/pdfs/lumberstorage.pdf",
  },
];

const howToGuides = [
  {
    id: "fence",
    category: "Fencing",
    title: "How to Build a Cedar Privacy Fence",
    faqQuestion: "How do you build a cedar privacy fence?",
    estimatorHref: "/estimators?tab=fence",
    estimatorLabel: "Calculate Fence Materials",
    quoteProject: "Fencing",
    steps: [
      {
        heading: "Check Local Codes & Call 811",
        detail:
          "Before you dig, check your HOA rules and city building codes for height limits and setback requirements. Call 811 to have underground utilities marked — this is free and required by law.",
      },
      {
        heading: "Plan Your Layout",
        detail:
          "Run a mason's line between your corner points. Mark post locations every 6 to 8 feet. Account for gates (typically 36\" to 48\" wide) and make sure your fence line sits on your property — not the neighbor's.",
      },
      {
        heading: "Set Your Posts",
        detail:
          "Dig holes 10\" wide and at least 1/3 the length of the post deep (24\" minimum for a 6' fence). Set posts in concrete or compacted gravel, check plumb with a level, and brace them while the concrete cures. Use cedar 4x4 or 6x6 posts.",
      },
      {
        heading: "Install the Rails",
        detail:
          "Attach three horizontal 2x4 cedar rails per section — one 6\" from the top, one 6\" from the bottom, and one centered. Use structural screws (not nails) rated for outdoor use. Check level on every rail.",
      },
      {
        heading: "Hang the Pickets",
        detail:
          "Start at a corner or gate post. Use a spacer jig for consistent gaps (or butt them tight for full privacy). Attach each picket with two screws per rail. Check plumb every 4–5 pickets.",
      },
      {
        heading: "Add the Top Cap & Trim",
        detail:
          "A 1x6 or 2x6 cap rail across the top ties the fence together and sheds water away from the end grain. Add 1x4 trim boards over the rails for a finished look.",
      },
      {
        heading: "Finish & Protect",
        detail:
          "Apply a penetrating cedar stain or oil within 2–4 weeks of installation. Rough-sawn cedar absorbs stain deeply and holds it 5–7 years. Avoid film-forming paints — they peel.",
      },
    ],
  },
  {
    id: "deck",
    category: "Decking",
    title: "How to Build a Cedar Deck",
    faqQuestion: "What are the main steps to build a cedar deck?",
    estimatorHref: "/estimators?tab=deck",
    estimatorLabel: "Calculate Deck Materials",
    quoteProject: "Decking",
    steps: [
      {
        heading: "Design & Permits",
        detail:
          "Sketch your deck layout including dimensions, stair locations, and ledger attachment points. Most decks over 30\" off the ground require a building permit. Check your local codes for footing depth, railing height, and joist spacing requirements.",
      },
      {
        heading: "Set Footings & Posts",
        detail:
          "Dig footings below your local frost line (36\" in most of Eastern Oregon). Pour concrete piers or use precast deck blocks. Set 6x6 posts plumb and bolt them to the footings with post bases.",
      },
      {
        heading: "Install the Beam & Ledger",
        detail:
          "Attach the ledger board to your house using lag bolts with proper flashing behind it to prevent water intrusion. Set your beam across the posts using post-to-beam connectors. This is the structural backbone — double-check everything is level.",
      },
      {
        heading: "Frame the Joists",
        detail:
          "Hang joists every 16\" on center using joist hangers. Crown each joist (bow side up) before installing. Add blocking between joists at mid-span for rigidity. Use joist tape on the top edges to prevent moisture rot.",
      },
      {
        heading: "Lay the Decking",
        detail:
          "Start your first board at the house and work outward. Pre-drill near board ends to prevent splitting. Leave 1/8\" gaps between boards for drainage and expansion. Use stainless steel or coated deck screws.",
      },
      {
        heading: "Build Stairs & Railings",
        detail:
          "Cut stringers from 2x12 stock with a max 7-3/4\" rise and 10\" run. Install guardrails at 36\" minimum guardrail height for residential decks more than 30\" above grade (verify local Oregon/Washington building department amendments), with balusters spaced no more than 4\" apart.",
      },
      {
        heading: "Finish & Maintain",
        detail:
          "Let new cedar weather 30–60 days before applying a penetrating stain or UV-blocking oil. Reapply every 2–3 years for a maintained look, or let it silver naturally. Clean annually with a wood-safe cleaner.",
      },
    ],
  },
  {
    id: "siding",
    category: "Siding",
    title: "How to Install Cedar Siding",
    faqQuestion: "How do you properly install Western Red Cedar siding?",
    estimatorHref: "/estimators?tab=siding",
    estimatorLabel: "Calculate Siding Materials",
    quoteProject: "Siding",
    steps: [
      {
        heading: "Prepare the Wall",
        detail:
          "Install house wrap or a weather-resistant barrier over your sheathing, lapping seams shingle-style (upper over lower). Add 3/4\" furring strips vertically every 16\" to create a rain screen air gap — this is critical for cedar siding longevity.",
      },
      {
        heading: "Install Flashing & Trim",
        detail:
          "Flash all window and door openings with self-adhesive membrane. Install corner boards, head trim, and a starter strip at the bottom. The starter strip kicks the first course of siding out to match the angle of subsequent courses.",
      },
      {
        heading: "Hang the First Course",
        detail:
          "Snap a level chalk line and install the first course of siding. For bevel siding, overlap each course by at least 1-1/4\". For shiplap, engage the ship joint fully. Always nail through only one course at a time to allow for expansion.",
      },
      {
        heading: "Work Up the Wall",
        detail:
          "Use a story pole (a stick marked with your course spacing) to keep courses consistent and level. Stagger end joints by at least 24\" between adjacent courses. Back-prime all cut ends with a cedar-compatible primer.",
      },
      {
        heading: "Handle Joints & Corners",
        detail:
          "Butt joints should fall over a stud and be sealed with a bead of exterior caulk behind the joint. For inside corners, use a 1x1 cedar strip. For outside corners, miter or use corner boards.",
      },
      {
        heading: "Finish",
        detail:
          "Cedar siding should be finished within 2 weeks of installation. Apply a semi-transparent penetrating stain for the best balance of color and protection. Oil-based stains penetrate deeper on rough-sawn faces.",
      },
    ],
  },
  {
    id: "cedar-care",
    category: "Care & Finishing",
    title: "Cedar Wood Care & Maintenance",
    faqQuestion: "How do you clean, stain, and maintain outdoor cedar?",
    estimatorHref: "/estimators",
    estimatorLabel: "Open Material Estimators",
    quoteProject: "Other",
    steps: [
      {
        heading: "Understand Cedar's Natural Properties",
        detail:
          "Cedar contains natural oils (thujaplicins) that resist rot, decay, and insect damage. It's naturally stable and doesn't warp as much as other softwoods. However, UV exposure will turn unfinished cedar silver-grey within 6–12 months.",
      },
      {
        heading: "Clean Before Treating",
        detail:
          "Use a wood-safe cleaner (sodium percarbonate-based, not bleach) and a stiff brush or low-pressure washer (under 1,500 PSI). Let the wood dry completely — at least 48 hours of dry weather — before applying any finish.",
      },
      {
        heading: "Choose the Right Finish",
        detail:
          "Penetrating oils and semi-transparent stains are the best choice for cedar. They soak into the wood grain, protect from UV and moisture, and won't peel or blister. Avoid film-forming finishes (solid stains, paint, polyurethane) — they trap moisture and peel.",
      },
      {
        heading: "Application Tips",
        detail:
          "Apply finish to clean, dry wood. Work in the shade or on an overcast day — direct sun causes the finish to dry too fast and absorb unevenly. Apply two thin coats rather than one heavy coat. Use a brush for best penetration on rough-sawn surfaces.",
      },
      {
        heading: "Maintenance Schedule",
        detail:
          "Rough-sawn cedar: re-stain every 5–7 years. Smooth (S4S) cedar: re-stain every 2–3 years. Decking and horizontal surfaces: every 1–2 years (they take the most UV and water). Clean annually regardless of finish schedule.",
      },
      {
        heading: "Let It Grey (Optional)",
        detail:
          "If you prefer the weathered silver look, you can leave cedar unfinished. It will grey naturally and still resist rot for decades. Apply a UV stabilizer without color if you want to slow the greying process while keeping the wood protected.",
      },
    ],
  },
  {
    id: "garden-bed",
    category: "DIY Projects",
    title: "How to Build a Cedar Raised Garden Bed",
    faqQuestion: "How do you build a cedar raised garden bed?",
    estimatorHref: "/estimators?tab=board",
    estimatorLabel: "Calculate Board Footage",
    quoteProject: "DIY Project (coop, bench, raised bed, etc.)",
    steps: [
      {
        heading: "Choose Your Size & Location",
        detail:
          "4' wide is ideal — you can reach the center from either side without stepping in the soil. Length is up to you (8' and 12' are common). Pick a spot with 6–8 hours of sunlight and relatively level ground.",
      },
      {
        heading: "Cut Your Lumber",
        detail:
          "Use 2x6 or 2x8 cedar boards for standard beds. For a 4'x8' bed, you'll need four 8' boards and four 4' boards (two courses high). Cut 4x4 cedar into 12\" corner posts. Do not use pressure-treated lumber for food gardens.",
      },
      {
        heading: "Assemble the Frame",
        detail:
          "Stand the corner posts inside the corners. Screw the side boards into the posts with 3\" exterior screws — two screws per connection. Build one course at a time, check square by measuring diagonals, then add the second course.",
      },
      {
        heading: "Level & Place",
        detail:
          "Set the bed in position on level ground. If your ground slopes, dig the high side down rather than shimming the low side. For a cleaner look on grass, lay cardboard or landscape fabric under the bed to suppress weeds.",
      },
      {
        heading: "Fill & Plant",
        detail:
          "Fill with a mix of topsoil (60%), compost (30%), and perlite or vermiculite (10%). Water the soil to settle it before planting. Cedar's natural rot resistance means the bed will last 10–15 years without any treatment.",
      },
    ],
  },
  {
    id: "board-batten",
    category: "Siding",
    title: "How to Install Board & Batten Siding",
    faqQuestion: "How do you nail and space cedar board and batten siding?",
    estimatorHref: "/estimators?tab=siding",
    estimatorLabel: "Calculate Siding Materials",
    quoteProject: "Siding",
    steps: [
      {
        heading: "Prepare the Wall",
        detail:
          "Install house wrap over sheathing. Snap vertical reference lines every 12\" (for 1x12 boards) or at your chosen board width. This vertical layout naturally sheds water, making board and batten one of the most weather-resistant siding styles.",
      },
      {
        heading: "Install the Wide Boards First",
        detail:
          "Attach 1x10 or 1x12 cedar boards vertically with a single nail at the center of each board per stud crossing. Do not nail the edges — the board needs to expand and contract with moisture changes. Leave a 1/2\" gap between boards.",
      },
      {
        heading: "Add the Battens",
        detail:
          "Cover each gap with a 1x3 or 1x4 cedar batten strip. Nail the batten through the gap only — not through the underlying wide boards. This allows the wide boards to move independently behind the battens.",
      },
      {
        heading: "Handle Top & Bottom Details",
        detail:
          "Install a drip edge or Z-flashing at the bottom to direct water away from the foundation. At the top, tuck the siding under the soffit trim or a head flashing. Caulk the top joint to prevent water entry.",
      },
      {
        heading: "Finish",
        detail:
          "Stain or oil within 2 weeks of installation. Board and batten gives a dramatic look with semi-transparent stain that lets the cedar grain show through. The rough-sawn face common on board and batten stock holds stain exceptionally well.",
      },
    ],
  },
  {
    id: "tg-paneling",
    category: "Paneling",
    title: "How to Install T&G Cedar Paneling",
    faqQuestion: "How do you install tongue and groove cedar paneling?",
    estimatorHref: "/estimators?tab=siding",
    estimatorLabel: "Calculate Paneling Coverage",
    quoteProject: "Siding",
    steps: [
      {
        heading: "Acclimate the Wood",
        detail:
          "Stack your T&G cedar in the room where it will be installed for at least 48 hours. Separate layers with stickers (small spacer strips) so air circulates around every board. This prevents post-installation gaps from shrinkage.",
      },
      {
        heading: "Prep the Surface",
        detail:
          "Install furring strips (1x3 or 1x4) perpendicular to your paneling direction, 16\" on center. This works over drywall, concrete, or bare studs. Use a level to shim the furring strips flush — any unevenness will telegraph through the paneling.",
      },
      {
        heading: "Start with the First Board",
        detail:
          "For walls, start at the bottom or in a corner with the groove edge facing out. For ceilings, start along the most visible wall. Nail through the face of the first board (these nails will be hidden by trim later).",
      },
      {
        heading: "Blind-Nail Subsequent Boards",
        detail:
          "Angle a finish nail (or use a pneumatic nailer) through the tongue at 45 degrees. Slide the groove of the next board over the tongue and tap it snug with a scrap block. Never hammer directly on the tongue — it will split.",
      },
      {
        heading: "Handle Cuts & Obstacles",
        detail:
          "Use a coping saw or jigsaw for outlet and switch box cutouts. Stagger end joints randomly across the wall for a natural look. Leave a 1/8\" expansion gap at all walls, floor, and ceiling — trim will hide it.",
      },
      {
        heading: "Finish with Trim",
        detail:
          "Install baseboard, crown, or quarter-round molding to cover expansion gaps. Cedar T&G can be left natural for interior use (it smells great) or sealed with a clear matte finish to preserve the fresh color.",
      },
    ],
  },
  {
    id: "deck-finish",
    category: "Care & Finishing",
    title: "How to Stain & Finish a Cedar Deck",
    faqQuestion: "When and how should you stain a new cedar deck?",
    estimatorHref: "/estimators?tab=deck",
    estimatorLabel: "Open Deck Estimator",
    quoteProject: "Decking",
    steps: [
      {
        heading: "Wait for New Wood to Weather",
        detail:
          "Fresh cedar contains surface oils that repel finish. Let a new deck weather 30–60 days before staining. Test readiness by sprinkling water on the surface — if it soaks in within 10 seconds, you're good to go.",
      },
      {
        heading: "Clean the Deck",
        detail:
          "Sweep all debris. Apply a wood cleaner (sodium percarbonate-based) with a pump sprayer, scrub with a stiff bristle brush, and rinse with a garden hose or low-pressure washer (under 1,500 PSI). Never use chlorine bleach — it damages wood fibers.",
      },
      {
        heading: "Apply a Wood Brightener (Optional)",
        detail:
          "An oxalic acid-based brightener restores the natural cedar color after cleaning and opens the wood pores for better stain absorption. Apply, wait 15 minutes, rinse, and let the deck dry for 48 hours.",
      },
      {
        heading: "Choose Your Stain",
        detail:
          "Penetrating, semi-transparent oil stains work best on cedar decks. They soak into the grain, let the wood texture show, and won't peel or flake. Look for UV inhibitors and mildewcide in the formula. Avoid solid stains and deck paints — they build up and peel.",
      },
      {
        heading: "Apply the Stain",
        detail:
          "Work in the shade or on an overcast day (50–80°F). Apply with a stain pad, brush, or pump sprayer followed by back-brushing. Work 2–3 boards at a time to keep a wet edge. Apply two thin coats rather than one thick one.",
      },
      {
        heading: "Maintain Annually",
        detail:
          "Sweep and wash your deck each spring. Reapply stain every 1–2 years on horizontal surfaces (decking, stair treads) and every 3–5 years on vertical surfaces (railings, skirting). Rough-sawn surfaces hold stain significantly longer than smooth.",
      },
    ],
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: howToGuides.map((guide) => ({
    "@type": "Question",
    name: guide.faqQuestion,
    acceptedAnswer: {
      "@type": "Answer",
      text: guide.steps
        .map((step, index) => `${index + 1}. ${step.heading}: ${step.detail}`)
        .join(" "),
    },
  })),
};

const itemListJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Cedar Building Guides & Industry Reference PDFs",
  itemListElement: [
    ...verifiedPdfs.map((pdf, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: pdf.title,
      url: `${SITE_URL}${pdf.file}`,
    })),
    ...howToGuides.map((guide, index) => ({
      "@type": "ListItem",
      position: verifiedPdfs.length + index + 1,
      name: guide.title,
      url: `${SITE_URL}/resources#${guide.id}`,
    })),
  ],
};

export default function ResourcesPage() {
  return (
    <div className="bg-offwhite min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(itemListJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Hero */}
      <section className="bg-forest-800 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl font-bold text-white uppercase tracking-wide">
            Cedar Building Resources
          </h1>
          <p className="mt-4 text-forest-100 text-lg max-w-2xl leading-relaxed">
            Visual profile charts, framing anatomy diagrams, verified WWPA &amp;
            WRCLA reference PDFs, and step-by-step cedar project guides.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#visual-guides"
              className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Visual Reference Charts
            </a>
            <a
              href="#pdf-library"
              className="bg-forest-700 hover:bg-forest-600 text-white border border-forest-500 px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Industry PDFs (5)
            </a>
            <a
              href="#how-to-guides"
              className="bg-forest-700 hover:bg-forest-600 text-white border border-forest-500 px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Step-by-Step Guides (8)
            </a>
          </div>
        </div>
      </section>

      {/* Visual Reference Guides */}
      <section
        id="visual-guides"
        className="scroll-mt-32 py-16 bg-white border-b border-gray-200"
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-forest-700 mb-2">
              Architectural Diagrams
            </p>
            <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-charcoal uppercase tracking-wide">
              Visual Reference Guides
            </h2>
            <p className="mt-3 text-gray-600 text-base leading-relaxed">
              Quickly compare siding profiles, deck framing callouts, and cedar
              fence layouts before ordering materials or stepping into our
              project estimators.
            </p>
          </div>

          <div className="grid gap-10">
            {visualGuides.map((guide, index) => (
              <article
                key={guide.id}
                id={guide.id}
                className="scroll-mt-32 bg-offwhite rounded-2xl border border-gray-200 overflow-hidden shadow-sm"
              >
                <div className="p-6 sm:p-8 border-b border-gray-200 bg-white">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
                        {guide.subtitle}
                      </p>
                      <h3 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-charcoal uppercase tracking-wide mt-1">
                        {guide.title}
                      </h3>
                      <p className="text-gray-600 text-sm sm:text-base mt-2 max-w-3xl leading-relaxed">
                        {guide.summary}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2.5 shrink-0">
                      {guide.links.map((link, linkIdx) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          className={
                            linkIdx === 0
                              ? "inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 px-4 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors"
                              : "inline-flex items-center justify-center bg-forest-800 hover:bg-forest-700 text-white px-4 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors"
                          }
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={`${guide.surfaceClass} p-4 sm:p-6`}>
                  <Image
                    src={guide.image}
                    alt={guide.alt}
                    width={1600}
                    height={900}
                    priority={index === 0}
                    sizes="(max-width: 1280px) 100vw, 1200px"
                    className="w-full h-auto rounded-lg"
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Industry Reference PDFs */}
      <section id="pdf-library" className="scroll-mt-32 py-16 bg-offwhite">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold text-charcoal uppercase tracking-wide mb-2">
            Industry Reference PDFs
          </h2>
          <p className="text-gray-600 mb-6 leading-relaxed">
            Vendor-neutral technical manuals from the Western Red Cedar Lumber
            Association (WRCLA) and Western Wood Products Association (WWPA).
            Download and keep on site for profile matching, siding details, and
            proper jobsite storage.
          </p>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8">
            <p className="text-amber-900 text-sm leading-relaxed">
              <strong>Building Code Notice:</strong> These technical manuals and
              how-to guides are for general planning reference only. The builder
              or contractor is responsible for verifying structural loads,
              permits, and compliance with all local Oregon and Washington
              building codes before beginning construction.
            </p>
          </div>

          <div className="grid gap-4">
            {verifiedPdfs.map((pdf) => (
              <a
                key={pdf.file}
                href={pdf.file}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-forest-300 p-5 flex items-start gap-4 transition-all"
              >
                <div className="shrink-0 w-12 h-12 bg-forest-50 rounded-lg flex items-center justify-center border border-forest-100">
                  <svg
                    className="w-6 h-6 text-forest-700"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-charcoal text-base sm:text-lg group-hover:text-forest-700 transition-colors">
                    {pdf.title}
                  </h3>
                  <p className="text-gray-600 text-sm mt-1 leading-relaxed">
                    {pdf.description}
                  </p>
                  <span className="text-gray-500 text-xs mt-1.5 block">
                    Source: {pdf.source}
                  </span>
                  <span className="text-forest-700 text-xs font-bold mt-2 inline-block uppercase tracking-wider">
                    Download PDF &rarr;
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Step-by-Step Cedar How-To Guides (Zero-JS Native HTML details/summary) */}
      <section
        id="how-to-guides"
        className="scroll-mt-32 py-16 bg-white border-t border-gray-200"
      >
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold text-charcoal uppercase tracking-wide mb-2">
            Step-by-Step Cedar Project Guides
          </h2>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Practical, jobsite-ready summaries for building fences, decks,
            siding, paneling, raised garden beds, and finishing Western Red
            Cedar. Select any guide to expand all steps.
          </p>

          <div className="space-y-3">
            {howToGuides.map((guide, guideIndex) => (
              <details
                key={guide.id}
                id={guide.id}
                open={guideIndex === 0}
                className="scroll-mt-32 group bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
              >
                <summary className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                  <div className="pr-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
                      {guide.category} &middot; {guide.steps.length} Steps
                    </span>
                    <h3 className="font-semibold text-charcoal text-lg mt-0.5">
                      {guide.title}
                    </h3>
                  </div>
                  <svg
                    className="w-5 h-5 text-forest-700 shrink-0 transition-transform duration-200 group-open:rotate-180"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </summary>

                <div className="px-5 pb-6 border-t border-gray-100">
                  <ol className="space-y-4 mt-4">
                    {guide.steps.map((step, i) => (
                      <li key={step.heading} className="flex gap-3">
                        <span className="shrink-0 w-7 h-7 rounded-full bg-forest-700 text-white text-xs font-bold flex items-center justify-center mt-0.5">
                          {i + 1}
                        </span>
                        <div>
                          <h4 className="font-semibold text-charcoal text-sm">
                            {step.heading}
                          </h4>
                          <p className="text-gray-600 text-sm mt-1 leading-relaxed">
                            {step.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-6 pt-4 border-t border-gray-100 flex flex-wrap gap-3">
                    <Link
                      href={guide.estimatorHref}
                      className="inline-flex items-center justify-center bg-forest-800 hover:bg-forest-700 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      {guide.estimatorLabel}
                    </Link>
                    <Link
                      href={`/quote?project=${encodeURIComponent(guide.quoteProject)}`}
                      className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-forest-900 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      Get a Quote for This Project
                    </Link>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-forest-800 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold text-white uppercase tracking-wide mb-4">
            Have Questions About Your Build?
          </h2>
          <p className="text-forest-100 text-lg mb-8 leading-relaxed">
            Our Elgin yard team knows Western Red Cedar inside and out. Call{" "}
            <a
              href="tel:+15418051190"
              className="text-amber-300 font-bold underline underline-offset-4 hover:text-amber-200"
            >
              (541) 805-1190
            </a>{" "}
            or stop by 810 Inkwood St &mdash; we&apos;ll help you pick the right
            grade and profile for your project.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/quote"
              className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors shadow-md"
            >
              Request a Quote
            </Link>
            <Link
              href="/contact"
              className="border-2 border-white text-white hover:bg-white hover:text-forest-900 px-8 py-3.5 rounded-lg font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors"
            >
              Contact &amp; Directions
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
