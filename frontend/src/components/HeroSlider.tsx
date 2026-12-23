import { useState, useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { flushSync } from "react-dom";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { fetchPublicHeroSlides } from "@/lib/publicApi";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import type { HeroSlide } from "@/types";
import { optimizedImage, optimizedSrcSet, imgFallback } from "@/lib/image";
import { hideSiteLoader } from "@/lib/siteLoader";

const FOCAL_POSITIONS: Record<string, string> = {
  "DtANYZmGmYiDKSdD5pLa": "center 75%",
  "ThI6YxUu5gACcVtEunNA": "center 75%",
  "hIyN0IbnhWN4qti9535q": "center 70%",
};

const getFocalPosition = (slide: HeroSlide | null) => {
  if (!slide) return "bottom";
  if (slide.alt_text) {
    const match = slide.alt_text.match(/\[focal:\s*([^\]]+)\]/);
    if (match && match[1]) return match[1].trim();
  }
  if (slide.id && FOCAL_POSITIONS[slide.id]) return FOCAL_POSITIONS[slide.id];
  return "bottom";
};

const AUTO_MS = 2000; // each photo stays this long
const FADE_MS = 700; // must stay well below AUTO_MS
const SETTLE_MS = 260; // photo gliding into place after the finger lifts

/** The neighbouring photo being pulled in by the finger. side: 1 = from the right, -1 = from the left. */
type Peek = { index: number; side: 1 | -1 };

