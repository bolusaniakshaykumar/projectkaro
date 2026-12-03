import Image from "next/image";
import CTA from "@/components/CTA/CTA";
import JsonLd from "@/components/JsonLd";
import { STUDIO_FACTS } from "@/lib/studio-facts";
import { breadcrumbSchema, createPageMetadata, webPageSchema } from "@/lib/seo";
import styles from "./page.module.css";

export const metadata = createPageMetadata({
  title: "About ProjectKaro",
  description:
    "ProjectKaro is a Hyderabad web design and development studio building websites, full-stack apps, and student projects. Our mission, values, and approach.",
  path: "/about",
});

const VALUES = [
  {
    title: "Our Mission",
    text: "We help students, individuals, and businesses bring their ideas to life through professional development and structured project execution. Quality, reliability, and clear communication from brief to delivery.",
  },
  {
    title: "Technical Excellence",
    text: "We follow clean, maintainable, and documented development practices, using modern frameworks and industry best practices, built to be functional today and scalable for the future.",
  },
  {
    title: "Client-Centric Approach",
    text: "We treat every project as a partnership. Transparent timelines, regular progress updates, and responsive communication. Your requirements drive every decision, never templates or assumptions.",
  },
  {
    title: "Results-Driven Execution",
    text: "We focus on outcomes, not just output. Whether you need a website live by a deadline, a student project submitted on time, or an MVP in the hands of investors, we structure our work around the result.",
  },
  {
    title: "Full Documentation",
    text: "Every delivery includes relevant documentation: setup guides, code comments, academic reports, and presentation support. For students, we stay available until submission is complete.",
  },
  {
    title: "On-Time Delivery",
    text: "Defined milestones and realistic timelines agreed upfront. We commit to deadlines and we meet them. No surprises, no extensions without communication.",
  },
];

const FINE_PRINT = [
  { title: "Registered MSME (Udyam)", text: "A registered Indian micro-enterprise. You are dealing with a real, accountable business." },
  { title: "Hyderabad, India", text: "Based in Hyderabad, working with clients across India and beyond." },
  { title: "Per-project pricing", text: "Every quote is priced for your project alone. No packages, no hidden fees." },
  { title: "Quote within 24 hours", text: "Send your requirements and get a detailed proposal back the next day." },
];

