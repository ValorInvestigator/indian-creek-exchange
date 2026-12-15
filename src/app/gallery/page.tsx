"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type GalleryTab = "all" | "yard" | "projects" | "videos";

interface GalleryPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
  category: "yard" | "projects";
}

interface YardVideoReel {
  slug: string;
  title: string;
  tag: string;
  caption: string;
  quoteProject: string;
}

const GALLERY_PHOTOS: GalleryPhoto[] = [
  // Elgin Yard & Timbers (11 photos — exact dimensions from media_manifest.json)
  {
    src: "/images/yard/ICE-10.jpg",
    alt: "Raw golden Western Red and Incense Cedar timbers stacked at Indian Creek Exchange in Elgin, Oregon",
    width: 1920,
    height: 1080,
    category: "yard",
  },
  {
    src: "/images/yard/ICE.jpg",
    alt: "Heavy cedar beams and mill-direct lumber stacks in the Elgin lumber yard",
    width: 1920,
    height: 1280,
    category: "yard",
  },
  {
    src: "/images/yard/ICE-3.jpg",
    alt: "Stacked Incense Cedar fencing panels and dog-ear pickets ready for pickup",
    width: 1920,
    height: 1440,
    category: "yard",
  },
  {
    src: "/images/yard/ICE-11.jpg",
    alt: "Sorted mill-direct cedar and pine pattern lumber racks under cover in Elgin",
    width: 1920,
    height: 1080,
    category: "yard",
  },
  {
    src: "/images/yard/ICE-12.jpg",
    alt: "Freshly milled cedar boards staged for contractor trailer loading at 810 Inkwood St",
    width: 1920,
    height: 1080,
    category: "yard",
  },
  {
    src: "/images/yard/ICE-5.jpg",
    alt: "Close-up of surfaced Western Red Cedar dimension board grain and warm tone",
    width: 1920,
    height: 1281,
    category: "yard",
  },
  {
    src: "/images/yard/ICE-4.jpg",
    alt: "Vertical cedar siding and fencing sample boards displayed in our Elgin yard",
    width: 1280,
    height: 1920,
    category: "yard",
  },
  {
    src: "/images/yard/ICE-7.jpg",
    alt: "End-grain perspective of thick structural cedar timbers and heavy beams",
    width: 1371,
    height: 1920,
    category: "yard",
  },
  {
    src: "/images/yard/ICE-8.jpg",
    alt: "Stacked cedar decking and framing bundles stocked in volume for Eastern Oregon builders",
    width: 1920,
    height: 1281,
    category: "yard",
  },
  {
    src: "/images/yard/ICE-9.jpg",
    alt: "Western Cedar posts, fence rails, and dimensional lumber lined up in the yard",
    width: 1920,
    height: 1080,
    category: "yard",
  },
  {
    src: "/images/yard/ICE-2.jpg",
    alt: "Wrapped mill-direct cedar inventory units staged for regional flatbed delivery",
    width: 1920,
    height: 1280,
    category: "yard",
  },

  // Projects & Inventory (23 photos — exact dimensions from media_manifest.json)
  {
    src: "/images/gallery/fb-01.jpg",
    alt: "Freshly unloaded cedar lumber bundles at Indian Creek Exchange in Elgin, OR",
    width: 1600,
    height: 1200,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-02.jpg",
    alt: "Surfaced cedar boards stacked cleanly for homeowner and contractor pickup",
    width: 1200,
    height: 1600,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-03.jpg",
    alt: "Mill-direct cedar fencing and decking materials pulled for an Eastern Oregon order",
    width: 1200,
    height: 1600,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-04.jpg",
    alt: "Tall yard stacks of dry cedar dimension lumber and milled siding stock",
    width: 1200,
    height: 1600,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-05.jpg",
    alt: "Wide view of stocked cedar building materials ready for Wallowa County job sites",
    width: 1600,
    height: 900,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-06.jpg",
    alt: "Heavy rough-sawn cedar timbers and posts selected for cabin construction",
    width: 1201,
    height: 1600,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-07.jpg",
    alt: "Fresh-cut Western Red and Incense Cedar lumber showing crisp heartwood color",
    width: 1600,
    height: 1201,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-08.jpg",
    alt: "Cedar privacy fence pickets and rail stock staged for loading in Elgin",
    width: 1201,
    height: 1600,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-09.jpg",
    alt: "Organized lumber yard aisles filled with mill-direct cedar and pine stock",
    width: 1201,
    height: 1600,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-10.jpg",
    alt: "Milled cedar bevel lap siding and interior tongue-and-groove paneling boards",
    width: 1201,
    height: 1600,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-11.jpg",
    alt: "Structural heavy cedar beams and pergola timbers at Indian Creek Exchange",
    width: 1600,
    height: 1201,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-12.jpg",
    alt: "Select tight knot cedar siding and trim boards inspected before delivery",
    width: 1201,
    height: 1600,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-13.jpg",
    alt: "In-stock Eastern Oregon cedar, redwood, and framing building materials",
    width: 1201,
    height: 1600,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-14.jpg",
    alt: "Display samples of milled cedar siding, paneling, and rustic wood profiles",
    width: 720,
    height: 960,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-15.jpg",
    alt: "Daily forklift and lumber yard loading operations at Indian Creek Exchange",
    width: 720,
    height: 960,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-16.jpg",
    alt: "Full-length cedar beams and 4x4 fence posts bundled for bulk contractor pickup",
    width: 1200,
    height: 1600,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-17.jpg",
    alt: "Outdoor cedar lumber yard rows in Elgin with Blue Mountains backdrop",
    width: 1600,
    height: 1200,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-18.jpg",
    alt: "High-volume mill-direct cedar inventory stocked for subdivision and ranch builds",
    width: 1600,
    height: 1200,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-19.jpg",
    alt: "Surfaced 5/4x6 and 2x6 cedar decking boards ready for summer patio builds",
    width: 1600,
    height: 1200,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-20.jpg",
    alt: "Blue stain pine and cedar specialty millwork boards in our covered rack",
    width: 1200,
    height: 1600,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-21.jpg",
    alt: "Clean grain detail on freshly milled Western Red Cedar wood products",
    width: 1200,
    height: 1600,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-22.jpg",
    alt: "Flatbed-ready timber and lumber stacks at our Elgin, Oregon supply yard",
    width: 1600,
    height: 1200,
    category: "projects",
  },
  {
    src: "/images/gallery/fb-23.jpg",
    alt: "Indian Creek Exchange cedar lumber yard overview serving Northeast Oregon",
    width: 960,
    height: 720,
    category: "projects",
  },
];