const HeroSlider = () => {
  const { getSetting } = useSiteSettings();
  const siteName = getSetting("site_name");
  const [current, setCurrent] = useState(0);
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [outgoing, setOutgoing] = useState<number | null>(null);
  const [ready, setReady] = useState<Record<string, boolean>>({});
  const [fade, setFade] = useState(true);
  const [touching, setTouching] = useState(false);
  const [peek, setPeek] = useState<Peek | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; time: number; dx: number } | null>(null);
  const settleTimer = useRef<number>();

  useEffect(() => {
    fetchPublicHeroSlides()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) setSlides(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // No slides to wait for: show the page. Otherwise the first photo's onLoad does it.
  useEffect(() => {
    if (!loading && slides.length === 0) hideSiteLoader();
  }, [loading, slides.length]);

  const count = slides.length;
  const wrap = (i: number) => (i + count) % count;

  const goTo = (index: number) => {
    if (index === current || drag.current || settleTimer.current) return;
    setFade(true);
    setOutgoing(current);
    setCurrent(index);
  };
  const prev = () => goTo(wrap(current - 1));
  const next = () => goTo(wrap(current + 1));

  // Change photo by itself. The wait restarts after every change or swipe, and
  // holds while a finger is on the photo or the next photo is still downloading.
  const nextReady = count > 1 && !!ready[slides[(current + 1) % count].id];
  useEffect(() => {
    if (!nextReady || touching || !ready[slides[current].id]) return;
    const timer = setTimeout(() => {
      setFade(true);
      setOutgoing(current);
      setCurrent((current + 1) % count);
    }, AUTO_MS);
    return () => clearTimeout(timer);
  }, [current, count, nextReady, touching, ready, slides]);

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  // The track is moved directly (not through state) so it keeps up with the finger.
  const moveTrack = (transform: string, animate = false) => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transition = animate ? `transform ${SETTLE_MS}ms ease-out` : "none";
    track.style.transform = transform;
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (count < 2 || e.pointerType !== "touch" || drag.current || settleTimer.current) return;
    drag.current = { id: e.pointerId, x: e.clientX, time: e.timeStamp, dx: 0 };
    setTouching(true);
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.x;
    if (!peek && Math.abs(d.dx) < 6) return; // a tap, not a swipe
    const side = d.dx < 0 ? 1 : -1;
    if (peek?.side !== side) {
      setFade(false);
      // Render now: a fast flick can lift the finger before React would get to it.
      flushSync(() => setPeek({ index: wrap(current + side), side }));
    }
    moveTrack(`translateX(${d.dx}px)`);
  };

  const endDrag = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!peek) {
      setTouching(false);
      return;
    }
    const width = trackRef.current?.offsetWidth ?? 1;
    const distance = Math.abs(d.dx);
    const quickFlick = distance > 30 && distance / Math.max(e.timeStamp - d.time, 1) > 0.3;
    // "pointercancel" means the browser took over (page scroll or pinch zoom).
    const change = e.type === "pointerup" && (quickFlick || distance > width * 0.25);

    moveTrack(change ? `translateX(${-peek.side * 100}%)` : "translateX(0)", true);
    settleTimer.current = window.setTimeout(() => {
      settleTimer.current = undefined;
      // Swap photos and put the track back in the same frame, so nothing flickers.
      flushSync(() => {
        if (change) {
          setOutgoing(null);
          setCurrent(peek.index);
        }
        setPeek(null);
        setTouching(false);
      });
      moveTrack("none");
    }, SETTLE_MS);
  };

  // Download the first photo on its own, then the ones either side of it.
  const shouldLoad = (i: number) =>
    i === current ||
    i === outgoing ||
    ready[slides[i].id] ||
    (ready[slides[current].id] && (i === wrap(current + 1) || i === wrap(current - 1)));

  if (loading) {
    return (
      <section className="relative h-[60vh] md:h-[100vh] bg-[hsl(220,30%,12%)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-white/50 animate-spin" />
      </section>
    );
  }

  if (slides.length === 0) {
    return (
      <section className="relative h-[60vh] md:h-[100vh] bg-[hsl(220,30%,12%)] flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-display text-5xl md:text-7xl text-white/80 tracking-wide mb-4">{siteName}</h1>
          <div className="w-24 h-px bg-white/30 mx-auto my-6" />
          <p className="font-body text-sm text-white/50 tracking-[0.3em] uppercase">Add hero slides from the admin panel</p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="relative h-[60vh] md:h-[100vh] overflow-hidden bg-[hsl(220,30%,12%)]"
      style={{ touchAction: "pan-y pinch-zoom" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div ref={trackRef} className="absolute inset-0">
        {slides.map((slide, i) => {
          if (!shouldLoad(i)) return null;
          const isPeek = peek?.index === i;
          const visible = i === current || isPeek;
          return (
            <div
              key={slide.id}
              className="absolute inset-0"
              aria-hidden={i !== current}
              style={{
                opacity: visible ? 1 : 0,
                transform: isPeek ? `translateX(${peek.side * 100}%)` : undefined,
                transition: fade ? `opacity ${FADE_MS}ms ease-in-out` : "none",
              }}
            >
              <img
                src={optimizedImage(slide.image_url, 1920)}
                srcSet={optimizedSrcSet(slide.image_url, [828, 1080, 1920])}
                sizes="100vw"
                onLoad={() => {
                  hideSiteLoader();
                  setReady((r) => ({ ...r, [slide.id]: true }));
                }}
                onError={(e) => {
                  // The original photo failed too: don't keep the page hidden or the slider stuck for it.
                  if (e.currentTarget.dataset.fallback) {
                    hideSiteLoader();
                    setReady((r) => ({ ...r, [slide.id]: true }));
                  }
                  imgFallback(slide.image_url)(e);
                }}
                alt={slide.alt_text || "Hero slide"}
                className="w-full h-full object-cover origin-center select-none"
                draggable={false}
                width={1920}
                height={1080}
                fetchPriority={i === current ? "high" : "auto"}
                style={{
                  animation:
                    i === current || i === outgoing
                      ? "luxury-zoom 8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards"
                      : undefined,
                  objectPosition: getFocalPosition(slide),
                }}
              />
              <div className="absolute inset-0 bg-hero-overlay/30" />
            </div>
          );
        })}
      </div>

      {slides.length > 1 && (
        <>
          <motion.button
            onClick={prev}
            className="absolute left-4 inset-y-0 my-auto h-10 z-10 text-primary-foreground/70 hover:text-primary-foreground transition-colors"
            aria-label="Previous slide"
            whileHover={{ x: -4, scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ChevronLeft size={40} />
          </motion.button>
          <motion.button
            onClick={next}
            className="absolute right-4 inset-y-0 my-auto h-10 z-10 text-primary-foreground/70 hover:text-primary-foreground transition-colors"
            aria-label="Next slide"
            whileHover={{ x: 4, scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ChevronRight size={40} />
          </motion.button>
        </>
      )}

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-20">
        {slides.map((_: HeroSlide, i: number) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className="relative h-2 transition-all"
            style={{ width: i === current ? 24 : 8 }}
            aria-label={`Slide ${i + 1}`}
          >
            <span className={`block w-full h-full rounded-full ${i === current ? "bg-primary-foreground" : "bg-primary-foreground/50"}`} />
            {i === current && (
              <motion.span
                layoutId="slider-dot"
                className="absolute inset-0 rounded-full bg-primary-foreground"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
          </button>
        ))}
      </div>
    </section>
  );
};

export default HeroSlider;
