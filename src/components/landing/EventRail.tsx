"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { events, type VenueEvent } from "@/data/events";

const INTRO_KEY = "celestia_intro_seen_v1";

/** The four-point star used as the venue mark throughout the app. */
function Mark({ className, stroke }: { className?: string; stroke?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke ?? "currentColor"}
      strokeWidth={1.3}
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M12 2v20M2 12h20M4.5 4.5l15 15M19.5 4.5l-15 15" />
    </svg>
  );
}

/** Title-case weekday label from an ISO date, parsed in local time. */
function eventDateLabel(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/**
 * A tinted procedural poster (data-URI SVG) so every event card has
 * distinct art without shipping image files. Swap for a real <img>
 * later by giving each event a `poster` URL.
 */
function cardArt(hue: string, seed: number): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='480' height='640' viewBox='0 0 480 640'>
    <defs>
      <radialGradient id='g' cx='50%' cy='34%' r='80%'>
        <stop offset='0%' stop-color='${hue}' stop-opacity='.55'/>
        <stop offset='45%' stop-color='${hue}' stop-opacity='.16'/>
        <stop offset='100%' stop-color='#000' stop-opacity='1'/>
      </radialGradient>
      <filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' seed='${seed}'/>
        <feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncA type='linear' slope='.06'/></feComponentTransfer></filter>
    </defs>
    <rect width='480' height='640' fill='#050505'/>
    <rect width='480' height='640' fill='url(#g)'/>
    <circle cx='240' cy='210' r='120' fill='none' stroke='${hue}' stroke-width='1.2' opacity='.35'/>
    <circle cx='240' cy='210' r='170' fill='none' stroke='${hue}' stroke-width='.8' opacity='.18'/>
    <path d='M240 90v240M120 210h240M155 125l170 170M325 125l-170 170' stroke='${hue}' stroke-width='1' opacity='.5' stroke-linecap='round'/>
    <rect width='480' height='640' filter='url(#n)' opacity='.5'/>
  </svg>`;
  return "data:image/svg+xml;base64," + btoa(svg);
}

function EventCard({ event, index }: { event: VenueEvent; index: number }) {
  return (
    <Link
      href={`/e/${event.id}`}
      aria-label={`Open bookings for ${event.name}`}
      className="group relative aspect-[3/4] w-[clamp(240px,74vw,320px)] shrink-0 snap-center overflow-hidden rounded-[34px] border-[5px] bg-[#090806] shadow-[0_18px_50px_rgba(0,0,0,0.62)] transition-transform duration-300 ease-out hover:scale-[1.02] hover:shadow-[0_18px_58px_rgba(0,0,0,0.72),0_0_30px_rgba(202,160,98,0.16)] active:scale-[0.98] md:snap-start"
      style={{ borderColor: event.accent, ["--accent" as string]: event.accent }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={cardArt(event.accent, index + 1)}
        alt=""
        className="absolute inset-0 h-full w-full object-cover saturate-[1.05] transition-transform duration-500 group-hover:scale-[1.04]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/35 to-black/90" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-5 pb-6">
        <div className="font-display text-2xl tracking-wide text-cream">{event.name}</div>
        <div className="font-body text-[12.5px] uppercase tracking-[0.14em] text-cream/70">
          {eventDateLabel(event.date)}
        </div>
        <div className="font-body text-[11.5px] tracking-[0.1em] text-smoke">{event.time}</div>
        <span className="mt-3 inline-flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 font-body text-[11.5px] font-semibold uppercase tracking-[0.14em] text-cream transition-colors group-hover:border-transparent group-hover:bg-[var(--accent)] group-hover:text-night">
          <Mark className="h-3 w-3 group-hover:!stroke-night" stroke={event.accent} />
          Book your table
        </span>
      </div>
    </Link>
  );
}

export function EventRail() {
  const [introVisible, setIntroVisible] = useState(false);
  const [introFading, setIntroFading] = useState(false);

  useEffect(() => {
    const seen = window.localStorage.getItem(INTRO_KEY) === "1";
    if (seen) return;

    setIntroVisible(true);
    document.body.classList.add("intro-lock");

    const autoClose = window.setTimeout(() => {
      dismissIntro();
    }, 2600);

    return () => {
      window.clearTimeout(autoClose);
      document.body.classList.remove("intro-lock");
    };
  }, []);

  const dismissIntro = () => {
    setIntroFading(true);
    window.localStorage.setItem(INTRO_KEY, "1");
    window.setTimeout(() => {
      setIntroVisible(false);
      setIntroFading(false);
      document.body.classList.remove("intro-lock");
    }, 650);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col overflow-y-auto overflow-x-hidden bg-[radial-gradient(120%_80%_at_50%_-10%,rgba(202,160,98,0.14),transparent_60%)]">
      {introVisible && (
        <div
          className={[
            "fixed inset-0 z-[120] overflow-hidden bg-black transition-opacity duration-700",
            introFading ? "opacity-0" : "opacity-100",
          ].join(" ")}
        >
          <video
            className="h-full w-full object-cover"
            autoPlay
            muted
            playsInline
            preload="auto"
            onCanPlay={(e) => {
              e.currentTarget.playbackRate = 1.22;
            }}
            onEnded={dismissIntro}
          >
            <source src="/celestia-intro.mp4" type="video/mp4" />
          </video>

          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.58)_0%,rgba(0,0,0,0.3)_44%,rgba(0,0,0,0.72)_100%)]" />

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/celestia-logo.png"
              alt="Celestia"
              className="w-[min(78vw,420px)] object-contain opacity-95 drop-shadow-[0_8px_22px_rgba(0,0,0,0.7)]"
            />
          </div>
        </div>
      )}

      {/* Brand */}
      <div className="flex flex-col items-center gap-2.5 px-5 pb-2 pt-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/celestia-logo.png"
          alt="Celestia at Terrace"
          className="h-16 w-auto max-w-[78vw] object-contain md:h-20"
        />
      </div>

      {/* Rail */}
      <div className="mt-6 flex flex-col pb-16">
        {/* Matterport scan */}
        <div className="order-3 mt-8 px-4 md:order-3 md:mt-6 md:px-6">
          <div className="mx-auto w-full max-w-[980px] overflow-hidden rounded-2xl border border-white/15 bg-espresso/55 shadow-[0_18px_44px_rgba(0,0,0,0.32)] backdrop-blur-sm">
            <div className="aspect-[16/9] w-full">
              <iframe
                title="Celestia Matterport Tour"
                src="https://my.matterport.com/show/?m=MoZeGsdU3Rx&play=1&qs=1&brand=0&title=0"
                className="h-full w-full border-0"
                allow="autoplay; fullscreen; xr-spatial-tracking"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                sandbox="allow-same-origin allow-scripts allow-popups allow-presentation"
              />
            </div>
          </div>
        </div>

        <div className="order-1 mt-6 px-6 pb-3.5 font-body text-xs font-medium uppercase tracking-[0.26em] text-cream/72 md:order-1 md:mt-0">
          Upcoming nights
        </div>
        <div className="order-2 flex snap-x snap-mandatory gap-[18px] overflow-x-auto px-6 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:order-2">
          {events.map((ev, i) => (
            <EventCard key={ev.id} event={ev} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