const YARD_VIDEO_REELS: YardVideoReel[] = [
  {
    slug: "1x10-cedar-bevel-siding",
    title: "1×10 Cedar Bevel / Lap Siding",
    tag: "Siding",
    caption: "Western Red Cedar 1×10 bevel lap siding milled profile and tight grain.",
    quoteProject: "Cedar Siding",
  },
  {
    slug: "1x12-board-and-batten",
    title: "1×12 Ponderosa Pine Board & Batten",
    tag: "Siding & Pine",
    caption: "Wide 1×12 Ponderosa Pine vertical board-and-batten stock in Elgin.",
    quoteProject: "Cedar Siding",
  },
  {
    slug: "1x6-incense-cedar-fencing",
    title: "1×6 Incense Cedar #3 Fencing",
    tag: "Fencing",
    caption: "Mill-direct 1×6 Incense Cedar #3 privacy fence boards stocked in volume.",
    quoteProject: "Cedar Fencing",
  },
  {
    slug: "2x4-doug-fir-framing",
    title: "2×4 Douglas Fir Framing",
    tag: "Framing",
    caption: "Kiln-dried 2×4 Douglas Fir structural wall framing studs.",
    quoteProject: "Cabin Package",
  },
  {
    slug: "2x4-cedar-fence-rails",
    title: "2×4 Incense Cedar Fence Rails",
    tag: "Fencing",
    caption: "Straight 2×4 Incense Cedar horizontal fence stringers and rails.",
    quoteProject: "Cedar Fencing",
  },
  {
    slug: "4x10-wrc-timbers",
    title: "4×10 Western Red Cedar Timbers",
    tag: "Timbers",
    caption: "Massive 4×10 Western Red Cedar structural timbers for custom builds.",
    quoteProject: "Beams & Structural",
  },
  {
    slug: "4x4-cedar-posts",
    title: "4×4 Western Cedar Posts",
    tag: "Fencing & Posts",
    caption: "Naturally rot-resistant 4×4 Western Cedar fence and pergola posts.",
    quoteProject: "Cedar Fencing",
  },
  {
    slug: "5-4-red-grandis-decking",
    title: "5/4 Red Grandis FAS Decking",
    tag: "Hardwood Decking",
    caption: "Knot-free 5/4 Red Grandis FAS S4S eased-edge hardwood decking.",
    quoteProject: "Cedar Decking",
  },
  {
    slug: "5-4x6-cedar-decking",
    title: "5/4×6 Incense Cedar #3 & Btr Decking",
    tag: "Cedar Decking",
    caption: "Surfaced 5/4×6 Incense Cedar #3 & Better outdoor deck boards.",
    quoteProject: "Cedar Decking",
  },
  {
    slug: "5-4x6-cedar-patio-knotty",
    title: "5/4×6 Architectural Knotty Patio Decking",
    tag: "Cedar Decking",
    caption: "Tight-knot 5/4×6 architectural cedar patio decking with mountain character.",
    quoteProject: "Cedar Decking",
  },
];

