"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { site } from "@/lib/site";

/**
 * The landing page is one long horizontal track of panels.
 * Vertical wheel + touch events are translated into horizontal scroll,
 * and individual panels parallax and stagger in as they enter the viewport.
 */
export function LandingTrack() {
  const trackRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartScroll = useRef(0);
  const [dragging, setDragging] = useState(false);

  const isInteractiveTarget = (target: EventTarget | null) => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(
      target.closest("a, button, input, textarea, select, label, svg, path")
    );
  };

  const onWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    if (Math.abs(event.deltaY) >= Math.abs(event.deltaX)) {
      el.scrollLeft += event.deltaY;
      event.preventDefault();
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || isInteractiveTarget(event.target)) return;

    const amount = Math.max(320, Math.round(el.clientWidth * 0.85));
    const directions: Record<string, number> = {
      ArrowRight: 1,
      PageDown: 1,
      ArrowLeft: -1,
      PageUp: -1,
    };
    const direction = directions[event.key];
    if (direction) {
      el.scrollBy({ left: direction * amount, behavior: "smooth" });
      event.preventDefault();
    } else if (event.key === "Home") {
      el.scrollTo({ left: 0, behavior: "smooth" });
      event.preventDefault();
    } else if (event.key === "End") {
      el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
      event.preventDefault();
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    if (event.pointerType !== "mouse" && event.pointerType !== "touch") return;
    if (isInteractiveTarget(event.target)) return;
    isDragging.current = true;
    dragStartX.current = event.clientX;
    dragStartScroll.current = el.scrollLeft;
    setDragging(true);
    el.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || !isDragging.current) return;
    const delta = event.clientX - dragStartX.current;
    el.scrollLeft = dragStartScroll.current - delta;
    event.preventDefault();
  };

  const stopDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || !isDragging.current) return;
    isDragging.current = false;
    setDragging(false);
    el.releasePointerCapture?.(event.pointerId);
  };

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const onPointerCancel = (event: PointerEvent) => {
      if (!isDragging.current) return;
      isDragging.current = false;
      setDragging(false);
    };
    el.addEventListener("pointercancel", onPointerCancel);
    return () => {
      el.removeEventListener("pointercancel", onPointerCancel);
    };
  }, []);

  /* horizontal parallax tied to scroll position */
  const { scrollXProgress } = useScroll({ container: trackRef });
  const bgShift = useTransform(scrollXProgress, [0, 1], ["0%", "-12%"]);

  return (
    <div
      ref={trackRef}
      className={`h-track relative ${dragging ? "dragging" : ""}`}
      role="region"
      aria-label="landing"
      tabIndex={0}
      onWheel={onWheel}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
    >
      <motion.div
        className="absolute inset-y-0 left-0 right-0 -z-10"
        style={{ x: bgShift, background: "radial-gradient(circle at 30% 50%, rgba(176,88,56,0.08), transparent 60%)" }}
        aria-hidden="true"
      />

      {/* panel 1 — hero */}
      <Panel className="w-[100vw]">
        <Hero />
      </Panel>

      {/* panel 2 — about */}
      <Panel id="about" className="w-[100vw]">
        <AboutPanel />
      </Panel>

      {/* panel 3 — features */}
      <Panel className="w-[100vw]">
        <FeaturesPanel />
      </Panel>

      {/* panel 4 — faq */}
      <Panel className="w-[100vw]">
        <FaqPanel />
      </Panel>

      {/* panel 5 — case studies */}
      <Panel className="w-[100vw]">
        <CasesPanel />
      </Panel>

      {/* panel 6 — reviews */}
      <Panel className="w-[100vw]">
        <ReviewsPanel />
      </Panel>

      {/* panel 7 — cta */}
      <Panel className="w-[100vw]">
        <CtaPanel />
      </Panel>
    </div>
  );
}

function Panel({
  children,
  className = "",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={`h-panel relative flex items-center justify-center px-8 md:px-20 ${className}`}
    >
      <div className="w-full max-w-3xl">{children}</div>
    </section>
  );
}

function Hero() {
  return (
    <div>
      <p className="caps opacity-60 mb-6">a quiet space</p>
      <h1 className="text-6xl md:text-8xl font-light leading-[0.95] text-balance">
        for the things
        <br />
        you have
        <span className="italic text-rust"> not yet lived.</span>
      </h1>
      <p className="mt-10 max-w-md text-lg opacity-70 text-pretty">
        unlived is a private home for your bucket lists — minimal, matte, and made for one.
      </p>
      <div className="mt-12 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <Link href="/login?mode=signup" className="btn btn-solid">
          start your first list
        </Link>
        <div className="flex flex-wrap gap-3">
          <Link href="#about" className="btn btn-ghost link-underline">
            why
          </Link>
          <Link href="/case-studies" className="btn btn-ghost link-underline">
            case studies
          </Link>
          <Link href="/faqs" className="btn btn-ghost link-underline">
            faqs
          </Link>
        </div>
      </div>
      <p className="absolute bottom-6 left-1/2 -translate-x-1/2 caps opacity-40">
        scroll →
      </p>
    </div>
  );
}

function AboutPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ amount: 0.4 }}
      transition={{ duration: 0.6 }}
    >
      <p className="caps opacity-60 mb-6">why</p>
      <h2 className="text-5xl md:text-6xl font-light leading-tight text-balance">
        most bucket lists get buried.
        <br />
        <span className="text-rust italic">yours shouldn't.</span>
      </h2>
      <p className="mt-10 max-w-xl opacity-70 text-lg leading-relaxed">
        the apps that exist treat your goals like a feed. unlived treats them like a notebook — quiet, yours, and meant to be opened slowly. pick a palette. cross things off. come back when you're ready.
      </p>
      <p className="mt-8 max-w-xl opacity-60 leading-relaxed">
        no streaks, no followers, no ads, no notifications asking if you're "still working on it." the items you've already done stay visible — they're the whole point.
      </p>
    </motion.div>
  );
}

function FeaturesPanel() {
  const items = [
    { k: "private", v: "your lists belong to you — never shared, never public." },
    { k: "matte palette", v: "six quiet themes. pick what feels right." },
    { k: "horizontal", v: "your list is a journey — the page should move like one." },
    { k: "custom tick", v: "crossing something off should feel like a small reward." },
  ];
  return (
    <div>
      <p className="caps opacity-60 mb-6">what it does</p>
      <h2 className="text-4xl md:text-5xl font-light mb-12 text-balance">
        four small ideas, taken seriously.
      </h2>
      <ul className="space-y-6">
        {items.map((it, i) => (
          <motion.li
            key={it.k}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ amount: 0.5 }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="grid grid-cols-[140px_1fr] gap-6 items-baseline border-b border-ink/10 pb-6"
          >
            <span className="caps opacity-60">{it.k}</span>
            <span className="text-lg opacity-80">{it.v}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function FaqPanel() {
  return (
    <div className="w-full max-h-[82vh] overflow-hidden">
      <p className="caps opacity-60 mb-4">questions</p>
      <h2 className="text-3xl md:text-4xl font-light mb-6 text-balance">
        five answers, before you sign up.
      </h2>
      <dl className="space-y-4 md:space-y-5">
        {site.faqs.map((f) => (
          <div
            key={f.q}
            className="grid gap-2 md:grid-cols-[minmax(10rem,0.9fr)_minmax(0,1.8fr)] md:gap-6 border-b border-ink/10 pb-4"
          >
            <dt className="text-sm md:text-base opacity-80 leading-snug">{f.q}</dt>
            <dd className="text-sm md:text-[0.95rem] opacity-70 leading-relaxed">{f.a}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function CasesPanel() {
  return (
    <div>
      <p className="caps opacity-60 mb-6">in their own words</p>
      <h2 className="text-4xl md:text-5xl font-light mb-12 text-balance">
        how people actually use it.
      </h2>
      <div className="grid md:grid-cols-2 gap-8">
        {site.caseStudies.map((c) => (
          <Link
            key={c.slug}
            href={`/case-studies/${c.slug}`}
            className="block group border border-ink/15 p-8 hover:border-ink/40 transition"
          >
            <h3 className="text-2xl font-light text-balance mb-3 group-hover:italic transition">
              {c.title}
            </h3>
            <p className="opacity-70 leading-relaxed">{c.summary}</p>
            <span className="caps opacity-50 mt-6 inline-block">read →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function ReviewsPanel() {
  return (
    <div>
      <p className="caps opacity-60 mb-6">reviews</p>
      <h2 className="text-4xl md:text-5xl font-light mb-12 text-balance">
        kind things, said plainly.
      </h2>
      <div className="grid md:grid-cols-3 gap-8">
        {site.reviews.map((r, i) => (
          <motion.figure
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.4 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="border border-ink/10 p-6"
          >
            <blockquote className="opacity-80 leading-relaxed">"{r.body}"</blockquote>
            <figcaption className="mt-6 caps opacity-50">
              — {r.name}, {r.role}
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </div>
  );
}

function CtaPanel() {
  return (
    <div>
      <p className="caps opacity-60 mb-6">begin</p>
      <h2 className="text-5xl md:text-7xl font-light leading-tight text-balance">
        one account.
        <br />
        one notebook.
        <br />
        <span className="text-rust italic">your whole life</span> in a quiet list.
      </h2>
      <div className="mt-12 flex gap-4 items-center">
        <Link href="/login?mode=signup" className="btn btn-solid">
          start your first list
        </Link>
        <Link href="/login" className="btn btn-ghost link-underline">
          i have an account
        </Link>
      </div>
      <p className="mt-12 text-xs opacity-50 max-w-md">
        {site.support.responsePromise}
      </p>
    </div>
  );
}
