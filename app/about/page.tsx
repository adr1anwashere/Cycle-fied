import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  CameraIcon,
  CheckIcon,
  ChevronLeftIcon,
  LockIcon,
  MapPinIcon,
} from "@/components/Icons";
import { CountUpStat } from "@/components/CountUpStat";
import { ScrollReveal } from "@/components/ScrollReveal";
import { CreamCard } from "@/components/ui";
import { OUTCOME_META } from "@/lib/outcomes";
import { RECOMMENDATIONS } from "@/lib/schema";

export const metadata: Metadata = {
  title: "About · Cyclefied",
  description:
    "Why Cyclefied exists, how it works, how well it performs, and how your photos are handled.",
};

const GITHUB_URL = "https://github.com/adr1anwashere/Cycle-fied";
const HACKATHON_URL = "https://arbiter-hacks-v1.devpost.com/";

const STEPS = [
  {
    icon: CameraIcon,
    title: "Snap a photo",
    body: "Take or upload a photo of one item.",
  },
  {
    icon: CheckIcon,
    title: "Get one answer",
    body: "AI suggests the best option, with a short reason and a backup.",
  },
  {
    icon: MapPinIcon,
    title: "Find a place",
    body: "One tap opens a nearby search for repair shops, donation centers, drop-offs, or resale.",
  },
] as const;

/** Figures from the Phase 10 evaluation recorded in NOTES.md §10. */
const STATS = [
  {
    target: 89,
    decimals: 0,
    suffix: "%",
    label: "of recognized items steered away from the trash",
  },
  {
    target: 87,
    decimals: 0,
    suffix: "%",
    label: "of answers rated reasonable",
  },
  {
    target: 1.92,
    decimals: 2,
    suffix: " s",
    label: "median time to an answer",
  },
  {
    target: 5,
    decimals: 0,
    suffix: " of 5",
    label: "testers finished a scan without help",
  },
] as const;

const LIMITS = [
  "AI can be wrong. Always check your local recycling rules, especially for batteries, aerosols, and electronics.",
  "Cyclefied doesn\u2019t know your city\u2019s rules. Its advice is general.",
  "It runs on a free AI quota, so it may be busy at peak times.",
] as const;

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[12px] font-extrabold uppercase tracking-[0.07em] text-[var(--brand)]">
        {eyebrow}
      </span>
      <h2 className="text-[20px] font-extrabold leading-[1.2] text-[var(--ink)] [text-wrap:balance] md:text-[24px]">
        {title}
      </h2>
    </div>
  );
}

function Bullet({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 text-[15px] leading-[1.5] text-[var(--ink-muted)] md:text-[16px]">
      <span
        aria-hidden="true"
        className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand)]"
      />
      <span>{children}</span>
    </li>
  );
}

/**
 * Full-bleed rolling hill transition between two About bands.
 * `-mb-px` avoids 1 px subpixel seams on high-DPI displays.
 */
