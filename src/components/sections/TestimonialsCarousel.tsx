"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { CmsImage } from "@/components/ui/CmsImage";
import styles from "./TestimonialsSection.module.css";

type Testimonial = {
  id: string;
  quote: string;
  author: string;
  logoUrl: string;
  logoAlt: string | null;
  company: string | null;
  bgImageUrl: string;
  bgImageAlt: string | null;
};

interface TestimonialsCarouselProps {
  testimonials: Testimonial[];
}

type DragState = {
  active: boolean;
  moved: boolean;
  pointerId: number;
  startX: number;
  startScroll: number;
};

export function TestimonialsCarousel({ testimonials }: TestimonialsCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef<HTMLUListElement>(null);
  const currentIndexRef = useRef(0);
  const reducedMotion = useRef(false);
  const drag = useRef<DragState>({
    active: false,
    moved: false,
    pointerId: -1,
    startX: 0,
    startScroll: 0,
  });

  currentIndexRef.current = currentIndex;

  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const mql = window.matchMedia("(max-width: 768px)");
    setIsMobile(mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  const visibleCount = isMobile ? 1 : 3;
  const needsSliding = testimonials.length > visibleCount;
  const maxIndex = needsSliding ? testimonials.length - visibleCount : 0;

  const getSlideWidth = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    const slide = track.querySelector("li");
    return slide?.getBoundingClientRect().width ?? track.clientWidth;
  }, []);

  const scrollToIndex = useCallback(
    (index: number, behavior: ScrollBehavior = "smooth") => {
      const track = trackRef.current;
      if (!track) return;
      const slideWidth = getSlideWidth();
      if (slideWidth === 0) return;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      track.scrollTo({
        left: Math.min(index * slideWidth, maxScroll),
        behavior: reducedMotion.current ? "auto" : behavior,
      });
    },
    [getSlideWidth],
  );

  const goToIndex = useCallback(
    (index: number) => {
      setCurrentIndex(index);
      scrollToIndex(index);
    },
    [scrollToIndex],
  );

  const advance = useCallback(() => {
    const next = currentIndexRef.current >= maxIndex ? 0 : currentIndexRef.current + 1;
    goToIndex(next);
  }, [maxIndex, goToIndex]);

  useEffect(() => {
    if (!needsSliding || paused || reducedMotion.current) return;
    const id = setInterval(advance, 3000);
    return () => clearInterval(id);
  }, [needsSliding, paused, advance]);

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [currentIndex, maxIndex]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const align = () => scrollToIndex(currentIndexRef.current, "auto");
    const observer = new ResizeObserver(align);
    observer.observe(track);
    return () => observer.disconnect();
  }, [scrollToIndex]);

  const handleTrackScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const slideWidth = getSlideWidth();
    if (slideWidth === 0) return;
    const nextIndex = Math.round(track.scrollLeft / slideWidth);
    const clamped = Math.max(0, Math.min(nextIndex, maxIndex));
    if (clamped !== currentIndexRef.current) {
      setCurrentIndex(clamped);
    }
  }, [maxIndex, getSlideWidth]);

  const endDrag = (pointerId: number) => {
    const state = drag.current;
    if (!state.active || state.pointerId !== pointerId) return;

    const track = trackRef.current;
    state.active = false;
    track?.classList.remove(styles.trackIsDragging);
    if (track?.hasPointerCapture(pointerId)) {
      track.releasePointerCapture(pointerId);
    }

    if (track && state.moved) {
      const slideWidth = getSlideWidth();
      if (slideWidth > 0) {
        const index = Math.max(
          0,
          Math.min(Math.round(track.scrollLeft / slideWidth), maxIndex),
        );
        goToIndex(index);
      }
    }

    setPaused(false);
  };

  return (
    <div
      className={styles.carousel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        if (!drag.current.active) setPaused(false);
      }}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => {
        if (!drag.current.active) setPaused(false);
      }}
    >
      <ul
        ref={trackRef}
        className={`${styles.track} ${needsSliding ? styles.trackScrollable : ""}`}
        onScroll={handleTrackScroll}
        onPointerDown={(event) => {
          if (!needsSliding || event.pointerType !== "mouse" || event.button !== 0) {
            return;
          }
          const track = trackRef.current;
          if (!track) return;

          setPaused(true);
          drag.current = {
            active: true,
            moved: false,
            pointerId: event.pointerId,
            startX: event.clientX,
            startScroll: track.scrollLeft,
          };
          track.classList.add(styles.trackIsDragging);
          track.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const state = drag.current;
          if (!state.active || state.pointerId !== event.pointerId) return;
          const track = trackRef.current;
          if (!track) return;

          const dx = event.clientX - state.startX;
          if (Math.abs(dx) > 4) state.moved = true;
          track.scrollLeft = state.startScroll - dx;
        }}
        onPointerUp={(event) => endDrag(event.pointerId)}
        onPointerCancel={(event) => endDrag(event.pointerId)}
        onClickCapture={(event) => {
          if (!drag.current.moved) return;
          event.preventDefault();
          event.stopPropagation();
          drag.current.moved = false;
        }}
      >
        {testimonials.map((testimonial) => (
          <li
            key={testimonial.id}
            className={styles.slide}
            style={{ flex: `0 0 ${100 / visibleCount}%` }}
          >
            <article className={styles.card}>
              <CmsImage
                src={testimonial.bgImageUrl}
                alt={testimonial.bgImageAlt || ""}
                fill
                className={styles.cardBg}
                sizes="(max-width: 768px) 100vw, 33vw"
                loading="lazy"
                decoding="async"
                draggable={false}
                aria-hidden={testimonial.bgImageAlt ? undefined : true}
              />
              <div className={styles.cardOverlay} aria-hidden="true" />

              <div className={styles.cardContent}>
                <blockquote className={styles.quote}>
                  <p>{testimonial.quote}</p>
                  {testimonial.author ? (
                    <footer className={styles.attribution}>
                      <cite className={styles.author}>{testimonial.author}</cite>
                    </footer>
                  ) : null}
                </blockquote>

                <div className={styles.logoWrap}>
                  <CmsImage
                    src={testimonial.logoUrl}
                    alt={testimonial.logoAlt || testimonial.company || "Client logo"}
                    width={160}
                    height={64}
                    className={styles.logo}
                    sizes="(max-width: 768px) 120px, 160px"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {needsSliding ? (
        <div className={styles.dots}>
          {Array.from({ length: maxIndex + 1 }).map((_, i) => (
            <button
              key={i}
              className={`${styles.dot} ${i === currentIndex ? styles.dotActive : ""}`}
              onClick={() => goToIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
