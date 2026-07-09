import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Sparkles, BookOpen, PlayCircle, FileText, Zap, Brain, MessageSquare,
  Bell, History, BarChart3, Users, Target, ChevronRight, ChevronDown, Check,
  X, Send, Award, TrendingUp, Clock, Flame, ArrowRight, Lightbulb, GraduationCap,
  ClipboardCheck, Wrench, Bot, Megaphone, Layers, RefreshCw, CircleDot, Star,
} from "lucide-react";

/* ============================================================
   1. SKILL TAXONOMY, TARGET PROFILES, DEMO TEAM
   ============================================================ */

export const CATEGORIES = [
  { id: "technical", name: "Technical Skills", icon: Wrench, blurb: "SEO, web, data and platform fundamentals" },
  { id: "domain", name: "Domain Knowledge", icon: BookOpen, blurb: "Marketing channels, industries and strategy" },
  { id: "soft", name: "Soft Skills", icon: Users, blurb: "Collaboration, adaptability, ownership" },
  { id: "communication", name: "Communication", icon: Megaphone, blurb: "Writing, presenting, client conversations" },
  { id: "leadership", name: "Leadership", icon: Star, blurb: "Delegation, feedback, team direction" },
  { id: "ai", name: "AI Literacy", icon: Brain, blurb: "How LLMs, AI search and agents work" },
  { id: "prompt", name: "Prompt Engineering", icon: Sparkles, blurb: "Getting reliable output from AI models" },
  { id: "tools", name: "Tool Proficiency", icon: Layers, blurb: "GA4, Ads, Search Console, CRMs and more" },
  { id: "automation", name: "Automation Skills", icon: Zap, blurb: "Workflows, scripts, no-code pipelines" },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const TARGET_PROFILES = [
  {
    id: "seo-exec",
    name: "SEO Executive",
    targets: { technical: 80, domain: 75, soft: 60, communication: 65, leadership: 40, ai: 60, prompt: 55, tools: 75, automation: 50 },
  },
  {
    id: "geo-lead",
    name: "GEO / AI Search Lead",
    targets: { technical: 75, domain: 80, soft: 65, communication: 70, leadership: 60, ai: 85, prompt: 80, tools: 70, automation: 65 },
  },
  {
    id: "content-strategist",
    name: "Content Strategist",
    targets: { technical: 55, domain: 80, soft: 70, communication: 85, leadership: 55, ai: 65, prompt: 70, tools: 60, automation: 45 },
  },
  {
    id: "team-lead",
    name: "Team Lead",
    targets: { technical: 70, domain: 75, soft: 80, communication: 80, leadership: 85, ai: 70, prompt: 65, tools: 70, automation: 60 },
  },
];

export const DEMO_TEAM = [
  { id: "t1", name: "Priya Sharma", role: "SEO Analyst", scores: { technical: 72, domain: 64, soft: 70, communication: 61, leadership: 38, ai: 52, prompt: 48, tools: 69, automation: 41 } },
  { id: "t2", name: "Rohan Mehta", role: "Content Writer", scores: { technical: 44, domain: 71, soft: 66, communication: 82, leadership: 45, ai: 58, prompt: 63, tools: 51, automation: 30 } },
  { id: "t3", name: "Sneha Iyer", role: "GEO Specialist", scores: { technical: 68, domain: 74, soft: 60, communication: 66, leadership: 50, ai: 79, prompt: 74, tools: 65, automation: 57 } },
  { id: "t4", name: "Arjun Verma", role: "Marketing Associate", scores: { technical: 51, domain: 55, soft: 73, communication: 68, leadership: 42, ai: 46, prompt: 40, tools: 58, automation: 35 } },
];

const DEFAULT_SCORES = { technical: 62, domain: 58, soft: 66, communication: 60, leadership: 44, ai: 55, prompt: 50, tools: 63, automation: 42 };

const LEVELS = [
  { key: "beginner", label: "Beginner" },
  { key: "medium", label: "Medium" },
  { key: "advanced", label: "Advanced" },
];

/* ============================================================
   2. SMALL HELPERS + PERSISTENCE
   ============================================================ */

const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => Date.now();
const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(n)));
const daysFromNow = (d) => now() + d * 24 * 60 * 60 * 1000;
const fmtDate = (ts) =>
  new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const fmtTime = (ts) =>
  new Date(ts).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
const timeAgo = (ts) => {
  const s = Math.floor((now() - ts) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};
const ytSearch = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

const STORE_KEY = "oplus-academy-v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* corrupted store — start fresh */ }
  return null;
}

function initialState() {
  return {
    scores: { ...DEFAULT_SCORES },
    history: [],
    notifications: [
      {
        id: uid(), type: "new_module", read: false, ts: now() - 3600e3,
        title: "New module: GEO & AI Search Optimization",
        body: "A 3-level module on getting brands cited by ChatGPT, Perplexity and Google AI Overviews is live. Start at your level.",
      },
    ],
    chats: {},
    completed: [],
    certs: [
      { name: "Google Analytics 4 Certification", expires: daysFromNow(21) },
      { name: "Google Ads Search Certification", expires: daysFromNow(80) },
    ],
    deadlines: [
      { name: "Quarterly Skills Assessment — All Categories", due: daysFromNow(5) },
    ],
    lastVisit: 0,
    streak: 1,
  };
}

/* ============================================================
   3. SEED CONTENT — 6 core topics, 3 levels each,
      every level = Objective → Concept → Example → Practice → Quiz → Reflection
   ============================================================ */

const q = (question, options, answer, explain) => ({ question, options, answer, explain });