export default function AboutPage() {
  const pageTitle = "About Us";

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            path: "/about",
            title: pageTitle,
            description:
              "ProjectKaro is a professional development studio in India focused on websites, full-stack applications, and complete student project delivery.",
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: pageTitle, path: "/about" },
          ]),
        ]}
      />

            {/* Hero: statement beside the studio's title block */}
      <section className={styles.hero} aria-labelledby="about-heading">
        <div className="container">
          <div className={styles.heroGrid}>
            <div>
              <p className={`annot ${styles.place}`}>About ProjectKaro</p>
              <h1 id="about-heading" className={styles.heroTitle}>
                Small studio. Serious standard.
              </h1>
              <p className={styles.heroLede}>
                ProjectKaro is a software studio for websites, startup MVPs and AI products, with deep
                engineering and research project experience. A registered MSME based in Hyderabad, India
                and founded in {STUDIO_FACTS.founded}, we have delivered {STUDIO_FACTS.projects} projects across academic, research and
                business work (IEEE-format papers, IoT and ML projects, business websites, a startup MVP),
                each scoped in writing, priced per project, and delivered on the agreed date. Student
                projects are a named offering, not hidden.
              </p>
            </div>
            <dl className={styles.titleBlock} aria-label="ProjectKaro studio facts">
              <div><dt>Studio</dt><dd>ProjectKaro</dd></div>
              <div><dt>Founded</dt><dd>{STUDIO_FACTS.founded}, Hyderabad</dd></div>
              <div><dt>Registered</dt><dd>{STUDIO_FACTS.registration}, India</dd></div>
              <div><dt>Deliveries</dt><dd>{STUDIO_FACTS.projects} projects</dd></div>
              <div><dt>Students mentored</dt><dd>{STUDIO_FACTS.studentsMentored}</dd></div>
              <div><dt>Team</dt><dd>{STUDIO_FACTS.team} people</dd></div>
            </dl>
          </div>
        </div>
      </section>

      {/* The person behind the studio */}
      <section className={styles.founder} aria-labelledby="founder-heading">
        <div className="container">
          <div className={styles.founderGrid}>
            <figure className={styles.founderFigure}>
              <div className={styles.portraitFrame}>
                <Image
                  src="/images/founder-akshay-v7.jpg"
                  alt="Portrait of Akshay Kumar Bolusani, Founder and CEO of ProjectKaro, in a bright modern office"
                  width={800}
                  height={800}
                  loading="lazy"
                  sizes="(min-width: 961px) 440px, 100vw"
                />
              </div>
              <figcaption className={styles.founderCaption}>
                Akshay Kumar Bolusani, Founder &amp; CEO, ProjectKaro
              </figcaption>
            </figure>
            <div className={styles.founderCopy}>
              <p className={`annot ${styles.place}`}>The person behind the studio</p>
              <h2 id="founder-heading" className={styles.founderHeadline}>
                Built on systems, not on one person.
              </h2>
              <blockquote className={styles.founderQuote}>
                <p>
                  “I started ProjectKaro as an engineer with no business background. So I built the studio
                  the way an engineer would: every scope in writing, every quote priced per project, every
                  delivery on an agreed date.”
                </p>
                <footer>
                  <cite>Akshay Kumar Bolusani</cite>, Founder &amp; CEO, ProjectKaro
                </footer>
              </blockquote>
              <p className={styles.founderBio}>
                Akshay started ProjectKaro in Hyderabad in 2024 with tech knowledge and no playbook for running
                a business, so he made the process the playbook: documented scopes, milestone updates, and
                delivery checklists that hold up whether he is in the room or not. He is currently preparing for
                a Master&apos;s in Cyber Security, which is exactly why the studio runs on systems. A company that
                only works while its founder watches is not a company. It is a job. Before and alongside
                ProjectKaro, he built and maintained {STUDIO_FACTS.founderWebsites} websites at {STUDIO_FACTS.founderWebsitesWhere}.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section className={styles.stats} aria-labelledby="about-stats-h">
        <div className="container">
          <h2 id="about-stats-h" className="visually-hidden">ProjectKaro in numbers</h2>
          <dl className={styles.statsRow}>
            <div><dt>Projects delivered</dt><dd>{STUDIO_FACTS.projects}</dd></div>
            <div><dt>Engineering students mentored</dt><dd>{STUDIO_FACTS.studentsMentored}</dd></div>
            <div><dt>Team members</dt><dd>{STUDIO_FACTS.team}</dd></div>
            <div><dt>Services offered</dt><dd>10</dd></div>
          </dl>
          <p className={styles.statsNote}>Our {STUDIO_FACTS.team}: developers, the IoT team, interns and campus ambassadors.</p>
        </div>
      </section>

      {/* Story */}
      <section className={styles.story} aria-labelledby="story-h">
        <div className="container">
          <div className={styles.storyGrid}>
            <h2 id="story-h">Why ProjectKaro exists</h2>
            <div className={styles.storyProse}>
              <p>
                ProjectKaro started in Hyderabad in 2024 with a simple observation. Students needed technical
                development and project support for their academic work. Small businesses needed websites that
                brought in real enquiries. Underneath, both needed the same thing: someone reliable on the other
                side of the brief.
              </p>
              <p>
                So the studio runs on a fixed standard. Scope and price in writing before we start. A detailed
                written quote. Delivery on the agreed date, with full documentation. Per-project pricing, never
                hidden fees. It is not a complicated model. It is just one that holds up, across {STUDIO_FACTS.projects} deliveries
                and counting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How we work: six principles on a ruled sheet */}
      <section className={styles.values} aria-labelledby="values-heading">
        <div className="container">
          <h2 id="values-heading" className={styles.valuesTitle}>How we work</h2>
          <ul className={styles.valuesGrid} role="list">
            {VALUES.map((v) => (
              <li key={v.title}>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Fine print: a plain specification table */}
      <section className={styles.finePrint} aria-labelledby="fine-print-h">
        <div className="container">
          <div className={styles.fineGrid}>
            <h2 id="fine-print-h">The fine print, upfront</h2>
            <dl className={styles.fineList}>
              {FINE_PRINT.map((item) => (
                <div key={item.title}>
                  <dt>{item.title}</dt>
                  <dd>{item.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <CTA
        title="Ready to start your project?"
        description="Tell us what you need and we will get back to you within 24 hours with a proposal, timeline, and a detailed quote."
      />
    </>
  );
}
