import React from "react";
import Hero from "@/components/homepage/Hero";
import FeatureShowcase from "@/components/homepage/FeatureShowcase";
import Workflow from "@/components/homepage/Workflow";
import Pricing from "@/components/homepage/Pricing";
import Faq from "@/components/homepage/Faq";
import Footer from "@/components/homepage/Footer";
import LandingMotion from '@/components/homepage/LandingMotion';
import { productFaqs } from '@/content/product-faqs';
import { SITE_URL } from '@/lib/seo';
import { CREDIT_PACKS } from '@/lib/credit-packs';

export const metadata = {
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
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/#pricing`,
        },
        {
          "@type": "Offer",
          name: "Starter Pack",
          description:
            "Targeted one-time credit pack for occasional applications and ATS calibration testing. 100 role-tailored credits (never expire), 10 targeted resume tailors, full AI ATS rubric & keyword scan, instant ATS-clean PDF download, and full Kanban application tracker.",
          price: String(CREDIT_PACKS.starter.price),
          priceCurrency: CREDIT_PACKS.starter.currency,
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/#pricing`,
        },
        {
          "@type": "Offer",
          name: "Active Seeker",
          description:
            "Targeted one-time credit pack for candidates actively applying to high-yield positions. 400 role-tailored credits (never expire), Synchronized Cover Letters, ATS Deep Semantic Rubric Audit, and unlimited Vector PDF & LaTeX exports.",
          price: String(CREDIT_PACKS.active.price),
          priceCurrency: CREDIT_PACKS.active.currency,
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/#pricing`,
        },
        {
          "@type": "Offer",
          name: "Pro Scale",
          description:
            "Comprehensive one-time credit pack for high-volume searches and multiple career tracks. 1,000 role-tailored credits (never expire), Multiple Career Tracks & Branches, custom LaTeX & typography tuning, and priority parser throughput.",
          price: String(CREDIT_PACKS.pro.price),
          priceCurrency: CREDIT_PACKS.pro.currency,
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/#pricing`,
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: productFaqs.map(faq => ({
        '@type': 'Question', name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <main
      id="main-content"
      className="min-h-screen text-foreground font-sans relative bg-background antialiased selection:bg-neutral-200 dark:selection:bg-neutral-800"
    >
      <LandingMotion />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(HOME_JSON_LD).replace(/</g, "\\u003c"),
        }}
      />

      {/* 1. Clean, Minimal Editorial Hero with bg-shader BarsPreview */}
      <Hero />

      {/* Main Content Sections with background to glide over floating hero */}
      <div className="homepage-sections relative z-20 bg-background">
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