export const SEED_TOPICS = [
  {
    id: "seo-fundamentals",
    name: "SEO Fundamentals",
    category: "technical",
    keywords: ["seo", "search engine", "ranking", "keywords", "on-page", "backlinks", "serp"],
    overview:
      "Search Engine Optimization is the practice of making pages easy for search engines to crawl, understand and rank. It spans technical health, on-page relevance, content quality and off-page authority.",
    why:
      "Organic search still drives the largest share of trackable website traffic for most businesses, and SEO skills compound: the same fundamentals now power AI-search visibility (GEO).",
    resources: {
      videos: [
        { title: "SEO for Beginners: Rank #1 (full walkthrough)", duration: "28 min", note: "Best single overview of the crawl → index → rank pipeline.", url: ytSearch("SEO for beginners full course 2026") },
        { title: "On-Page SEO Checklist, step by step", duration: "15 min", note: "Watch this before doing the Beginner practice task.", url: ytSearch("on page SEO checklist tutorial") },
        { title: "Technical SEO Audit walkthrough", duration: "34 min", note: "Pairs with the Advanced module's audit practice task.", url: ytSearch("technical SEO audit walkthrough Screaming Frog") },
      ],
      pdfs: [
        { title: "Google Search Essentials (official)", note: "Google's own baseline rules — what gets you indexed vs. penalized.", url: "https://developers.google.com/search/docs/essentials" },
        { title: "Moz: The Beginner's Guide to SEO", note: "The classic 7-chapter reference; read chapters 1–3 first.", url: "https://moz.com/beginners-guide-to-seo" },
        { title: "Google SEO Starter Guide", note: "Concrete on-page do's and don'ts with examples.", url: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide" },
      ],
      creatives: [
        { title: "How a page gets ranked", type: "flow", steps: ["Crawl — Googlebot discovers the URL", "Index — content is parsed & stored", "Rank — hundreds of signals score relevance", "Serve — SERP assembled per query"] },
        { title: "On-page priority stack", type: "stack", steps: ["Title tag + intent match", "H1 & heading hierarchy", "First 100 words relevance", "Internal links + anchors", "Image alt + schema"] },
      ],
    },
    levels: {
      beginner: {
        objective: "Explain how search engines crawl, index and rank pages, and optimize one page's title, headings and content for a target keyword.",
        concept:
          "Search engines run a three-stage pipeline. Crawling: bots follow links and sitemaps to discover URLs. Indexing: the engine renders the page, extracts content and stores it against the queries it could answer. Ranking: at query time, hundreds of signals — relevance (does the page match intent?), authority (do trusted sites link to it?) and experience (speed, mobile, safety) — decide position.\n\nOn-page SEO is the part you fully control: a title tag that matches search intent, one clear H1, headings that mirror sub-questions, and body copy that answers the query in the first 100 words. Intent matters more than keyword density — a page targeting 'best protein powder' must be a comparison, not a product page, because that is what the SERP rewards.",
        example:
          "A skincare client's page titled 'Our Vitamin C Serum' ranked nowhere for 'vitamin c serum benefits'. Rewriting the title to 'Vitamin C Serum Benefits: What It Does for Skin (Dermat-Reviewed)', adding an H2 for each benefit, and answering the query in the opening paragraph moved it from unranked to page 1 in 6 weeks — no new backlinks, purely intent alignment.",
        practice:
          "Pick one live page you or your team owns. Write down its target keyword, then rewrite: (1) the title tag under 60 characters containing the keyword, (2) the H1, (3) the first 100 words so they directly answer the query. Paste the before/after into the AI tutor chat and ask for a critique.",
        quiz: [
          q("A page is live but doesn't appear in Google at all. Which stage most likely failed?", ["Ranking", "Indexing", "Conversion tracking", "Link building"], 1, "If a page shows zero impressions it usually isn't indexed — check robots.txt, noindex tags and Search Console's URL inspection before touching content."),
          q("For the query 'best CRM for startups', which page type best matches intent?", ["A single product's feature page", "A comparison/listicle of CRMs", "The company's About page", "A pricing page"], 1, "The SERP for 'best X' queries rewards comparison content; a single product page mismatches intent regardless of quality."),
          q("Which on-page element carries the most direct ranking weight?", ["Meta keywords tag", "Title tag", "Footer links", "Favicon"], 1, "The meta keywords tag is ignored by Google; the title tag remains one of the strongest on-page relevance signals."),
        ],
        reflection: "Which page on a site you manage has the biggest gap between what it says and what searchers actually want? What single change would close that gap?",
      },
      medium: {
        objective: "Build a keyword-to-page map for a site section and use internal linking plus content structure to lift an entire topic cluster.",
        concept:
          "Mid-level SEO is architecture. A topic cluster pairs one pillar page (broad head term, e.g. 'protein powder guide') with supporting pages (long-tail queries like 'whey vs plant protein'), all interlinked with descriptive anchors. This concentrates authority and tells the engine which page targets which query — preventing cannibalization, where two of your pages compete and both lose.\n\nKeyword mapping is the deliverable: a sheet with one row per URL listing target keyword, secondary keywords, intent type (informational / commercial / transactional) and the pillar it supports. Every new content brief starts from this map, not from a fresh keyword tool dump.",
        example:
          "A supplements brand had 9 blog posts loosely about creatine, three of them ranking positions 8–15 for the same query. Consolidating to one pillar ('Creatine: The Complete Guide') with 5 supporting posts, 301-redirecting the overlaps and interlinking with exact-topic anchors lifted the pillar to position 3 and grew cluster traffic 210% in a quarter.",
        practice:
          "Take any site section with 6+ pages. Build a keyword map (URL → primary keyword → intent → pillar). Flag any two URLs targeting the same primary keyword, and write a one-line consolidation decision for each conflict: merge, redirect, or re-target.",
        quiz: [
          q("Two of your pages rank #9 and #12 for the same keyword. Best first move?", ["Build links to both", "Consolidate or re-target one of them", "Delete both", "Add the keyword more times to each"], 1, "This is cannibalization — merging or re-targeting concentrates signals into one URL instead of splitting them."),
          q("In a topic cluster, internal links should point…", ["Only from pillar to supporting pages", "Both ways, with descriptive anchors", "Only to the homepage", "Nowhere — internal links don't matter"], 1, "Bidirectional linking with keyword-relevant anchors passes context and authority in both directions."),
          q("'Buy whey protein 1kg' is what intent type?", ["Informational", "Navigational", "Transactional", "Local"], 2, "Purchase-modified queries are transactional — they should map to product/category pages, not blog posts."),
        ],
        reflection: "Where in your current projects are you creating content from keyword dumps rather than a mapped architecture? What would the map change?",
      },
      advanced: {
        objective: "Run a technical SEO audit covering crawlability, index bloat, Core Web Vitals and structured data, and prioritize fixes by traffic impact.",
        concept:
          "Advanced SEO is diagnosis at scale. A technical audit works through four layers. Crawlability: robots.txt rules, crawl traps (faceted URLs, infinite calendars), and crawl budget waste. Indexation: comparing pages you want indexed vs. what Search Console shows — index bloat (thin/duplicate pages indexed) dilutes site quality signals. Performance: Core Web Vitals (LCP < 2.5s, INP < 200ms, CLS < 0.1) measured on field data, not lab. Semantics: structured data (Product, FAQ, Article schema) that earns rich results.\n\nThe skill that separates seniors is prioritization: every finding gets an impact × effort score tied to the pages' current traffic and revenue, so the fix list is a business document, not a crawler export.",
        example:
          "An e-commerce audit found 48,000 indexed URLs for a catalog of 3,100 products — faceted navigation had generated parameter pages Google indexed. Adding parameter handling rules, canonicals and a robots.txt disallow cut indexed pages to 4,200; category-page rankings recovered within two crawls because quality signals were no longer averaged across thin pages.",
        practice:
          "Crawl any site (Screaming Frog free tier covers 500 URLs). Produce a one-page audit summary: indexable vs. indexed count, top 3 technical issues, each with an impact (1–5) × effort (1–5) score and a one-sentence fix. Ask the AI tutor to challenge your prioritization.",
        quiz: [
          q("Search Console shows 40k indexed pages; the site has 3k real pages. The primary problem is…", ["Not enough backlinks", "Index bloat from parameter/faceted URLs", "Slow server", "Missing meta descriptions"], 1, "A 10x+ gap between real and indexed pages nearly always means auto-generated URL variants are being indexed and diluting quality signals."),
          q("Which Core Web Vital measures visual stability?", ["LCP", "INP", "CLS", "TTFB"], 2, "Cumulative Layout Shift quantifies unexpected layout movement; LCP is loading, INP is interactivity."),
          q("The highest-priority audit fix is the one with…", ["The most instances found", "Highest impact on high-traffic pages relative to effort", "The newest best-practice article about it", "The easiest fix regardless of impact"], 1, "Prioritization is impact × effort weighted by the affected pages' traffic — volume of instances alone is misleading."),
        ],
        reflection: "Think of the last audit you saw or wrote. Was it a crawler export or a prioritized business case? What would make it the latter?",
      },
    },
  },
  {
    id: "geo-aeo",
    name: "GEO & AI Search Optimization",
    category: "ai",
    keywords: ["geo", "aeo", "ai search", "chatgpt", "perplexity", "ai overview", "citations", "llm visibility", "answer engine"],
    overview:
      "Generative Engine Optimization (GEO) / Answer Engine Optimization (AEO) is the discipline of making a brand visible, cited and accurately represented inside AI-generated answers — ChatGPT, Perplexity, Gemini and Google AI Overviews.",
    why:
      "A growing share of discovery now ends inside an AI answer with no click. Brands that are cited by the engines win the consideration set; those that aren't are invisible even with strong classic rankings.",
    resources: {
      videos: [
        { title: "What is GEO? Generative Engine Optimization explained", duration: "18 min", note: "Clear framing of how GEO differs from and builds on SEO.", url: ytSearch("generative engine optimization GEO explained") },
        { title: "How Google AI Overviews pick their sources", duration: "22 min", note: "Watch before the Medium-level citation-audit task.", url: ytSearch("how AI overviews choose sources SEO") },
        { title: "Reddit + AI search: why forums get cited", duration: "16 min", note: "Directly relevant if you run community/UGC strategy.", url: ytSearch("reddit AI search citations LLM visibility") },
      ],
      pdfs: [
        { title: "GEO: the original research paper (arXiv)", note: "The Princeton study that coined GEO and measured which edits raise citation odds.", url: "https://arxiv.org/abs/2311.09735" },
        { title: "Google: AI features and your website", note: "Official guidance on how AI Overviews use web content.", url: "https://developers.google.com/search/docs/appearance/ai-features" },
      ],
      creatives: [
        { title: "How an AI answer is assembled", type: "flow", steps: ["Query understood & expanded", "Retrieval — engine pulls candidate sources", "Synthesis — LLM drafts answer from sources", "Citation — a few sources get linked"] },
        { title: "What raises citation odds", type: "stack", steps: ["Direct, quotable answers per question", "Stats, numbers & named sources", "Author/brand entity clarity", "Presence on UGC (Reddit, Quora)", "Structured data & clean extraction"] },
      ],
    },
    levels: {
      beginner: {
        objective: "Describe how AI answer engines retrieve and cite sources, and identify whether a given brand currently appears in AI answers for its core queries.",
        concept:
          "AI answer engines work on retrieval-augmented generation: the engine interprets the query, retrieves a set of candidate documents (from its index or a partner search engine), then has an LLM synthesize an answer grounded in those documents — citing a handful of them. Visibility therefore has two gates: be retrieved (classic SEO relevance + presence on sources the engine trusts) and be cited (content that is quotable, specific and confidently attributable).\n\nThe practical starting point is a citation audit: run your brand's 20–30 money queries through ChatGPT (with browsing), Perplexity and Google AI Overviews, and record who gets named and linked. That baseline defines the whole GEO program.",
        example:
          "For a fintech client, 25 core queries were run across three engines. The brand appeared in 2 of 75 answers; competitors averaged 11. The gap traced to two causes: no presence in the Reddit/Quora threads the engines kept citing, and product pages with no extractable, direct-answer copy. Those two findings became the entire quarter's roadmap.",
        practice:
          "Pick a brand you know. Write its 10 most commercially important queries, run each through Perplexity and one other engine, and build a simple table: query → engine → is the brand named? → which 3 sources are cited? Bring the table to the AI tutor and ask what pattern the citations show.",
        quiz: [
          q("In retrieval-augmented generation, being cited first requires…", ["Paying the AI provider", "Being retrieved as a candidate source", "Having the most backlinks", "Using AI-generated content"], 1, "Citation is downstream of retrieval — if the engine never pulls your page into the candidate set, no on-page trick can get you cited."),
          q("A citation audit primarily measures…", ["Site speed", "Which brands/sources AI engines name for your key queries", "Keyword density", "Ad spend efficiency"], 1, "It's the GEO baseline: share of voice inside AI answers for a defined query set."),
          q("Which content trait most directly raises quotability?", ["Long intro paragraphs", "Direct, specific answers with stats near the question", "More stock images", "Pop-up newsletter forms"], 1, "The GEO research found adding statistics, quotations and direct answers measurably increased citation likelihood."),
        ],
        reflection: "For a brand you work on: if it vanished from AI answers entirely, would anyone notice today? What does that tell you about the baseline?",
      },
      medium: {
        objective: "Redesign a page and its supporting UGC footprint to maximize retrieval and citation for a defined query cluster.",
        concept:
          "GEO execution runs on two tracks. On-site: restructure pages so every target question has a direct 40–60 word answer immediately after a matching heading, add named statistics and sources (engines preferentially quote concrete numbers), keep entity signals clean (consistent brand name, author bios, organization schema). Off-site: engines over-index on UGC and third-party validation — Reddit threads, Quora answers, review sites and comparison posts are cited far above their classic-SEO weight, so authentic presence in those conversations is a ranking surface of its own.\n\nMeasurement shifts too: instead of positions, you track citation share (what % of AI answers for the cluster name you) and sentiment of the mention, re-run on a fixed cadence because engine outputs drift.",
        example:
          "A D2C supplements brand restructured its 'creatine for women' page into question-shaped H2s with direct answers and two cited studies, while genuinely participating in the 4 Reddit threads Perplexity kept citing. Citation share for the 12-query cluster went from 8% to 41% in 8 weeks — the Reddit presence alone accounted for roughly half the gain.",
        practice:
          "Take one page targeting a question-type query. Rewrite one section into the pattern: H2 phrased as the question → 40–60 word direct answer → supporting detail with one named stat. Then list the top 3 UGC threads engines cite for that query and draft one authentic, disclosure-compliant contribution.",
        quiz: [
          q("Why do Reddit/Quora threads punch above their SEO weight in AI answers?", ["They load faster", "Engines treat authentic user discussion as high-trust evidence for recommendations", "They have more ads", "They use more keywords"], 1, "Answer engines lean on UGC for experience-based queries — it reads as unbiased social proof, so presence there is a distinct visibility surface."),
          q("The GEO on-page answer pattern is…", ["Question H2 → 40–60 word direct answer → supporting detail", "Long story intro → answer at the end", "Answer only in an image", "One giant paragraph"], 0, "Extraction-friendly structure puts a complete, quotable answer immediately after a heading that matches the query."),
          q("The core GEO KPI for a query cluster is…", ["Average position", "Citation share across engines", "Bounce rate", "Domain authority"], 1, "GEO measures how often the brand is named/linked inside AI answers for the cluster, tracked over time because outputs drift."),
        ],
        reflection: "Where does your current reporting still assume the click happens? What would a citation-share report change about the conversation with a client?",
      },
      advanced: {
        objective: "Design a full GEO program: query universe, citation tracking system, content + UGC operations, and executive reporting with risk controls.",
        concept:
          "At program level, GEO is an operating system. Query universe: 100–300 queries segmented by funnel stage and engine, versioned as intent shifts. Tracking: scheduled runs across engines (manually sampled or via API where terms allow), logging citation, position-in-answer, sentiment and cited competitors — trended weekly. Operations: a content pipeline that ships extraction-optimized pages, plus a UGC program with strict authenticity and platform-compliance guardrails, because detection systems and platform rules make manufactured presence an existential channel risk. Reporting: citation share, sentiment-weighted share of voice, and estimated influenced pipeline — framed against the counterfactual of invisibility.\n\nThe senior-level judgment call is risk management: diversifying across owned content, digital PR and multiple UGC platforms so no single enforcement wave can zero out the channel.",
        example:
          "A 50-client agency built a weekly tracker sampling 40 queries per client across 3 engines. When one platform's spam enforcement tightened, clients with diversified citation sources (owned stats pages, PR mentions, multi-platform UGC) held 80%+ of citation share, while single-channel clients dropped by half — turning the tracker into the early-warning system and the board-level proof of the diversification strategy.",
        practice:
          "Design (on one page) a GEO program for a brand: 20 sample queries by funnel stage, tracking cadence and fields, the 3 content/UGC workstreams, one risk scenario and its mitigation, and the 4 numbers the monthly executive report leads with. Ask the AI tutor to red-team the risk section.",
        quiz: [
          q("The biggest structural risk in a UGC-heavy GEO program is…", ["Slow page speed", "Platform enforcement wiping out manufactured presence", "Too many citations", "High content costs"], 1, "Platform detection/enforcement can remove an entire visibility surface overnight — diversification and authenticity are the mitigations."),
          q("Sentiment-weighted share of voice matters because…", ["Positive-only metrics look better", "Being cited negatively can be worse than absence", "Engines require it", "It's easier to compute"], 1, "A citation that frames the brand negatively influences buyers against it, so raw citation counts overstate performance."),
          q("Why version the query universe over time?", ["To increase tracker cost", "Because query intent and phrasing drift with the market and models", "To confuse competitors", "Versioning is unnecessary"], 1, "Both user phrasing and engine behavior drift; a static query set slowly stops representing real demand."),
        ],
        reflection: "If your primary AI-visibility channel got disrupted tomorrow, what percentage of results would survive? What does that number say about program design?",
      },
    },
  },
  {
    id: "paid-ads",
    name: "Paid Ads Essentials",
    category: "domain",
    keywords: ["ppc", "google ads", "meta ads", "paid", "cpc", "roas", "campaign", "advertising", "facebook ads"],
    overview:
      "Paid advertising on Google and Meta: campaign structures, bidding, audiences, creative testing and the measurement loop that decides where the next rupee goes.",
    why:
      "Paid media is the fastest lever a marketer controls, and ad-platform fluency is table stakes for full-funnel strategy — even SEO/GEO decisions improve when you understand what demand costs to buy.",
    resources: {
      videos: [
        { title: "Google Ads full beginner course", duration: "45 min", note: "Covers account → campaign → ad group → keyword hierarchy end to end.", url: ytSearch("google ads beginner course 2026") },
        { title: "Meta Ads: campaign structure that scales", duration: "20 min", note: "Modern CBO/ASC structure explained with examples.", url: ytSearch("meta ads campaign structure advantage plus") },
        { title: "How smart bidding actually works", duration: "17 min", note: "Demystifies tCPA/tROAS before the Medium module.", url: ytSearch("google ads smart bidding explained tcpa troas") },
      ],
      pdfs: [
        { title: "Google Ads Help: Best practices", note: "Official playbooks by campaign objective.", url: "https://support.google.com/google-ads/answer/6154846" },
        { title: "Meta Business Help Center", note: "Reference for objectives, pixel/CAPI setup and policies.", url: "https://www.facebook.com/business/help" },
      ],
      creatives: [
        { title: "The paid funnel at a glance", type: "flow", steps: ["Impression — auction won", "Click — message matched intent", "Landing — promise kept", "Conversion — tracked & fed back to bidding"] },
        { title: "Metric hierarchy", type: "stack", steps: ["ROAS / CPA — the verdict", "CVR — landing page truth", "CTR — creative & targeting truth", "CPM — auction & audience cost"] },
      ],
    },
    levels: {
      beginner: {
        objective: "Explain the ad auction, set up a correctly structured search campaign, and read CTR/CPC/CVR/CPA to diagnose where performance leaks.",
        concept:
          "Every ad impression is an auction decided by bid × quality. On Google, Quality Score (expected CTR, ad relevance, landing-page experience) can make a lower bid win — relevance is literally a discount. Structure is the second fundamental: account → campaigns (budget + goal live here) → ad groups (one tight theme each) → keywords and ads that mirror that theme, so the searcher sees an ad that repeats their own words.\n\nDiagnosis follows the funnel: low CTR means the ad or targeting misses intent; good CTR with low conversion rate means the landing page breaks the promise; good CVR with high CPA means the economics of the keyword or audience are wrong.",
        example:
          "An ad group mixing 40 keywords from 'crm software' to 'sales tracking excel template' had 1.1% CTR. Splitting into 5 single-theme ad groups with ads that quoted each theme's exact phrasing lifted CTR to 4.3% — Quality Score rose from 4 to 7 and CPC fell 38% with no bid changes.",
        practice:
          "Draft a mini search campaign for any product: 2 ad groups, 5 tightly themed keywords each, and one responsive search ad per group with 5 headlines that mirror the keyword language. Paste it into the AI tutor and ask it to grade theme tightness.",
        quiz: [
          q("A lower bid can beat a higher bid in the Google auction when…", ["It never can", "Its ad quality/relevance is higher", "The advertiser is older", "Budget is unlimited"], 1, "Ad Rank = bid × quality components; strong relevance and expected CTR act as a discount on required bid."),
          q("High CTR but very low conversion rate usually means…", ["The ad is bad", "The landing page doesn't deliver what the ad promised", "The bid is too low", "Impressions are too high"], 1, "Clicks prove the ad matched intent; failure after the click points at the landing experience or offer."),
          q("Budget is set at which level?", ["Keyword", "Ad", "Campaign", "Account"], 2, "Campaigns hold budget and goal; ad groups organize themes beneath them."),
        ],
        reflection: "Think of an ad that made you click and a page that made you leave. What exactly broke between the two?",
      },
      medium: {
        objective: "Choose bidding strategies by conversion volume, build a creative-testing cadence, and structure Meta campaigns for stable learning.",
        concept:
          "Smart bidding (tCPA/tROAS) is machine learning that needs food: below ~30 conversions/month per campaign it starves and oscillates, so low-volume accounts should feed it broader conversion signals (add-to-cart, qualified lead) or consolidate campaigns. On Meta, the learning phase resets on significant edits — the discipline is consolidation (fewer campaigns, broader audiences, budget at campaign level) and letting creative do the targeting, because the delivery system finds audiences through whoever engages the creative.\n\nCreative testing becomes the main lever: a weekly cadence testing one variable at a time (hook, format, proof style), killing losers at statistical confidence rather than gut feel, and banking winning 'creative concepts' rather than one-off ads.",
        example:
          "A D2C brand running 14 Meta campaigns at ₹800/day each never exited learning. Consolidating to 2 campaigns (prospecting + retargeting) with 4 ad sets total and the same aggregate budget stabilized delivery in 9 days; CPA dropped 27% purely from exiting perpetual learning resets.",
        practice:
          "For a product you know, design a 4-week creative test plan: the control ad, one variable changed per week (hook / format / social proof / offer framing), the success metric, and the decision rule for each week. Have the AI tutor stress-test your decision rules.",
        quiz: [
          q("tCPA bidding performs poorly when…", ["Conversion volume is too low for the algorithm to learn", "CTR is above 5%", "The account is new but high-volume", "Ads have images"], 0, "Smart bidding is statistical learning; sparse conversion data produces unstable, overpriced bidding."),
          q("On Meta, frequent small edits to a campaign cause…", ["Better performance", "Learning-phase resets and unstable delivery", "Lower CPM permanently", "Nothing"], 1, "Significant edits restart learning; consolidation and patience outperform constant tinkering."),
          q("A valid creative test changes…", ["Everything at once for speed", "One variable at a time against a control", "Only the budget", "The campaign objective daily"], 1, "Isolating one variable is the only way to attribute the result to a cause you can reuse."),
        ],
        reflection: "Where in your current work are you making changes faster than the system (or audience) can give you readable feedback?",
      },
      advanced: {
        objective: "Design full-funnel media plans with incrementality thinking: budget allocation, attribution limits, and creative systems across Google + Meta.",
        concept:
          "Senior paid-media work is allocation under uncertainty. Attribution tools over-credit bottom-funnel capture (brand search, retargeting) because they harvest demand created elsewhere — the advanced question is incrementality: what happens if this spend stops? Geo holdouts, conversion-lift studies and simple on/off tests answer it more honestly than any attribution model. Budget then follows marginal return: spend on each channel until its marginal CPA crosses the blended target, not until its average looks good.\n\nCreative becomes a system: a concept library organized by persona × pain-point × proof style, refreshed on a fatigue schedule, with performance data feeding back into the next brief — the media buyer and the creative team operating as one loop.",
        example:
          "A brand 'profitably' spending 40% of budget on brand-keyword search ran a two-week geo holdout: pausing brand search in half the regions cut tracked conversions 31% but actual orders only 6% — organic listings absorbed the demand. Reallocating that spend to prospecting raised total new-customer volume 19% at the same budget.",
        practice:
          "Take a hypothetical ₹10L monthly budget across Google Search, Meta prospecting and Meta retargeting. Write your allocation, the incrementality test you'd run in month 1, and the reallocation rule you'd apply to month 2 based on each possible outcome. Debate it with the AI tutor.",
        quiz: [
          q("Brand-keyword campaigns often look great in attribution because…", ["They create the most new demand", "They capture demand that already existed and often would convert anyway", "Their CPCs are highest", "They target competitors"], 1, "Last-click attribution credits the final touch; holdout tests routinely show much of brand-search volume is non-incremental."),
          q("The cleanest evidence of incrementality comes from…", ["Platform-reported ROAS", "Geo/audience holdout experiments", "Higher CTR", "Bigger budgets"], 1, "Controlled absence — regions or audiences where spend is paused — isolates the causal effect of the spend."),
          q("Marginal-return budgeting means…", ["Equal budget to every channel", "Funding each channel until its next rupee returns less than target", "Only funding the cheapest CPM", "Spending everything on the best average ROAS"], 1, "Averages hide saturation; allocation decisions should happen at the margin."),
        ],
        reflection: "Which number in your current reporting would collapse under a holdout test? Would you rather know now or after the client asks?",
      },
    },
  },
  {
    id: "content-marketing",
    name: "Content Marketing & Storytelling",
    category: "communication",
    keywords: ["content", "copywriting", "storytelling", "blog", "writing", "brand voice", "editorial"],
    overview:
      "Planning, producing and distributing content that earns attention and moves readers toward action — from editorial strategy and briefs to persuasive structure and brand voice.",
    why:
      "Content is the raw material of both classic SEO and AI-search visibility, and clear persuasive writing is the highest-leverage communication skill in any marketing role.",
    resources: {
      videos: [
        { title: "Content strategy in one framework", duration: "19 min", note: "Audience → job-to-be-done → format → distribution, with examples.", url: ytSearch("content marketing strategy framework tutorial") },
        { title: "Copywriting: hooks and structure", duration: "14 min", note: "Practical hook formulas used in the Beginner practice task.", url: ytSearch("copywriting hooks structure tutorial") },
        { title: "Building a brand voice guide", duration: "21 min", note: "Watch alongside the Advanced module on voice systems.", url: ytSearch("brand voice guidelines how to create") },
      ],
      pdfs: [
        { title: "Content Marketing Institute: Getting started", note: "Foundational strategy articles and templates.", url: "https://contentmarketinginstitute.com/articles/" },
        { title: "Nielsen Norman Group: How users read on the web", note: "The scanning research every web writer should internalize.", url: "https://www.nngroup.com/articles/how-users-read-on-the-web/" },
      ],
      creatives: [
        { title: "Anatomy of a piece that converts", type: "flow", steps: ["Hook — earn the next 10 seconds", "Problem — mirror the reader's words", "Shift — the insight or mechanism", "Proof — example, data, story", "Action — one specific next step"] },
        { title: "Editorial engine", type: "stack", steps: ["Audience & jobs-to-be-done", "Keyword/question research", "Brief with angle + outline", "Draft → edit → publish", "Distribute → measure → refresh"] },
      ],
    },
    levels: {
      beginner: {
        objective: "Write a structured piece with a working hook, scannable body and a single clear call-to-action, matched to a defined reader.",
        concept:
          "Effective content starts from a reader, not a topic: who are they, what job are they trying to get done, and what do they type when stuck? The piece then follows a persuasion arc — hook (a specific promise or tension in the first two lines), problem framing in the reader's own words, the shift (your insight), proof, and one action. Web readers scan in an F-pattern, so structure is visible: descriptive subheadings every 150–250 words, short paragraphs, bolded key phrases, front-loaded sentences.\n\nOne piece, one job: a post trying to rank, go viral and convert simultaneously usually does none. Decide the primary job before writing a word.",
        example:
          "A fertility clinic's post titled 'Our IVF Process' got 40 visits/month. Rewritten from the patient's search — 'IVF Step by Step: What Actually Happens in Each of the 6 Stages (and What It Feels Like)' — with stage-by-stage H2s and a 'questions to ask your doctor' checklist as the CTA, it reached 2,900 visits/month and became the clinic's top consultation source.",
        practice:
          "Take any topic you know well. Write three different hooks for the same piece: one curiosity-based, one specificity-based (number/stat), one pain-based. Post all three in the AI tutor chat and ask which fits an anxious first-time researcher, and why.",
        quiz: [
          q("The primary job of a hook is to…", ["Summarize the whole article", "Earn the next ten seconds of attention with a specific promise or tension", "Include the keyword three times", "Introduce the author"], 1, "Readers decide to stay in seconds; the hook buys the time the rest of the piece needs."),
          q("Web readers typically…", ["Read every word top to bottom", "Scan in an F-pattern, catching headings and line-starts", "Read footers first", "Only look at images"], 1, "NN/g eye-tracking shows scanning dominates — which is why structure and front-loaded sentences matter."),
          q("A single piece of content should have…", ["As many goals as possible", "One primary job (rank, convert, or engage)", "No goal — art is enough", "Only SEO goals"], 1, "Multi-goal pieces make conflicting structural choices; pick the job first and let it drive the format."),
        ],
        reflection: "Whose problem were you actually solving in the last thing you wrote — the reader's, or the brand's desire to talk about itself?",
      },
      medium: {
        objective: "Build an editorial calendar from research, write briefs that get consistent quality from any writer, and match formats to funnel stages.",
        concept:
          "Scaling content quality is a briefing problem. A strong brief specifies: target reader and their moment, the primary query/question set, the unique angle (why this piece vs. the ten that exist), a working outline of H2s, proof requirements (examples, data, expert quotes), the primary job and CTA, and what to avoid. Writers with strong briefs converge on quality; writers with topic titles diverge wildly.\n\nThe calendar maps formats to funnel: top-funnel answers broad questions (guides, explainers), mid-funnel builds preference (comparisons, case studies), bottom-funnel removes final doubts (pricing explainers, implementation guides). A healthy calendar covers all three deliberately — most drift top-heavy because those topics are easiest to find.",
        example:
          "An agency producing 20 posts/month with 3-line briefs had a 60% revision rate. Introducing a one-page brief template with mandatory angle and proof fields cut revisions to 15% and — more importantly — mid-funnel comparison posts, previously 5% of output, rose to 30% and began driving demo requests directly.",
        practice:
          "Write a full one-page brief for a mid-funnel comparison piece ('X vs Y for [audience]') on any product category. Include angle, outline, proof requirements and CTA. Ask the AI tutor to review it as a skeptical freelance writer would.",
        quiz: [
          q("The single highest-leverage element of a content brief is…", ["Word count", "The unique angle — why this piece deserves to exist", "Font preferences", "Publish date"], 1, "Angle is what separates the piece from existing coverage; everything else is logistics."),
          q("Comparison posts ('X vs Y') primarily serve…", ["Top of funnel", "Mid-funnel preference building", "Post-purchase support", "Recruiting"], 1, "Readers comparing options are evaluating — the content's job is building preference with honest, structured contrast."),
          q("A calendar that is 90% broad beginner guides is…", ["Ideal", "Top-heavy — it attracts traffic but under-serves evaluation and decision stages", "Bottom-heavy", "Perfectly balanced"], 1, "Funnel coverage should be deliberate; easy-to-find topics bias calendars toward awareness content."),
        ],
        reflection: "If a stranger wrote your next piece from your brief alone, what would they get wrong? That's what's missing from the brief.",
      },
      advanced: {
        objective: "Design a content operation: brand voice system, quality bar, measurement model tying content to pipeline, and refresh strategy.",
        concept:
          "At the operations level, content is a system with four controls. Voice: a documented voice guide (traits with do/don't examples, vocabulary, cadence) that survives writer turnover and now doubles as the grounding document for AI-assisted drafting. Quality: a defined bar with a scoring rubric (angle, proof density, structure, actionability) applied before publish, not after underperformance. Measurement: content scored by influenced pipeline — first-touch and assist analysis, conversion paths, and increasingly citation share in AI answers — rather than raw traffic. Refresh: a decay watchlist, because updating a declining winner typically returns more than a new post at a fraction of the cost.\n\nThe strategic judgment is portfolio thinking: deliberate allocation across safe evergreen coverage, differentiated opinion/data pieces, and experimental formats.",
        example:
          "A SaaS team publishing 16 posts/month cut to 8, reallocating the capacity to refreshing 6 decaying winners and producing one original-data report per quarter. Twelve months later organic sign-ups were up 64%: refreshes recovered rankings within weeks, and the data reports earned links and AI-answer citations no volume of standard posts had achieved.",
        practice:
          "Draft a mini voice guide for any brand: 3 voice traits, each with one 'we sound like' and one 'we never sound like' example sentence, plus 5 banned phrases. Then ask the AI tutor to write a paragraph in that voice and critique its own adherence.",
        quiz: [
          q("Refreshing a decaying high-performer versus writing a new post typically offers…", ["Lower return", "Higher return at lower cost, since authority and indexing already exist", "The same return", "No measurable difference"], 1, "Existing URLs carry accumulated signals; updates recover positions far faster than new pages earn them."),
          q("A brand voice guide's practical test is…", ["Its length", "Whether a new writer (or an AI) can produce on-voice copy from it alone", "Its design polish", "Executive approval"], 1, "Voice guides exist to make voice reproducible; if output still varies wildly, the guide lacks concrete do/don't examples."),
          q("Original-data content earns outsized links and AI citations because…", ["It's longer", "It's a primary source others must reference rather than paraphrase", "It uses more keywords", "It's cheaper to make"], 1, "Unique data can't be substituted — every mention of the finding points back to the source."),
        ],
        reflection: "What does your content portfolio look like as an investment portfolio — what % is safe, differentiated, experimental? Is that allocation a choice or an accident?",
      },
    },
  },
  {
    id: "marketing-automation",
    name: "Marketing Automation & Workflows",
    category: "automation",
    keywords: ["automation", "workflow", "zapier", "make", "n8n", "email automation", "crm automation", "no-code"],
    overview:
      "Designing trigger-based workflows that remove manual work and respond to user behavior — email journeys, lead routing, reporting pipelines and no-code/low-code integrations.",
    why:
      "Automation multiplies a small team's output and is the bridge between marketing skills and AI-agent workflows — the same trigger/action/condition thinking powers both.",
    resources: {
      videos: [
        { title: "Automation thinking: triggers, actions, conditions", duration: "16 min", note: "The mental model everything else builds on.", url: ytSearch("marketing automation basics triggers workflows") },
        { title: "Build your first Zapier/Make workflow", duration: "25 min", note: "Follow along for the Beginner practice task.", url: ytSearch("zapier make.com beginner tutorial workflow") },
        { title: "Lead scoring and lifecycle automation", duration: "22 min", note: "Pairs with the Medium module.", url: ytSearch("lead scoring lifecycle email automation tutorial") },
      ],
      pdfs: [
        { title: "Zapier: Automation guides", note: "Pattern library of common business workflows.", url: "https://zapier.com/learn/" },
        { title: "n8n documentation", note: "Reference for the open-source option used in advanced builds.", url: "https://docs.n8n.io/" },
      ],
      creatives: [
        { title: "Anatomy of a workflow", type: "flow", steps: ["Trigger — event happens (form filled)", "Condition — filter who/what qualifies", "Action(s) — send, tag, create, notify", "Log — record outcome for audit"] },
        { title: "What to automate first", type: "stack", steps: ["High frequency + zero judgment", "Copy-paste between tools", "Notifications & routing", "Reporting assembly", "Keep judgment calls human"] },
      ],
    },
    levels: {
      beginner: {
        objective: "Map a manual process as trigger → condition → action, and build one working two-step automation between two tools.",
        concept:
          "Every automation has the same skeleton: a trigger (an event — form submitted, email opened, row added), optional conditions (only if country = India, only if score > 50), and actions (send email, create task, post to Slack, update CRM). The skill is decomposition: watching a manual process and writing it as that skeleton before touching any tool.\n\nStart with processes that are high-frequency and zero-judgment — pure copy-paste work like 'new lead form → add row to sheet → notify team channel'. Judgment calls stay human. And every workflow needs a log (a sheet or built-in history) so failures are visible, because silent breakage is automation's classic failure mode.",
        example:
          "A 4-person team spent ~40 minutes daily copying leads from three form tools into one sheet and pinging the assignee. One workflow — trigger: any form submission; action: append normalized row + Slack DM to the owner — returned roughly 13 hours a month and eliminated the missed-lead incidents entirely.",
        practice:
          "Pick one task you do manually more than 3 times a week. Write it as: trigger / conditions / actions / where it could silently fail. Then build it in any free tool (Zapier, Make, n8n) or, if you can't, paste your written skeleton to the AI tutor for a build plan.",
        quiz: [
          q("The three core parts of any automation are…", ["Trigger, condition, action", "Budget, bid, audience", "Draft, edit, publish", "Input, database, dashboard"], 0, "Trigger starts it, conditions filter it, actions do the work — every tool expresses this same skeleton."),
          q("Best first candidates for automation are tasks that are…", ["Rare and complex", "High-frequency and judgment-free", "Strategic decisions", "Already fast"], 1, "Frequency drives ROI and zero-judgment tasks carry no decision risk when automated."),
          q("Why does every workflow need logging?", ["For decoration", "Because silent failures otherwise go unnoticed until damage is done", "Logs speed up the workflow", "Platforms require it"], 1, "Automations fail quietly — a visible run history is how you catch breakage early."),
        ],
        reflection: "What did you do this week that a machine could have done identically? What kept you doing it manually?",
      },
      medium: {
        objective: "Design multi-step behavioral journeys with branching, lead scoring, and clean data handoffs between tools.",
        concept:
          "Intermediate automation is state management. Behavioral journeys branch on what the user does: a welcome sequence that skips product education for users who already activated, or a nurture that accelerates when a lead visits pricing. Lead scoring formalizes this — points for behaviors (pricing visit +15, webinar +10) and attributes (target industry +20), with a threshold that triggers sales handoff.\n\nThe unglamorous half is data hygiene: field mapping agreed between tools, deduplication rules, and a single source of truth per field, because automations amplify whatever data quality they're fed. A journey misfiring on bad data damages trust faster than no automation at all.",
        example:
          "A SaaS firm sent the same 5-email nurture to everyone; 2.1% booked demos. Rebuilding it with two branches (activated vs. not) and a score threshold that fast-tracked pricing-page visitors to a human within 10 minutes lifted demo bookings to 6.8% — same content, sequenced by behavior instead of by calendar.",
        practice:
          "Design on paper a 5-step welcome journey for any product with one branch point based on a user behavior, and a simple lead score (4 behaviors + 2 attributes with points and a handoff threshold). Ask the AI tutor to find the edge cases you missed.",
        quiz: [
          q("Behavioral branching beats time-based sequences because…", ["It sends more emails", "It responds to what users actually do rather than a fixed calendar", "It's cheaper", "It avoids unsubscribes entirely"], 1, "Relevance comes from reacting to demonstrated intent; fixed sequences ignore the user's actual state."),
          q("A lead score threshold should trigger…", ["Deleting the lead", "A defined handoff action, like sales notification within minutes", "Nothing — scores are decorative", "An automatic purchase"], 1, "Scores only create value when a threshold fires a concrete, fast next action."),
          q("Automations built on unclean data will…", ["Fix the data automatically", "Amplify the errors at scale", "Ignore bad records safely", "Slow down but stay accurate"], 1, "Automation multiplies whatever it's fed — dedup rules and field ownership come before clever journeys."),
        ],
        reflection: "Where in your current stack does the same fact (a lead's status, a client's stage) live in two places? Which one is lying?",
      },
      advanced: {
        objective: "Architect an automation ecosystem: orchestration across tools, error handling, human-in-the-loop gates, and AI-agent steps.",
        concept:
          "At architecture level you're designing a system, not a workflow. Principles: idempotency (a re-run must not double-send or double-create), explicit error paths (retry with backoff, then route to a human queue — never silent drops), human-in-the-loop gates wherever an action is irreversible or client-facing, and observability (a dashboard of runs, failures and latency per workflow). Orchestration decides where logic lives: scattered logic across 30 zaps becomes unmaintainable; consolidating decision logic into one orchestrator (n8n, or code) with tools as dumb endpoints keeps the system legible.\n\nAI steps change the design: an LLM node can classify, draft or extract inside a workflow — but its outputs are probabilistic, so they get validation rules and confidence thresholds, with low-confidence items routed to humans.",
        example:
          "An agency's client-reporting pipeline — pull GA4 + Ads + Search Console data, have an LLM draft commentary, assemble slides — initially emailed reports fully automatically. One month a data-source auth silently expired and clients received reports with zeroed metrics. The rebuilt pipeline validates each source (row counts vs. history), holds any anomaly for human review, and requires one-click approval before send — automation doing 95% of the work with a human owning the last 5%.",
        practice:
          "Design an automated weekly client report pipeline on one page: data sources, validation checks, the LLM step and its confidence rule, the human approval gate, and the error path for each failure mode. Ask the AI tutor to break it by imagining three failure scenarios.",
        quiz: [
          q("Idempotency in automation means…", ["Workflows run faster", "Re-running a workflow doesn't duplicate its effects", "No logging needed", "Only one workflow per tool"], 1, "Retries are inevitable; design so repeated execution of the same event is safe."),
          q("LLM steps inside workflows require…", ["No special handling", "Validation rules and confidence thresholds with human routing for low confidence", "Removal of all logging", "Unlimited retries"], 1, "Probabilistic outputs need guardrails — validate structure, threshold confidence, and escalate uncertainty to humans."),
          q("A human-in-the-loop gate belongs wherever an action is…", ["Frequent", "Irreversible or client-facing", "Cheap", "Internal only"], 1, "Reversible internal actions can run free; anything you can't take back deserves an approval step."),
        ],
        reflection: "In your most automated process, what's the worst thing that happens if it runs perfectly on wrong inputs? Who would catch it, and when?",
      },
    },
  },
  {
    id: "analytics-reporting",
    name: "Analytics & Reporting (GA4)",
    category: "tools",
    keywords: ["analytics", "ga4", "google analytics", "reporting", "data", "dashboard", "metrics", "attribution", "looker"],
    overview:
      "Turning raw traffic and behavior data into decisions: GA4's event model, conversion tracking, report building, and the storytelling layer that makes stakeholders act.",
    why:
      "Every marketing discipline gets judged through analytics. The person who can pull, trust and narrate the numbers controls the conversation — internally and with clients.",
    resources: {
      videos: [
        { title: "GA4 full tutorial for beginners", duration: "40 min", note: "Interface, reports, and the event model in one sitting.", url: ytSearch("GA4 tutorial for beginners full course") },
        { title: "GA4 Explorations deep dive", duration: "24 min", note: "Funnel and path explorations — used in the Medium practice task.", url: ytSearch("GA4 explorations funnel analysis tutorial") },
        { title: "Looker Studio dashboards that clients love", duration: "28 min", note: "Report design and storytelling for the Advanced module.", url: ytSearch("looker studio dashboard tutorial marketing report") },
      ],
      pdfs: [
        { title: "GA4 official documentation", note: "Reference for events, parameters and reporting features.", url: "https://support.google.com/analytics/answer/10089681" },
        { title: "Google: About attribution models", note: "How GA4 assigns conversion credit — read before the Advanced quiz.", url: "https://support.google.com/analytics/answer/10596866" },
      ],
      creatives: [
        { title: "GA4 mental model", type: "flow", steps: ["Everything is an event", "Parameters describe the event", "Key events = conversions you chose", "Reports aggregate; Explorations investigate"] },
        { title: "Report → decision ladder", type: "stack", steps: ["Observation — what changed", "Diagnosis — why it changed", "Implication — what it means for goals", "Recommendation — what to do next"] },
      ],
    },
    levels: {
      beginner: {
        objective: "Navigate GA4's core reports, explain the event model, and set up a key event (conversion) correctly.",
        concept:
          "GA4 abandons pageview-centric thinking: everything is an event — page_view, scroll, click, purchase — each carrying parameters (page_location, value, item_name). Users and sessions are assembled from these events. Key events (conversions) are simply events you've promoted because they represent business value, so tracking quality depends on choosing and firing the right events, not on the tool.\n\nReports come in two modes: standard reports (Acquisition, Engagement) answer 'what happened' at a glance; Explorations answer custom questions. Beginners should master three views: Traffic acquisition (where sessions come from), Engagement → Pages (what content works), and Advertising/Attribution (what gets credit).",
        example:
          "A client 'had no leads' per GA4, but sales was receiving 60 enquiries a month. The contact form redirected to a thank-you page that fired no event — form fills were invisible. Marking a generate_lead event on that page instantly reconciled the reports and revealed organic search drove 70% of enquiries, reversing a decision to cut the SEO budget.",
        practice:
          "In any GA4 property (use Google's public demo account if needed), find: last month's top 3 traffic channels, the top landing page for organic, and which key events are configured. Write one sentence on whether those key events actually match the business's real conversions.",
        quiz: [
          q("In GA4, a conversion (key event) is…", ["A special hit type", "A normal event you've marked as valuable", "Only e-commerce purchases", "Automatic for all forms"], 1, "GA4 has one primitive — events. Conversions are events you promote, which is why setup choices define data quality."),
          q("Form submissions aren't appearing in GA4. Most likely cause?", ["Google is down", "No event fires on submission/thank-you", "Too much traffic", "Wrong timezone"], 1, "GA4 only counts what's instrumented — missing events, not missing users, explain most 'no conversions' mysteries."),
          q("To answer a custom question standard reports can't, you use…", ["Explorations", "The homepage", "Realtime only", "Settings"], 0, "Explorations (free-form, funnel, path) are GA4's ad-hoc analysis workspace."),
        ],
        reflection: "For a site you know: what are the 2–3 events that truly represent business value, and are they actually being tracked today?",
      },
      medium: {
        objective: "Build funnel and path explorations, segment by audience and channel, and diagnose a real performance change end to end.",
        concept:
          "Diagnosis is comparison. A number is meaningless until compared — to last period, to another segment, to another channel. The medium-level workflow: notice the change in a standard report, then move to Explorations to isolate it. Funnel exploration shows where users drop between defined steps (view item → add to cart → checkout → purchase); path exploration shows what users actually do next; segment overlap reveals how audiences differ.\n\nSegmentation is the diagnostic knife: a 20% conversion drop that's actually 'mobile paid-social traffic from one new campaign' is a completely different problem than a sitewide decline. Always cut by device, channel, landing page and new-vs-returning before concluding anything.",
        example:
          "Overall conversion rate fell 18% month over month. Segmenting showed desktop stable, mobile down 40% — and only on the checkout step. The funnel exploration pinpointed a new payment widget that failed on one mobile browser. Fixed in a day; without segmentation, the team had been about to rewrite ad creative.",
        practice:
          "In GA4's demo account, build a 4-step funnel exploration for the purchase flow. Identify the step with the biggest drop-off, segment it by device, and write a 3-sentence diagnosis: what drops, for whom, and your top hypothesis why.",
        quiz: [
          q("The first move when a metric drops sharply is…", ["Rewrite all ad creative", "Segment the drop by device, channel and page to isolate where it lives", "Wait a quarter", "Switch analytics tools"], 1, "Isolation before action: most 'sitewide' problems are one segment's problem in disguise."),
          q("A funnel exploration tells you…", ["Users' opinions", "Where users abandon between defined steps", "Ad costs", "Server uptime"], 1, "Funnels quantify step-to-step drop-off so effort goes to the leakiest step."),
          q("Comparing this month to last month is misleading when…", ["Never", "Seasonality or one-off events differ between the periods", "Traffic is high", "Using GA4"], 1, "Period comparisons need like-for-like context — year-over-year or adjusted baselines beat raw month-over-month for seasonal businesses."),
        ],
        reflection: "When you last reported a change, did you report where it lived (segment, step, source) — or just that it happened?",
      },
      advanced: {
        objective: "Design a measurement framework: KPI trees, attribution model choices, dashboard architecture, and executive-grade narrative reporting.",
        concept:
          "Advanced analytics is designing what gets measured before anything gets built. A KPI tree links the business goal (revenue) to driver metrics (traffic × conversion rate × AOV) down to team-actionable inputs — so every dashboard number has a known parent and owner. Attribution is a modeling choice, not a truth: data-driven attribution redistributes credit versus last-click, and the advanced skill is knowing what each model over- and under-credits, triangulating with holdout tests where stakes are high.\n\nReporting is narrative architecture: an executive page (3–5 KPIs vs. target with one-line context), a diagnostic layer beneath, and every chart following observation → diagnosis → implication → recommendation. A dashboard that doesn't change a decision is decoration.",
        example:
          "An agency's 22-page monthly client report — every metric GA4 offered — got zero replies for months. Rebuilt as one page (4 KPIs vs. target, two insights, one recommendation with expected impact) plus an appendix, the next report triggered a call within an hour and the recommendation shipped that week. Same data; the narrative layer did the work.",
        practice:
          "Draft a KPI tree for any business: 1 north-star, 3 drivers, and 2 actionable inputs per driver with an owner for each. Then write the 4-sentence executive summary (observation → diagnosis → implication → recommendation) for an imagined month. Ask the AI tutor to attack the weakest link in your tree.",
        quiz: [
          q("A KPI tree exists to…", ["List every available metric", "Connect the business goal to actionable input metrics with clear owners", "Replace dashboards", "Impress clients with volume"], 1, "Trees force causality and ownership — every reported number should ladder up to the goal."),
          q("Data-driven attribution versus last-click typically…", ["Changes nothing", "Shifts credit toward earlier, assisting touchpoints", "Doubles conversions", "Only affects email"], 1, "Last-click over-credits the final touch; DDA redistributes toward upper-funnel interactions — knowing the bias is the skill."),
          q("The test of a good dashboard is…", ["Number of charts", "Whether it changes decisions", "Color scheme", "Refresh frequency"], 1, "Reporting exists to drive action; anything that doesn't inform a decision is decoration."),
        ],
        reflection: "Take your most recent report: circle every element that changed a decision. What justifies keeping the rest?",
      },
    },
  },
];

/* ============================================================
   4. DYNAMIC MODULE GENERATOR — no dead ends for unseeded topics
   ============================================================ */

const KEYWORD_TO_CATEGORY = [
  { cat: "prompt", words: ["prompt", "system prompt", "few-shot", "chain of thought"] },
  { cat: "ai", words: ["ai", "llm", "gpt", "claude", "gemini", "machine learning", "agent", "rag", "chatgpt"] },
  { cat: "automation", words: ["automation", "workflow", "zapier", "n8n", "script", "pipeline", "no-code"] },
  { cat: "leadership", words: ["leadership", "delegation", "manage", "team lead", "feedback", "1:1", "hiring"] },
  { cat: "communication", words: ["communication", "writing", "presentation", "storytelling", "email", "negotiation", "client"] },
  { cat: "soft", words: ["time management", "productivity", "collaboration", "conflict", "adaptability", "habits"] },
  { cat: "tools", words: ["excel", "sheets", "ga4", "analytics", "figma", "notion", "crm", "hubspot", "looker", "search console"] },
  { cat: "domain", words: ["marketing", "ecommerce", "fintech", "saas", "branding", "reddit", "orm", "reputation", "social media"] },
  { cat: "technical", words: ["seo", "html", "javascript", "python", "api", "schema", "code", "sql", "web"] },
];

function categorize(query) {
  const lc = query.toLowerCase();
  for (const row of KEYWORD_TO_CATEGORY) {
    if (row.words.some((w) => lc.includes(w))) return row.cat;
  }
  return "domain";
}

function titleCase(s) {
  return s.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1));
}

