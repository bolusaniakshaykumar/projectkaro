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

const PATH = "/plagiarism-check-report";
const pageTitle = "Plagiarism Check Report";
const pageDescription =
  "Plagiarism check report for project reports, theses and research papers: similarity percentage, matched passages and sources, priced per page, with help fixing citations.";

export const metadata = createPageMetadata({
  title: `${pageTitle}`,
  description: pageDescription,
  path: PATH,
  keywords: ["plagiarism check report","plagiarism check for thesis","plagiarism checker for project report","plagiarism check hyderabad","similarity report for research paper"],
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
    question: "What does the plagiarism report show?",
    answer:
      "An overall similarity percentage, every matched passage highlighted in your document, and the source each passage matches, such as a website, a published paper or another student submission. You see exactly which lines need attention, not just a number.",
  },
  {
    question: "How is the plagiarism check priced?",
    answer:
      "Per page. Share your document or its page count and we confirm the price before you pay. Theses, project reports, research papers and assignments are all checked the same way.",
  },
  {
    question: "What similarity percentage is acceptable?",
    answer:
      "Your university or guide sets the limit, and it varies, so check their rules first. What usually matters more than the number is whether matched text is properly quoted and cited. A low score with missing citations can still be a problem.",
  },
  {
    question: "Can you help fix the matched passages?",
    answer:
      "Yes. We go through the report with you, add missing citations and quotation marks, correct the reference list, and help you rewrite passages that were copied or closely paraphrased so they are genuinely in your own words, with the source credited.",
  },
  {
    question: "Do you also check for AI-written content?",
    answer:
      "Yes. We provide an AI-writing report alongside the similarity report, priced per page. See our AI content detection report page for what it shows.",
  },
  {
    question: "Which documents can you check?",
    answer:
      "Project reports, theses, research papers, literature surveys and assignments, in Word or PDF. Tell us the format your college needs the report in.",
  },
];

const content: ServicePageContent = {
  eyebrow: "Students",
  title: pageTitle,
  intro:
    "Check your project report, thesis or research paper before your college does. ProjectKaro gives you a detailed plagiarism (similarity) report from the industry-standard checker used by universities: your similarity percentage, every matched passage and its source. Priced per page. If the report flags problems, we help you fix them properly with correct citations and genuine rewriting.",
  heroNote: "Priced per page. Report on the same detection standard colleges use.",
  breadcrumbs: CRUMBS,
  painsHeading: "Why students get caught out",
  painsIntro: "Most similarity problems are not deliberate. They come from how reports are written under deadline pressure.",
  pains: [
    {
      icon: <IconCopied />,
      title: "Literature surveys pasted from papers",
      text: "Related-work paragraphs lifted from the papers they describe, with a citation at the end but no quotation marks or rewriting.",
    },
    {
      icon: <IconBlindFormat />,
      title: "Missing or broken citations",
      text: "Sources used but never listed, or listed in a format that does not match the text. Matches without citations look like copying.",
    },
    {
      icon: <IconUnbuildable />,
      title: "Finding out after submission",
      text: "The first time many students see their score is when the college runs it. By then there is no time left to fix anything.",
    },
    {
      icon: <IconNoBaseline />,
      title: "A number with no explanation",
      text: "A bare percentage does not tell you which lines matched or why. Without the full report you cannot fix it.",
    },
  ],
  outcomesHeading: "What you get",
  outcomesIntro: "Every plagiarism check includes:",
  outcomes: [
    {
      icon: <IconPaper />,
      title: "A full similarity report",
      text: "Overall percentage, every matched passage highlighted and the source it matches, delivered as a report you can keep.",
    },
    {
      icon: <IconSurvey />,
      title: "A clear read of what matters",
      text: "We point out which matches are real problems and which are expected, such as properly quoted text or standard phrases.",
    },
    {
      icon: <IconResults />,
      title: "Citations and references fixed",
      text: "Missing citations added, quotation marks where text is quoted, and a reference list in the style your college asks for.",
    },
    {
      icon: <IconDefend />,
      title: "Your own words, credited properly",
      text: "We help you rewrite copied or closely paraphrased passages so they are genuinely yours, with the original source credited.",
    },
  ],
  deliverablesHeading: "Every check includes",
  deliverables: [
    "Similarity report: overall percentage, matched passages and sources",
    "Report delivered as a PDF you can keep",
    "A walkthrough of which matches need fixing and why",
    "Price confirmed per page before you pay",
    "Optional: citation and reference correction",
    "Optional: guided rewriting of flagged passages in your own words",
    "Optional: AI-writing report for the same document",
    "Optional: a re-check after your revisions",
  ],
  faqs: FAQS,
  ctaHeading: "Check your report before your college does",
  ctaText: "Share your document or its page count. ProjectKaro confirms the per-page price and sends your similarity report.",
  related: [
    { name: "AI Content Detection Report", path: "/ai-content-detection-report", blurb: "See which parts of your document read as AI-written." },
    { name: "M.Tech Projects in Hyderabad", path: "/mtech-projects-hyderabad", blurb: "Thesis-level projects with an IEEE-format paper draft." },
    { name: "Academic Projects", path: "/academic-projects", blurb: "Major, minor, M.Tech and research project support." },
  ],
};

export default function PlagiarismCheckReportPage() {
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
