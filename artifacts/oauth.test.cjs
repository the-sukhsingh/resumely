"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/constants/pdf-fonts.ts
var INTER_FONT, ROBOTO_FONT, MERRIWEATHER_FONT, LATO_FONT, SOURCE_SERIF_4_FONT, TIMES_NEW_ROMAN_FONT, normalizeFontFamily, fontsRegistered, registerResumeFonts;
var init_pdf_fonts = __esm({
  "src/constants/pdf-fonts.ts"() {
    "use strict";
    INTER_FONT = [
      {
        src: "/fonts/inter/Inter-Regular.ttf",
        fontWeight: "normal"
      },
      {
        src: "/fonts/inter/Inter-Bold.ttf",
        fontWeight: "bold"
      },
      {
        src: "/fonts/inter/Inter-Italic.ttf",
        fontWeight: "normal",
        fontStyle: "italic"
      },
      {
        src: "/fonts/inter/Inter-BoldItalic.ttf",
        fontWeight: "bold",
        fontStyle: "italic"
      }
    ];
    ROBOTO_FONT = [
      {
        src: "/fonts/roboto/Roboto-Regular.ttf",
        fontWeight: "normal"
      },
      {
        src: "/fonts/roboto/Roboto-Bold.ttf",
        fontWeight: "bold"
      },
      {
        src: "/fonts/roboto/Roboto-Italic.ttf",
        fontWeight: "normal",
        fontStyle: "italic"
      },
      {
        src: "/fonts/roboto/Roboto-BoldItalic.ttf",
        fontWeight: "bold",
        fontStyle: "italic"
      }
    ];
    MERRIWEATHER_FONT = [
      {
        src: "/fonts/merriweather/Merriweather-Regular.ttf",
        fontWeight: "normal"
      },
      {
        src: "/fonts/merriweather/Merriweather-Bold.ttf",
        fontWeight: "bold"
      },
      {
        src: "/fonts/merriweather/Merriweather-Italic.ttf",
        fontWeight: "normal",
        fontStyle: "italic"
      },
      {
        src: "/fonts/merriweather/Merriweather-BoldItalic.ttf",
        fontWeight: "bold",
        fontStyle: "italic"
      }
    ];
    LATO_FONT = [
      {
        src: "/fonts/lato/Lato-Regular.ttf",
        fontWeight: "normal"
      },
      {
        src: "/fonts/lato/Lato-Bold.ttf",
        fontWeight: "bold"
      },
      {
        src: "/fonts/lato/Lato-Italic.ttf",
        fontWeight: "normal",
        fontStyle: "italic"
      },
      {
        src: "/fonts/lato/Lato-BoldItalic.ttf",
        fontWeight: "bold",
        fontStyle: "italic"
      }
    ];
    SOURCE_SERIF_4_FONT = [
      {
        src: "/fonts/sourceserif4/SourceSerif4-Regular.ttf",
        fontWeight: "normal"
      },
      {
        src: "/fonts/sourceserif4/SourceSerif4-Bold.ttf",
        fontWeight: "bold"
      },
      {
        src: "/fonts/sourceserif4/SourceSerif4-Italic.ttf",
        fontWeight: "normal",
        fontStyle: "italic"
      },
      {
        src: "/fonts/sourceserif4/SourceSerif4-BoldItalic.ttf",
        fontWeight: "bold",
        fontStyle: "italic"
      }
    ];
    TIMES_NEW_ROMAN_FONT = [
      {
        src: "/fonts/timesnewroman/TimesNewRoman-Regular.ttf",
        fontWeight: "normal"
      },
      {
        src: "/fonts/timesnewroman/TimesNewRoman-Bold.ttf",
        fontWeight: "bold"
      },
      {
        src: "/fonts/timesnewroman/TimesNewRoman-Italic.ttf",
        fontWeight: "normal",
        fontStyle: "italic"
      },
      {
        src: "/fonts/timesnewroman/TimesNewRoman-BoldItalic.ttf",
        fontWeight: "bold",
        fontStyle: "italic"
      }
    ];
    normalizeFontFamily = (font) => {
      if (!font) return "Times New Roman";
      const f = font.trim().toLowerCase();
      if (f === "times new roman" || f === "times-roman" || f.includes("times")) return "Times New Roman";
      if (f === "inter") return "Inter";
      if (f === "roboto") return "Roboto";
      if (f === "merriweather") return "Merriweather";
      if (f === "lato") return "Lato";
      if (f === "source serif 4" || f.includes("source serif") || f.includes("sourceserif")) return "Source Serif 4";
      return "Times New Roman";
    };
    fontsRegistered = false;
    registerResumeFonts = (FontModule, resolveSrc) => {
      if (fontsRegistered) return;
      const mapFonts = (fonts) => resolveSrc ? fonts.map((f) => ({
        ...f,
        src: typeof f.src === "string" ? resolveSrc(f.src) : f.src
      })) : fonts;
      try {
        FontModule.register({ family: "Times New Roman", fonts: mapFonts(TIMES_NEW_ROMAN_FONT) });
        FontModule.register({ family: "Inter", fonts: mapFonts(INTER_FONT) });
        FontModule.register({ family: "Roboto", fonts: mapFonts(ROBOTO_FONT) });
        FontModule.register({ family: "Merriweather", fonts: mapFonts(MERRIWEATHER_FONT) });
        FontModule.register({ family: "Lato", fonts: mapFonts(LATO_FONT) });
        FontModule.register({ family: "Source Serif 4", fonts: mapFonts(SOURCE_SERIF_4_FONT) });
        fontsRegistered = true;
      } catch (e) {
        console.warn("Failed to register some resume fonts:", e);
      }
    };
  }
});

// src/lib/pdf/style-utils.ts
function computeResumeStyles(settings) {
  const activeFont = normalizeFontFamily(settings?.font);
  const baseFontSize = settings?.fontSize && settings.fontSize >= 6 && settings.fontSize <= 16 ? settings.fontSize : 10;
  const lineHeight = settings?.lineHeight && settings.lineHeight >= 0.8 && settings.lineHeight <= 2.5 ? settings.lineHeight : 1.35;
  const sectionSpacing = settings?.sectionSpacing ? Math.round(settings.sectionSpacing * 8) : 12;
  const paragraphSpacing = settings?.paragraphSpacing !== void 0 ? settings.paragraphSpacing : 2;
  const marginMap = { compact: 16, normal: 26, relaxed: 38 };
  const activeMargin = typeof settings?.pageMargin === "number" ? settings.pageMargin : settings?.pageMargin && settings.pageMargin in marginMap ? marginMap[settings.pageMargin] : 26;
  const rawPaperSize = (settings?.paperSize || "LETTER").toUpperCase();
  const paperSize = rawPaperSize === "A4" ? "A4" : "LETTER";
  const accentColor = settings?.accentColor || settings?.primaryColor || "#0f172a";
  const showUnderline = settings?.showUnderline !== false;
  const headingTextTransform = settings?.headingStyle === "standard" ? "none" : settings?.headingStyle === "capitalize" ? "capitalize" : "uppercase";
  return {
    activeFont,
    baseFontSize,
    lineHeight,
    sectionSpacing,
    paragraphSpacing,
    activeMargin,
    paperSize,
    accentColor,
    showUnderline,
    headingTextTransform,
    fontSizeName: Math.round(baseFontSize * 2.2 * 10) / 10,
    fontSizeTitle: Math.round(baseFontSize * 1.25 * 10) / 10,
    fontSizeSubheading: Math.round(baseFontSize * 1.12 * 10) / 10,
    fontSizeBody: baseFontSize,
    fontSizeSmall: Math.round(baseFontSize * 0.95 * 10) / 10,
    fontSizeLink: Math.round(baseFontSize * 0.95 * 10) / 10,
    fontSizeMeta: Math.round(baseFontSize * 0.9 * 10) / 10
  };
}
var init_style_utils = __esm({
  "src/lib/pdf/style-utils.ts"() {
    "use strict";
    init_pdf_fonts();
  }
});

