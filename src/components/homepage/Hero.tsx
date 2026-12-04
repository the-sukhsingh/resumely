"use client";

import React from "react";
import Link from "@/components/navigation/Link";
import { ChevronRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { signIn } from "@/lib/auth-client";
import { BarsPreview } from "@/components/custom/bg-shader";
import ColoredButton from "@/components/custom/colored-button";
import HeroHeadline from "./HeroHeadline";

export default function Hero() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="relative w-full h-[120vh]">
      <div className="sticky top-0 h-dvh w-full flex items-center justify-center overflow-hidden">
        <section
          id="hero"
          className="relative isolate w-full h-full flex items-center justify-center pt-24 sm:pt-28 md:pt-32 pb-20 sm:pb-28 overflow-hidden bg-background border border-border/40"
        >
          {/* Background architectural bars */}
          <div aria-hidden="true" className="absolute inset-0 z-0 h-full w-full overflow-hidden pointer-events-none opacity-35 dark:opacity-25">
            <BarsPreview decreaseFromLeft={false} />
          </div>

          {/* Subtle Noise Texture for Physical Screen Tangibility */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 noise opacity-15 dark:opacity-10" />

          {/* Hero Content Container - Centered Editorial Layout */}
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center flex flex-col items-center justify-center">
            
            {/* Typographic Group */}
            <div className="space-y-5 sm:space-y-6">
              {/* Main Headline */}
              <HeroHeadline />

              {/* Subheadline */}
              <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-400 font-normal leading-relaxed max-w-2xl mx-auto">
                From ATS keyword calibration to role-tailored bullet points, build an application pipeline that spends less time in review and more time landing interviews.
              </p>
            </div>

            {/* Resume actions */}
            <div className="mt-8 flex flex-col items-center justify-center gap-3 min-[400px]:flex-row sm:mt-10">
              <ColoredButton
                asChild
                color="neutral"
                className="h-11 rounded-full px-5 text-sm"
              >
                <Link href="/ats">Check your resume</Link>
              </ColoredButton>
              {isAuthenticated ? (
                <ColoredButton
                  asChild
                  color="blue"
                  className="h-11 rounded-full px-5 text-sm"
                >
                  <Link href="/resume" className="inline-flex items-center gap-2">
                    <span>Open your resumes</span>
                    <ChevronRight aria-hidden="true" className="w-4 h-4 stroke-[2.2] transition-transform duration-150 group-hover/colored-button:translate-x-0.5" />
                  </Link>
                </ColoredButton>
              ) : (
                <ColoredButton
                  type="button"
                  color="blue"
                  onClick={() => signIn("google")}
                  data-home-signin
                  className="h-11 rounded-full px-5 text-sm"
                >
                  <span>Build your resume</span>
                </ColoredButton>
              )}
            </div>

            <button type="button" data-motion-toggle aria-pressed="false" className="mt-5 inline-flex min-h-8 items-center gap-1.5 rounded-full px-2 text-xs text-neutral-600 dark:text-neutral-400 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default">
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M3 2h2v8H3zm4 0h2v8H7z" /></svg>
              <span data-motion-label>Pause animations</span>
            </button>

          </div>
        </section>
      </div>
    </div>
  );
}
