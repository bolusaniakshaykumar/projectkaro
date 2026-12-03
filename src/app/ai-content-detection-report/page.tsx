import JsonLd from "@/components/JsonLd";
import ServicePage, {
  type Faq,
  type ServicePageContent,
} from "@/components/ServicePage/ServicePage";
import {
  breadcrumbSchema,
  createPageMetadata,
  faqPageSchema,
  serviceSchema,
  webPageSchema,
} from "@/lib/seo";

const PATH = "/ai-content-detection-report";
const pageTitle = "AI Content Detection Report";
const pageDescription =
  "AI content detection report for project reports, theses and papers: AI-writing estimate and flagged passages, priced per page, with honest guidance on what it means.";

export const metadata = createPageMetadata({
  title: `${pageTitle}`,
  description: pageDescription,
  path: PATH,
  keywords: ["ai content detection report","ai detection report for thesis","ai writing check for project report","ai content checker hyderabad","ai detection report india"],
});

const CRUMBS = [
  { name: "Home", path: "/" },
  { name: "Academic Projects", path: "/academic-projects" },
  { name: pageTitle, path: PATH },
];

function IconUnbuildable() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="9" y1="15" x2="15" y2="15" />
      <circle cx="12" cy="12" r="10" strokeDasharray="3 2" />
    </svg>
  );
}

function IconCopied() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      <line x1="4" y1="4" x2="20" y2="20" />
    </svg>
  );
}

function IconNoBaseline() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="2" y1="20" x2="22" y2="20" strokeDasharray="3 2" />
      <path d="M2 17l6-6 4 4 8-8" strokeDasharray="3 2" />
    </svg>
  );
}

function IconBlindFormat() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7V4h16v3" />
      <path d="M9 20h6" />
      <path d="M12 4v16" />
      <line x1="4" y1="4" x2="20" y2="20" />
    </svg>
  );
}

function IconPaper() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}

function IconSurvey() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}

function IconResults() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="2" y1="20" x2="22" y2="20" />
    </svg>
  );
}

function IconDefend() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}

const FAQS: Faq[] = [
  {
    question: "What does the AI content detection report show?",
    answer:
      "An overall estimate of how much of your document reads as AI-generated, with the flagged passages highlighted. It comes from the same kind of AI-writing detection that universities increasingly run on submissions.",
  },
  {
    question: "How is the AI report priced?",
    answer:
      "Per page. Share your document or its page count and we confirm the price before you pay. You can order it on its own or together with a plagiarism report.",
  },
  {
    question: "Are AI detectors always right?",
    answer:
      "No. AI detection is an estimate, not proof, and it can flag text a person wrote, especially formal or formulaic writing. That is why we show you the flagged passages and explain them, rather than just a score.",
  },
  {
    question: "Parts of my draft were written with AI. Can you help?",
    answer:
      "Yes, in an honest way. We mark the flagged passages and work with you as you rewrite them in your own words, from your own understanding of the work. The result is writing you can explain and defend in a viva. We do not disguise AI text to get past a detector.",
  },
  {
    question: "Can I get both an AI report and a plagiarism report?",
    answer:
      "Yes. Most students order both for theses, project reports and research papers, since colleges often check for both.",
  },
  {
    question: "Which documents can you check?",
    answer:
      "Project reports, theses, research papers, statements of purpose and assignments, in Word or PDF.",
  },
];

const content: ServicePageContent = {
  eyebrow: "Students",
  title: pageTitle,
  intro:
    "Colleges now check submissions for AI-written content as well as plagiarism. ProjectKaro gives you an AI content detection report for your project report, thesis or paper before you submit: an overall AI-writing estimate and every flagged passage highlighted. Priced per page, with an honest explanation of what the result does and does not mean.",
  heroNote: "Priced per page. Order with a plagiarism report or on its own.",
  breadcrumbs: CRUMBS,
  painsHeading: "Why AI flags catch students off guard",
  painsIntro: "AI detection is new for most colleges and most students, and the rules are still settling.",
  pains: [
    {
      icon: <IconUnbuildable />,
      title: "AI-assisted drafting that went too far",
      text: "A tool used to tidy grammar or outline a chapter ends up writing whole paragraphs, and the report reads like it.",
    },
    {
      icon: <IconNoBaseline />,
      title: "Not knowing your score before submission",
      text: "The college runs the check, the percentage arrives with your guide, and you see it last.",
    },
    {
      icon: <IconBlindFormat />,
      title: "Formal writing flagged by mistake",
      text: "Detectors can flag text a person wrote, especially standard definitions and formulaic sections. Without the report you cannot tell what was flagged.",
    },
    {
      icon: <IconCopied />,
      title: "Text you cannot explain in the viva",
      text: "Examiners ask about what you wrote. Paragraphs you did not write are the hardest to defend.",
    },
  ],
  outcomesHeading: "What you get",
  outcomesIntro: "Every AI content check includes:",
  outcomes: [
    {
      icon: <IconPaper />,
      title: "An AI-writing report",
      text: "An overall AI-writing estimate with flagged passages highlighted, delivered as a report you can keep.",
    },
    {
      icon: <IconSurvey />,
      title: "An honest explanation",
      text: "What the estimate means, where detectors are known to be unreliable, and which flags deserve your attention.",
    },
    {
      icon: <IconResults />,
      title: "Guided rewriting in your own words",
      text: "For passages that really were AI-drafted, we work with you as you rewrite them from your own understanding of the project.",
    },
    {
      icon: <IconDefend />,
      title: "Writing you can defend",
      text: "A document that is yours, so every paragraph holds up when the examiner asks you to explain it.",
    },
  ],
  deliverablesHeading: "Every check includes",
  deliverables: [
    "AI-writing report with flagged passages highlighted",
    "Report delivered as a PDF you can keep",
    "A walkthrough of what the flags mean",
    "Price confirmed per page before you pay",
    "Optional: plagiarism (similarity) report for the same document",
    "Optional: guided rewriting of flagged passages in your own words",
    "Optional: a re-check after your revisions",
  ],
  faqs: FAQS,
  ctaHeading: "Know your AI-writing score before you submit",
  ctaText: "Share your document or its page count. ProjectKaro confirms the per-page price and sends your AI content detection report.",
  related: [
    { name: "Plagiarism Check Report", path: "/plagiarism-check-report", blurb: "Similarity percentage, matched passages and their sources." },
    { name: "M.Tech Projects in Hyderabad", path: "/mtech-projects-hyderabad", blurb: "Thesis-level projects with an IEEE-format paper draft." },
    { name: "Academic Projects", path: "/academic-projects", blurb: "Major, minor, M.Tech and research project support." },
  ],
};

export default function AiContentDetectionReportPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ path: PATH, title: pageTitle, description: pageDescription }),
          serviceSchema({ name: pageTitle, description: pageDescription, path: PATH }),
          faqPageSchema(FAQS),
          breadcrumbSchema(CRUMBS),
        ]}
      />
      <ServicePage content={content} />
    </>
  );
}