// src/components/resume/preview/variants/classic.tsx
var import_renderer, import_jsx_runtime, nonEmpty, filterStrings, formatUrl, getDisplayUrl, ClassicPdf, classic_default;
var init_classic = __esm({
  "src/components/resume/preview/variants/classic.tsx"() {
    "use strict";
    "use client";
    import_renderer = require("@react-pdf/renderer");
    init_pdf_fonts();
    init_style_utils();
    import_jsx_runtime = require("react/jsx-runtime");
    registerResumeFonts(import_renderer.Font);
    nonEmpty = (v) => !!v && v.trim().length > 0;
    filterStrings = (arr) => arr.filter(nonEmpty);
    formatUrl = (url2) => {
      if (!url2) return null;
      const clean = url2.trim();
      if (!clean) return null;
      return clean.startsWith("http://") || clean.startsWith("https://") ? clean : `https://${clean}`;
    };
    getDisplayUrl = (url2) => {
      if (!url2) return null;
      return url2.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
    };
    ClassicPdf = ({ data }) => {
      const s = computeResumeStyles(data?.settings);
      if (!data) {
        return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Document, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Page, { size: s.paperSize, style: { backgroundColor: "#ffffff", fontFamily: s.activeFont }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.View, { style: { flex: 1, justifyContent: "center", alignItems: "center" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { children: "Loading..." }) }) }) });
      }
      const { personalInfo: p, summary, experience, education, skills, projects, certifications, achievements } = data;
      const formattedWebsite = formatUrl(p.website);
      const formattedLinkedin = formatUrl(p.linkedin);
      const formattedGithub = formatUrl(p.github);
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        import_renderer.Document,
        {
          title: `Resume-${p.name || "document"}`,
          author: p.name || "Unknown",
          creator: p.name || "Unknown",
          producer: "Resumely",
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            import_renderer.Page,
            {
              size: s.paperSize,
              style: {
                backgroundColor: "#ffffff",
                fontFamily: s.activeFont,
                paddingHorizontal: s.activeMargin,
                paddingVertical: s.activeMargin * 0.8,
                color: "#0f172a"
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { textAlign: "center", marginBottom: s.sectionSpacing * 0.85 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    import_renderer.Text,
                    {
                      style: {
                        fontSize: s.fontSizeName,
                        fontFamily: s.activeFont,
                        fontWeight: "bold",
                        textTransform: s.headingTextTransform,
                        letterSpacing: -0.3,
                        lineHeight: 1.15,
                        color: "#0f172a"
                      },
                      children: p.name || "Your Name"
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { flexDirection: "row", gap: 6, flexWrap: "wrap", alignItems: "center", justifyContent: "center", marginTop: 4 }, children: [
                    nonEmpty(p.phone) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeLink, color: "#334155" }, children: p.phone }),
                    nonEmpty(p.location) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
                      nonEmpty(p.phone) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeLink, color: "#94a3b8" }, children: "\xB7" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeLink, color: "#334155" }, children: p.location })
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { flexDirection: "row", gap: 8, flexWrap: "wrap", alignItems: "center", justifyContent: "center", marginTop: 3 }, children: [
                    formattedWebsite && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Link, { src: formattedWebsite, style: { fontSize: s.fontSizeLink, color: "#1e293b", textDecoration: "none" }, children: getDisplayUrl(p.website) }),
                    nonEmpty(p.email) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
                      formattedWebsite && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeLink, color: "#94a3b8" }, children: "\xB7" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Link, { src: `mailto:${p.email}`, style: { fontSize: s.fontSizeLink, color: "#1e293b", textDecoration: "none" }, children: p.email })
                    ] }),
                    formattedLinkedin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
                      (formattedWebsite || nonEmpty(p.email)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeLink, color: "#94a3b8" }, children: "\xB7" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Link, { src: formattedLinkedin, style: { fontSize: s.fontSizeLink, color: "#1e293b", textDecoration: "none" }, children: getDisplayUrl(p.linkedin) })
                    ] }),
                    formattedGithub && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
                      (formattedWebsite || nonEmpty(p.email) || formattedLinkedin) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeLink, color: "#94a3b8" }, children: "\xB7" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Link, { src: formattedGithub, style: { fontSize: s.fontSizeLink, color: "#1e293b", textDecoration: "none" }, children: getDisplayUrl(p.github) })
                    ] })
                  ] })
                ] }),
                nonEmpty(summary) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    import_renderer.Text,
                    {
                      style: {
                        fontSize: s.fontSizeTitle,
                        fontWeight: "bold",
                        textTransform: s.headingTextTransform,
                        color: s.accentColor,
                        borderBottomWidth: s.showUnderline ? 1 : 0,
                        borderBottomColor: s.accentColor,
                        paddingBottom: 2,
                        marginBottom: s.paragraphSpacing + 3,
                        letterSpacing: 0.5
                      },
                      children: "Summary"
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    import_renderer.Text,
                    {
                      style: {
                        fontSize: s.fontSizeBody,
                        lineHeight: s.lineHeight,
                        color: "#1e293b"
                      },
                      children: summary
                    }
                  )
                ] }),
                experience.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    import_renderer.Text,
                    {
                      style: {
                        fontSize: s.fontSizeTitle,
                        fontWeight: "bold",
                        textTransform: s.headingTextTransform,
                        color: s.accentColor,
                        borderBottomWidth: s.showUnderline ? 1 : 0,
                        borderBottomColor: s.accentColor,
                        paddingBottom: 2,
                        marginBottom: s.paragraphSpacing + 3,
                        letterSpacing: 0.5
                      },
                      children: "Work Experience"
                    }
                  ),
                  experience.map((exp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { marginBottom: s.sectionSpacing * 0.75 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 1 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.Text, { style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#0f172a" }, children: [
                        exp.company,
                        nonEmpty(exp.location) ? ` \xB7 ${exp.location}` : ""
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.Text, { style: { fontSize: s.fontSizeSmall, fontWeight: "bold", color: "#334155" }, children: [
                        exp.startDate,
                        " \u2013 ",
                        exp.current ? "Present" : exp.endDate ?? ""
                      ] })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeBody, fontStyle: "italic", color: "#475569", marginBottom: 2 }, children: exp.position }),
                    filterStrings(exp.bullets).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.View, { style: { paddingLeft: 8 }, children: filterStrings(exp.bullets).map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { flexDirection: "row", marginBottom: s.paragraphSpacing }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeSmall, color: s.accentColor, marginRight: 5, lineHeight: s.lineHeight }, children: "\u2022" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b", flex: 1 }, children: line })
                    ] }, i)) })
                  ] }, exp.id))
                ] }),
                projects.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    import_renderer.Text,
                    {
                      style: {
                        fontSize: s.fontSizeTitle,
                        fontWeight: "bold",
                        textTransform: s.headingTextTransform,
                        color: s.accentColor,
                        borderBottomWidth: s.showUnderline ? 1 : 0,
                        borderBottomColor: s.accentColor,
                        paddingBottom: 2,
                        marginBottom: s.paragraphSpacing + 3,
                        letterSpacing: 0.5
                      },
                      children: "Projects"
                    }
                  ),
                  projects.map((proj) => {
                    const formattedProjLink = formatUrl(proj.link);
                    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { marginBottom: s.sectionSpacing * 0.65 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { flexDirection: "row", alignItems: "center", gap: 6 }, children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#0f172a" }, children: proj.name }),
                          formattedProjLink && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Link, { src: formattedProjLink, style: { fontSize: s.fontSizeLink, color: "#2563eb", textDecoration: "none" }, children: getDisplayUrl(proj.link) })
                        ] }),
                        filterStrings(proj.technologies).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeSmall, color: "#64748b" }, children: filterStrings(proj.technologies).join(" \u2022 ") })
                      ] }),
                      nonEmpty(proj.description) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b", marginBottom: 2 }, children: proj.description }),
                      filterStrings(proj.bullets).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.View, { style: { paddingLeft: 8 }, children: filterStrings(proj.bullets).map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { flexDirection: "row", marginBottom: s.paragraphSpacing }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeSmall, color: s.accentColor, marginRight: 5, lineHeight: s.lineHeight }, children: "\u2022" }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b", flex: 1 }, children: line })
                      ] }, i)) })
                    ] }, proj.id);
                  })
                ] }),
                skills.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    import_renderer.Text,
                    {
                      style: {
                        fontSize: s.fontSizeTitle,
                        fontWeight: "bold",
                        textTransform: s.headingTextTransform,
                        color: s.accentColor,
                        borderBottomWidth: s.showUnderline ? 1 : 0,
                        borderBottomColor: s.accentColor,
                        paddingBottom: 2,
                        marginBottom: s.paragraphSpacing + 3,
                        letterSpacing: 0.5
                      },
                      children: "Skills"
                    }
                  ),
                  skills.map((group, i) => filterStrings(group.items).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b", marginBottom: 2 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.Text, { style: { fontWeight: "bold", color: "#0f172a" }, children: [
                      group.category,
                      ": "
                    ] }),
                    filterStrings(group.items).join(" \u2022 ")
                  ] }, i))
                ] }),
                education.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    import_renderer.Text,
                    {
                      style: {
                        fontSize: s.fontSizeTitle,
                        fontWeight: "bold",
                        textTransform: s.headingTextTransform,
                        color: s.accentColor,
                        borderBottomWidth: s.showUnderline ? 1 : 0,
                        borderBottomColor: s.accentColor,
                        paddingBottom: 2,
                        marginBottom: s.paragraphSpacing + 3,
                        letterSpacing: 0.5
                      },
                      children: "Education"
                    }
                  ),
                  education.map((edu) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { wrap: false, style: { marginBottom: s.sectionSpacing * 0.55 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { flexDirection: "row", justifyContent: "space-between" }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.Text, { style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#0f172a" }, children: [
                        edu.institution,
                        nonEmpty(edu.location) ? ` \xB7 ${edu.location}` : ""
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.Text, { style: { fontSize: s.fontSizeSmall, color: "#475569" }, children: [
                        edu.startDate ?? "",
                        edu.startDate && edu.endDate ? " \u2013 " : "",
                        edu.endDate ?? ""
                      ] })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.Text, { style: { fontSize: s.fontSizeBody, color: "#334155", marginTop: 1 }, children: [
                      edu.degree,
                      nonEmpty(edu.field) ? ` \xB7 ${edu.field}` : "",
                      nonEmpty(edu.gpa) ? ` | GPA: ${edu.gpa}` : ""
                    ] })
                  ] }, edu.id))
                ] }),
                certifications && certifications.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    import_renderer.Text,
                    {
                      style: {
                        fontSize: s.fontSizeTitle,
                        fontWeight: "bold",
                        textTransform: s.headingTextTransform,
                        color: s.accentColor,
                        borderBottomWidth: s.showUnderline ? 1 : 0,
                        borderBottomColor: s.accentColor,
                        paddingBottom: 2,
                        marginBottom: s.paragraphSpacing + 3,
                        letterSpacing: 0.5
                      },
                      children: "Certifications"
                    }
                  ),
                  certifications.map((cert) => {
                    const formattedCertLink = formatUrl(cert.link);
                    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { wrap: false, style: { marginBottom: s.sectionSpacing * 0.5 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, children: [
                        formattedCertLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Link, { src: formattedCertLink, style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#2563eb", textDecoration: "none" }, children: cert.name }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#0f172a" }, children: cert.name }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeSmall, color: "#475569" }, children: cert.date ?? "" })
                      ] }),
                      nonEmpty(cert.issuer) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeBody, color: "#334155", marginTop: 1 }, children: cert.issuer })
                    ] }, cert.id);
                  })
                ] }),
                achievements && achievements.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    import_renderer.Text,
                    {
                      style: {
                        fontSize: s.fontSizeTitle,
                        fontWeight: "bold",
                        textTransform: s.headingTextTransform,
                        color: s.accentColor,
                        borderBottomWidth: s.showUnderline ? 1 : 0,
                        borderBottomColor: s.accentColor,
                        paddingBottom: 2,
                        marginBottom: s.paragraphSpacing + 3,
                        letterSpacing: 0.5
                      },
                      children: "Achievements"
                    }
                  ),
                  achievements.map((ach) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_renderer.View, { wrap: false, style: { marginBottom: s.sectionSpacing * 0.5 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#0f172a" }, children: ach.title }),
                    nonEmpty(ach.description) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_renderer.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b", marginTop: 1 }, children: ach.description })
                  ] }, ach.id))
                ] })
              ]
            }
          )
        }
      );
    };
    classic_default = ClassicPdf;
  }
});

// src/components/resume/preview/variants/latex-text.tsx
function toSuperscript(str) {
  return str.split("").map((c) => SUPERSCRIPTS[c] || `^${c}`).join("");
}
function toSubscript(str) {
  return str.split("").map((c) => SUBSCRIPTS[c] || `_${c}`).join("");
}
function formatLatexMath(mathStr) {
  try {
    const mathml = import_katex.default.renderToString(mathStr, { output: "mathml", throwOnError: false });
    const clean = mathml.replace(/<annotation[\s\S]*?<\/annotation>/g, "");
    let processed = clean.replace(
      /<msubsup>\s*<([^>]+)>([^<]+)<\/\1>\s*<([^>]+)>([^<]+)<\/\3>\s*<([^>]+)>([^<]+)<\/\5>\s*<\/msubsup>/g,
      (_, _bT, base, _subT, subVal, _supT, supVal) => `${base}${toSubscript(subVal)}${toSuperscript(supVal)}`
    ).replace(
      /<msup>\s*<([^>]+)>([^<]+)<\/\1>\s*<([^>]+)>([^<]+)<\/\3>\s*<\/msup>/g,
      (_, _bT, base, _supT, supVal) => `${base}${toSuperscript(supVal)}`
    ).replace(
      /<msub>\s*<([^>]+)>([^<]+)<\/\1>\s*<([^>]+)>([^<]+)<\/\3>\s*<\/msub>/g,
      (_, _bT, base, _subT, subVal) => `${base}${toSubscript(subVal)}`
    ).replace(/<mfrac>\s*<([^>]+)>([^<]+)<\/\1>\s*<([^>]+)>([^<]+)<\/\3>\s*<\/mfrac>/g, "($2 / $4)").replace(/<msqrt>\s*<([^>]+)>([^<]+)<\/\1>\s*<\/msqrt>/g, "\u221A($2)").replace(/<[^>]+>/g, "");
    processed = processed.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x([0-9a-fA-F]+);/g, (_, code) => String.fromCharCode(parseInt(code, 16))).replace(/&#([0-9]+);/g, (_, code) => String.fromCharCode(parseInt(code, 10))).replace(/\s+/g, " ").trim();
    return processed;
  } catch (_err) {
    return mathStr;
  }
}
function parseLatex(input) {
  if (!input) return [];
  const tokens = [];
  let remaining = input;
  while (remaining.length > 0) {
    const dispMathMatch = remaining.match(/^(\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\])/);
    if (dispMathMatch) {
      const math = dispMathMatch[2] || dispMathMatch[3] || "";
      tokens.push({ type: "math", content: formatLatexMath(math), display: true });
      remaining = remaining.slice(dispMathMatch[0].length);
      continue;
    }
    const inlineMathMatch = remaining.match(/^(\$([^$\n]+)\$|\\\(([\s\S]*?)\\\))/);
    if (inlineMathMatch) {
      const math = inlineMathMatch[2] || inlineMathMatch[3] || "";
      tokens.push({ type: "math", content: formatLatexMath(math), display: false });
      remaining = remaining.slice(inlineMathMatch[0].length);
      continue;
    }
    const hrefMatch = remaining.match(/^\\href\{([^{}]+)\}\{([^{}]+)\}/);
    if (hrefMatch) {
      tokens.push({ type: "link", url: hrefMatch[1], content: hrefMatch[2] });
      remaining = remaining.slice(hrefMatch[0].length);
      continue;
    }
    const boldMatch = remaining.match(/^\\textbf\{([^{}]+)\}/);
    if (boldMatch) {
      tokens.push({ type: "bold", content: boldMatch[1] });
      remaining = remaining.slice(boldMatch[0].length);
      continue;
    }
    const italicMatch = remaining.match(/^\\(?:textit|emph)\{([^{}]+)\}/);
    if (italicMatch) {
      tokens.push({ type: "italic", content: italicMatch[1] });
      remaining = remaining.slice(italicMatch[0].length);
      continue;
    }
    const underlineMatch = remaining.match(/^\\underline\{([^{}]+)\}/);
    if (underlineMatch) {
      tokens.push({ type: "underline", content: underlineMatch[1] });
      remaining = remaining.slice(underlineMatch[0].length);
      continue;
    }
    const codeMatch = remaining.match(/^\\texttt\{([^{}]+)\}/);
    if (codeMatch) {
      tokens.push({ type: "code", content: codeMatch[1] });
      remaining = remaining.slice(codeMatch[0].length);
      continue;
    }
    const logoMatch = remaining.match(/^\\(LaTeX|TeX)\b/);
    if (logoMatch) {
      tokens.push({ type: "logo", content: logoMatch[1] });
      remaining = remaining.slice(logoMatch[0].length);
      continue;
    }
    const escapedMatch = remaining.match(/^\\([%&$#_{}])/);
    if (escapedMatch) {
      tokens.push({ type: "text", content: escapedMatch[1] });
      remaining = remaining.slice(escapedMatch[0].length);
      continue;
    }
    const nextSpecial = remaining.search(/[\$\\]/);
    if (nextSpecial === -1) {
      tokens.push({ type: "text", content: remaining });
      break;
    } else if (nextSpecial === 0) {
      tokens.push({ type: "text", content: remaining[0] });
      remaining = remaining.slice(1);
    } else {
      tokens.push({ type: "text", content: remaining.slice(0, nextSpecial) });
      remaining = remaining.slice(nextSpecial);
    }
  }
  return tokens;
}
var import_react, import_renderer2, import_katex, import_jsx_runtime2, SUPERSCRIPTS, SUBSCRIPTS, LatexText, latex_text_default;
var init_latex_text = __esm({
  "src/components/resume/preview/variants/latex-text.tsx"() {
    "use strict";
    "use client";
    import_react = __toESM(require("react"));
    import_renderer2 = require("@react-pdf/renderer");
    import_katex = __toESM(require("katex"));
    import_jsx_runtime2 = require("react/jsx-runtime");
    SUPERSCRIPTS = {
      "0": "\u2070",
      "1": "\xB9",
      "2": "\xB2",
      "3": "\xB3",
      "4": "\u2074",
      "5": "\u2075",
      "6": "\u2076",
      "7": "\u2077",
      "8": "\u2078",
      "9": "\u2079",
      "+": "\u207A",
      "-": "\u207B",
      "=": "\u207C",
      "(": "\u207D",
      ")": "\u207E",
      "n": "\u207F",
      "i": "\u2071",
      "x": "\u02E3",
      "y": "\u02B8",
      "a": "\u1D43",
      "b": "\u1D47",
      "c": "\u1D9C",
      "d": "\u1D48",
      "e": "\u1D49",
      "k": "\u1D4F",
      "m": "\u1D50",
      "p": "\u1D56",
      "t": "\u1D57"
    };
    SUBSCRIPTS = {
      "0": "\u2080",
      "1": "\u2081",
      "2": "\u2082",
      "3": "\u2083",
      "4": "\u2084",
      "5": "\u2085",
      "6": "\u2086",
      "7": "\u2087",
      "8": "\u2088",
      "9": "\u2089",
      "+": "\u208A",
      "-": "\u208B",
      "=": "\u208C",
      "(": "\u208D",
      ")": "\u208E",
      "a": "\u2090",
      "e": "\u2091",
      "h": "\u2095",
      "i": "\u1D62",
      "j": "\u2C7C",
      "k": "\u2096",
      "l": "\u2097",
      "m": "\u2098",
      "n": "\u2099",
      "o": "\u2092",
      "p": "\u209A",
      "r": "\u1D63",
      "s": "\u209B",
      "t": "\u209C",
      "u": "\u1D64",
      "v": "\u1D65",
      "x": "\u2093"
    };
    LatexText = ({ children, style, font }) => {
      if (children === null || children === void 0 || children === "") {
        return null;
      }
      if (typeof children !== "string") {
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_renderer2.Text, { style, children });
      }
      if (!children.includes("$") && !children.includes("\\")) {
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_renderer2.Text, { style, children });
      }
      const tokens = parseLatex(children);
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_renderer2.Text, { style, children: tokens.map((token, index) => {
        switch (token.type) {
          case "bold":
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_renderer2.Text, { style: { fontWeight: "bold" }, children: token.content }, index);
          case "italic":
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_renderer2.Text, { style: { fontStyle: "italic" }, children: token.content }, index);
          case "underline":
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_renderer2.Text, { style: { textDecoration: "underline" }, children: token.content }, index);
          case "code":
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_renderer2.Text, { style: { fontFamily: "Courier", fontSize: 8 }, children: token.content }, index);
          case "math":
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_renderer2.Text, { style: { fontStyle: "italic" }, children: token.content }, index);
          case "link":
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_renderer2.Link, { src: token.url, style: { textDecoration: "underline" }, children: token.content }, index);
          case "logo":
            if (token.content === "LaTeX") {
              return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_renderer2.Text, { children: [
                "L",
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_renderer2.Text, { style: { fontSize: 7 }, children: "A" }),
                "T",
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_renderer2.Text, { style: { fontSize: 7.5 }, children: "E" }),
                "X"
              ] }, index);
            }
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_renderer2.Text, { children: [
              "T",
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_renderer2.Text, { style: { fontSize: 7.5 }, children: "E" }),
              "X"
            ] }, index);
          case "text":
          default:
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_react.default.Fragment, { children: token.content }, index);
        }
      }) });
    };
    latex_text_default = LatexText;
  }
});