function BandDivider({
  fillVar,
  curvePath,
  ridgePath,
  ridgeOpacity,
}: {
  fillVar: string;
  curvePath: string;
  ridgePath: string;
  ridgeOpacity: number;
}) {
  return (
    <svg
      viewBox="0 0 1280 72"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className="relative z-[1] -mb-px block h-[44px] w-full md:h-[68px]"
    >
      <path d={curvePath} fill={fillVar} />
      <path
        d={ridgePath}
        stroke="white"
        strokeOpacity={ridgeOpacity}
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/**
 * About page: single-column scroll story descending through Cyclefied's
 * sky gradient and four hill greens (sky -> #CDEFC8 -> #8FD6A0 -> #4FA77F -> #1F5C58).
 */
export default function AboutPage() {
  return (
    <main className="relative flex min-h-dvh w-full flex-col overflow-hidden">
      {/* Grain texture behind all bands, never on cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-[url('/textures/grain.svg')] bg-[length:200px_200px] bg-repeat opacity-[var(--grain-opacity)]"
      />

      {/* ── BAND 1: Sky gradient — Header, Title, Why Cyclefied (visible immediately above fold) ── */}
      <section className="relative flex min-h-[88dvh] flex-col justify-between bg-gradient-to-b from-[var(--sky)] via-[var(--mint)] to-[var(--mint-soft)]">
        <div className="relative z-10 mx-auto w-full max-w-[1040px] px-5 pt-6 md:px-7">
          <header className="flex min-h-[48px] items-center justify-between">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-1 pr-2 text-[16px] font-bold text-[var(--ink)]"
            >
              <ChevronLeftIcon className="h-5 w-5" />
              <span>Back</span>
            </Link>
          </header>
        </div>

        <div className="relative z-10 mx-auto my-auto flex w-full max-w-[680px] flex-col gap-6 px-5 py-8 md:px-7 md:py-12">
          <div className="home-rise-1 flex flex-col gap-1.5">
            <span className="text-[12px] font-extrabold uppercase tracking-[0.07em] text-[var(--ink-muted)] md:text-[13px]">
              About
            </span>
            <h1 className="font-display text-[30px] font-extrabold leading-[1.1] text-[var(--ink)] [text-wrap:balance] md:text-[42px]">
              Help every item find its next home
            </h1>
          </div>

          <CreamCard className="home-rise-3 flex flex-col gap-4 p-5 md:p-7">
            <SectionHeading
              eyebrow="Why Cyclefied"
              title="Decisions happen in seconds"
            />
            <p className="text-[15px] leading-[1.5] text-[var(--ink-muted)] md:text-[16px]">
              Most things end up in the bin because the decision happens in
              seconds, not because people don&rsquo;t care. Cyclefied gives you
              one clear answer at that moment, plus somewhere nearby to take it.
            </p>
            <ul
              aria-label="The five possible answers"
              className="flex flex-wrap gap-x-4 gap-y-2 border-t border-[var(--divider)] pt-4"
            >
              {RECOMMENDATIONS.map((outcome) => (
                <li
                  key={outcome}
                  className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--ink)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: OUTCOME_META[outcome].colorVar }}
                  />
                  {OUTCOME_META[outcome].label}
                </li>
              ))}
            </ul>
          </CreamCard>
        </div>

        <BandDivider
          fillVar="var(--hill-1)"
          curvePath="M0 38 C160 6 340 30 540 42 C740 54 940 14 1280 24 L1280 72 L0 72Z"
          ridgePath="M0 38 C160 6 340 30 540 42 C740 54 940 14 1280 24"
          ridgeOpacity={0.6}
        />
      </section>

      {/* ── BAND 2: 1st green (#CDEFC8) — How it works ── */}
      <section className="relative bg-[var(--hill-1)]">
        <div className="relative z-10 mx-auto w-full max-w-[680px] px-5 py-10 md:px-7 md:py-16">
          <ScrollReveal>
            <CreamCard className="flex flex-col gap-4 p-5 md:p-7">
              <SectionHeading
                eyebrow="How it works"
                title="Three steps, one answer"
              />
              <ol className="flex flex-col divide-y divide-[var(--divider)]">
                {STEPS.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <li
                      key={step.title}
                      className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface-tint)] text-[var(--brand)]"
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[15px] font-extrabold text-[var(--ink)] md:text-[16px]">
                          <span className="sr-only">Step {index + 1}: </span>
                          {step.title}
                        </span>
                        <span className="text-[14.5px] leading-[1.45] text-[var(--ink-muted)] md:text-[15px]">
                          {step.body}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </CreamCard>
          </ScrollReveal>
        </div>

        <BandDivider
          fillVar="var(--hill-2)"
          curvePath="M0 30 C200 10 380 42 600 32 C820 22 1020 44 1280 22 L1280 72 L0 72Z"
          ridgePath="M0 30 C200 10 380 42 600 32 C820 22 1020 44 1280 22"
          ridgeOpacity={0.5}
        />
      </section>

      {/* ── BAND 3: 2nd green (#8FD6A0) — How well it works ── */}
      <section className="relative bg-[var(--hill-2)]">
        <div className="relative z-10 mx-auto w-full max-w-[680px] px-5 py-10 md:px-7 md:py-16">
          <ScrollReveal>
            <CreamCard className="flex flex-col gap-4 p-5 md:p-7">
              <SectionHeading
                eyebrow="How well it works"
                title="Tested before launch"
              />
              <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                {STATS.map((stat) => (
                  <div key={stat.label} className="flex flex-col gap-1">
                    <dt className="sr-only">{stat.label}</dt>
                    <dd className="font-display text-[32px] font-extrabold leading-none text-[var(--ink)] md:text-[36px]">
                      <CountUpStat
                        target={stat.target}
                        decimals={stat.decimals}
                        suffix={stat.suffix}
                      />
                    </dd>
                    <dd className="text-[13px] font-semibold leading-[1.35] text-[var(--ink-muted)] md:text-[14px]">
                      {stat.label}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="border-t border-[var(--divider)] pt-3 text-[12px] leading-[1.4] text-[var(--ink-muted)]">
                Tested on 30 household items, including hazardous ones and
                deliberately blurry photos, plus 5 first-time users.
              </p>
            </CreamCard>
          </ScrollReveal>
        </div>

        <BandDivider
          fillVar="var(--hill-3)"
          curvePath="M0 24 C220 42 440 16 660 28 C880 40 1080 12 1280 26 L1280 72 L0 72Z"
          ridgePath="M0 24 C220 42 440 16 660 28 C880 40 1080 12 1280 26"
          ridgeOpacity={0.4}
        />
      </section>

      {/* ── BAND 4: 2nd darkest green (#4FA77F) — Privacy ── */}
      <section className="relative bg-[var(--hill-3)]">
        <div className="relative z-10 mx-auto w-full max-w-[680px] px-5 py-10 md:px-7 md:py-16">
          <ScrollReveal>
            <CreamCard className="flex flex-col gap-4 p-5 md:p-7">
              <div className="flex items-start justify-between gap-3">
                <SectionHeading
                  eyebrow="Privacy"
                  title={"Your photos aren\u2019t kept"}
                />
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface-tint)] text-[var(--brand)]"
                >
                  <LockIcon className="h-5 w-5" />
                </span>
              </div>
              <ul className="flex flex-col gap-2.5">
                <Bullet>No accounts, no tracking, no analytics.</Bullet>
                <Bullet>
                  Cyclefied doesn&rsquo;t store your photos. They&rsquo;re sent to
                  Google Gemini (free tier) for analysis, and Google may use them
                  to improve its products. Please don&rsquo;t upload faces or
                  personal information.
                </Bullet>
                <Bullet>
                  Your count and recent items are saved only on this device.
                  Clearing your browser data resets them.
                </Bullet>
              </ul>
            </CreamCard>
          </ScrollReveal>
        </div>

        <BandDivider
          fillVar="var(--forest)"
          curvePath="M0 34 C180 14 400 38 640 24 C860 12 1060 36 1280 20 L1280 72 L0 72Z"
          ridgePath="M0 34 C180 14 400 38 640 24 C860 12 1060 36 1280 20"
          ridgeOpacity={0.35}
        />
      </section>

      {/* ── BAND 5: Darkest green (#1F5C58) — What it can't do + Footer ── */}
      <section className="relative flex-1 bg-[var(--forest)]">
        <div className="relative z-10 mx-auto flex w-full max-w-[680px] flex-col gap-5 px-5 pb-14 pt-10 md:gap-6 md:px-7 md:pb-20 md:pt-16">
          <ScrollReveal>
            <CreamCard className="flex flex-col gap-4 p-5 md:p-7">
              <SectionHeading
                eyebrow="Good to know"
                title={"What it can\u2019t do"}
              />
              <ul className="flex flex-col gap-2.5">
                {LIMITS.map((limit) => (
                  <Bullet key={limit}>{limit}</Bullet>
                ))}
              </ul>
            </CreamCard>
          </ScrollReveal>

          <ScrollReveal delayMs={90}>
            <CreamCard className="flex flex-col items-start gap-2 p-5 md:flex-row md:items-center md:justify-between md:gap-4 md:px-7">
              <p className="text-[13px] font-semibold leading-[1.4] text-[var(--ink-muted)]">
                Built for{" "}
                <a
                  href={HACKATHON_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--brand)]"
                >
                  Arbiter Hacks V1
                </a>
                , Theme Track: Rethinking Waste.
              </p>
              <div className="flex items-center gap-1 text-[14px]">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center px-2 font-bold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--brand)]"
                >
                  GitHub
                </a>
                <span aria-hidden="true" className="text-[var(--ink-muted)]">
                  ·
                </span>
                <a
                  href={`${GITHUB_URL}/blob/main/LICENSE`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center px-2 font-bold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--brand)]"
                >
                  MIT License
                </a>
              </div>
            </CreamCard>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}
