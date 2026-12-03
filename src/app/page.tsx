import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import CTA from "@/components/CTA/CTA";
import JsonLd from "@/components/JsonLd";
import { FAQSkeleton } from "@/components/Skeleton/Skeleton";

const FAQ = dynamic(() => import("@/components/FAQ/FAQ"), {
  loading: () => <FAQSkeleton />,
});
import { SITE_CONFIG } from "@/lib/constants";
import { FAQ_ITEMS } from "@/lib/faq-data";
import {
  createPageMetadata,
  faqPageSchema,
  speakableSchema,
  webPageSchema,
} from "@/lib/seo";
import { WHATSAPP_LINK } from "@/lib/site-config";
import { STUDIO_FACTS } from "@/lib/studio-facts";
import HeroVisual from "./HeroVisual";
import styles from "./page.module.css";

export const metadata = createPageMetadata({
  title: "ProjectKaro | Websites, AI Solutions & Student Projects",
  description:
    "ProjectKaro builds business websites, AI solutions, full-stack applications and B.Tech major projects in Hyderabad, with documentation and viva support.",
  path: "/",
});

/* ── Who we build for: two tracks ── */
const TRACKS = [
  {
    title: "For businesses",
    desc: "Websites that bring enquiries, apps that run your operations, AI that actually ships.",
    links: [
      { name: "Website development", href: "/services/website-development" },
      { name: "Web applications", href: "/services/full-stack-development" },
      { name: "AI solutions", href: "/services/ai-solutions" },
      { name: "Startup MVPs", href: "/services/startup-mvp-development" },
    ],
    cta: { text: "Websites for businesses", href: "/websites-for-businesses" },
  },
  {
    title: "For students & researchers",
    desc: "Final-year projects with working code, documentation, and viva support, planned backwards from your deadline.",
    links: [
      { name: "Major projects", href: "/academic-projects/major-projects" },
      { name: "Minor projects", href: "/academic-projects/minor-projects" },
      { name: "M.Tech projects", href: "/mtech-projects-hyderabad" },
      { name: "Research & technical support", href: "/academic-projects" },
    ],
    cta: { text: "Academic projects", href: "/academic-projects" },
  },
];

const STAKES = [
  { title: "Customers never find you", desc: "People search on Google first. If your business is not there, a competitor with a better website is." },
  { title: "Visitors leave in seconds", desc: "A slow or dated site tells people the business behind it is not serious. They go back and click someone else." },
  { title: "You answer the same questions daily", desc: "Timings, prices, location, services. A good website answers them for you, around the clock." },
  { title: "Students lose marks in the viva", desc: "Rushed code and missing documentation fall apart the moment the examiner asks how it works." },
];

/* ── Selected work: live sample sites. Fictional businesses, real craft. ── */
const WORK = [
  { name: "Spice Route Kitchen", kind: "Restaurant", detail: "Menu-first design with today's special and table booking.", href: "/demos/restaurant", img: "/images/demos/restaurant.webp" },
  { name: "Deccan Precision Works", kind: "Manufacturer", detail: "Capabilities, spec sheets and RFQ flow for industrial buyers.", href: "/demos/manufacturer", img: "/images/demos/manufacturer.webp" },
  { name: "Greenfield High School", kind: "School", detail: "Admissions notice board, a day at school and campus visit booking.", href: "/demos/school", img: "/images/demos/school.webp" },
  { name: "Atelier Nila Interiors", kind: "Interior designer", detail: "Material boards, recent homes, packages and site-visit booking.", href: "/demos/interior-designer", img: "/images/demos/interior-designer.webp" },
] as const;

const CRAFT = [
  { title: "Designed like it matters", desc: "Layout, type, and colour chosen on purpose. Your site should look like the business you want to become." },
  { title: "Built to production standard", desc: "Clean code, fast loads, mobile-first. No shortcuts that break the week after launch." },
  { title: "Delivered with proof", desc: "Documentation, handover, and support included. You own everything we make, and you can run it without us." },
];

/* Title block: the facts a drawing carries in its corner. */
const TITLE_BLOCK = [
  { label: "Studio", value: "ProjectKaro, Hyderabad" },
  { label: "Founded", value: STUDIO_FACTS.founded },
  { label: "Projects delivered", value: STUDIO_FACTS.projects },
  { label: "Students mentored", value: STUDIO_FACTS.studentsMentored },
  { label: "Team", value: `${STUDIO_FACTS.team} people` },
  { label: "Registered", value: STUDIO_FACTS.registration },
];

const PROOF_TYPES = ["IEEE-format papers", "IoT projects", "ML projects", "Business websites", "Startup MVP"];