// src/components/resume/preview/variants/latex.tsx
var import_react2, import_renderer3, import_react_pdf_tailwind, import_jsx_runtime3, tw, nonEmpty2, filterStrings2, formatUrl2, getDisplayUrl2, LatexPdf, latex_default;
var init_latex = __esm({
  "src/components/resume/preview/variants/latex.tsx"() {
    "use strict";
    "use client";
    import_react2 = __toESM(require("react"));
    import_renderer3 = require("@react-pdf/renderer");
    import_react_pdf_tailwind = require("react-pdf-tailwind");
    init_pdf_fonts();
    init_latex_text();
    init_style_utils();
    import_jsx_runtime3 = require("react/jsx-runtime");
    registerResumeFonts(import_renderer3.Font);
    tw = (0, import_react_pdf_tailwind.createTw)({
      theme: {
        extend: {
          fontSize: { "2xs": "0.625rem", "3xs": "0.5rem" }
        }
      }
    });
    nonEmpty2 = (v) => !!v && v.trim().length > 0;
    filterStrings2 = (arr) => arr.filter(nonEmpty2);
    formatUrl2 = (url2) => {
      if (!url2) return null;
      const clean = url2.trim();
      if (!clean) return null;
      return clean.startsWith("http://") || clean.startsWith("https://") ? clean : `https://${clean}`;
    };
    getDisplayUrl2 = (url2) => {
      if (!url2) return null;
      return url2.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
    };
    LatexPdf = ({ data }) => {
      const s = computeResumeStyles(data?.settings);
      if (!data) {
        return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Document, { children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Page, { size: s.paperSize, style: [tw("text-sm bg-white"), { fontFamily: s.activeFont }], children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.View, { style: tw("flex-1 justify-center items-center"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Text, { children: "Loading..." }) }) }) });
      }
      const { personalInfo: p, summary, experience, education, skills, projects, certifications, achievements } = data;
      const formattedWebsite = formatUrl2(p.website);
      const formattedLinkedin = formatUrl2(p.linkedin);
      const formattedGithub = formatUrl2(p.github);
      const contactItems = [];
      if (nonEmpty2(p.phone)) {
        contactItems.push(
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Text, { style: { fontSize: s.fontSizeMeta, fontFamily: s.activeFont, color: "#334155" }, children: p.phone }, "phone")
        );
      }
      if (nonEmpty2(p.email)) {
        contactItems.push(
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Link, { src: `mailto:${p.email}`, style: { fontSize: s.fontSizeMeta, fontFamily: s.activeFont, color: "#1e293b", textDecoration: "underline" }, children: p.email }, "email")
        );
      }
      if (formattedLinkedin) {
        contactItems.push(
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Link, { src: formattedLinkedin, style: { fontSize: s.fontSizeMeta, fontFamily: s.activeFont, color: "#1e293b", textDecoration: "underline" }, children: getDisplayUrl2(p.linkedin) }, "linkedin")
        );
      }
      if (formattedGithub) {
        contactItems.push(
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Link, { src: formattedGithub, style: { fontSize: s.fontSizeMeta, fontFamily: s.activeFont, color: "#1e293b", textDecoration: "underline" }, children: getDisplayUrl2(p.github) }, "github")
        );
      }
      if (formattedWebsite) {
        contactItems.push(
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Link, { src: formattedWebsite, style: { fontSize: s.fontSizeMeta, fontFamily: s.activeFont, color: "#1e293b", textDecoration: "underline" }, children: getDisplayUrl2(p.website) }, "website")
        );
      }
      if (nonEmpty2(p.location)) {
        contactItems.push(
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Text, { style: { fontSize: s.fontSizeMeta, fontFamily: s.activeFont, color: "#334155" }, children: p.location }, "location")
        );
      }
      const renderSectionHeader = (title) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        import_renderer3.View,
        {
          style: {
            borderBottomWidth: s.showUnderline ? 1 : 0,
            borderBottomColor: s.accentColor,
            paddingBottom: 2,
            marginBottom: s.paragraphSpacing + 3,
            marginTop: s.sectionSpacing * 0.4
          },
          children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            import_renderer3.Text,
            {
              style: {
                fontSize: s.fontSizeTitle,
                fontWeight: "bold",
                textTransform: s.headingTextTransform,
                letterSpacing: 0.8,
                color: s.accentColor,
                fontFamily: s.activeFont,
                lineHeight: 1.1
              },
              children: title
            }
          )
        }
      );
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        import_renderer3.Document,
        {
          title: `Resume-${p.name || "document"}`,
          author: p.name || "Unknown",
          creator: "Resumely LaTeX Engine",
          producer: "Resumely",
          children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
            import_renderer3.Page,
            {
              size: s.paperSize,
              style: {
                backgroundColor: "#ffffff",
                fontFamily: s.activeFont,
                paddingHorizontal: s.activeMargin,
                paddingVertical: s.activeMargin * 0.8,
                color: "#0f172a"
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { textAlign: "center", marginBottom: s.sectionSpacing * 0.7, alignItems: "center" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    import_renderer3.Text,
                    {
                      style: {
                        fontSize: s.fontSizeName,
                        fontWeight: "bold",
                        letterSpacing: -0.3,
                        color: "#0f172a",
                        lineHeight: 1.15,
                        fontFamily: s.activeFont,
                        textTransform: s.headingTextTransform
                      },
                      children: p.name || "Your Name"
                    }
                  ),
                  contactItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.View, { style: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 5, marginTop: 4 }, children: contactItems.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_react2.default.Fragment, { children: [
                    idx > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Text, { style: { fontSize: s.fontSizeMeta, color: "#94a3b8", fontFamily: s.activeFont }, children: "|" }),
                    item
                  ] }, idx)) })
                ] }),
                nonEmpty2(summary) && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  renderSectionHeader("Summary"),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(latex_text_default, { font: s.activeFont, style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b" }, children: summary })
                ] }),
                experience && experience.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  renderSectionHeader("Work Experience"),
                  experience.map((exp) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { marginBottom: s.sectionSpacing * 0.75 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 1 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#0f172a", fontFamily: s.activeFont }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(latex_text_default, { font: s.activeFont, children: exp.company }),
                        nonEmpty2(exp.location) && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontWeight: "normal", color: "#475569", fontFamily: s.activeFont }, children: [
                          " ",
                          "\xB7 ",
                          exp.location
                        ] })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontSize: s.fontSizeSmall, fontWeight: "bold", color: "#334155", fontFamily: s.activeFont }, children: [
                        exp.startDate,
                        " \u2013 ",
                        exp.current ? "Present" : exp.endDate ?? ""
                      ] })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.View, { style: { marginBottom: 2 }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Text, { style: { fontSize: s.fontSizeSmall, fontStyle: "italic", color: "#475569", fontFamily: s.activeFont }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(latex_text_default, { font: s.activeFont, children: exp.position }) }) }),
                    filterStrings2(exp.bullets).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.View, { style: { paddingLeft: 8 }, children: filterStrings2(exp.bullets).map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { flexDirection: "row", marginBottom: s.paragraphSpacing }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Text, { style: { fontSize: s.fontSizeSmall, color: s.accentColor, marginRight: 5, lineHeight: s.lineHeight, fontFamily: s.activeFont }, children: "\u2022" }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.View, { style: { flex: 1 }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(latex_text_default, { font: s.activeFont, style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b" }, children: line }) })
                    ] }, i)) })
                  ] }, exp.id))
                ] }),
                projects && projects.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  renderSectionHeader("Projects"),
                  projects.map((proj) => {
                    const formattedProjLink = formatUrl2(proj.link);
                    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { marginBottom: s.sectionSpacing * 0.6 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 2 }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { flexDirection: "row", alignItems: "baseline", gap: 6, flexWrap: "wrap", flex: 1 }, children: [
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Text, { style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#0f172a", fontFamily: s.activeFont }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(latex_text_default, { font: s.activeFont, children: proj.name }) }),
                          filterStrings2(proj.technologies).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontSize: s.fontSizeMeta, color: "#64748b", fontStyle: "italic", fontFamily: s.activeFont }, children: [
                            "| ",
                            filterStrings2(proj.technologies).join(", ")
                          ] })
                        ] }),
                        formattedProjLink && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Link, { src: formattedProjLink, style: { fontSize: s.fontSizeSmall, color: "#475569", textDecoration: "underline", fontFamily: s.activeFont }, children: getDisplayUrl2(proj.link) })
                      ] }),
                      nonEmpty2(proj.description) && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.View, { style: { marginBottom: 2, paddingLeft: 8 }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(latex_text_default, { font: s.activeFont, style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b" }, children: proj.description }) }),
                      filterStrings2(proj.bullets).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.View, { style: { paddingLeft: 8 }, children: filterStrings2(proj.bullets).map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { flexDirection: "row", marginBottom: s.paragraphSpacing }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Text, { style: { fontSize: s.fontSizeSmall, color: s.accentColor, marginRight: 5, lineHeight: s.lineHeight, fontFamily: s.activeFont }, children: "\u2022" }),
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.View, { style: { flex: 1 }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(latex_text_default, { font: s.activeFont, style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b" }, children: line }) })
                      ] }, i)) })
                    ] }, proj.id);
                  })
                ] }),
                skills && skills.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  renderSectionHeader("Skills"),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.View, { style: { gap: 2 }, children: skills.map((group, i) => {
                    const items = filterStrings2(group.items);
                    if (items.length === 0) return null;
                    return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.View, { style: { flexDirection: "row", alignItems: "baseline" }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b", fontFamily: s.activeFont }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontWeight: "bold", color: "#0f172a" }, children: [
                        group.category,
                        ": "
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(latex_text_default, { font: s.activeFont, children: items.join(", ") })
                    ] }) }, i);
                  }) })
                ] }),
                education && education.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  renderSectionHeader("Education"),
                  education.map((edu) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { wrap: false, style: { marginBottom: s.sectionSpacing * 0.5 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#0f172a", fontFamily: s.activeFont }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(latex_text_default, { font: s.activeFont, children: edu.institution }),
                        nonEmpty2(edu.location) && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontWeight: "normal", color: "#475569" }, children: [
                          " \xB7 ",
                          edu.location
                        ] })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontSize: s.fontSizeSmall, fontWeight: "bold", color: "#334155", fontFamily: s.activeFont }, children: [
                        edu.startDate ?? "",
                        edu.startDate && edu.endDate ? " \u2013 " : "",
                        edu.endDate ?? ""
                      ] })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginTop: 1 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Text, { style: { fontSize: s.fontSizeSmall, color: "#334155", fontFamily: s.activeFont }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(latex_text_default, { font: s.activeFont, children: [
                        edu.degree,
                        nonEmpty2(edu.field) ? ` \xB7 ${edu.field}` : ""
                      ] }) }),
                      nonEmpty2(edu.gpa) && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontSize: s.fontSizeSmall, color: "#475569", fontFamily: s.activeFont }, children: [
                        "GPA: ",
                        edu.gpa
                      ] })
                    ] })
                  ] }, edu.id))
                ] }),
                certifications && certifications.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  renderSectionHeader("Certifications"),
                  certifications.map((cert) => {
                    const formattedCertLink = formatUrl2(cert.link);
                    return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.View, { wrap: false, style: { marginBottom: s.sectionSpacing * 0.5 }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#0f172a", fontFamily: s.activeFont }, children: [
                        formattedCertLink ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Link, { src: formattedCertLink, style: { textDecoration: "underline", color: "#0f172a" }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(latex_text_default, { font: s.activeFont, children: cert.name }) }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(latex_text_default, { font: s.activeFont, children: cert.name }),
                        nonEmpty2(cert.issuer) && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontWeight: "normal", color: "#475569", fontStyle: "italic" }, children: [
                          " \xB7 ",
                          cert.issuer
                        ] })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Text, { style: { fontSize: s.fontSizeSmall, color: "#475569", fontFamily: s.activeFont }, children: cert.date ?? "" })
                    ] }) }, cert.id);
                  })
                ] }),
                achievements && achievements.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { marginBottom: s.sectionSpacing }, children: [
                  renderSectionHeader("Achievements"),
                  achievements.map((ach) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.View, { wrap: false, style: { marginBottom: s.paragraphSpacing + 2, paddingLeft: 8 }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.View, { style: { flexDirection: "row", alignItems: "baseline" }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Text, { style: { fontSize: s.fontSizeSmall, color: s.accentColor, marginRight: 5, fontFamily: s.activeFont }, children: "\u2022" }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b", flex: 1, fontFamily: s.activeFont }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_renderer3.Text, { style: { fontWeight: "bold", color: "#0f172a" }, children: ach.title }),
                      nonEmpty2(ach.description) && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_renderer3.Text, { style: { color: "#334155" }, children: [
                        ": ",
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(latex_text_default, { font: s.activeFont, children: ach.description })
                      ] })
                    ] })
                  ] }) }, ach.id))
                ] })
              ]
            }
          )
        }
      );
    };
    latex_default = LatexPdf;
  }
});

