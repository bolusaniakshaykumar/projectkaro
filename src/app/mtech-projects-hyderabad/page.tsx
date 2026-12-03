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

const PATH = "/mtech-projects-hyderabad";
const pageTitle = "M.Tech Projects in Hyderabad";
const pageDescription =
  "M.Tech projects in Hyderabad with a real research contribution: Phase 1 and Phase 2 support, implementation, results, thesis, IEEE-format paper draft and viva preparation.";

export const metadata = createPageMetadata({
  title: `${pageTitle}`,
  description: pageDescription,
  path: PATH,
  keywords: [
    "mtech projects hyderabad",
    "m.tech projects in hyderabad",
    "mtech thesis projects hyderabad",
    "mtech cse projects",
    "mtech ai ml projects",
    "mtech project with paper publication support",
  ],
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
    question: "Do you support both Phase 1 and Phase 2 of an M.Tech project?",
    answer:
      "Yes. Phase 1 covers the literature survey, the research gap, the problem statement and the proposed method. Phase 2 covers the implementation, experiments, results and the thesis. We plan both phases together so the method you propose in Phase 1 is the one you actually build in Phase 2.",
  },
  {
    question: "Can you add a contribution beyond my base paper?",
    answer:
      "That is the point of an M.Tech project. We study the base paper's limitations and propose a specific, testable improvement, such as a better model component, a new dataset setting or an optimisation, then show it with baselines and ablations. If an improvement is not realistic in your timeline, we tell you before you commit.",
  },
  {
    question: "Do you help write a research paper, and can you guarantee publication?",
    answer:
      "We help you draft a paper in IEEE format from your own implementation and results, and help you choose suitable conferences or journals. We do not guarantee acceptance, because no honest team can. Acceptance is decided by the venue's reviewers.",
  },
  {
    question: "Which M.Tech specialisations do you cover?",
    answer:
      "Computer Science, Artificial Intelligence and Machine Learning, Data Science, Software Engineering, Cybersecurity and IoT-based work. Tell us your specialisation and your guide's expectations and we shortlist directions that fit.",
  },
  {
    question: "Will it run on the hardware I have?",
    answer:
      "We size the experiments to the compute you can access, whether that is your laptop, a college lab machine or a free cloud notebook, and say clearly up front what that allows. Results you can re-run yourself are results you can defend.",
  },
  {
    question: "How does pricing work?",
    answer:
      "Pricing is per project and depends on the research scope, the phases you need and your deadline, so there are no fixed prices. Share your base paper or topic and we respond with a detailed written quote.",
  },
];

const content: ServicePageContent = {
  eyebrow: "Hyderabad",
  title: pageTitle,
  intro:
    "ProjectKaro supports M.Tech students in Hyderabad from the first literature survey to the final viva: a research gap you can state clearly, a proposed method that improves on your base paper, a full implementation with baselines and results, a thesis written against your own work, and an IEEE-format paper draft. Suitable for M.Tech students of JNTUH-affiliated and other Hyderabad colleges.",
  heroNote: "Phase 1 to final viva. Detailed written quote, no obligation.",
  breadcrumbs: CRUMBS,
  painsHeading: "Where M.Tech projects go wrong",
  painsIntro:
    "An M.Tech project is judged as research. Most problems start when it is planned like a B.Tech build.",
  pains: [
    {
      icon: <IconCopied />,
      title: "A thesis that only re-implements the base paper",
      text: "Reproducing a paper is a start, not a contribution. Reviewers ask what is new, and a pure re-implementation has no answer.",
    },
    {
      icon: <IconBlindFormat />,
      title: "Phase 1 and Phase 2 that do not connect",
      text: "A method promised in the Phase 1 review that quietly changes in Phase 2, because nobody checked it could be built in time.",
    },
    {
      icon: <IconUnbuildable />,
      title: "Experiments that cannot run on your hardware",
      text: "Models and datasets chosen from papers written on large GPU clusters, with no plan for the machine you actually have.",
    },
    {
      icon: <IconNoBaseline />,
      title: "Results with no baselines or ablations",
      text: "A single accuracy number with nothing to compare against. Examiners ask what each part of your method contributes, and there is no table to show it.",
    },
  ],
  outcomesHeading: "What a ProjectKaro M.Tech project looks like",
  outcomesIntro: "Every M.Tech project is planned as research from day one:",
  outcomes: [
    {
      icon: <IconPaper />,
      title: "A research gap in one clear sentence",
      text: "We study your base paper and related work and pin down a limitation you can address, so your contribution is specific and defensible.",
    },
    {
      icon: <IconSurvey />,
      title: "One plan across both phases",
      text: "Literature survey, problem statement and proposed method in Phase 1, written so that Phase 2 builds exactly what was proposed.",
    },
    {
      icon: <IconResults />,
      title: "Results that prove the contribution",
      text: "Baselines, your improved method and ablation studies, with tables and graphs that show what changed and why.",
    },
    {
      icon: <IconDefend />,
      title: "A thesis, a paper draft and a viva you can defend",
      text: "Thesis chapters and an IEEE-format paper draft written from your own results, plus a walkthrough of the questions reviewers and examiners actually ask.",
    },
  ],
  deliverablesHeading: "Every M.Tech project includes",
  deliverables: [
    "Base paper and research gap selection, scoped to your timeline and compute",
    "Phase 1 material: literature survey, problem statement and proposed method",
    "Complete implementation of the baseline and your improved method, with clean code",
    "Experiments with baselines, ablation studies, metrics and results tables",
    "Thesis chapters structured to your university's format",
    "IEEE-format research paper draft from your own results",
    "Review presentations for Phase 1 and Phase 2",
    "Viva preparation walkthrough: method, results and examiner questions",
  ],
  faqs: FAQS,
  ctaHeading: "Plan your M.Tech project as research from day one",
  ctaText:
    "Share your specialisation, base paper or topic, and your review dates. ProjectKaro responds with a detailed written quote and an honest view of what your timeline can support.",
  related: [
    {
      name: "IEEE Projects in Hyderabad",
      path: "/ieee-projects-hyderabad",
      blurb: "Base paper implementation, literature survey and IEEE-format reports.",
    },
    {
      name: "AI/ML Projects in Hyderabad",
      path: "/ai-ml-projects-hyderabad",
      blurb: "AI and machine learning projects with proper evaluation.",
    },
    {
      name: "Academic Projects",
      path: "/academic-projects",
      blurb: "Major, minor, M.Tech and research project support for students.",
    },
  ],
};

export default function MtechProjectsHyderabadPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            path: PATH,
            title: pageTitle,
            description: pageDescription,
          }),
          serviceSchema({
            name: pageTitle,
            description: pageDescription,
            path: PATH,
          }),
          faqPageSchema(FAQS),
          breadcrumbSchema(CRUMBS),
        ]}
      />
      <ServicePage content={content} />
    </>
  );
}