const PROCESS = [
  { key: "submit", title: "Submit", desc: "Share your requirements, abstract, or brief." },
  { key: "proposal", title: "Proposal", desc: "A detailed quote and timeline within 24 hours, priced for exactly what you need." },
  { key: "build", title: "Build", desc: "We develop with milestone updates you can follow." },
  { key: "deliver", title: "Deliver", desc: "Full handover with documentation and support." },
] as const;

/* ── Pricing teaser: honest starting points, dynamic pricing ── */
const PRICE_BANDS = [
  { name: "Business websites", price: "₹15,000", note: "Starter sites that bring enquiries", href: "/websites-for-businesses" },
  { name: "Academic projects", price: "₹5,000", note: "Minor projects with documentation", href: "/academic-projects" },
  { name: "AI solutions", price: "₹6,000", note: "Practical AI features that ship", href: "/services/ai-solutions" },
];

function WhatsAppGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export default function HomePage() {
  const pageTitle = "Web Development & Student Project Solutions";

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ path: "/", title: pageTitle, description: SITE_CONFIG.description }),
          faqPageSchema(FAQ_ITEMS),
          speakableSchema({ path: "/", cssSelectors: ["#hero-summary", "#site-definition"] }),
        ]}
      />

      {/* Hero: the headline beside a drawing of the thing we make */}
      <section className={styles.hero} aria-labelledby="hero-heading">
        <div className="container">
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <h1 id="hero-heading" className={`annot ${styles.heroPlace} ${styles.heroH1}`}>
                Website design company in Hyderabad that wins customers.
              </h1>
              <p className={styles.heroTitle}>
                Be the business your customers find first.
              </p>
              <p id="hero-summary" className={styles.heroValue}>
                ProjectKaro designs and builds websites, apps, and AI solutions for businesses, and delivers
                academic projects for students. Scoped and priced in writing before work starts, delivered on time.
              </p>
              <div className={styles.heroCtas}>
                <Link href="/start-a-project" className="btn btn--primary btn--large">
                  Get a free quote
                </Link>
                <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="btn btn--whatsapp btn--large">
                  <WhatsAppGlyph />
                  Chat on WhatsApp
                </a>
              </div>
            </div>
            <div className={`grid-paper ${styles.heroVisual}`}>
              <HeroVisual />
            </div>
          </div>

          <dl className={styles.titleBlock} aria-label="About the studio">
            {TITLE_BLOCK.map((f) => (
              <div key={f.label} className={styles.titleCell}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Who we build for */}
      <section className={styles.tracks} aria-labelledby="tracks-h">
        <div className="container">
          <div className={styles.sectionHead}>
            <h2 id="tracks-h">Two tracks, one standard.</h2>
            <p>Businesses come to us for growth. Students come to us for marks. Both leave with work that holds up when it matters.</p>
          </div>
          <div className={styles.trackGrid}>
            {TRACKS.map((track) => (
              <article key={track.title} className={styles.track}>
                <h3>{track.title}</h3>
                <p className={styles.trackDesc}>{track.desc}</p>
                <ul className={styles.trackLinks}>
                  {track.links.map((l) => (
                    <li key={l.name}>
                      <Link href={l.href}>{l.name}</Link>
                    </li>
                  ))}
                </ul>
                <Link href={track.cta.href} className="btn btn--secondary">
                  {track.cta.text}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* The stakes: the one blueprint sheet on the page */}
      <section className={styles.stakes} aria-labelledby="stakes-h">
        <div className="container">
          <div className={styles.stakesGrid}>
            <div>
              <h2 id="stakes-h">A weak website quietly costs you customers.</h2>
              <p className={styles.stakesIntro}>
                Your website is often the first thing a customer sees. When it is slow, dated, or missing entirely,
                this is what follows. Every one of these is fixable, and fixing them is what we do best.
              </p>
              <Link href="/start-a-project" className={styles.stakesCta}>
                Start fixing it: get a detailed quote
              </Link>
            </div>
            <ul className={styles.stakesList}>
              {STAKES.map((s) => (
                <li key={s.title}>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Selected work */}
      <section className={styles.work} aria-labelledby="work-h">
        <div className="container">
          <div className={styles.sectionHead}>
            <h2 id="work-h">Don&apos;t take our word for it. Explore the work.</h2>
            <p>Live sample websites we designed and built. Fictional businesses, real craft. Click through them like a customer would.</p>
          </div>
          <ul className={styles.workGrid}>
            {WORK.map((w) => (
              <li key={w.href}>
                <Link href={w.href} className={styles.workItem}>
                  <span className={styles.workFrame}>
                    <Image src={w.img} alt={`${w.name} sample website, hero section`} fill sizes="(min-width: 1100px) 280px, (min-width: 640px) 45vw, 100vw" className={styles.workImg} />
                  </span>
                  <span className={styles.workCaption}>
                    <span className={styles.workKind}>{w.kind}</span>
                    <span className={styles.workName}>{w.name}</span>
                    <span className={styles.workDetail}>{w.detail}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className={styles.workActions}>
            <Link href="/demos" className="btn btn--primary btn--large">View all 12 demo websites</Link>
            <p className={styles.workMore}>
              Building for a specific trade? See <Link href="/websites-for-businesses">websites for your industry</Link>.
            </p>
          </div>
        </div>
      </section>

      {/* Proof */}
      <section className={styles.proof} aria-labelledby="proof-h">
        <div className="container">
          <div className={styles.proofGrid}>
            <div className={styles.sectionHead}>
              <h2 id="proof-h">Numbers, not adjectives.</h2>
              <p>What we have actually done. No client names, no borrowed logos, just the record.</p>
            </div>
            <div className={styles.proofRows}>
              <div className={styles.proofRow}>
                <span className={styles.proofValue}>{STUDIO_FACTS.projects}</span>
                <span><strong>Projects delivered</strong> Across academic, research and business work, since {STUDIO_FACTS.founded}.</span>
              </div>
              <div className={styles.proofRow}>
                <span className={styles.proofValue}>{STUDIO_FACTS.studentsMentored}</span>
                <span><strong>Engineering students mentored</strong> Through final-year projects, with documentation and viva support.</span>
              </div>
              <div className={styles.proofRow}>
                <span className={styles.proofValue}>{STUDIO_FACTS.team}</span>
                <span><strong>People on the team</strong> Developers, the IoT team, interns and campus ambassadors.</span>
              </div>
              <div className={styles.proofRow}>
                <span className={styles.proofValue}>{STUDIO_FACTS.founderWebsites}</span>
                <span><strong>Websites built by our founder</strong> Built and maintained at {STUDIO_FACTS.founderWebsitesWhere}.</span>
              </div>
              <p className={styles.proofTypes}>
                Project types delivered: {PROOF_TYPES.join(", ")}.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Craft */}
      <section className={styles.craft} aria-labelledby="craft-h">
        <div className="container">
          <h2 id="craft-h" className={styles.craftTitle}>Craft is a process, not a coat of paint.</h2>
          <div className={styles.craftGrid}>
            {CRAFT.map((c) => (
              <article key={c.title}>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Process: a real sequence, so it is numbered */}
      <section className={styles.process} aria-labelledby="process-h">
        <div className="container">
          <div className={styles.sectionHead}>
            <h2 id="process-h">From first message to final delivery.</h2>
            <p>Four steps, zero guesswork. You always know what happens next and what it costs.</p>
          </div>
          <ol className={styles.steps}>
            {PROCESS.map((p, i) => (
              <li key={p.title}>
                <span className={styles.stepNum}>{i + 1}</span>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </li>
            ))}
          </ol>
          <Link href="/how-it-works" className={styles.textLink}>See the full process</Link>
        </div>
      </section>

      {/* Pricing: a table, because it is tabular */}
      <section className={styles.pricing} aria-labelledby="pricing-h">
        <div className="container">
          <div className={styles.pricingGrid}>
            <div className={styles.sectionHead}>
              <h2 id="pricing-h">Honest starting points. Priced per project.</h2>
              <p>Every project is quoted individually, in writing. What you approve is what you pay. Nothing fixed, nothing hidden.</p>
              <Link href="/pricing" className={styles.textLink}>See detailed pricing</Link>
            </div>
            <table className={styles.priceTable}>
              <caption className="visually-hidden">Starting prices</caption>
              <thead>
                <tr><th scope="col">Service</th><th scope="col">Starting from</th></tr>
              </thead>
              <tbody>
                {PRICE_BANDS.map((b) => (
                  <tr key={b.name}>
                    <th scope="row"><Link href={b.href}>{b.name}</Link><span>{b.note}</span></th>
                    <td>{b.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Definition block for answer engines (speakable) */}
      <section className={styles.definition} aria-labelledby="definition-h">
        <div className="container">
          <div className={styles.definitionInner}>
            <h2 id="definition-h">What is ProjectKaro?</h2>
            <p id="site-definition">
              ProjectKaro is a Hyderabad-based web development and student project studio in India. We help businesses,
              startups, freelancers, and students with websites, full-stack applications, major and minor academic
              projects, M.Tech projects and research work, with a clear written scope and quote, and on-time delivery.
            </p>
            <p className={styles.definitionLinks}>
              <Link href="/about">About us</Link>
              <Link href="/how-it-works">How it works</Link>
              <Link href="/services">All services</Link>
            </p>
          </div>
        </div>
      </section>

      <FAQ />

      <CTA />
    </>
  );
}