// src/components/resume/preview/variants/two-column.tsx
var import_renderer4, import_jsx_runtime4, nonEmpty3, filterStrings3, formatUrl3, getDisplayUrl3, TwoColumn, two_column_default;
var init_two_column = __esm({
  "src/components/resume/preview/variants/two-column.tsx"() {
    "use strict";
    "use client";
    import_renderer4 = require("@react-pdf/renderer");
    init_pdf_fonts();
    init_style_utils();
    import_jsx_runtime4 = require("react/jsx-runtime");
    registerResumeFonts(import_renderer4.Font);
    nonEmpty3 = (v) => !!v && v.trim().length > 0;
    filterStrings3 = (arr) => arr.filter(nonEmpty3);
    formatUrl3 = (url2) => {
      if (!url2) return null;
      const clean = url2.trim();
      if (!clean) return null;
      return clean.startsWith("http://") || clean.startsWith("https://") ? clean : `https://${clean}`;
    };
    getDisplayUrl3 = (url2) => {
      if (!url2) return null;
      return url2.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
    };
    TwoColumn = ({ data }) => {
      const s = computeResumeStyles(data?.settings);
      if (!data) {
        return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Document, { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Page, { size: s.paperSize, style: { backgroundColor: "#ffffff", fontFamily: s.activeFont }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.View, { style: { flex: 1, justifyContent: "center", alignItems: "center" }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { children: "Loading..." }) }) }) });
      }
      const { personalInfo: p, summary, experience, education, skills, projects, certifications, achievements } = data;
      const formattedWebsite = formatUrl3(p.website);
      const formattedLinkedin = formatUrl3(p.linkedin);
      const formattedGithub = formatUrl3(p.github);
      const renderSectionHeader = (title) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        import_renderer4.View,
        {
          style: {
            borderBottomWidth: s.showUnderline ? 1 : 0,
            borderBottomColor: s.accentColor,
            paddingBottom: 2,
            marginBottom: s.paragraphSpacing + 3
          },
          children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            import_renderer4.Text,
            {
              style: {
                fontSize: s.fontSizeTitle,
                fontWeight: "bold",
                textTransform: s.headingTextTransform,
                letterSpacing: 0.6,
                color: s.accentColor,
                fontFamily: s.activeFont
              },
              children: title
            }
          )
        }
      );
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        import_renderer4.Document,
        {
          title: `Resume-${p.name || "document"}`,
          author: p.name || "Unknown",
          creator: p.name || "Unknown",
          producer: "Resumely",
          children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
            import_renderer4.Page,
            {
              size: s.paperSize,
              style: {
                backgroundColor: "#ffffff",
                fontFamily: s.activeFont,
                paddingHorizontal: s.activeMargin,
                paddingVertical: s.activeMargin * 0.8,
                flexDirection: "row",
                gap: 16,
                color: "#0f172a"
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { width: "62%", flexDirection: "column" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { marginBottom: s.sectionSpacing * 0.8 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                      import_renderer4.Text,
                      {
                        style: {
                          fontSize: s.fontSizeName * 0.95,
                          fontWeight: "bold",
                          letterSpacing: -0.3,
                          color: "#0f172a",
                          lineHeight: 1.15,
                          textTransform: s.headingTextTransform,
                          marginBottom: 4
                        },
                        children: p.name || "Your Name"
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { flexDirection: "column", gap: 2 }, children: [
                      (nonEmpty3(p.phone) || nonEmpty3(p.location)) && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeMeta, color: "#475569" }, children: [p.phone, p.location].filter(nonEmpty3).join(" \xB7 ") }),
                      nonEmpty3(p.email) && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Link, { src: `mailto:${p.email}`, style: { fontSize: s.fontSizeMeta, color: "#334155", textDecoration: "none" }, children: p.email }),
                      formattedWebsite && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Link, { src: formattedWebsite, style: { fontSize: s.fontSizeMeta, color: "#334155", textDecoration: "none" }, children: getDisplayUrl3(p.website) }),
                      formattedLinkedin && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Link, { src: formattedLinkedin, style: { fontSize: s.fontSizeMeta, color: "#334155", textDecoration: "none" }, children: getDisplayUrl3(p.linkedin) }),
                      formattedGithub && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Link, { src: formattedGithub, style: { fontSize: s.fontSizeMeta, color: "#334155", textDecoration: "none" }, children: getDisplayUrl3(p.github) })
                    ] })
                  ] }),
                  nonEmpty3(summary) && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { marginBottom: s.sectionSpacing }, children: [
                    renderSectionHeader("About"),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b" }, children: summary })
                  ] }),
                  experience.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { marginBottom: s.sectionSpacing }, children: [
                    renderSectionHeader("Experience"),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.View, { style: { flexDirection: "column", gap: s.sectionSpacing * 0.5 }, children: experience.map((exp) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 1 }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#0f172a" }, children: exp.company }),
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.Text, { style: { fontSize: s.fontSizeSmall, fontWeight: "bold", color: "#334155" }, children: [
                          exp.startDate,
                          " \u2013 ",
                          exp.current ? "Present" : exp.endDate ?? ""
                        ] })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeSmall, fontStyle: "italic", color: "#475569" }, children: exp.position }),
                        nonEmpty3(exp.location) && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeMeta, color: "#64748b" }, children: exp.location })
                      ] }),
                      filterStrings3(exp.bullets).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.View, { style: { paddingLeft: 6 }, children: filterStrings3(exp.bullets).map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { flexDirection: "row", marginBottom: s.paragraphSpacing }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeSmall, color: s.accentColor, marginRight: 4, lineHeight: s.lineHeight }, children: "\u2022" }),
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b", flex: 1 }, children: line })
                      ] }, i)) })
                    ] }, exp.id)) })
                  ] }),
                  projects.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { marginBottom: s.sectionSpacing }, children: [
                    renderSectionHeader("Projects"),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.View, { style: { flexDirection: "column", gap: s.sectionSpacing * 0.5 }, children: projects.map((proj) => {
                      const formattedProjLink = formatUrl3(proj.link);
                      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { children: [
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 1 }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { flexDirection: "row", alignItems: "center", gap: 4, flexWrap: "wrap" }, children: [
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#0f172a" }, children: proj.name }),
                          formattedProjLink && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Link, { src: formattedProjLink, style: { fontSize: s.fontSizeMeta, color: "#475569", textDecoration: "none" }, children: getDisplayUrl3(proj.link) })
                        ] }) }),
                        filterStrings3(proj.technologies).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeMeta, color: "#64748b", marginBottom: 2 }, children: filterStrings3(proj.technologies).join(" \u2022 ") }),
                        nonEmpty3(proj.description) && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b", marginBottom: 2 }, children: proj.description }),
                        filterStrings3(proj.bullets).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.View, { style: { paddingLeft: 6 }, children: filterStrings3(proj.bullets).map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { flexDirection: "row", marginBottom: s.paragraphSpacing }, children: [
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeSmall, color: s.accentColor, marginRight: 4, lineHeight: s.lineHeight }, children: "\u2022" }),
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b", flex: 1 }, children: line })
                        ] }, i)) })
                      ] }, proj.id);
                    }) })
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { width: "38%", flexDirection: "column" }, children: [
                  skills.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { marginBottom: s.sectionSpacing }, children: [
                    renderSectionHeader("Skills"),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.View, { style: { flexDirection: "column", gap: 4 }, children: skills.map((group, i) => filterStrings3(group.items).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeSmall, fontWeight: "bold", color: "#0f172a", marginBottom: 1 }, children: group.category }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#1e293b" }, children: filterStrings3(group.items).join(" \u2022 ") })
                    ] }, i)) })
                  ] }),
                  education.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { marginBottom: s.sectionSpacing }, children: [
                    renderSectionHeader("Education"),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.View, { style: { flexDirection: "column", gap: s.sectionSpacing * 0.4 }, children: education.map((edu) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { flexDirection: "column" }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeSubheading, fontWeight: "bold", color: "#0f172a", lineHeight: 1.2 }, children: edu.institution }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.Text, { style: { fontSize: s.fontSizeSmall, color: "#334155", marginTop: 1 }, children: [
                        edu.degree,
                        nonEmpty3(edu.field) ? ` \xB7 ${edu.field}` : ""
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 1 }, children: [
                        (nonEmpty3(edu.startDate) || nonEmpty3(edu.endDate)) && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.Text, { style: { fontSize: s.fontSizeMeta, color: "#64748b" }, children: [
                          edu.startDate ?? "",
                          edu.startDate && edu.endDate ? " \u2013 " : "",
                          edu.endDate ?? ""
                        ] }),
                        nonEmpty3(edu.gpa) && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.Text, { style: { fontSize: s.fontSizeMeta, color: "#64748b" }, children: [
                          "GPA: ",
                          edu.gpa
                        ] })
                      ] })
                    ] }, edu.id)) })
                  ] }),
                  certifications && certifications.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { marginBottom: s.sectionSpacing }, children: [
                    renderSectionHeader("Certifications"),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.View, { style: { flexDirection: "column", gap: s.sectionSpacing * 0.4 }, children: certifications.map((cert) => {
                      const formattedCertLink = formatUrl3(cert.link);
                      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { wrap: false, style: { flexDirection: "column" }, children: [
                        formattedCertLink ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Link, { src: formattedCertLink, style: { fontSize: s.fontSizeSmall, fontWeight: "bold", color: "#0f172a", textDecoration: "none" }, children: cert.name }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeSmall, fontWeight: "bold", color: "#0f172a" }, children: cert.name }),
                        nonEmpty3(cert.issuer) && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeMeta, color: "#475569" }, children: cert.issuer }),
                        nonEmpty3(cert.date) && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeMeta, color: "#64748b" }, children: cert.date })
                      ] }, cert.id);
                    }) })
                  ] }),
                  achievements && achievements.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { style: { marginBottom: s.sectionSpacing }, children: [
                    renderSectionHeader("Achievements"),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.View, { style: { flexDirection: "column", gap: s.sectionSpacing * 0.35 }, children: achievements.map((ach) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_renderer4.View, { wrap: false, style: { flexDirection: "column" }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeSmall, fontWeight: "bold", color: "#0f172a" }, children: ach.title }),
                      nonEmpty3(ach.description) && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_renderer4.Text, { style: { fontSize: s.fontSizeBody, lineHeight: s.lineHeight, color: "#334155", marginTop: 1 }, children: ach.description })
                    ] }, ach.id)) })
                  ] })
                ] })
              ]
            }
          )
        }
      );
    };
    two_column_default = TwoColumn;
  }
});

