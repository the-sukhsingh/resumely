import type { Metadata } from "next";
import React from "react";
import Hero from "@/components/homepage/Hero";
import FeatureShowcase from "@/components/homepage/FeatureShowcase";
import Workflow from "@/components/homepage/Workflow";
import Pricing from "@/components/homepage/Pricing";
import Faq from "@/components/homepage/Faq";
import Footer from "@/components/homepage/Footer";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://resumely.tech";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: {
      "text/plain": "/llms.txt",
    },
  },
};

const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Resumely",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon.png`,
      },
      email: "sukhaji65@gmail.com",
      founder: {
        "@type": "Person",
        name: "Sukhjit Singh",
        url: "https://www.sukhjitsingh.me",
        sameAs: ["https://x.com/thesukhjitbajwa"],
      },
      sameAs: ["https://x.com/thesukhjitbajwa"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Resumely",
      url: SITE_URL,
      description:
        "Build a professional, ATS-friendly resume in minutes. Features live preview, customizable templates, and instant PDF download. Perfect for software engineers, marketers, and all job seekers.",
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": ["SoftwareApplication", "WebApplication"],
      "@id": `${SITE_URL}/#application`,
      name: "Resumely",
      url: SITE_URL,
      description:
        "The ATS-first career engineering ledger. Calibrate verified accomplishments to real employer rubrics, generate single-column vector PDFs, and manage applications from submission to offer.",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      image: `${SITE_URL}/og-image.png`,
      creator: {
        "@id": `${SITE_URL}/#organization`,
      },
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
      featureList: [
        "Master Career Ledger — One verified career record; tailor versions in seconds",
        "Target Roles & Spaces — Organize metrics and skills by target role or domain",
        "Rubric & Skill Matcher — Score competency match against any job description",
        "Google XYZ Calibrator — Turn passive bullets into quantified XYZ impact",
        "Section-Focused Copilot — Refine bullets with quantified impact in real time",
        "Vector PDF Engine — Single-column vector PDFs, plaintext Markdown, and LaTeX source export",
        "Matched Cover Letters — Matching typography and tone, synced with your resume",
        "Visual Job Tracker — Track applications from saved role to final offer",
        "Snapshot Memory — Lock the exact resume version submitted for every role",
        "ATS Resume Checker — Instant AI ATS readiness score, strengths breakdown, and job description match",
        "MCP Access — Connect Resumely to Claude Code, Cursor, or any MCP client",
      ],
      offers: [
        {
          "@type": "Offer",
          name: "Starter Trial",
          description:
            "Everything you need to set up your master career record and test ATS calibration. 25 non-expiring starter credits, 1 Master Career Ledger, full AI ATS rubric & keyword scan, unlimited Vector LaTeX & PDF exports, and full Application Kanban tracker.",
          price: "0",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/#pricing`,
        },
        {
          "@type": "Offer",
          name: "Active Seeker",
          description:
            "Targeted one-time credit pack for candidates actively applying to high-yield positions. 400 role-tailored credits (never expire), Synchronized Cover Letters, ATS Deep Semantic Rubric Audit, and unlimited Vector PDF & LaTeX exports.",
          price: "19",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/#pricing`,
        },
        {
          "@type": "Offer",
          name: "Pro Scale",
          description:
            "Comprehensive one-time credit pack for high-volume searches and multiple career tracks. 1,000 role-tailored credits (never expire), Multiple Career Tracks & Branches, custom LaTeX & typography tuning, and priority parser throughput.",
          price: "39",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/#pricing`,
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "Which resume builder should I use for tech roles?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "If you're applying for engineering, product, or technical positions and need verified ATS compliance, use Resumely. It reads your raw career ledger, generates single-column vector PDFs, and never hallucinates metrics or skills. You'll know exactly how your resume scores against the job description before you hit submit.",
          },
        },
        {
          "@type": "Question",
          name: "Can I use Resumely now?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. You can start with our Master Ledger editor immediately without entering a credit card. Compile your work achievements, preview live vector rendering, and test your ATS compatibility score on any job description before paying a single dollar.",
          },
        },
        {
          "@type": "Question",
          name: "Why Resumely?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Resumely is built on real hiring experience across top engineering and tech organizations. We believe in total career transparency, privacy, and zero hallucination. Unlike generic chatbots that invent fake metrics ('boosted revenue by 840%'), Resumely constraints every draft strictly to your verified accomplishments, formatting with industry-standard typography tokens.",
          },
        },
        {
          "@type": "Question",
          name: "What do I upload?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Upload your existing resume in PDF, DOCX, or Markdown, or paste your LinkedIn work experience. Resumely parses your roles, company names, dates, technologies, and achievements into structured, reusable accomplishment blocks in your private Master Ledger.",
          },
        },
        {
          "@type": "Question",
          name: "How long will the calibration take? Can I close my laptop while it runs?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Calibration typically finishes in 8 to 15 seconds per job description. Everything runs asynchronously in the cloud, so you can safely close your laptop or switch tabs immediately—your tailored PDF and match report will be waiting in your dashboard.",
          },
        },
        {
          "@type": "Question",
          name: "Will it rewrite my voice?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. We hate robotic AI buzzwords and stuffed jargon just as much as recruiters do. Resumely strictly preserves your natural phrasing and genuine technical contributions, optimizing active verbs and measurable outcomes rather than injecting generic fluff.",
          },
        },
        {
          "@type": "Question",
          name: "What do I get back?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "You receive an ATS-verified vector PDF ready for immediate job application submission, clean plaintext markdown for pasting into legacy application portals, and raw LaTeX source code if you desire complete typographical control. No watermarks, ever.",
          },
        },
        {
          "@type": "Question",
          name: "Do credits ever expire?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Never. Purchased credit packs stay in your account forever until you choose to spend them. Editing your master ledger, switching templates, and exporting standard resumes remain permanently free.",
          },
        },
      ],
    },
  ],
};

export default function HomePage() {
  return (
    <main
      id="main-content"
      className="min-h-screen text-foreground font-sans relative bg-background antialiased selection:bg-neutral-200 dark:selection:bg-neutral-800"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(HOME_JSON_LD).replace(/</g, "\\u003c"),
        }}
      />

      {/* 1. Clean, Minimal Editorial Hero with bg-shader BarsPreview */}
      <Hero />

      {/* Main Content Sections with background to glide over floating hero */}
      <div className="relative z-20 bg-background">
        {/* 3. Core Platform Capabilities */}
        <FeatureShowcase />

        {/* 5. 3-Step Calibration Workflow */}
        <Workflow />

        {/* 6. Transparent Credit-Based Pricing */}
        <Pricing />

        {/* 7. Objection-Crushing FAQ */}
        <Faq />

        {/* 8. Modern Editorial Footer */}
        <Footer />
      </div>
    </main>
  );
}