export default function GalleryPage() {
  const [activeTab, setActiveTab] = useState<GalleryTab>("all");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [playingVideos, setPlayingVideos] = useState<Record<string, boolean>>(
    {}
  );

  const yardCount = useMemo(
    () => GALLERY_PHOTOS.filter((p) => p.category === "yard").length,
    []
  );
  const projectsCount = useMemo(
    () => GALLERY_PHOTOS.filter((p) => p.category === "projects").length,
    []
  );

  const filteredPhotos = useMemo(() => {
    if (activeTab === "all") return GALLERY_PHOTOS;
    if (activeTab === "yard") {
      return GALLERY_PHOTOS.filter((p) => p.category === "yard");
    }
    if (activeTab === "projects") {
      return GALLERY_PHOTOS.filter((p) => p.category === "projects");
    }
    return [];
  }, [activeTab]);

  const showPhotos = activeTab !== "videos";
  const showVideos = activeTab === "all" || activeTab === "videos";

  const closeLightbox = useCallback(() => setSelectedIndex(null), []);

  const prevPhoto = useCallback(() => {
    setSelectedIndex((current) => {
      if (current === null || filteredPhotos.length === 0) return null;
      return current > 0 ? current - 1 : filteredPhotos.length - 1;
    });
  }, [filteredPhotos.length]);

  const nextPhoto = useCallback(() => {
    setSelectedIndex((current) => {
      if (current === null || filteredPhotos.length === 0) return null;
      return current < filteredPhotos.length - 1 ? current + 1 : 0;
    });
  }, [filteredPhotos.length]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prevPhoto();
      if (e.key === "ArrowRight") nextPhoto();
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedIndex, closeLightbox, prevPhoto, nextPhoto]);

  const handleTabChange = (tab: GalleryTab) => {
    setActiveTab(tab);
    setSelectedIndex(null);
  };

  const handlePlayVideo = (slug: string) => {
    setPlayingVideos((prev) => ({ ...prev, [slug]: true }));
  };

  const activePhoto =
    selectedIndex !== null ? filteredPhotos[selectedIndex] ?? null : null;

  const filterTabs: { id: GalleryTab; label: string; count: number }[] = [
    {
      id: "all",
      label: "All",
      count: GALLERY_PHOTOS.length + YARD_VIDEO_REELS.length,
    },
    { id: "yard", label: "Elgin Yard & Timbers", count: yardCount },
    { id: "projects", label: "Projects & Inventory", count: projectsCount },
    { id: "videos", label: "Yard Video Reels", count: YARD_VIDEO_REELS.length },
  ];

  return (
    <div className="bg-offwhite">
      {/* Hero */}
      <section className="bg-forest-800 py-14 lg:py-20 relative overflow-hidden">
        <Image
          src="/images/yard/aerial-yard.jpg"
          alt="Aerial view of Indian Creek Exchange cedar lumber yard in Elgin, Oregon"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <p className="text-amber-300 text-xs sm:text-sm font-bold uppercase tracking-[0.2em] mb-2">
            810 Inkwood St &bull; Elgin, Oregon
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl lg:text-6xl font-bold text-white uppercase tracking-wide">
            Photo &amp; Video Gallery
          </h1>
          <p className="mt-4 text-forest-100 text-lg max-w-2xl leading-relaxed">
            Real cedar lumber, heavy timbers, fencing, decking, bevel lap
            siding, and customer builds &mdash; photographed and filmed straight
            from our yard in Elgin, Oregon. Click any photo to view full size.
          </p>
        </div>
      </section>

      {/* Category Filter Tabs */}
      <section
        aria-label="Gallery category filters"
        className="bg-white border-b border-gray-200 sticky top-[72px] sm:top-[104px] z-30 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-4 py-3.5">
          <div
            role="tablist"
            aria-label="Filter gallery by category"
            className="flex flex-wrap items-center gap-2"
          >
            {filterTabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleTabChange(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-forest-800 text-white shadow-sm"
                      : "bg-offwhite text-charcoal hover:bg-forest-50 hover:text-forest-800 border border-gray-200"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${
                      isSelected
                        ? "bg-amber-500 text-forest-900"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Masonry Photo Grid */}
      {showPhotos && (
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-baseline justify-between mb-6">
              <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-charcoal uppercase tracking-wide">
                {activeTab === "yard"
                  ? "Elgin Yard & Timbers"
                  : activeTab === "projects"
                  ? "Projects & Inventory"
                  : "Yard & Inventory Photos"}
              </h2>
              <span className="text-sm text-gray-600 font-medium">
                {filteredPhotos.length} photos
              </span>
            </div>

            <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
              {filteredPhotos.map((img, i) => (
                <div key={img.src} className="break-inside-avoid">
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(i)}
                    aria-label={`Open full-size photo ${i + 1} of ${filteredPhotos.length}: ${img.alt}`}
                    className="relative block w-full overflow-hidden rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 group cursor-zoom-in bg-forest-900 text-left"
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      width={img.width}
                      height={img.height}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="w-full h-auto block object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-forest-900/0 group-hover:bg-forest-900/25 transition-colors duration-300 hidden group-hover:flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-forest-900/80 text-white flex items-center justify-center shadow-lg">
                        <svg
                          className="w-6 h-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6"
                          />
                        </svg>
                      </span>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Yard Video Reels Section */}
      {showVideos && (
        <section
          id="yard-video-reels"
          className={`py-12 sm:py-16 ${
            showPhotos ? "bg-white border-t border-gray-200" : "bg-offwhite"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3 mb-8">
              <div>
                <p className="text-amber-700 font-bold text-xs uppercase tracking-[0.2em] mb-1">
                  Tap Any Reel to Inspect Live Yard Stock
                </p>
                <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-charcoal uppercase tracking-wide">
                  Yard Video Reels
                </h2>
              </div>
              <span className="text-sm text-gray-600 font-medium">
                {YARD_VIDEO_REELS.length} H.264 clips
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
              {YARD_VIDEO_REELS.map((video) => {
                const isPlaying = Boolean(playingVideos[video.slug]);
                return (
                  <article
                    key={video.slug}
                    className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 flex flex-col"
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
                          aria-label={`Play yard video reel: ${video.title}`}
                          className="relative w-full h-full block group cursor-pointer text-left"
                        >
                          <Image
                            src={`/videos/${video.slug}-poster.jpg`}
                            alt={`${video.title} yard video thumbnail`}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 20vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-900/15 to-transparent" />
                          <span className="absolute top-3 left-3 bg-forest-900/85 text-amber-300 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                            {video.tag}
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
                            Play Yard Clip
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="p-4 flex flex-col flex-grow">
                      <h3 className="font-[family-name:var(--font-heading)] text-base font-bold text-charcoal uppercase leading-snug">
                        {video.title}
                      </h3>
                      <p className="text-gray-600 text-xs mt-1.5 leading-relaxed flex-grow">
                        {video.caption}
                      </p>
                      <Link
                        href={`/quote?project=${encodeURIComponent(
                          video.quoteProject
                        )}`}
                        className="mt-3.5 block w-full text-center bg-amber-500 hover:bg-amber-400 text-forest-900 py-2 px-3 rounded-lg font-[family-name:var(--font-heading)] font-bold text-xs uppercase tracking-wider transition-colors"
                      >
                        Request Quote
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-16 bg-forest-700 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-white uppercase tracking-wide mb-4">
            Like What You See?
          </h2>
          <p className="text-forest-100 text-lg mb-8">
            Visit our yard at{" "}
            <strong className="text-white">
              810 Inkwood St, Elgin, OR 97827
            </strong>{" "}
            (Mon&ndash;Fri 8:00 AM &ndash; 5:00 PM, Sat 9:00 AM &ndash; 2:00
            PM), call{" "}
            <a
              href="tel:+15418051190"
              className="text-amber-300 font-bold hover:underline"
            >
              (541) 805-1190
            </a>
            , or request a free quote online.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/quote"
              className="bg-amber-500 hover:bg-amber-400 text-forest-900 px-8 py-3.5 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors shadow-md"
            >
              Request a Quote
            </Link>
            <Link
              href="/contact"
              className="border-2 border-white/75 hover:bg-white hover:text-forest-900 text-white px-8 py-3.5 rounded font-[family-name:var(--font-heading)] font-bold tracking-wider uppercase transition-colors"
            >
              Directions &amp; Hours
            </Link>
          </div>
        </div>
      </section>

      {/* Accessible Photo Lightbox */}
      {activePhoto && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo lightbox viewer"
          className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4"
          onClick={closeLightbox}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/25 text-white rounded-full z-10 p-2.5 transition-colors cursor-pointer"
            aria-label="Close lightbox"
          >
            <svg
              className="w-7 h-7"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          {/* Previous button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prevPhoto();
            }}
            className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/25 text-white rounded-full z-10 p-2.5 transition-colors cursor-pointer"
            aria-label="Previous photo"
          >
            <svg
              className="w-8 h-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          {/* Enlarged Image */}
          <div
            className="relative max-w-5xl h-[74vh] sm:h-[80vh] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activePhoto.src}
              alt={activePhoto.alt}
              fill
              className="object-contain"
              sizes="92vw"
              priority
            />
          </div>

          {/* Next button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              nextPhoto();
            }}
            className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/25 text-white rounded-full z-10 p-2.5 transition-colors cursor-pointer"
            aria-label="Next photo"
          >
            <svg
              className="w-8 h-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>

          {/* Counter & Caption */}
          <div
            className="mt-4 text-center max-w-3xl px-4 space-y-1"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-white/95 text-sm">{activePhoto.alt}</p>
            <p className="text-amber-300 text-xs font-mono font-bold tracking-wider">
              {selectedIndex + 1} / {filteredPhotos.length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