// src/components/resume/preview/variants/registry.ts
var registry_exports = {};
__export(registry_exports, {
  variantRegistry: () => variantRegistry
});
var variantRegistry;
var init_registry = __esm({
  "src/components/resume/preview/variants/registry.ts"() {
    "use strict";
    init_classic();
    init_latex();
    init_two_column();
    variantRegistry = {
      classic: {
        name: "Classic",
        component: classic_default
      },
      latex: {
        name: "LaTeX",
        component: latex_default
      },
      "two-column": {
        name: "Two Column",
        component: two_column_default
      }
    };
  }
});

// src/lib/pdf/render-pdf-buffer.ts
var render_pdf_buffer_exports = {};
__export(render_pdf_buffer_exports, {
  countPdfPages: () => countPdfPages,
  renderResumePdfBuffer: () => renderResumePdfBuffer
});
function findPublicDir() {
  const candidates = [
    import_node_path.default.resolve(process.cwd(), "public"),
    import_node_path.default.resolve(process.cwd(), "..", "public")
  ];
  try {
    const thisDir = import_node_path.default.dirname((0, import_node_url.fileURLToPath)(import_meta.url));
    candidates.push(
      import_node_path.default.resolve(thisDir, "..", "..", "public"),
      import_node_path.default.resolve(thisDir, "..", "..", "..", "public")
    );
  } catch {
  }
  for (const dir of candidates) {
    if (import_node_fs.default.existsSync(import_node_path.default.join(dir, "fonts"))) {
      return dir;
    }
  }
  return null;
}
function ensureServerFontsRegistered() {
  const publicDir = findPublicDir();
  registerResumeFonts(import_renderer5.Font, (src) => {
    if (!src.startsWith("/")) return src;
    if (publicDir) {
      return import_node_path.default.resolve(publicDir, src.slice(1));
    }
    return `https://www.resumely.tech${src}`;
  });
}
function countPdfPages(pdfBuffer) {
  const text2 = pdfBuffer.toString("latin1");
  const matches = text2.match(/\/Type\s*\/Page(?!s)\b/g);
  if (matches && matches.length > 0) {
    return matches.length;
  }
  const pagesMatch = text2.match(/\/Type\s*\/Pages\b[\s\S]*?\/Count\s+(\d+)/);
  return pagesMatch ? parseInt(pagesMatch[1], 10) : 1;
}
async function renderResumePdfBuffer(resumeData, theme) {
  ensureServerFontsRegistered();
  const { variantRegistry: variantRegistry2 } = await Promise.resolve().then(() => (init_registry(), registry_exports));
  const chosenTheme = theme || resumeData.settings?.layout || "classic";
  const isKnown = chosenTheme in variantRegistry2;
  const key = isKnown ? chosenTheme : "classic";
  const Template = isKnown ? variantRegistry2[chosenTheme].component : variantRegistry2.classic.component;
  const element = import_react3.default.createElement(Template, { data: resumeData });
  const buffer = await (0, import_renderer5.renderToBuffer)(element);
  const pageCount = countPdfPages(buffer);
  return {
    buffer,
    pageCount,
    template: key
  };
}
var import_react3, import_node_fs, import_node_path, import_node_url, import_renderer5, import_meta;
var init_render_pdf_buffer = __esm({
  "src/lib/pdf/render-pdf-buffer.ts"() {
    "use strict";
    import_react3 = __toESM(require("react"));
    import_node_fs = __toESM(require("node:fs"));
    import_node_path = __toESM(require("node:path"));
    import_node_url = require("node:url");
    import_renderer5 = require("@react-pdf/renderer");
    init_pdf_fonts();
    import_meta = {};
  }
});

// tests/oauth.test.ts
var import_node_assert = require("node:assert");
var import_node_test = require("node:test");
var import_node_crypto2 = require("node:crypto");

// convex/lib/oauthAssertion.ts
var import_zod = require("zod");
async function verifyOAuthAssertion(payload, signature, secret) {
  if (!secret || secret.length < 32 || payload.length > 2e4 || !/^[a-f0-9]{64}$/.test(signature)) throw new Error("Unauthorized");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const bytes = Uint8Array.from(signature.match(/../g), (h) => parseInt(h, 16));
  if (!await crypto.subtle.verify("HMAC", key, bytes, new TextEncoder().encode(payload))) throw new Error("Unauthorized");
  const assertion = import_zod.z.object({ operation: import_zod.z.string(), args: import_zod.z.record(import_zod.z.string(), import_zod.z.unknown()), expiresAt: import_zod.z.number().finite() }).strict().parse(JSON.parse(payload));
  if (assertion.expiresAt < Date.now() || assertion.expiresAt > Date.now() + 65e3) throw new Error("Expired assertion");
  return assertion;
}

// src/lib/mcp/tools/resumes.ts
var z2 = __toESM(require("zod/v4"));

// src/lib/mcp/constants.ts
var CHARACTER_LIMIT = 25e3;
var ResponseFormat = /* @__PURE__ */ ((ResponseFormat2) => {
  ResponseFormat2["MARKDOWN"] = "markdown";
  ResponseFormat2["JSON"] = "json";
  return ResponseFormat2;
})(ResponseFormat || {});