function generateTopic(query) {
  const name = titleCase(query.trim());
  const category = categorize(query);
  const catName = CATEGORY_MAP[category].name;
  const genQuiz = (level) => [
    q(
      `You have 30 minutes to get productive in "${name}" at ${level} level. The highest-leverage first step is…`,
      [
        "Read every available resource before doing anything",
        "Learn the 3–5 core concepts, then immediately attempt one small real task",
        "Memorize terminology lists",
        "Wait for a formal course",
      ],
      1,
      "Research on skill acquisition consistently favors minimal viable theory followed by immediate deliberate practice — doing one real task exposes exactly which concepts you're missing."
    ),
    q(
      `While practicing ${name}, you hit a step that fails and you don't know why. The most effective response is…`,
      [
        "Restart from zero and hope it works",
        "Isolate the failing step, form one hypothesis, test it, and record the result",
        "Skip it permanently",
        "Assume the tools are broken",
      ],
      1,
      "Debugging any skill follows the same loop: isolate → hypothesize → test → record. The record is what turns errors into durable learning."
    ),
    q(
      `The best evidence that you've actually reached ${level} level in ${name} is…`,
      [
        "Hours of video watched",
        "A completed artifact or task others could inspect, plus the ability to explain your choices",
        "A bookmarked reading list",
        "Confidence alone",
      ],
      1,
      "Skill is demonstrated through produced work and articulated reasoning — the two things this module's practice task and reflection are designed to create."
    ),
  ];

  const mkLevel = (levelKey, label, depth) => ({
    objective: `Reach a working ${label.toLowerCase()} understanding of ${name}: know its core concepts, complete one hands-on task, and be able to explain ${depth.explain}.`,
    concept:
      `${name} sits in the ${catName} area of your skill map. This module was generated on demand for your search, so it teaches the universal ${label.toLowerCase()}-level path for any skill, applied to ${name}: (1) Map the terrain — identify the 3–5 concepts every practitioner of ${name} uses daily (the curated videos below are chosen to surface them fast). (2) ${depth.step2} (3) ${depth.step3}\n\nUse the AI tutor on the right as your co-learner: ask it to explain any concept from the videos, critique your practice attempt, or generate extra exercises — it has this module's context and will always point you to further material.`,
    example:
      `Applied pattern: a learner tackling ${name} at ${label.toLowerCase()} level spends the first session watching one overview video at 1.5x while noting every unfamiliar term, asks the AI tutor to explain the top 5 terms with concrete examples, then ${depth.exampleAction} That single loop — input → clarify → produce — is repeated 3–4 times, and beats passive consumption on every study of skill acquisition.`,
    practice: depth.practice(name),
    quiz: genQuiz(label),
    reflection: `After your first real session on ${name}: what surprised you most versus what you expected, and which single sub-skill would change your results fastest if you improved it this month?`,
  });

  return {
    id: `gen-${query.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}`,
    generated: true,
    name,
    category,
    keywords: [query.toLowerCase()],
    overview: `An on-demand learning dashboard assembled for "${name}". Curated video searches, reading anchors and a structured 3-level path — refined further as you interact with the AI tutor.`,
    why: `You searched for it — which usually means a live project needs it. ${catName} skills compound across your role, and structured first contact beats ad-hoc googling.`,
    resources: {
      videos: [
        { title: `${name} — complete beginner tutorial`, duration: "search", note: "Start here: pick the most-viewed recent upload from this search.", url: ytSearch(`${query} tutorial for beginners`) },
        { title: `${name} — full course / deep dive`, duration: "search", note: "For Medium level: choose a 30 min+ structured walkthrough.", url: ytSearch(`${query} full course`) },
        { title: `${name} — advanced techniques & mistakes`, duration: "search", note: "For Advanced level: practitioner-level patterns and pitfalls.", url: ytSearch(`${query} advanced techniques common mistakes`) },
      ],
      pdfs: [
        { title: `Google Scholar: ${name}`, note: "Primary research and citable sources on the topic.", url: `https://scholar.google.com/scholar?q=${encodeURIComponent(query)}` },
        { title: `Wikipedia: ${name}`, note: "Fast conceptual map and vocabulary — read the contents sidebar first.", url: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}` },
      ],
      creatives: [
        { title: "Universal skill loop", type: "flow", steps: ["Input — one focused resource", "Clarify — AI tutor Q&A", "Produce — one small artifact", "Review — critique & log"] },
        { title: `${name}: first-week plan`, type: "stack", steps: ["Day 1–2: core concepts + terms", "Day 3–4: first hands-on task", "Day 5: tutor critique + redo", "Weekend: quiz + reflection"] },
      ],
    },
    levels: {
      beginner: mkLevel("beginner", "Beginner", {
        explain: "what it is, why it matters, and its basic vocabulary to a colleague",
        step2: "Learn by producing — attempt the smallest complete task the field has, badly, on day one.",
        step3: "Close the loop — bring your attempt to the AI tutor for critique and one targeted improvement.",
        exampleAction: "attempts the smallest end-to-end task the field offers and posts the result to the tutor for critique.",
        practice: (n) => `Complete the smallest real task ${n} offers (find it via the beginner video). Timebox 45 minutes. Paste what you produced — or where you got stuck — into the AI tutor and ask for one specific improvement.`,
      }),
      medium: mkLevel("medium", "Medium", {
        explain: "the trade-offs between the main approaches practitioners argue about",
        step2: "Study contrasts — find two different approaches to the same problem and articulate when each wins.",
        step3: "Build something with stakes — a task someone else will actually see or use.",
        exampleAction: "rebuilds a real example from their own work using the new approach and compares outcomes.",
        practice: (n) => `Identify the two main schools of thought or approaches within ${n} (ask the AI tutor if unsure). Build or write one artifact using each, then write 5 sentences on which you'd choose for your current project and why.`,
      }),
      advanced: mkLevel("advanced", "Advanced", {
        explain: "failure modes, edge cases, and how you'd teach it to your team",
        step2: "Hunt failure modes — collect the 5 most common expert-level mistakes and their detection signals.",
        step3: "Teach it — design a 30-minute session for a colleague; teaching exposes every gap.",
        exampleAction: "writes a one-page internal playbook and pressure-tests it against a real edge case from their work.",
        practice: (n) => `Draft a one-page team playbook for ${n}: when to use it, the process, 3 failure modes with detection signals, and one worked example from your context. Ask the AI tutor to red-team it.`,
      }),
    },
  };
}