// src/lib/mcp/tools/resumes.ts
function registerResumeTools(server, api, options = {}) {
  server.registerTool(
    "resumely_list_resumes",
    {
      title: "List Resumes",
      description: `List your master resume and tailored resume versions in Resumely.

Supports pagination via limit and offset. Use resumely_get_resume with an ID to inspect full resume contents.`,
      inputSchema: z2.strictObject({
        include_master: z2.boolean().default(true).describe("Include master resume in results (default: true)"),
        limit: z2.number().int().min(1).max(100).default(20).describe("Maximum number of resumes to return"),
        offset: z2.number().int().min(0).default(0).describe("Number of resumes to skip for pagination"),
        response_format: z2.enum(ResponseFormat).default("markdown" /* MARKDOWN */).describe("'markdown' for readable text, 'json' for structured data")
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async ({ include_master, limit, offset, response_format }, ctx) => {
      const data = await api.get(
        "/mcp/resumes",
        ctx.mcpReq.signal
      );
      const filtered = (data.resumes ?? []).filter(
        (r) => include_master ? true : !r.isMasterResume
      );
      const total = filtered.length;
      let pageItems = filtered.slice(offset, offset + limit);
      const render = (items) => {
        const nextOffset = offset + items.length;
        const hasMore = total > nextOffset;
        const payload = {
          total,
          count: items.length,
          offset,
          has_more: hasMore,
          ...hasMore ? { next_offset: nextOffset } : {},
          resumes: items
        };
        if (response_format === "json" /* JSON */) {
          return { payload, text: JSON.stringify(payload, null, 2) };
        }
        const lines = [`# Your Resumes (${items.length} of ${total})`, ""];
        if (items.length === 0) {
          lines.push("No resumes found. Upload your resume on Resumely to get started.");
        } else {
          for (const r of items) {
            const badge = r.isMasterResume ? "MASTER" : "Tailored";
            const score = r.matchScore != null ? ` | Match: ${r.matchScore}%` : "";
            const updated = r.updatedAt ? new Date(r.updatedAt).toLocaleDateString() : "\u2014";
            lines.push(`- **[${badge}] ${r.name}** (\`${r._id}\`)${score} \u2014 Updated ${updated}`);
          }
          if (hasMore) {
            lines.push("", `More results available: call again with \`offset=${nextOffset}\`.`);
          }
        }
        return { payload, text: lines.join("\n") };
      };
      let result = render(pageItems);
      while (pageItems.length > 1 && result.text.length > CHARACTER_LIMIT) {
        pageItems = pageItems.slice(0, Math.ceil(pageItems.length / 2));
        result = render(pageItems);
      }
      if (response_format === "json" /* JSON */) {
        return {
          content: [{ type: "text", text: result.text }],
          structuredContent: result.payload
        };
      }
      return { content: [{ type: "text", text: result.text }] };
    }
  );
  server.registerTool(
    "resumely_get_master_resume",
    {
      title: "Get Master Resume",
      description: "Get your master resume including personal info, summary, experience, education, skills, and projects.",
      inputSchema: z2.strictObject({
        response_format: z2.enum(ResponseFormat).default("markdown" /* MARKDOWN */).describe("'markdown' for readable text, 'json' for structured data")
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async ({ response_format }, ctx) => {
      const { resume } = await api.get(
        "/mcp/resumes/master",
        ctx.mcpReq.signal
      );
      if (response_format === "json" /* JSON */) {
        return {
          content: [{ type: "text", text: JSON.stringify(resume, null, 2) }],
          structuredContent: resume
        };
      }
      const lines = [
        `# ${resume.personalInfo.name} \u2014 Master Resume (\`${resume._id}\`)`,
        resume.personalInfo.email ? `- **Email**: ${resume.personalInfo.email}` : null,
        resume.personalInfo.phone ? `- **Phone**: ${resume.personalInfo.phone}` : null,
        resume.personalInfo.location ? `- **Location**: ${resume.personalInfo.location}` : null,
        resume.personalInfo.linkedin ? `- **LinkedIn**: ${resume.personalInfo.linkedin}` : null,
        resume.personalInfo.github ? `- **GitHub**: ${resume.personalInfo.github}` : null,
        resume.personalInfo.website ? `- **Website**: ${resume.personalInfo.website}` : null,
        resume.summary ? `
## Summary
${resume.summary}` : null,
        `
## Experience (${resume.experience?.length ?? 0})`,
        ...(resume.experience ?? []).map(
          (e) => `- **${e.position}** @ ${e.company} (${e.startDate} \u2013 ${e.current ? "Present" : e.endDate || "?"})`
        ),
        `
## Education (${resume.education?.length ?? 0})`,
        ...(resume.education ?? []).map(
          (e) => `- **${e.degree}**${e.field ? ` in ${e.field}` : ""} @ ${e.institution}`
        ),
        `
## Skills (${resume.skills?.length ?? 0} categories)`,
        ...(resume.skills ?? []).map(
          (s) => `- **${s.category}**: ${s.items.filter(Boolean).join(", ")}`
        ),
        `
## Projects (${resume.projects?.length ?? 0})`,
        ...(resume.projects ?? []).map(
          (p) => `- **${p.name}**${p.link ? ` (${p.link})` : ""}: ${p.description}`
        )
      ].filter((l) => l !== null);
      return { content: [{ type: "text", text: lines.join("\n") }] };
    }
  );
  server.registerTool(
    "resumely_get_resume",
    {
      title: "Get Resume by ID",
      description: "Get the complete structured contents of any resume version by ID. Use resumely_list_resumes to find IDs.",
      inputSchema: z2.strictObject({
        resume_id: z2.string().min(1).describe("Resume version ID")
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async ({ resume_id }, ctx) => {
      const { resume } = await api.get(
        `/mcp/resumes/get?id=${encodeURIComponent(resume_id)}`,
        ctx.mcpReq.signal
      );
      return {
        content: [{ type: "text", text: JSON.stringify(resume, null, 2) }],
        structuredContent: resume
      };
    }
  );
  server.registerTool(
    "resumely_update_resume_summary",
    {
      title: "Update Resume Summary",
      description: "Update the professional summary section of a resume.",
      inputSchema: z2.strictObject({
        resume_id: z2.string().min(1).describe("Resume ID (master or tailored)"),
        summary: z2.string().min(1).max(3e3).describe("New summary text")
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async ({ resume_id, summary }, ctx) => {
      const res = await api.post(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "summary", data: summary },
        ctx.mcpReq.signal
      );
      return {
        content: [{ type: "text", text: `Updated summary on resume \`${resume_id}\`.` }],
        structuredContent: res
      };
    }
  );
  server.registerTool(
    "resumely_update_resume_skills",
    {
      title: "Update Resume Skills",
      description: "Replace the skills section of a resume with an updated list of skill categories.",
      inputSchema: z2.strictObject({
        resume_id: z2.string().min(1).describe("Resume ID"),
        skills: z2.array(
          z2.strictObject({
            category: z2.string().min(1),
            items: z2.array(z2.string().min(1))
          })
        ).describe("Array of skill categories and items")
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async ({ resume_id, skills }, ctx) => {
      const res = await api.post(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "skills", data: skills },
        ctx.mcpReq.signal
      );
      return {
        content: [{ type: "text", text: `Updated skills on resume \`${resume_id}\`.` }],
        structuredContent: res
      };
    }
  );
  server.registerTool(
    "resumely_update_resume_personal_info",
    {
      title: "Update Personal Info",
      description: "Update personal contact fields on a resume (name, email, phone, location, LinkedIn, GitHub, website).",
      inputSchema: z2.strictObject({
        resume_id: z2.string().min(1).describe("Resume ID"),
        name: z2.string().min(1).optional(),
        email: z2.email().optional(),
        phone: z2.string().optional(),
        location: z2.string().optional(),
        linkedin: z2.string().optional(),
        github: z2.string().optional(),
        website: z2.string().optional()
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async ({ resume_id, ...updates }, ctx) => {
      const { resume } = await api.get(
        `/mcp/resumes/get?id=${encodeURIComponent(resume_id)}`,
        ctx.mcpReq.signal
      );
      const merged = { ...resume.personalInfo, ...updates };
      const res = await api.post(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "personalInfo", data: merged },
        ctx.mcpReq.signal
      );
      return {
        content: [{ type: "text", text: `Updated personal info on resume \`${resume_id}\`.` }],
        structuredContent: res
      };
    }
  );
  server.registerTool(
    "resumely_add_experience",
    {
      title: "Add Work Experience",
      description: "Prepend a new work experience entry to a resume.",
      inputSchema: z2.strictObject({
        resume_id: z2.string().min(1).describe("Resume ID"),
        company: z2.string().min(1).describe("Company name"),
        position: z2.string().min(1).describe("Job title / position"),
        location: z2.string().optional().describe("Work location"),
        start_date: z2.string().min(1).describe("Start date (e.g. 'Jan 2023')"),
        end_date: z2.string().optional().describe("End date (omit if current)"),
        current: z2.boolean().default(false).describe("Whether this is a current role"),
        bullets: z2.array(z2.string().min(1)).default([]).describe("Achievement bullet points")
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true
      }
    },
    async (args, ctx) => {
      const { resume } = await api.get(
        `/mcp/resumes/get?id=${encodeURIComponent(args.resume_id)}`,
        ctx.mcpReq.signal
      );
      const newEntry = {
        id: `exp-${Date.now()}`,
        company: args.company,
        position: args.position,
        location: args.location ?? null,
        startDate: args.start_date,
        endDate: args.end_date ?? null,
        current: args.current,
        bullets: args.bullets
      };
      const updated = [newEntry, ...resume.experience ?? []];
      const res = await api.post(
        "/mcp/resumes/update-section",
        { resumeId: args.resume_id, section: "experience", data: updated },
        ctx.mcpReq.signal
      );
      return {
        content: [
          {
            type: "text",
            text: `Added experience **${args.position}** @ **${args.company}** to resume \`${args.resume_id}\`.`
          }
        ],
        structuredContent: res
      };
    }
  );
  server.registerTool(
    "resumely_add_project",
    {
      title: "Add Project",
      description: "Add a new project entry to a resume.",
      inputSchema: z2.strictObject({
        resume_id: z2.string().min(1).describe("Resume ID"),
        name: z2.string().min(1).describe("Project name"),
        description: z2.string().min(1).describe("Short project description"),
        technologies: z2.array(z2.string().min(1)).default([]).describe("Technologies used"),
        link: z2.url().optional().describe("Project URL or repository link"),
        bullets: z2.array(z2.string().min(1)).default([]).describe("Impact bullet points")
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true
      }
    },
    async (args, ctx) => {
      const { resume } = await api.get(
        `/mcp/resumes/get?id=${encodeURIComponent(args.resume_id)}`,
        ctx.mcpReq.signal
      );
      const newProject = {
        id: `proj-${Date.now()}`,
        name: args.name,
        description: args.description,
        technologies: args.technologies,
        link: args.link ?? null,
        bullets: args.bullets
      };
      const updated = [...resume.projects ?? [], newProject];
      const res = await api.post(
        "/mcp/resumes/update-section",
        { resumeId: args.resume_id, section: "projects", data: updated },
        ctx.mcpReq.signal
      );
      return {
        content: [
          {
            type: "text",
            text: `Added project **${args.name}** to resume \`${args.resume_id}\`.`
          }
        ],
        structuredContent: res
      };
    }
  );
  server.registerTool(
    "resumely_update_projects",
    {
      title: "Replace Resume Projects",
      description: "Replace the entire projects section of a resume with an exact ordered list of projects.",
      inputSchema: z2.strictObject({
        resume_id: z2.string().min(1).describe("Resume ID"),
        projects: z2.array(
          z2.strictObject({
            id: z2.string().min(1).optional(),
            name: z2.string().min(1),
            description: z2.string().min(1),
            technologies: z2.array(z2.string().min(1)).default([]),
            link: z2.url().optional(),
            bullets: z2.array(z2.string().min(1)).default([])
          })
        ).describe("Ordered list of projects to set on the resume")
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async ({ resume_id, projects }, ctx) => {
      const normalized = projects.map((p, idx) => ({
        id: p.id || `proj-${Date.now()}-${idx}`,
        name: p.name,
        description: p.description,
        technologies: p.technologies,
        link: p.link ?? null,
        bullets: p.bullets
      }));
      const res = await api.post(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "projects", data: normalized },
        ctx.mcpReq.signal
      );
      return {
        content: [
          {
            type: "text",
            text: `Replaced projects on resume \`${resume_id}\` (${normalized.length} project(s): ${normalized.map((p) => p.name).join(", ")}).`
          }
        ],
        structuredContent: res
      };
    }
  );
  server.registerTool(
    "resumely_update_project",
    {
      title: "Update Project",
      description: "Update an existing project on a resume, matched by project_id or project_name.",
      inputSchema: z2.strictObject({
        resume_id: z2.string().min(1).describe("Resume ID"),
        project_id: z2.string().min(1).optional().describe("Existing project ID"),
        project_name: z2.string().min(1).optional().describe("Existing project name (case-insensitive fallback if project_id omitted)"),
        name: z2.string().min(1).optional().describe("New project name"),
        description: z2.string().min(1).optional().describe("New project description"),
        technologies: z2.array(z2.string().min(1)).optional().describe("New technologies list"),
        link: z2.url().nullable().optional().describe("New project URL (or null to clear)"),
        bullets: z2.array(z2.string().min(1)).optional().describe("New bullet points")
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async ({ resume_id, project_id, project_name, ...updates }, ctx) => {
      if (!project_id && !project_name) {
        throw new Error("Provide either 'project_id' or 'project_name' to identify the project.");
      }
      const { resume } = await api.get(
        `/mcp/resumes/get?id=${encodeURIComponent(resume_id)}`,
        ctx.mcpReq.signal
      );
      const projects = resume.projects ?? [];
      const targetIdx = projects.findIndex(
        (p) => project_id ? p.id === project_id : p.name.trim().toLowerCase() === project_name.trim().toLowerCase()
      );
      if (targetIdx === -1) {
        throw new Error(
          `Project not found on resume '${resume_id}' (${project_id ?? project_name}).`
        );
      }
      const existing = projects[targetIdx];
      const merged = {
        ...existing,
        ...updates.name !== void 0 ? { name: updates.name } : {},
        ...updates.description !== void 0 ? { description: updates.description } : {},
        ...updates.technologies !== void 0 ? { technologies: updates.technologies } : {},
        ...updates.link !== void 0 ? { link: updates.link } : {},
        ...updates.bullets !== void 0 ? { bullets: updates.bullets } : {}
      };
      const nextProjects = [...projects];
      nextProjects[targetIdx] = merged;
      const res = await api.post(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "projects", data: nextProjects },
        ctx.mcpReq.signal
      );
      return {
        content: [
          {
            type: "text",
            text: `Updated project **${merged.name}** on resume \`${resume_id}\`.`
          }
        ],
        structuredContent: res
      };
    }
  );
  server.registerTool(
    "resumely_delete_project",
    {
      title: "Delete Project",
      description: "Remove a project from a resume, matched by project_id or project_name.",
      inputSchema: z2.strictObject({
        resume_id: z2.string().min(1).describe("Resume ID"),
        project_id: z2.string().min(1).optional().describe("Project ID to remove"),
        project_name: z2.string().min(1).optional().describe("Project name to remove (case-insensitive)")
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async ({ resume_id, project_id, project_name }, ctx) => {
      if (!project_id && !project_name) {
        throw new Error("Provide either 'project_id' or 'project_name' to identify the project.");
      }
      const { resume } = await api.get(
        `/mcp/resumes/get?id=${encodeURIComponent(resume_id)}`,
        ctx.mcpReq.signal
      );
      const projects = resume.projects ?? [];
      const filtered = projects.filter(
        (p) => project_id ? p.id !== project_id : p.name.trim().toLowerCase() !== project_name.trim().toLowerCase()
      );
      if (filtered.length === projects.length) {
        throw new Error(
          `Project not found on resume '${resume_id}' (${project_id ?? project_name}).`
        );
      }
      const res = await api.post(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "projects", data: filtered },
        ctx.mcpReq.signal
      );
      return {
        content: [
          {
            type: "text",
            text: `Removed project \`${project_id ?? project_name}\` from resume \`${resume_id}\`. Remaining: ${filtered.length}.`
          }
        ],
        structuredContent: res
      };
    }
  );
  server.registerTool(
    "resumely_update_certifications",
    {
      title: "Update Certifications",
      description: "Replace (or clear with []) the certifications section of a resume.",
      inputSchema: z2.strictObject({
        resume_id: z2.string().min(1).describe("Resume ID"),
        certifications: z2.array(
          z2.strictObject({
            id: z2.string().min(1).optional(),
            name: z2.string().min(1),
            issuer: z2.string().min(1),
            date: z2.string().nullable().optional(),
            link: z2.url().nullable().optional()
          })
        ).describe("Certifications list (pass [] to remove all certifications)")
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async ({ resume_id, certifications }, ctx) => {
      const normalized = certifications.map((c, idx) => ({
        id: c.id || `cert-${Date.now()}-${idx}`,
        name: c.name,
        issuer: c.issuer,
        date: c.date ?? null,
        link: c.link ?? null
      }));
      const res = await api.post(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "certifications", data: normalized },
        ctx.mcpReq.signal
      );
      return {
        content: [
          {
            type: "text",
            text: `Updated certifications on resume \`${resume_id}\` (${normalized.length} item(s)).`
          }
        ],
        structuredContent: res
      };
    }
  );
  server.registerTool(
    "resumely_update_achievements",
    {
      title: "Update Achievements",
      description: "Replace (or clear with []) the achievements section of a resume.",
      inputSchema: z2.strictObject({
        resume_id: z2.string().min(1).describe("Resume ID"),
        achievements: z2.array(
          z2.strictObject({
            id: z2.string().min(1).optional(),
            title: z2.string().min(1),
            description: z2.string().default("")
          })
        ).describe("Achievements list (pass [] to remove all achievements)")
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async ({ resume_id, achievements }, ctx) => {
      const normalized = achievements.map((a, idx) => ({
        id: a.id || `ach-${Date.now()}-${idx}`,
        title: a.title,
        description: a.description
      }));
      const res = await api.post(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "achievements", data: normalized },
        ctx.mcpReq.signal
      );
      return {
        content: [
          {
            type: "text",
            text: `Updated achievements on resume \`${resume_id}\` (${normalized.length} item(s)).`
          }
        ],
        structuredContent: res
      };
    }
  );
  server.registerTool(
    "resumely_get_resume_pdf",
    {
      title: "Get Resume PDF",
      description: "Render a resume version to PDF, returning page count, byte size, template used, and optionally base64. Saving a path is supported only by the local stdio server; remote connections must omit save_to_path.",
      inputSchema: z2.strictObject({
        resume_id: z2.string().min(1).describe("Resume version ID"),
        template: z2.enum(["classic", "latex", "two-column"]).optional().describe("Optional PDF template override (defaults to resume settings layout)"),
        save_to_path: z2.string().min(1).optional().describe("Optional local file path to write the rendered PDF"),
        include_base64: z2.boolean().default(false).describe("Include base64-encoded PDF bytes in the response (default: false)")
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async ({ resume_id, template, save_to_path, include_base64 }, ctx) => {
      if (save_to_path && !options.allowLocalFileWrites) {
        return { isError: true, content: [{ type: "text", text: "Remote PDF export cannot write server files. Omit save_to_path and use include_base64=true." }] };
      }
      const { resume } = await api.get(
        `/mcp/resumes/get?id=${encodeURIComponent(resume_id)}`,
        ctx.mcpReq.signal
      );
      const { renderResumePdfBuffer: renderResumePdfBuffer2 } = await Promise.resolve().then(() => (init_render_pdf_buffer(), render_pdf_buffer_exports));
      const { buffer, pageCount, template: usedTemplate } = await renderResumePdfBuffer2(
        resume,
        template
      );
      let savedPath = null;
      if (save_to_path) {
        const fs2 = await import("node:fs/promises");
        const path2 = await import("node:path");
        const resolved = path2.resolve(save_to_path);
        await fs2.mkdir(path2.dirname(resolved), { recursive: true });
        await fs2.writeFile(resolved, buffer);
        savedPath = resolved;
      }
      const result = {
        resumeId: resume_id,
        name: resume.name,
        template: usedTemplate,
        pageCount,
        sizeBytes: buffer.byteLength,
        ...savedPath ? { savedPath } : {},
        ...include_base64 ? { pdfBase64: buffer.toString("base64") } : {}
      };
      return {
        content: [
          {
            type: "text",
            text: `Rendered PDF for **${resume.name}** (\`${resume_id}\`): **${pageCount} page(s)**, ${buffer.byteLength} bytes, template \`${usedTemplate}\`` + (savedPath ? `, saved to \`${savedPath}\`` : "") + "."
          }
        ],
        structuredContent: result
      };
    }
  );
  server.registerTool(
    "resumely_tailor_resume_for_job",
    {
      title: "Tailor Resume for Job",
      description: `Generate an AI-tailored resume version for a tracked job application and link it automatically.

Uses your master resume by default unless master_resume_id is specified.`,
      inputSchema: z2.strictObject({
        job_id: z2.string().min(1).describe("Target job application ID"),
        master_resume_id: z2.string().optional().describe("Optional master resume ID (defaults to your primary master resume)")
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true
      }
    },
    async ({ job_id, master_resume_id }, ctx) => {
      const result = await api.post(
        "/mcp/resumes/tailor",
        {
          applicationId: job_id,
          ...master_resume_id ? { masterResumeId: master_resume_id } : {}
        },
        ctx.mcpReq.signal
      );
      return {
        content: [
          {
            type: "text",
            text: `Tailored resume created (\`${result.versionId}\`) and linked to job \`${job_id}\`.`
          }
        ],
        structuredContent: result
      };
    }
  );
}

// convex/lib/oauthStore.ts
var import_zod2 = require("zod");
var text = import_zod2.z.string().min(1).max(2048);
var digest = import_zod2.z.string().regex(/^[a-f0-9]{64}$/);
var clientIdSchema = import_zod2.z.string().regex(/^rsm_client_[A-Za-z0-9_-]{43}$/);
var binding = import_zod2.z.object({ clientId: clientIdSchema, resource: text });
var fail = (error, description) => ({ error, description });
async function executeOAuthOperation(ctx, operation, input) {
  const now = Date.now();
  if (operation === "listKeys" || operation === "createKey" || operation === "revokeKey") {
    const a = import_zod2.z.object({ email: import_zod2.z.string().email(), name: import_zod2.z.string().min(1).max(64).optional(), tokenHash: digest.optional(), tokenPrefix: import_zod2.z.string().max(32).optional(), tokenId: import_zod2.z.string().optional() }).parse(input);
    const user = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", a.email)).unique();
    if (!user) return fail("access_denied", "Sign in to Resumely first");
    if (operation === "createKey") {
      if (!a.name || !a.tokenHash || !a.tokenPrefix) return fail("invalid_request", "Missing key details");
      const id = await ctx.db.insert("mcpTokens", { userId: user._id, name: a.name, tokenHash: a.tokenHash, tokenPrefix: a.tokenPrefix, createdAt: now });
      return { keyId: id, createdAt: now };
    }
    if (operation === "revokeKey") {
      const id = a.tokenId ? ctx.db.normalizeId("mcpTokens", a.tokenId) : null;
      const token = id ? await ctx.db.get(id) : null;
      if (!token || token.userId !== user._id || token.oauthGrantId) return fail("access_denied", "Key not found");
      await ctx.db.patch(token._id, { revokedAt: now });
      return { revoked: true };
    }
    const tokens = await ctx.db.query("mcpTokens").withIndex("by_user_and_oauthGrantId", (q) => q.eq("userId", user._id).eq("oauthGrantId", void 0)).order("desc").take(50);
    return { keys: tokens.map((t) => ({ _id: t._id, name: t.name, lastUsedAt: t.lastUsedAt ?? null, createdAt: t.createdAt, revokedAt: t.revokedAt ?? null })) };
  }
  if (operation === "connections" || operation === "disconnect") {
    const a = import_zod2.z.object({ email: import_zod2.z.string().email(), grantId: import_zod2.z.string().optional() }).parse(input);
    const user = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", a.email)).unique();
    if (!user) return fail("access_denied", "Sign in to Resumely first");
    const grants = await ctx.db.query("oauthGrants").withIndex("by_userId", (q) => q.eq("userId", user._id)).order("desc").take(100);
    if (operation === "disconnect") {
      const grant = grants.find((g) => g._id === a.grantId);
      if (!grant) return fail("access_denied", "Connection not found");
      await ctx.db.patch(grant._id, { revokedAt: now });
      return { revoked: true };
    }
    return { connections: grants.filter((g) => g.revokedAt === void 0 && g.expiresAt > now).map((g) => ({ id: g._id, clientName: g.clientName, createdAt: g.createdAt, expiresAt: g.expiresAt })) };
  }
  if (operation === "register") {
    const a = import_zod2.z.object({ clientId: clientIdSchema, clientName: import_zod2.z.string().min(1).max(100), redirectUris: import_zod2.z.array(import_zod2.z.string().url()).min(1).max(5), registrationBucket: digest }).parse(input);
    const bucket = await ctx.db.query("oauthRegistrationLimits").withIndex("by_bucket", (q) => q.eq("bucket", a.registrationBucket)).unique();
    if (bucket && bucket.windowStart > now - 36e5 && bucket.count >= 20) return fail("temporarily_unavailable", "Too many client registrations. Try again later.");
    if (bucket) await ctx.db.patch(bucket._id, { count: bucket.windowStart > now - 36e5 ? bucket.count + 1 : 1, windowStart: bucket.windowStart > now - 36e5 ? bucket.windowStart : now });
    else await ctx.db.insert("oauthRegistrationLimits", { bucket: a.registrationBucket, count: 1, windowStart: now });
    await ctx.db.insert("oauthClients", { clientId: a.clientId, clientName: a.clientName, redirectUris: a.redirectUris, createdAt: now });
    return { clientId: a.clientId };
  }
  if (operation === "client") {
    const a = import_zod2.z.object({ clientId: clientIdSchema, redirectUri: text }).parse(input);
    const client = await ctx.db.query("oauthClients").withIndex("by_clientId", (q) => q.eq("clientId", a.clientId)).unique();
    if (!client || !client.redirectUris.includes(a.redirectUri)) return fail("invalid_client", "Unknown client or callback URL");
    return { clientName: client.clientName };
  }
  if (operation === "authorize") {
    const a = binding.extend({ email: import_zod2.z.string().email(), redirectUri: text, codeHash: digest, challenge: import_zod2.z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).parse(input);
    const client = await ctx.db.query("oauthClients").withIndex("by_clientId", (q) => q.eq("clientId", a.clientId)).unique();
    if (!client || !client.redirectUris.includes(a.redirectUri)) return fail("invalid_client", "Unknown client or callback URL");
    const user = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", a.email)).unique();
    if (!user) return fail("access_denied", "Sign in to your Resumely account first");
    await ctx.db.insert("oauthCodes", { codeHash: a.codeHash, userId: user._id, clientId: a.clientId, redirectUri: a.redirectUri, challenge: a.challenge, resource: a.resource, expiresAt: now + 3e5 });
    return { approved: true };
  }
  if (operation === "exchange") {
    const a = binding.extend({ codeHash: digest, redirectUri: text, challenge: text, accessHash: digest, refreshHash: digest }).parse(input);
    const code = await ctx.db.query("oauthCodes").withIndex("by_codeHash", (q) => q.eq("codeHash", a.codeHash)).unique();
    if (!code || code.consumedAt !== void 0 || code.expiresAt <= now || code.clientId !== a.clientId || code.redirectUri !== a.redirectUri || code.resource !== a.resource || code.challenge !== a.challenge) return fail("invalid_grant", "Authorization code is invalid or expired");
    const client = await ctx.db.query("oauthClients").withIndex("by_clientId", (q) => q.eq("clientId", a.clientId)).unique();
    if (!client) return fail("invalid_client", "Unknown client");
    await ctx.db.patch(code._id, { consumedAt: now });
    const grantId = await ctx.db.insert("oauthGrants", { userId: code.userId, clientId: code.clientId, clientName: client.clientName, resource: code.resource, createdAt: now, expiresAt: now + 30 * 864e5 });
    await ctx.db.insert("oauthRefreshTokens", { tokenHash: a.refreshHash, grantId, createdAt: now, expiresAt: now + 30 * 864e5 });
    await ctx.db.insert("mcpTokens", { userId: code.userId, name: `Connected: ${client.clientName}`, tokenHash: a.accessHash, tokenPrefix: "OAuth access token", createdAt: now, expiresAt: now + 36e5, oauthGrantId: grantId });
    return { issued: true };
  }
  if (operation === "refresh") {
    const a = binding.extend({ refreshHash: digest, accessHash: digest, nextRefreshHash: digest }).parse(input);
    const refresh = await ctx.db.query("oauthRefreshTokens").withIndex("by_tokenHash", (q) => q.eq("tokenHash", a.refreshHash)).unique();
    const grant = refresh ? await ctx.db.get(refresh.grantId) : null;
    if (!refresh || !grant || grant.clientId !== a.clientId || grant.resource !== a.resource || grant.revokedAt !== void 0 || grant.expiresAt <= now) return fail("invalid_grant", "Refresh token is invalid or expired");
    if (refresh.usedAt !== void 0) {
      await ctx.db.patch(grant._id, { revokedAt: now });
      return fail("invalid_grant", "Refresh token reuse detected. Reconnect Resumely.");
    }
    await ctx.db.patch(refresh._id, { usedAt: now });
    await ctx.db.insert("oauthRefreshTokens", { tokenHash: a.nextRefreshHash, grantId: grant._id, createdAt: now, expiresAt: grant.expiresAt });
    await ctx.db.insert("mcpTokens", { userId: grant.userId, name: `Connected: ${grant.clientName}`, tokenHash: a.accessHash, tokenPrefix: "OAuth access token", createdAt: now, expiresAt: now + 36e5, oauthGrantId: grant._id });
    return { issued: true };
  }
  if (operation === "verify") {
    const a = import_zod2.z.object({ tokenHash: digest }).parse(input);
    const token = await ctx.db.query("mcpTokens").withIndex("by_token_hash", (q) => q.eq("tokenHash", a.tokenHash)).unique();
    if (!token || token.revokedAt !== void 0 || token.expiresAt !== void 0 && token.expiresAt <= now) return fail("invalid_token", "Invalid access token");
    if (token.oauthGrantId) {
      const grant = await ctx.db.get(token.oauthGrantId);
      if (!grant || grant.revokedAt !== void 0 || grant.expiresAt <= now) return fail("invalid_token", "Connection expired or revoked");
    }
    return { valid: true };
  }
  if (operation === "revoke") {
    const a = import_zod2.z.object({ clientId: clientIdSchema, tokenHash: digest }).parse(input);
    const refresh = await ctx.db.query("oauthRefreshTokens").withIndex("by_tokenHash", (q) => q.eq("tokenHash", a.tokenHash)).unique();
    const access = await ctx.db.query("mcpTokens").withIndex("by_token_hash", (q) => q.eq("tokenHash", a.tokenHash)).unique();
    const grantId = refresh?.grantId ?? access?.oauthGrantId;
    const grant = grantId ? await ctx.db.get(grantId) : null;
    if (grant && grant.clientId === a.clientId) await ctx.db.patch(grant._id, { revokedAt: now });
    return { revoked: true };
  }
  return fail("invalid_request", "Unknown OAuth operation");
}

// src/lib/oauth/protocol.ts
var import_node_crypto = require("node:crypto");
var OAUTH_SCOPE = "resumely";
var REFRESH_TOKEN_SECONDS = 30 * 24 * 3600;
var OAuthError = class extends Error {
  constructor(error, message, status = 400) {
    super(message);
    this.error = error;
    this.status = status;
  }
};
function oauthOrigin() {
  const url2 = new URL(process.env.OAUTH_ISSUER_URL || "https://resumely.tech");
  if (url2.protocol !== "https:" && !(process.env.NODE_ENV !== "production" && url2.hostname === "localhost")) {
    throw new Error("OAUTH_ISSUER_URL must use HTTPS");
  }
  if (url2.username || url2.password || url2.search || url2.hash || url2.pathname !== "/") {
    throw new Error("OAUTH_ISSUER_URL must be an origin without a path");
  }
  return url2.origin;
}
var resourceUrl = () => `${oauthOrigin()}/api/mcp`;
var hashToken = (value) => (0, import_node_crypto.createHash)("sha256").update(value).digest("hex");
var newSecret = (prefix) => `${prefix}${(0, import_node_crypto.randomBytes)(32).toString("base64url")}`;
function required(value, name, max = 2048) {
  if (typeof value !== "string" || !value || value.length > max) {
    throw new OAuthError("invalid_request", `Invalid ${name}`);
  }
  return value;
}
function validateRedirect(value) {
  const raw = required(value, "redirect_uri");
  let url2;
  try {
    url2 = new URL(raw);
  } catch {
    throw new OAuthError("invalid_redirect_uri", "An absolute HTTPS callback is required");
  }
  if (url2.protocol !== "https:" || url2.username || url2.password || url2.hash) {
    throw new OAuthError("invalid_redirect_uri", "An HTTPS callback without credentials or a fragment is required");
  }
  return raw;
}
function validateResource(value) {
  if (value !== resourceUrl()) throw new OAuthError("invalid_target", "The resource must identify the Resumely MCP server");
  return resourceUrl();
}
function validateScope(value) {
  if (value !== void 0 && value !== null && value !== OAUTH_SCOPE) {
    throw new OAuthError("invalid_scope", "Only the resumely scope is supported");
  }
  return OAUTH_SCOPE;
}
function parseRegistration(body) {
  if (!Array.isArray(body.redirect_uris) || body.redirect_uris.length < 1 || body.redirect_uris.length > 5) {
    throw new OAuthError("invalid_client_metadata", "Provide between one and five callback URLs");
  }
  const redirectUris = [...new Set(body.redirect_uris.map(validateRedirect))];
  if (body.token_endpoint_auth_method !== void 0 && body.token_endpoint_auth_method !== "none") {
    throw new OAuthError("invalid_client_metadata", "Public clients must use token_endpoint_auth_method=none");
  }
  for (const [key, allowed] of [["grant_types", ["authorization_code", "refresh_token"]], ["response_types", ["code"]]]) {
    const values = body[key];
    if (values !== void 0 && (!Array.isArray(values) || !values.length || values.some((v) => !allowed.includes(v)))) {
      throw new OAuthError("invalid_client_metadata", `Unsupported ${key}`);
    }
  }
  validateScope(body.scope);
  return { clientName: required(body.client_name ?? "MCP client", "client_name", 100), redirectUris };
}
function parseAuthorization(params) {
  for (const key of params.keys()) {
    if (params.getAll(key).length > 1) throw new OAuthError("invalid_request", `Duplicate ${key}`);
  }
  if (params.get("response_type") !== "code") throw new OAuthError("unsupported_response_type", "Use response_type=code");
  if (params.get("code_challenge_method") !== "S256") throw new OAuthError("invalid_request", "S256 PKCE is required");
  const challenge = required(params.get("code_challenge"), "code_challenge", 43);
  if (!/^[A-Za-z0-9_-]{43}$/.test(challenge)) throw new OAuthError("invalid_request", "Invalid S256 challenge");
  const state = params.get("state");
  if (state !== null && state.length > 2048) throw new OAuthError("invalid_request", "State is too long");
  return {
    clientId: required(params.get("client_id"), "client_id", 100),
    redirectUri: validateRedirect(params.get("redirect_uri")),
    resource: validateResource(params.get("resource")),
    scope: validateScope(params.get("scope") ?? void 0),
    challenge,
    state
  };
}
function pkceChallenge(verifier2) {
  if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier2)) throw new OAuthError("invalid_grant", "Invalid PKCE verifier");
  return (0, import_node_crypto.createHash)("sha256").update(verifier2).digest("base64url");
}
function authorizationRedirect(redirectUri, state, values) {
  const url2 = new URL(redirectUri);
  for (const [key, value] of Object.entries({ ...values, iss: oauthOrigin() })) url2.searchParams.set(key, value);
  if (state !== null) url2.searchParams.set("state", state);
  return url2.toString();
}
async function boundedBody(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new OAuthError("invalid_request", "A request body is required");
  const chunks = [];
  let size = 0;
  for (; ; ) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 16384) {
      await reader.cancel();
      throw new OAuthError("invalid_request", "Request body is too large", 413);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

// tests/oauth.test.ts
function database() {
  const tables = /* @__PURE__ */ new Map();
  let sequence = 0;
  const db = {
    query(table) {
      let rows = [...tables.get(table) ?? []];
      const query = {
        withIndex(_name, build) {
          build({ eq(field, value) {
            rows = rows.filter((row) => row[field] === value);
            return this;
          } });
          return query;
        },
        order() {
          rows.reverse();
          return query;
        },
        async take(n) {
          return rows.slice(0, n);
        },
        async unique() {
          import_node_assert.strict.ok(rows.length <= 1);
          return rows[0] ?? null;
        }
      };
      return query;
    },
    async insert(table, fields) {
      const row = { ...fields, _id: `${table}:${++sequence}` };
      tables.set(table, [...tables.get(table) ?? [], row]);
      return row._id;
    },
    async get(id) {
      return [...tables.values()].flat().find((row) => row._id === id) ?? null;
    },
    normalizeId(table, id) {
      return id.startsWith(table + ":") ? id : null;
    },
    async patch(id, fields) {
      const row = await db.get(id);
      import_node_assert.strict.ok(row);
      Object.assign(row, fields);
    }
  };
  const ctx = { db };
  return { db, tables, call: (operation, args) => executeOAuthOperation(ctx, operation, args) };
}
var verifier = "a".repeat(43);
var callback = "https://chatgpt.com/connector_platform_oauth_redirect";
var resource = resourceUrl();
(0, import_node_test.test)("backend assertions reject tampering, expired signatures, missing secrets and long-lived claims", async () => {
  const secret = "s".repeat(64);
  const payload = JSON.stringify({ operation: "authorize", args: { email: "owner@example.com" }, expiresAt: Date.now() + 6e4 });
  const sign = (text2) => (0, import_node_crypto2.createHmac)("sha256", secret).update(text2).digest("hex");
  import_node_assert.strict.equal((await verifyOAuthAssertion(payload, sign(payload), secret)).args.email, "owner@example.com");
  await import_node_assert.strict.rejects(() => verifyOAuthAssertion(payload.replace("owner", "attacker"), sign(payload), secret));
  await import_node_assert.strict.rejects(() => verifyOAuthAssertion(payload, sign(payload), void 0));
  for (const expiresAt of [Date.now() - 1, Date.now() + 36e5]) {
    const invalid = JSON.stringify({ operation: "authorize", args: {}, expiresAt });
    await import_node_assert.strict.rejects(() => verifyOAuthAssertion(invalid, sign(invalid), secret));
  }
});
async function fixture() {
  const store = database();
  const clientId = newSecret("rsm_client_");
  await store.call("register", { clientId, clientName: "Test client", redirectUris: [callback], registrationBucket: hashToken("test") });
  await store.db.insert("users", { email: "owner@example.com" });
  const codeHash = hashToken(newSecret("rsm_code_"));
  await store.call("authorize", { clientId, email: "owner@example.com", redirectUri: callback, codeHash, challenge: pkceChallenge(verifier), resource });
  const exchange = { clientId, codeHash, redirectUri: callback, challenge: pkceChallenge(verifier), resource, accessHash: hashToken("access"), refreshHash: hashToken("refresh") };
  return { ...store, clientId, codeHash, exchange };
}
(0, import_node_test.test)("RFC 7636 S256 example", () => {
  import_node_assert.strict.equal(pkceChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"), "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
});
(0, import_node_test.test)("registration rejects unsafe callbacks and unsupported client authentication", () => {
  for (const uri of ["http://evil.test/cb", "https://user:pass@example.com/cb", "https://example.com/#token", "javascript:alert(1)", "/relative"]) import_node_assert.strict.throws(() => validateRedirect(uri));
  import_node_assert.strict.throws(() => parseRegistration({ redirect_uris: [callback], token_endpoint_auth_method: "client_secret_post" }));
  import_node_assert.strict.throws(() => parseRegistration({ redirect_uris: Array(6).fill(callback) }));
});
(0, import_node_test.test)("authorization requires a bound resource, code flow, S256 and unique parameters", () => {
  const p = new URLSearchParams({ client_id: newSecret("rsm_client_"), redirect_uri: callback, resource, response_type: "code", code_challenge_method: "S256", code_challenge: pkceChallenge(verifier), state: "opaque+state" });
  import_node_assert.strict.equal(parseAuthorization(p).state, "opaque+state");
  for (const [key, bad] of [["resource", "https://other.test/mcp"], ["response_type", "token"], ["code_challenge_method", "plain"], ["code_challenge", "short"], ["scope", "admin"]]) {
    const invalid = new URLSearchParams(p);
    invalid.set(key, bad);
    import_node_assert.strict.throws(() => parseAuthorization(invalid));
  }
  p.append("redirect_uri", "https://evil.test");
  import_node_assert.strict.throws(() => parseAuthorization(p));
});
(0, import_node_test.test)("authorization response preserves state and includes issuer", () => {
  const url2 = new URL(authorizationRedirect(callback, "opaque+state", { code: "secret" }));
  import_node_assert.strict.equal(url2.searchParams.get("state"), "opaque+state");
  import_node_assert.strict.equal(url2.searchParams.get("iss"), "https://resumely.tech");
  import_node_assert.strict.equal(url2.searchParams.get("code"), "secret");
});
(0, import_node_test.test)("body size is bounded even without Content-Length", async () => {
  await import_node_assert.strict.rejects(() => boundedBody(new Request("https://example.com", { method: "POST", body: "a".repeat(16385) })));
});
(0, import_node_test.test)("successful exchange stores only hashes and enforces single use", async () => {
  const f = await fixture();
  import_node_assert.strict.deepEqual(await f.call("exchange", f.exchange), { issued: true });
  import_node_assert.strict.equal((await f.call("exchange", f.exchange)).error, "invalid_grant");
  import_node_assert.strict.ok(!JSON.stringify([...f.tables.values()]).includes('"access"'));
  import_node_assert.strict.deepEqual(await f.call("verify", { tokenHash: f.exchange.accessHash }), { valid: true });
});
for (const [field, bad] of [["challenge", "wrong"], ["redirectUri", callback + "/"], ["resource", "https://other.test"], ["clientId", "rsm_client_" + "b".repeat(43)]]) {
  (0, import_node_test.test)(`code exchange rejects mismatched ${field}`, async () => {
    const f = await fixture();
    import_node_assert.strict.equal((await f.call("exchange", { ...f.exchange, [field]: bad })).error, "invalid_grant");
    import_node_assert.strict.deepEqual(await f.call("exchange", f.exchange), { issued: true });
  });
}
(0, import_node_test.test)("expired codes and access tokens cannot be used", async () => {
  const f = await fixture();
  f.tables.get("oauthCodes")[0].expiresAt = Date.now() - 1;
  import_node_assert.strict.equal((await f.call("exchange", f.exchange)).error, "invalid_grant");
  f.tables.get("oauthCodes")[0].expiresAt = Date.now() + 1e4;
  await f.call("exchange", f.exchange);
  f.tables.get("mcpTokens")[0].expiresAt = Date.now() - 1;
  import_node_assert.strict.equal((await f.call("verify", { tokenHash: f.exchange.accessHash })).error, "invalid_token");
});
(0, import_node_test.test)("refresh rotation rejects reuse and revokes the entire grant", async () => {
  const f = await fixture();
  await f.call("exchange", f.exchange);
  const args = { clientId: f.clientId, resource, refreshHash: f.exchange.refreshHash, nextRefreshHash: hashToken("next-refresh"), accessHash: hashToken("next-access") };
  import_node_assert.strict.deepEqual(await f.call("refresh", args), { issued: true });
  import_node_assert.strict.equal((await f.call("refresh", args)).error, "invalid_grant");
  import_node_assert.strict.equal((await f.call("verify", { tokenHash: args.accessHash })).error, "invalid_token");
  import_node_assert.strict.equal((await f.call("refresh", { ...args, refreshHash: args.nextRefreshHash })).error, "invalid_grant");
});
(0, import_node_test.test)("revocation is client bound and invalidates both access and refresh", async () => {
  const f = await fixture();
  await f.call("exchange", f.exchange);
  await f.call("revoke", { clientId: "rsm_client_" + "b".repeat(43), tokenHash: f.exchange.refreshHash });
  import_node_assert.strict.deepEqual(await f.call("verify", { tokenHash: f.exchange.accessHash }), { valid: true });
  await f.call("revoke", { clientId: f.clientId, tokenHash: f.exchange.refreshHash });
  import_node_assert.strict.equal((await f.call("verify", { tokenHash: f.exchange.accessHash })).error, "invalid_token");
});
(0, import_node_test.test)("approval and disconnection are bound to the server-asserted account", async () => {
  const f = await fixture();
  await f.call("exchange", f.exchange);
  await f.db.insert("users", { email: "other@example.com" });
  const grantId = f.tables.get("oauthGrants")[0]._id;
  import_node_assert.strict.equal((await f.call("disconnect", { email: "other@example.com", grantId })).error, "access_denied");
  import_node_assert.strict.deepEqual(await f.call("disconnect", { email: "owner@example.com", grantId }), { revoked: true });
  import_node_assert.strict.equal((await f.call("verify", { tokenHash: f.exchange.accessHash })).error, "invalid_token");
});
(0, import_node_test.test)("DCR rate limit rejects excess registrations", async () => {
  const f = await fixture();
  const args = { clientName: "Test", redirectUris: [callback], registrationBucket: hashToken("limit") };
  for (let i = 0; i < 20; i++) import_node_assert.strict.ok(!("error" in await f.call("register", { ...args, clientId: newSecret("rsm_client_") })));
  import_node_assert.strict.equal((await f.call("register", { ...args, clientId: newSecret("rsm_client_") })).error, "temporarily_unavailable");
});
(0, import_node_test.test)("personal API keys are managed only for the server-asserted account", async () => {
  const f = await fixture();
  await f.db.insert("users", { email: "other@example.com" });
  const created = await f.call("createKey", { email: "owner@example.com", name: "Review test", tokenHash: hashToken("personal-key"), tokenPrefix: "rsm_live_redacted" });
  import_node_assert.strict.ok("keyId" in created && created.keyId);
  const keyId = created.keyId;
  import_node_assert.strict.equal((await f.call("revokeKey", { email: "other@example.com", tokenId: keyId })).error, "access_denied");
  import_node_assert.strict.equal((await f.call("listKeys", { email: "missing@example.com" })).error, "access_denied");
  const listed = await f.call("listKeys", { email: "owner@example.com" });
  import_node_assert.strict.ok("keys" in listed && listed.keys?.length === 1);
  import_node_assert.strict.ok(!JSON.stringify(listed).includes(hashToken("personal-key")));
  import_node_assert.strict.deepEqual(await f.call("revokeKey", { email: "owner@example.com", tokenId: keyId }), { revoked: true });
  import_node_assert.strict.equal((await f.call("verify", { tokenHash: hashToken("personal-key") })).error, "invalid_token");
});
(0, import_node_test.test)("remote PDF export rejects server filesystem paths before accessing data", async () => {
  const handlers = /* @__PURE__ */ new Map();
  const server = { registerTool(name, _config, handler2) {
    handlers.set(name, handler2);
  } };
  const api = { get() {
    throw new Error("Must not access data for a server file write");
  } };
  registerResumeTools(server, api);
  const handler = handlers.get("resumely_get_resume_pdf");
  import_node_assert.strict.ok(handler);
  import_node_assert.strict.equal((await handler({ resume_id: "fixture", save_to_path: "/tmp/should-not-exist.pdf", include_base64: true }, {})).isError, true);
});