/* ============================================================
   5. SCORING, GAP ANALYSIS, TUTOR ENGINE, NOTIFICATION LOGIC
   ============================================================ */

function applyQuizToScore(scores, category, pct) {
  const old = scores[category] ?? 50;
  const updated = clamp(old * 0.75 + pct * 0.25 + 2); // weighted update + engagement bump
  return { ...scores, [category]: updated };
}

function bumpEngagement(scores, category, amt = 1) {
  return { ...scores, [category]: clamp((scores[category] ?? 50) + amt) };
}

function compositeScore(scores) {
  const vals = CATEGORIES.map((c) => scores[c.id] ?? 0);
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

function computeGaps(scores, profile) {
  return CATEGORIES.map((c) => {
    const current = scores[c.id] ?? 0;
    const target = profile.targets[c.id] ?? 0;
    return { category: c.id, name: c.name, current, target, gap: Math.max(0, target - current) };
  })
    .sort((a, b) => b.gap - a.gap)
    .map((g) => ({
      ...g,
      modules: SEED_TOPICS.filter((t) => t.category === g.category).map((t) => t.name),
      suggestion:
        g.gap === 0
          ? "Target met — maintain with periodic assessments."
          : g.gap > 20
          ? "Priority gap: start at Beginner level and complete all three levels this month."
          : g.gap > 10
          ? "Moderate gap: take the Medium module and its quiz this fortnight."
          : "Minor gap: one Advanced module + standalone assessment should close it.",
    }));
}

/* --- AI Tutor engine: grounded in current module, specific, always suggests more --- */

const GLOSSARY = {
  "quality score": "Google's 1–10 rating of keyword/ad relevance (expected CTR, ad relevance, landing experience). Higher scores discount your effective CPC — relevance literally makes clicks cheaper.",
  cannibalization: "Two of your own pages competing for the same query, splitting clicks and signals so both underperform. Fix by merging, redirecting, or re-targeting one page.",
  "citation share": "The % of AI-engine answers for a defined query set that name or link your brand. It's the core GEO KPI — tracked across engines and over time because outputs drift.",
  rag: "Retrieval-Augmented Generation: the engine retrieves relevant documents first, then the LLM writes an answer grounded in (and citing) them. Being retrievable is the gate to being cited.",
  "core web vitals": "Google's field-measured UX metrics: LCP (loading, <2.5s), INP (interactivity, <200ms), CLS (visual stability, <0.1). Measured on real users, not lab tests.",
  "topic cluster": "One pillar page on a head term interlinked with supporting pages on long-tail queries — concentrates authority and prevents cannibalization.",
  incrementality: "The conversions that happen only because the spend existed. Measured with holdouts (pausing spend for a region/audience), not attribution models, which over-credit last touches.",
  "learning phase": "Meta's calibration period after launch or significant edits. Frequent edits reset it, causing unstable delivery — consolidation and patience outperform tinkering.",
  idempotency: "Designing an automation so re-running it doesn't duplicate effects (no double emails, no duplicate records). Essential because retries are inevitable.",
  "lead scoring": "Assigning points to behaviors (pricing visit +15) and attributes (target industry +20); crossing a threshold triggers a fast, defined handoff to sales.",
  "key event": "GA4's term for a conversion: any event you've marked as valuable. Tracking quality depends on choosing and firing the right events.",
  "kpi tree": "A hierarchy linking the business goal to driver metrics down to team-actionable inputs, each with an owner — so every dashboard number has a known parent.",
  attribution: "The model deciding which touchpoints get conversion credit. Every model has biases (last-click over-credits capture); triangulate with holdout tests for big decisions.",
  "brand voice": "Documented traits with do/don't example sentences that make a brand's tone reproducible across writers — and now across AI drafting tools.",
  hook: "The first 1–2 lines of content whose only job is earning the next ten seconds of attention through a specific promise, tension or number.",
  eeat: "Experience, Expertise, Authoritativeness, Trust — Google's quality framework. Demonstrated through author credentials, first-hand detail, citations and accurate information.",
  schema: "Structured data markup (JSON-LD) describing page content to machines — products, FAQs, articles. Earns rich results and cleaner extraction by AI engines.",
};

function tutorAnswer(question, ctx) {
  const lc = question.toLowerCase();
  const parts = [];
  const deeper = [];

  // 1) Glossary hit — precise definition
  const glossHit = Object.keys(GLOSSARY).find((k) => lc.includes(k));
  if (glossHit) {
    parts.push(`**${titleCase(glossHit)}** — ${GLOSSARY[glossHit]}`);
  }

  // 2) Ground in current module
  if (ctx.topic) {
    const lvl = ctx.topic.levels[ctx.level];
    const fields = [
      ["objective", lvl.objective],
      ["concept", lvl.concept],
      ["example", lvl.example],
      ["practice task", lvl.practice],
    ];
    const words = lc.split(/\W+/).filter((w) => w.length > 3);
    const scored = fields
      .map(([label, text]) => ({
        label,
        text,
        hits: words.filter((w) => text.toLowerCase().includes(w)).length,
      }))
      .sort((a, b) => b.hits - a.hits);
    const best = scored[0];

    if (lc.includes("practice") || lc.includes("task") || lc.includes("stuck") || lc.includes("critique") || lc.includes("review")) {
      parts.push(
        `For the **${ctx.levelLabel} practice task** on *${ctx.topic.name}*: ${lvl.practice} Concretely, judge your attempt against three criteria — (1) does it directly serve the module objective ("${lvl.objective}"), (2) can you point to where you applied the core concept, and (3) could a colleague reproduce your steps from what you wrote? Paste your attempt here and I'll grade it against exactly those three.`
      );
    } else if (lc.includes("example") || lc.includes("real") || lc.includes("case")) {
      parts.push(`Here's the worked case from this module: ${lvl.example}`);
      parts.push(`The transferable pattern: identify what changed, what stayed constant, and which single mechanism explains the result — then map that mechanism onto your own project.`);
    } else if (lc.includes("quiz") || lc.includes("test") || lc.includes("assess")) {
      parts.push(
        `The ${ctx.levelLabel} quiz for *${ctx.topic.name}* has ${lvl.quiz.length} scenario questions drawn directly from the Concept and Example sections. The concepts it tests: ${lvl.quiz.map((qq) => `"${qq.question.slice(0, 60)}…"`).join(" · ")}. Re-read the Concept section, then take it — your score feeds your ${CATEGORY_MAP[ctx.topic.category].name} skill score at 25% weight.`
      );
    } else if (best && best.hits > 0 && !glossHit) {
      parts.push(
        `Good question — this maps to the **${best.label}** of the ${ctx.levelLabel} module on *${ctx.topic.name}*. The key point: ${best.text.split("\n")[0]}`
      );
      parts.push(
        `Applied to your question specifically: focus on the mechanism above, then verify it against the Example section — if you tell me your exact situation (client, page, campaign), I'll map the concept onto it step by step.`
      );
    } else if (!glossHit) {
      parts.push(
        `In the context of *${ctx.topic.name}* (${ctx.levelLabel} level), here's the direct answer: the module's core mechanism is — ${lvl.concept.split("\n")[0].slice(0, 300)}`
      );
      parts.push(
        `If your question goes beyond this module's scope, tell me the concrete scenario you're facing and I'll break it into the trigger → mechanism → action chain, with a worked example.`
      );
    }
    deeper.push({ label: `Video: ${ctx.topic.resources.videos[0].title}`, url: ctx.topic.resources.videos[0].url });
    deeper.push({ label: `Reading: ${ctx.topic.resources.pdfs[0].title}`, url: ctx.topic.resources.pdfs[0].url });
    const next = LEVELS[Math.min(LEVELS.findIndex((l) => l.key === ctx.level) + 1, 2)];
    deeper.push({ label: `Next: attempt the ${next.label} module's practice task on ${ctx.topic.name}` });
  } else {
    // Global chat, no topic open
    if (!glossHit) {
      parts.push(
        `Direct answer: "${question.trim()}" — here's how to attack it concretely. (1) Search it in the bar above; I'll assemble a full 3-level module with curated videos, reading and a quiz. (2) The skill category it belongs to is **${CATEGORY_MAP[categorize(question)].name}**, currently one of your ${"tracked"} scores. (3) The fastest first step for any new skill: one overview resource, five clarified terms, one produced artifact — in that order, today.`
      );
    } else {
      parts.push(`Want the full treatment? Search "${question.trim().slice(0, 40)}" above and I'll build a complete module around it.`);
    }
    deeper.push({ label: `Videos: ${question.slice(0, 40)} tutorials`, url: ytSearch(question) });
    deeper.push({ label: "Open your Skill Gap Analysis to see if this maps to a priority gap" });
    deeper.push({ label: "Try a seeded module: GEO & AI Search Optimization — most searched this week" });
  }

  return { text: parts.join("\n\n"), deeper };
}

/* --- Notification factory --- */

const NOTIF_META = {
  daily_reminder: { icon: Flame, label: "Daily reminder", color: "bg-orange-100 text-orange-700" },
  new_module: { icon: BookOpen, label: "New module", color: "bg-blue-100 text-blue-700" },
  deadline: { icon: Clock, label: "Assessment deadline", color: "bg-red-100 text-red-700" },
  recommendation: { icon: Target, label: "Skill recommendation", color: "bg-emerald-100 text-emerald-700" },
  manager_feedback: { icon: MessageSquare, label: "Manager feedback", color: "bg-violet-100 text-violet-700" },
  cert_renewal: { icon: Award, label: "Certification renewal", color: "bg-amber-100 text-amber-700" },
};

function makeNotif(type, title, body) {
  return { id: uid(), type, title, body, ts: now(), read: false };
}

function systemNotifications(state) {
  const out = [];
  // Daily learning reminder — fires once per ~20h gap
  if (now() - (state.lastVisit || 0) > 20 * 3600e3) {
    out.push(
      makeNotif("daily_reminder", "Your daily learning slot is open",
        `Streak: ${state.streak} day${state.streak > 1 ? "s" : ""}. A 20-minute module keeps it alive — your lowest score right now is ${lowestCategory(state.scores).name}.`)
    );
  }
  // Assessment deadline reminders — within 7 days
  state.deadlines.forEach((d) => {
    const daysLeft = Math.ceil((d.due - now()) / 86400e3);
    if (daysLeft >= 0 && daysLeft <= 7 && !state.notifications.some((n) => n.type === "deadline" && n.title.includes(d.name)))
      out.push(makeNotif("deadline", `Due in ${daysLeft} day${daysLeft === 1 ? "" : "s"}: ${d.name}`, "Complete it from the Skills view → Take a standalone assessment. Results update your skill scores immediately."));
  });
  // Certification renewals — within 30 days
  state.certs.forEach((c) => {
    const daysLeft = Math.ceil((c.expires - now()) / 86400e3);
    if (daysLeft >= 0 && daysLeft <= 30 && !state.notifications.some((n) => n.type === "cert_renewal" && n.title.includes(c.name)))
      out.push(makeNotif("cert_renewal", `${c.name} expires in ${daysLeft} days`, "Schedule the renewal exam this week; the History view logs your certificate once renewed."));
  });
  return out;
}

function lowestCategory(scores) {
  return CATEGORIES.reduce((min, c) => ((scores[c.id] ?? 0) < (scores[min.id] ?? 0) ? c : min), CATEGORIES[0]);
}

/* ============================================================
   6. SHARED UI PRIMITIVES
   ============================================================ */

function StatBadge({ children }) {
  return <span className="stat-badge">{children}</span>;
}

function ScoreRing({ value, size = 84, dark = false }) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Score ${value} out of 100`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="7" stroke={dark ? "rgba(255,255,255,0.12)" : "rgba(10,14,26,0.08)"} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="7" strokeLinecap="round"
        stroke="url(#ringGrad)" strokeDasharray={circ} strokeDashoffset={circ * (1 - value / 100)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dashoffset 800ms ease" }}
      />
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF5C3D" /><stop offset="100%" stopColor="#FFB020" />
        </linearGradient>
      </defs>
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle"
        className="font-display" fontSize={size / 3.4} fontWeight="700" fill={dark ? "#fff" : "#0A0E1A"}>
        {value}
      </text>
    </svg>
  );
}

function RadarChart({ scores, targets = null, size = 320 }) {
  const cx = size / 2, cy = size / 2, R = size / 2 - 46;
  const n = CATEGORIES.length;
  const pt = (i, val) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [cx + Math.cos(a) * R * (val / 100), cy + Math.sin(a) * R * (val / 100)];
  };
  const poly = (vals) => vals.map((v, i) => pt(i, v).join(",")).join(" ");
  const cur = CATEGORIES.map((c) => scores[c.id] ?? 0);
  const tgt = targets ? CATEGORIES.map((c) => targets[c.id] ?? 0) : null;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-md mx-auto" role="img" aria-label="Skill radar chart">
      {[25, 50, 75, 100].map((ring) => (
        <polygon key={ring} points={poly(Array(n).fill(ring))} fill="none" stroke="rgba(10,14,26,0.08)" strokeWidth="1" />
      ))}
      {CATEGORIES.map((c, i) => {
        const [x, y] = pt(i, 100);
        const [lx, ly] = pt(i, 122);
        return (
          <g key={c.id}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(10,14,26,0.08)" strokeWidth="1" />
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central" fontSize="9.5" fontWeight="600" fill="#5A617A">
              {c.name.split(" ")[0]}
            </text>
          </g>
        );
      })}
      {tgt && <polygon points={poly(tgt)} fill="rgba(10,14,26,0.05)" stroke="rgba(10,14,26,0.35)" strokeWidth="1.5" strokeDasharray="4 4" />}
      <polygon points={poly(cur)} fill="rgba(255,92,61,0.18)" stroke="#FF5C3D" strokeWidth="2" />
      {cur.map((v, i) => {
        const [x, y] = pt(i, v);
        return <circle key={i} cx={x} cy={y} r="3" fill="#FF5C3D" />;
      })}
    </svg>
  );
}

function Creative({ creative }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-3">
        <Lightbulb size={16} className="text-accent1" />
        <h4 className="font-display font-semibold text-sm">{creative.title}</h4>
      </div>
      {creative.type === "flow" ? (
        <ol className="space-y-2">
          {creative.steps.map((s, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm">
              <span className="grad-bg mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white">{i + 1}</span>
              <span className="text-ink/80">{s}</span>
            </li>
          ))}
        </ol>
      ) : (
        <div className="space-y-1.5">
          {creative.steps.map((s, i) => (
            <div key={i} className="rounded-lg px-3 py-2 text-sm font-medium text-ink/85"
              style={{ background: `linear-gradient(92deg, rgba(255,92,61,${0.16 - i * 0.025}), rgba(255,176,32,${0.14 - i * 0.02}))` }}>
              {s}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Md({ text }) {
  // minimal renderer for **bold** and paragraphs
  return text.split("\n\n").map((p, i) => (
    <p key={i} className="mb-2 last:mb-0">
      {p.split(/(\*\*[^*]+\*\*)/g).map((seg, j) =>
        seg.startsWith("**") ? <strong key={j}>{seg.slice(2, -2)}</strong> : <span key={j}>{seg}</span>
      )}
    </p>
  ));
}

/* ============================================================
   7. QUIZ COMPONENT
   ============================================================ */

function Quiz({ quiz, onComplete, title }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const allAnswered = quiz.every((_, i) => answers[i] !== undefined);
  const score = submitted ? Math.round((quiz.filter((qq, i) => answers[i] === qq.answer).length / quiz.length) * 100) : null;

  return (
    <div>
      {quiz.map((qq, i) => (
        <div key={i} className="mb-5">
          <p className="mb-2 text-sm font-semibold">{i + 1}. {qq.question}</p>
          <div className="grid gap-2">
            {qq.options.map((opt, oi) => {
              const chosen = answers[i] === oi;
              const correct = submitted && oi === qq.answer;
              const wrongChosen = submitted && chosen && oi !== qq.answer;
              return (
                <button
                  key={oi}
                  disabled={submitted}
                  onClick={() => setAnswers((a) => ({ ...a, [i]: oi }))}
                  className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${
                    correct ? "border-emerald-500 bg-emerald-50" :
                    wrongChosen ? "border-red-400 bg-red-50" :
                    chosen ? "border-accent1 bg-orange-50" : "border-ink/12 bg-white hover:border-ink/30"
                  }`}
                >
                  <span className={`mt-0.5 flex h-4.5 w-4.5 h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${chosen || correct ? "grad-bg border-transparent text-white" : "border-ink/25 text-ink/50"}`}>
                    {String.fromCharCode(65 + oi)}
                  </span>
                  <span>{opt}</span>
                  {correct && <Check size={16} className="ml-auto mt-0.5 shrink-0 text-emerald-600" />}
                  {wrongChosen && <X size={16} className="ml-auto mt-0.5 shrink-0 text-red-500" />}
                </button>
              );
            })}
          </div>
          {submitted && <p className="mt-2 rounded-lg bg-ink/5 px-3 py-2 text-xs text-ink/70"><strong>Why:</strong> {qq.explain}</p>}
        </div>
      ))}
      {!submitted ? (
        <button className="btn-primary w-full" disabled={!allAnswered} style={{ opacity: allAnswered ? 1 : 0.5 }}
          onClick={() => { setSubmitted(true); const s = Math.round((quiz.filter((qq, i) => answers[i] === qq.answer).length / quiz.length) * 100); onComplete(s); }}>
          <ClipboardCheck size={16} /> Submit answers
        </button>
      ) : (
        <div className="rounded-xl border border-ink/10 bg-white p-4 text-center">
          <p className="font-display text-3xl font-bold grad-text">{score}%</p>
          <p className="mt-1 text-sm text-ink/70">
            {score >= 70 ? `Passed — your skill score just updated. Go deeper: attempt the next level of ${title}.` : `Below 70 — re-read the Concept section, then retake. A targeted recommendation was added to your notifications.`}
          </p>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   8. MODULE VIEW — the fixed six-part structure
   ============================================================ */

const MODULE_PARTS = [
  { key: "objective", label: "Objective", icon: Target },
  { key: "concept", label: "Concept", icon: Brain },
  { key: "example", label: "Example", icon: Lightbulb },
  { key: "practice", label: "Practice Task", icon: Wrench },
  { key: "quiz", label: "Quiz", icon: ClipboardCheck },
  { key: "reflection", label: "Reflection", icon: CircleDot },
];

function ModuleView({ topic, level, onQuizComplete, onReflect }) {
  const lvl = topic.levels[level];
  const [open, setOpen] = useState({ objective: true });
  const [reflection, setReflection] = useState("");
  const [reflectSaved, setReflectSaved] = useState(false);

  useEffect(() => { setOpen({ objective: true }); setReflection(""); setReflectSaved(false); }, [topic.id, level]);

  const body = (key) => {
    if (key === "quiz")
      return <Quiz quiz={lvl.quiz} title={topic.name} onComplete={(s) => onQuizComplete(s)} />;
    if (key === "reflection")
      return (
        <div>
          <p className="mb-3 text-sm text-ink/80">{lvl.reflection}</p>
          <textarea className="input-base min-h-[90px]" placeholder="Write your reflection — it gets saved to your learning history…"
            value={reflection} onChange={(e) => setReflection(e.target.value)} />
          <button className="btn-ghost mt-2" disabled={!reflection.trim() || reflectSaved}
            onClick={() => { onReflect(reflection); setReflectSaved(true); }}>
            {reflectSaved ? <><Check size={15} /> Saved to history</> : "Save reflection"}
          </button>
        </div>
      );
    return <div className="whitespace-pre-line text-sm leading-relaxed text-ink/80">{lvl[key]}</div>;
  };

  return (
    <div className="space-y-3">
      {MODULE_PARTS.map((part, idx) => {
        const Icon = part.icon;
        const isOpen = !!open[part.key];
        return (
          <div key={part.key} className="card overflow-hidden">
            <button className="flex w-full items-center gap-3 px-5 py-4 text-left" onClick={() => setOpen((o) => ({ ...o, [part.key]: !o[part.key] }))} aria-expanded={isOpen}>
              <span className="grad-bg flex h-8 w-8 items-center justify-center rounded-lg text-white"><Icon size={16} /></span>
              <span className="font-display font-semibold">{idx + 1}. {part.label}</span>
              <ChevronDown size={18} className={`ml-auto text-ink/40 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                  <div className="border-t border-ink/8 px-5 py-4">{body(part.key)}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================
   9. VIEWS — Home, Topic Dashboard, Skills, History, Notifications, Manager
   ============================================================ */

function Home({ onSearch, scores, history }) {
  const [query, setQuery] = useState("");
  const composite = compositeScore(scores);
  const submit = () => query.trim() && onSearch(query.trim());
  return (
    <div>
      {/* HERO — dark panel, opositive.io rhythm */}
      <section className="panel-dark rounded-3xl px-6 py-12 md:px-12 md:py-16">
        <div className="mx-auto max-w-4xl">
          <div className="mb-5 flex flex-wrap gap-2">
            <StatBadge><Layers size={12} /> 9 skill categories</StatBadge>
            <StatBadge><GraduationCap size={12} /> 3 levels per topic</StatBadge>
            <StatBadge><Bot size={12} /> AI tutor on every page</StatBadge>
            <StatBadge><Flame size={12} /> Composite score: {composite}</StatBadge>
          </div>
          <h1 className="font-display text-4xl font-bold leading-[1.05] md:text-6xl">
            Master any skill.<br /><span className="grad-text">On demand. Measured.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-white/70">
            Type what you want to learn. Get a complete learning dashboard — curated videos, reading, visual explainers,
            a Beginner→Advanced path, quizzes that feed your live skill score, and an AI tutor that never gives vague answers.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                className="w-full rounded-2xl border border-white/15 bg-white/8 bg-white/10 py-4 pl-11 pr-4 text-white outline-none placeholder:text-white/40 focus:border-accent1"
                placeholder="What do you want to learn? e.g. GEO, prompt engineering, GA4…"
                value={query} onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()} aria-label="Search a topic to learn"
              />
            </div>
            <button className="btn-primary px-7 py-4" onClick={submit}><Sparkles size={17} /> Build my module</button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/50">
            Try:
            {["GEO & AI search", "Prompt engineering", "Client communication", "n8n automation"].map((s) => (
              <button key={s} className="rounded-full border border-white/15 px-3 py-1 hover:border-accent1 hover:text-white" onClick={() => onSearch(s)}>{s}</button>
            ))}
          </div>
        </div>
      </section>

      {/* FRAMEWORK CARD GRID — skill categories */}
      <section className="mx-auto mt-12 max-w-6xl">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent1">The framework</p>
            <h2 className="font-display text-2xl font-bold md:text-3xl">Nine categories. One score.</h2>
          </div>
          <span className="hidden text-sm text-ink/50 md:block">Every quiz updates your live score</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            const val = scores[c.id] ?? 0;
            return (
              <button key={c.id} className="card group p-5 text-left" onClick={() => onSearch(c.name)}>
                <div className="flex items-start justify-between">
                  <span className="grad-bg flex h-10 w-10 items-center justify-center rounded-xl text-white"><Icon size={18} /></span>
                  <span className="font-display text-2xl font-bold text-ink/85">{val}</span>
                </div>
                <h3 className="mt-3 font-display font-semibold">{c.name}</h3>
                <p className="mt-1 text-sm text-ink/55">{c.blurb}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/8">
                  <div className="grad-bg h-full rounded-full transition-all" style={{ width: `${val}%` }} />
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent1 opacity-0 transition-opacity group-hover:opacity-100">
                  Learn this <ArrowRight size={13} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* SEEDED TOPICS */}
      <section className="mx-auto mt-14 max-w-6xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent1">Curated tracks</p>
        <h2 className="mb-6 font-display text-2xl font-bold md:text-3xl">Start with a core digital-marketing track</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SEED_TOPICS.map((t) => {
            const Icon = CATEGORY_MAP[t.category].icon;
            return (
              <button key={t.id} className="card group flex flex-col p-5 text-left" onClick={() => onSearch(t.name)}>
                <div className="flex items-center gap-2">
                  <span className="chip bg-ink text-white"><Icon size={11} /> {CATEGORY_MAP[t.category].name}</span>
                  <span className="chip bg-orange-100 text-orange-700">3 levels</span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold leading-snug">{t.name}</h3>
                <p className="mt-1.5 flex-1 text-sm text-ink/60">{t.overview.slice(0, 110)}…</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent1">Open dashboard <ChevronRight size={13} /></span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent activity strip */}
      {history.length > 0 && (
        <section className="mx-auto mt-14 max-w-6xl">
          <h2 className="mb-4 font-display text-xl font-bold">Pick up where you left off</h2>
          <div className="flex gap-3 overflow-x-auto pb-2 thin-scroll">
            {history.slice(0, 6).map((h) => (
              <div key={h.id} className="card min-w-[220px] p-4">
                <p className="text-xs font-semibold text-accent1">{h.type.replace("_", " ")}</p>
                <p className="mt-1 text-sm font-medium">{h.label}</p>
                <p className="mt-1 text-xs text-ink/45">{timeAgo(h.ts)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function TopicDashboard({ topic, level, setLevel, onQuizComplete, onReflect, onVideoOpen }) {
  const CatIcon = CATEGORY_MAP[topic.category].icon;
  return (
    <div className="mx-auto max-w-6xl">
      {/* Topic hero */}
      <div className="panel-dark rounded-3xl px-6 py-8 md:px-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip bg-white/10 text-white"><CatIcon size={11} /> {CATEGORY_MAP[topic.category].name}</span>
          {topic.generated && <span className="chip grad-bg text-white"><Sparkles size={11} /> AI-assembled for your search</span>}
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">{topic.name}</h1>
        <p className="mt-3 max-w-3xl text-sm text-white/70">{topic.overview}</p>
        <div className="mt-4 rounded-2xl border border-white/12 bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent2">Why it matters</p>
          <p className="mt-1 text-sm text-white/80">{topic.why}</p>
        </div>
      </div>

      {/* Level tabs */}
      <div className="mt-8 flex gap-2" role="tablist" aria-label="Difficulty level">
        {LEVELS.map((l) => (
          <button key={l.key} role="tab" aria-selected={level === l.key}
            className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${level === l.key ? "grad-bg text-white shadow-md" : "border border-ink/15 bg-white text-ink/70 hover:border-ink/35"}`}
            onClick={() => setLevel(l.key)}>
            {l.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
        {/* 6-part module */}
        <div>
          <h2 className="mb-3 font-display text-lg font-bold">The {LEVELS.find((l) => l.key === level).label} module</h2>
          <ModuleView topic={topic} level={level} onQuizComplete={onQuizComplete} onReflect={onReflect} />
        </div>

        {/* Resources rail */}
        <aside className="space-y-6">
          <div>
            <h3 className="mb-3 flex items-center gap-2 font-display font-bold"><PlayCircle size={17} className="text-accent1" /> Curated videos</h3>
            <div className="space-y-3">
              {topic.resources.videos.map((v, i) => (
                <a key={i} href={v.url} target="_blank" rel="noreferrer" className="card block p-4" onClick={() => onVideoOpen(v.title)}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold leading-snug">{v.title}</p>
                    <span className="chip shrink-0 bg-ink text-white">{v.duration}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-ink/55">Why this video: {v.note}</p>
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-3 flex items-center gap-2 font-display font-bold"><FileText size={17} className="text-accent1" /> Reading & PDFs</h3>
            <div className="space-y-3">
              {topic.resources.pdfs.map((p, i) => (
                <a key={i} href={p.url} target="_blank" rel="noreferrer" className="card block p-4">
                  <p className="text-sm font-semibold">{p.title}</p>
                  <p className="mt-1 text-xs text-ink/55">{p.note}</p>
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-3 flex items-center gap-2 font-display font-bold"><Zap size={17} className="text-accent1" /> Learning creatives</h3>
            <div className="space-y-3">{topic.resources.creatives.map((c, i) => <Creative key={i} creative={c} />)}</div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SkillsView({ scores, profileId, setProfileId, onAssess }) {
  const profile = TARGET_PROFILES.find((p) => p.id === profileId);
  const gaps = computeGaps(scores, profile);
  const composite = compositeScore(scores);
  return (
    <div className="mx-auto max-w-6xl">
      <div className="panel-dark flex flex-col items-center gap-6 rounded-3xl px-6 py-8 md:flex-row md:px-10">
        <ScoreRing value={composite} size={110} dark />
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent2">Composite skill score</p>
          <h1 className="font-display text-3xl font-bold">Your skill profile</h1>
          <p className="mt-1 max-w-xl text-sm text-white/70">
            Live scores across all 9 categories, computed from quiz results (25% weight per attempt), practice completion and engagement. Compare against a target role to see ranked gaps.
          </p>
        </div>
        <div className="md:ml-auto">
          <label className="mb-1 block text-xs font-semibold text-white/60" htmlFor="profile">Target profile</label>
          <select id="profile" className="rounded-xl border border-white/20 bg-ink2 px-4 py-2.5 text-sm text-white outline-none"
            value={profileId} onChange={(e) => setProfileId(e.target.value)}>
            {TARGET_PROFILES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-2 font-display text-lg font-bold">Radar — you vs. {profile.name}</h2>
          <p className="mb-2 text-xs text-ink/50">Solid = your scores · dashed = target profile</p>
          <RadarChart scores={scores} targets={profile.targets} />
        </div>
        <div className="card p-6">
          <h2 className="mb-4 font-display text-lg font-bold">Category breakdown</h2>
          <div className="space-y-3.5">
            {CATEGORIES.map((c) => {
              const v = scores[c.id] ?? 0, t = profile.targets[c.id] ?? 0;
              return (
                <div key={c.id}>
                  <div className="mb-1 flex justify-between text-xs font-semibold">
                    <span>{c.name}</span><span className="text-ink/55">{v} / target {t}</span>
                  </div>
                  <div className="relative h-2 overflow-hidden rounded-full bg-ink/8">
                    <div className="grad-bg h-full rounded-full" style={{ width: `${v}%` }} />
                    <div className="absolute top-0 h-full w-0.5 bg-ink/60" style={{ left: `${t}%` }} title={`Target ${t}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-1 font-display text-xl font-bold">Skill gap analysis</h2>
        <p className="mb-4 text-sm text-ink/60">Ranked by gap size against <strong>{profile.name}</strong>. Each gap includes the modules that close it and a standalone assessment.</p>
        <div className="grid gap-4 md:grid-cols-2">
          {gaps.map((g, rank) => (
            <div key={g.category} className={`card p-5 ${rank === 0 && g.gap > 0 ? "grad-border" : ""}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold">{g.name}</h3>
                <span className={`chip ${g.gap > 15 ? "bg-red-100 text-red-700" : g.gap > 0 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                  {g.gap > 0 ? `Gap: ${g.gap} pts` : "On target"}
                </span>
              </div>
              <p className="mt-2 text-sm text-ink/70">{g.suggestion}</p>
              {g.modules.length > 0 && <p className="mt-2 text-xs text-ink/50">Closes with: {g.modules.join(", ")}</p>}
              <button className="btn-ghost mt-3 text-xs" onClick={() => onAssess(g.category)}>
                <ClipboardCheck size={14} /> Take a standalone {g.name} assessment
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StandaloneAssessment({ category, onClose, onComplete }) {
  const topics = SEED_TOPICS.filter((t) => t.category === category);
  const pool = topics.length
    ? topics.flatMap((t) => [t.levels.beginner.quiz[0], t.levels.medium.quiz[0], t.levels.advanced.quiz[0]]).slice(0, 5)
    : generateTopic(CATEGORY_MAP[category].name).levels.medium.quiz;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4" role="dialog" aria-modal="true">
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-paper p-6 thin-scroll">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Standalone assessment: {CATEGORY_MAP[category].name}</h2>
          <button onClick={onClose} aria-label="Close assessment" className="rounded-lg p-1.5 hover:bg-ink/5"><X size={20} /></button>
        </div>
        <Quiz quiz={pool} title={CATEGORY_MAP[category].name} onComplete={onComplete} />
      </motion.div>
    </div>
  );
}

function HistoryView({ history }) {
  const [catFilter, setCatFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const types = ["search", "module_complete", "quiz", "chat", "video", "reflection", "assessment", "certificate"];
  const filtered = history.filter((h) => (catFilter === "all" || h.category === catFilter) && (typeFilter === "all" || h.type === typeFilter));
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-bold">Learning history</h1>
      <p className="mt-1 text-sm text-ink/60">Every search, module, quiz, chat and reflection — logged and filterable.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <select className="input-base w-auto" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Filter by event type">
          <option value="all">All event types</option>
          {types.map((t) => <option key={t} value={t}>{t.replace("_", " ")}</option>)}
        </select>
        <select className="input-base w-auto" value={catFilter} onChange={(e) => setCatFilter(e.target.value)} aria-label="Filter by category">
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="mt-6 space-y-0">
        {filtered.length === 0 && (
          <div className="card p-8 text-center text-sm text-ink/55">
            Nothing here yet for these filters. Search a topic from Home — every action you take starts building your timeline.
          </div>
        )}
        {filtered.map((h) => (
          <div key={h.id} className="relative border-l-2 border-ink/10 pb-6 pl-6 last:pb-0">
            <span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full grad-bg" />
            <div className="card p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip bg-ink text-white">{h.type.replace("_", " ")}</span>
                {h.category && <span className="chip bg-orange-100 text-orange-700">{CATEGORY_MAP[h.category]?.name}</span>}
                {h.level && <span className="chip bg-ink/8 text-ink/70">{h.level}</span>}
                {typeof h.score === "number" && <span className="chip bg-emerald-100 text-emerald-700">{h.score}%</span>}
                <span className="ml-auto text-xs text-ink/45">{fmtDate(h.ts)} · {fmtTime(h.ts)}</span>
              </div>
              <p className="mt-2 text-sm font-medium">{h.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NotificationsView({ notifications, markRead, markAllRead }) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">Notifications</h1>
        <button className="btn-ghost text-xs" onClick={markAllRead}><Check size={14} /> Mark all read</button>
      </div>
      <p className="mt-1 text-sm text-ink/60">Daily reminders, module alerts, deadlines, recommendations, manager feedback and certification renewals.</p>
      <div className="mt-6 space-y-3">
        {notifications.length === 0 && <div className="card p-8 text-center text-sm text-ink/55">All clear. Notifications appear here as triggers fire.</div>}
        {notifications.map((n) => {
          const meta = NOTIF_META[n.type];
          const Icon = meta.icon;
          return (
            <button key={n.id} className={`card w-full p-4 text-left ${n.read ? "opacity-60" : ""}`} onClick={() => markRead(n.id)}>
              <div className="flex items-start gap-3">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.color}`}><Icon size={16} /></span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-ink/45">{meta.label}</span>
                    <span className="ml-auto text-xs text-ink/40">{timeAgo(n.ts)}</span>
                  </div>
                  <p className="mt-0.5 text-sm font-semibold">{n.title}</p>
                  <p className="mt-0.5 text-sm text-ink/65">{n.body}</p>
                </div>
                {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent1" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ManagerView({ onSendFeedback }) {
  const [selected, setSelected] = useState(DEMO_TEAM[0].id);
  const [feedback, setFeedback] = useState("");
  const [sent, setSent] = useState(false);
  const member = DEMO_TEAM.find((m) => m.id === selected);
  const gaps = computeGaps(member.scores, TARGET_PROFILES[0]).filter((g) => g.gap > 0).slice(0, 3);
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-3xl font-bold">Manager view</h1>
      <p className="mt-1 text-sm text-ink/60">Team skill scores and gaps, plus feedback that lands as a notification for the employee.</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="space-y-2">
          {DEMO_TEAM.map((m) => (
            <button key={m.id} className={`card w-full p-4 text-left ${selected === m.id ? "grad-border" : ""}`} onClick={() => { setSelected(m.id); setSent(false); }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{m.name}</p>
                  <p className="text-xs text-ink/55">{m.role}</p>
                </div>
                <span className="font-display text-lg font-bold">{compositeScore(m.scores)}</span>
              </div>
            </button>
          ))}
        </div>
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="mb-1 font-display text-lg font-bold">{member.name} — skill radar</h2>
            <p className="mb-2 text-xs text-ink/50">vs. SEO Executive target profile</p>
            <RadarChart scores={member.scores} targets={TARGET_PROFILES[0].targets} size={300} />
          </div>
          <div className="card p-6">
            <h2 className="mb-3 font-display text-lg font-bold">Top gaps</h2>
            <div className="space-y-2">
              {gaps.map((g) => (
                <div key={g.category} className="flex items-center justify-between rounded-xl bg-ink/4 bg-ink/5 px-4 py-2.5 text-sm">
                  <span className="font-medium">{g.name}</span>
                  <span className="chip bg-red-100 text-red-700">−{g.gap} pts</span>
                </div>
              ))}
              {gaps.length === 0 && <p className="text-sm text-ink/55">No gaps against target — consider a stretch profile.</p>}
            </div>
          </div>
          <div className="card p-6">
            <h2 className="mb-2 font-display text-lg font-bold">Send feedback</h2>
            <p className="mb-3 text-xs text-ink/55">Delivered instantly as a "Manager feedback" notification (demo: it lands in your own notification center).</p>
            <textarea className="input-base min-h-[90px]" placeholder={`Feedback for ${member.name} — be specific: skill, observation, next step…`}
              value={feedback} onChange={(e) => setFeedback(e.target.value)} />
            <button className="btn-primary mt-3" disabled={!feedback.trim()}
              style={{ opacity: feedback.trim() ? 1 : 0.5 }}
              onClick={() => { onSendFeedback(member.name, feedback); setFeedback(""); setSent(true); }}>
              <Send size={15} /> {sent ? "Sent — check notifications" : "Send feedback"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   10. AI TUTOR CHAT PANEL
   ============================================================ */

function ChatPanel({ open, setOpen, ctx, messages, onSend }) {
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, open, thinking]);

  const send = () => {
    const text = input.trim();
    if (!text || thinking) return;
    setInput("");
    setThinking(true);
    onSend(text, () => setThinking(false));
  };

  return (
    <>
      <button
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full grad-bg px-5 py-3.5 font-semibold text-white shadow-glow"
        onClick={() => setOpen(!open)} aria-label={open ? "Close AI tutor" : "Open AI tutor"}>
        {open ? <X size={18} /> : <Bot size={18} />} {open ? "Close" : "AI Tutor"}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            className="fixed bottom-20 right-5 z-40 flex h-[540px] w-[min(400px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-2xl">
            <div className="panel-dark px-5 py-4">
              <p className="flex items-center gap-2 font-display font-bold"><Bot size={17} className="text-accent2" /> AI Tutor</p>
              <p className="mt-0.5 text-xs text-white/60">
                {ctx.topic ? `Context: ${ctx.topic.name} · ${ctx.levelLabel} level` : "Ask anything — I never answer vaguely, and I always point you further."}
              </p>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4 thin-scroll">
              {messages.length === 0 && (
                <div className="rounded-2xl bg-ink/5 p-4 text-sm text-ink/70">
                  {ctx.topic
                    ? `I'm grounded in the ${ctx.levelLabel} module on ${ctx.topic.name}. Ask me to explain the concept, walk the example, critique your practice attempt, or prep you for the quiz.`
                    : "Ask about any skill or concept. If it deserves a full module, I'll tell you to search it above and the platform will build one."}
                </div>
              )}
              {messages.map((m) => (
                <div key={m.id} className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "ml-auto grad-bg text-white" : "bg-ink/5 text-ink/85"}`}>
                  <Md text={m.text} />
                  {m.deeper && (
                    <div className="mt-3 border-t border-ink/10 pt-2">
                      <p className="mb-1.5 flex items-center gap-1 text-xs font-bold text-accent1"><TrendingUp size={12} /> Go deeper</p>
                      <ul className="space-y-1">
                        {m.deeper.map((d, i) => (
                          <li key={i} className="text-xs">
                            {d.url ? <a className="font-medium text-accent1 underline" href={d.url} target="_blank" rel="noreferrer">{d.label}</a> : <span className="text-ink/70">{d.label}</span>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
              {thinking && (
                <div className="flex items-center gap-2 rounded-2xl bg-ink/5 px-4 py-3 text-sm text-ink/50">
                  <RefreshCw size={14} className="animate-spin" /> Grounding in module context…
                </div>
              )}
              <div ref={endRef} />
            </div>
            <div className="flex gap-2 border-t border-ink/10 p-3">
              <input className="input-base" placeholder="Ask a doubt — be specific…" value={input}
                onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} aria-label="Ask the AI tutor" />
              <button className="btn-primary px-4" onClick={send} aria-label="Send message"><Send size={16} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ============================================================
   11. APP ROOT — routing, state, orchestration
   ============================================================ */

export default function App() {
  const [state, setState] = useState(() => loadState() || initialState());
  const [view, setView] = useState("home");
  const [topic, setTopic] = useState(null);
  const [level, setLevel] = useState("beginner");
  const [profileId, setProfileId] = useState(TARGET_PROFILES[0].id);
  const [chatOpen, setChatOpen] = useState(false);
  const [assessCat, setAssessCat] = useState(null);
  const bootRef = useRef(false);

  // Persist on every change
  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
  }, [state]);

  // System notifications + streak, once per mount
  useEffect(() => {
    if (bootRef.current) return;
    bootRef.current = true;
    setState((s) => {
      const gap = now() - (s.lastVisit || 0);
      const streak = gap > 48 * 3600e3 ? 1 : gap > 20 * 3600e3 ? s.streak + 1 : s.streak;
      const fresh = systemNotifications(s);
      return { ...s, streak, lastVisit: now(), notifications: [...fresh, ...s.notifications] };
    });
  }, []);

  const log = (event) =>
    setState((s) => ({ ...s, history: [{ id: uid(), ts: now(), ...event }, ...s.history] }));

  const notify = (type, title, body) =>
    setState((s) => ({ ...s, notifications: [makeNotif(type, title, body), ...s.notifications] }));

  const chatKey = view === "topic" && topic ? topic.id : "__global__";
  const messages = state.chats[chatKey] || [];
  const levelLabel = LEVELS.find((l) => l.key === level)?.label || "Beginner";

  /* ---- actions ---- */

  const handleSearch = (query) => {
    const lc = query.toLowerCase();
    const found =
      SEED_TOPICS.find((t) => t.name.toLowerCase() === lc) ||
      SEED_TOPICS.find((t) => t.keywords.some((k) => lc.includes(k))) ||
      SEED_TOPICS.find((t) => t.name.toLowerCase().includes(lc)) ||
      SEED_TOPICS.find((t) => CATEGORY_MAP[t.category].name.toLowerCase() === lc);
    const t = found || generateTopic(query);
    setTopic(t);
    setLevel("beginner");
    setView("topic");
    setState((s) => ({ ...s, scores: bumpEngagement(s.scores, t.category, 0) }));
    log({ type: "search", label: `Searched "${query}" → opened ${t.name}`, category: t.category });
    window.scrollTo({ top: 0 });
  };

  const handleQuizComplete = (score) => {
    if (!topic) return;
    setState((s) => ({ ...s, scores: applyQuizToScore(s.scores, topic.category, score), completed: [...new Set([...s.completed, `${topic.id}:${level}`])] }));
    log({ type: "quiz", label: `Quiz: ${topic.name} (${levelLabel})`, category: topic.category, level, score });
    log({ type: "module_complete", label: `Completed module: ${topic.name} — ${levelLabel}`, category: topic.category, level });
    if (score >= 70) {
      const nextIdx = LEVELS.findIndex((l) => l.key === level) + 1;
      if (nextIdx < LEVELS.length)
        notify("new_module", `Unlocked next: ${topic.name} — ${LEVELS[nextIdx].label}`, `You scored ${score}%. The ${LEVELS[nextIdx].label} module builds directly on what you just proved — best taken within 48 hours while it's fresh.`);
      else
        notify("recommendation", `${topic.name} track complete — next skill`, `You finished all three levels. Your gap analysis suggests ${lowestCategory(state.scores).name} as the highest-leverage next focus.`);
    } else {
      notify("recommendation", `Close the gap: ${CATEGORY_MAP[topic.category].name}`, `You scored ${score}% on ${topic.name} (${levelLabel}). Re-read the Concept section — the quiz explanations tell you exactly which mechanism each question tested — then retake. Target: 70%+.`);
    }
  };

  const handleReflect = (text) => {
    if (!topic) return;
    log({ type: "reflection", label: `Reflection on ${topic.name} (${levelLabel}): "${text.slice(0, 120)}${text.length > 120 ? "…" : ""}"`, category: topic.category, level });
    setState((s) => ({ ...s, scores: bumpEngagement(s.scores, topic.category, 1) }));
  };

  const handleVideoOpen = (title) => {
    if (!topic) return;
    log({ type: "video", label: `Watched: ${title}`, category: topic.category, level });
    setState((s) => ({ ...s, scores: bumpEngagement(s.scores, topic.category, 1) }));
  };

  const handleChatSend = (text, done) => {
    const userMsg = { id: uid(), role: "user", text };
    setState((s) => ({ ...s, chats: { ...s.chats, [chatKey]: [...(s.chats[chatKey] || []), userMsg] } }));
    log({ type: "chat", label: `Asked tutor: "${text.slice(0, 100)}${text.length > 100 ? "…" : ""}"`, category: topic?.category, level: topic ? level : undefined });
    setTimeout(() => {
      const ans = tutorAnswer(text, { topic, level, levelLabel });
      const botMsg = { id: uid(), role: "assistant", text: ans.text, deeper: ans.deeper };
      setState((s) => ({ ...s, chats: { ...s.chats, [chatKey]: [...(s.chats[chatKey] || []), botMsg] } }));
      done();
    }, 700);
  };

  const handleAssessComplete = (score) => {
    setState((s) => ({ ...s, scores: applyQuizToScore(s.scores, assessCat, score) }));
    log({ type: "assessment", label: `Standalone assessment: ${CATEGORY_MAP[assessCat].name}`, category: assessCat, score });
    notify("recommendation", `Assessment result: ${CATEGORY_MAP[assessCat].name} — ${score}%`, score >= 70 ? "Solid. Your score updated; check the gap analysis for your next priority." : "Below target. Start the matching Beginner module — it's listed in your gap analysis card.");
  };

  const handleManagerFeedback = (memberName, text) => {
    notify("manager_feedback", `Feedback from your manager (re: ${memberName})`, text);
    log({ type: "chat", label: `Manager feedback sent to ${memberName}` });
  };

  const unread = state.notifications.filter((n) => !n.read).length;

  const NAV = [
    { id: "home", label: "Learn", icon: Search },
    { id: "skills", label: "Skills & Gaps", icon: BarChart3 },
    { id: "history", label: "History", icon: History },
    { id: "notifications", label: "Alerts", icon: Bell, badge: unread },
    { id: "manager", label: "Manager", icon: Users },
  ];

  return (
    <div className="min-h-screen pb-24">
      {/* Top nav */}
      <header className="sticky top-0 z-30 border-b border-ink/8 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-1 px-4 py-3">
          <button className="mr-3 flex items-center gap-2" onClick={() => { setView("home"); setTopic(null); }} aria-label="O+ Academy home">
            <span className="grad-bg flex h-8 w-8 items-center justify-center rounded-lg font-display text-sm font-bold text-white">O+</span>
            <span className="hidden font-display text-lg font-bold sm:block">Academy</span>
          </button>
          <nav className="flex flex-1 items-center gap-1 overflow-x-auto thin-scroll" aria-label="Main">
            {NAV.map((n) => {
              const Icon = n.icon;
              const active = view === n.id || (n.id === "home" && view === "topic");
              return (
                <button key={n.id}
                  className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${active ? "bg-ink text-white" : "text-ink/60 hover:bg-ink/5"}`}
                  onClick={() => { setView(n.id); if (n.id === "home") setTopic(null); }}>
                  <Icon size={15} /> <span className="hidden sm:inline">{n.label}</span>
                  {n.badge > 0 && <span className="grad-bg absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white">{n.badge}</span>}
                </button>
              );
            })}
          </nav>
          <div className="ml-2 hidden items-center gap-2 md:flex">
            <Flame size={15} className="text-accent1" />
            <span className="text-sm font-semibold">{state.streak}-day streak</span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-7xl px-4 pt-6 md:px-6">
        <AnimatePresence mode="wait">
          <motion.div key={view + (topic?.id || "")} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            {view === "home" && <Home onSearch={handleSearch} scores={state.scores} history={state.history} />}
            {view === "topic" && topic && (
              <TopicDashboard topic={topic} level={level} setLevel={setLevel}
                onQuizComplete={handleQuizComplete} onReflect={handleReflect} onVideoOpen={handleVideoOpen} />
            )}
            {view === "skills" && <SkillsView scores={state.scores} profileId={profileId} setProfileId={setProfileId} onAssess={(c) => setAssessCat(c)} />}
            {view === "history" && <HistoryView history={state.history} />}
            {view === "notifications" && (
              <NotificationsView notifications={state.notifications}
                markRead={(id) => setState((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }))}
                markAllRead={() => setState((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) }))} />
            )}
            {view === "manager" && <ManagerView onSendFeedback={handleManagerFeedback} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Standalone assessment modal */}
      <AnimatePresence>
        {assessCat && (
          <StandaloneAssessment category={assessCat} onClose={() => setAssessCat(null)}
            onComplete={(s) => { handleAssessComplete(s); }} />
        )}
      </AnimatePresence>

      {/* Persistent AI tutor */}
      <ChatPanel open={chatOpen} setOpen={setChatOpen}
        ctx={{ topic: view === "topic" ? topic : null, level, levelLabel }}
        messages={view === "topic" ? messages : state.chats["__global__"] || []}
        onSend={handleChatSend} />

      <footer className="mx-auto mt-16 max-w-6xl px-4 pb-6 text-center text-xs text-ink/40">
        O+ Academy — AI-powered skills platform. Scores update live from quizzes (25% weight), assessments and engagement. Data persists in your browser.
      </footer>
    </div>
  );
}
