import { createPageMetadata, webPageSchema, breadcrumbSchema } from "@/lib/seo";
import DemoShell from "@/components/DemoShell/DemoShell";
import DemoEnquiryForm from "@/components/DemoShell/DemoEnquiryForm";
import { DEMO_PHONE_DISPLAY, DEMO_PHONE_LINK, demoWhatsAppLink } from "@/components/DemoShell/demo-constants";
import JsonLd from "@/components/JsonLd";
import localFont from "next/font/local";
import styles from "./page.module.css";

const display = localFont({
  src: [
    { path: "../../../fonts/italiana/italiana-400-normal.woff2", weight: "400", style: "normal" },
  ],
  variable: "--id-display",
  display: "swap",
});
const body = localFont({
  src: [
    { path: "../../../fonts/manrope/manrope-400-700-normal.woff2", weight: "400 700", style: "normal" },
  ],
  variable: "--id-body",
  display: "swap",
});

const TITLE = "Atelier Nila Interiors (Sample) | ProjectKaro Demo";
const DESC = "A sample interior design studio website concept by ProjectKaro: projects, material boards, process, packages and a consultation form.";

export const metadata = createPageMetadata({ title: TITLE, description: DESC, noIndex: true, path: "/demos/interior-designer" });

const SWATCHES = [
  { n: "Terrazzo", c: "terrazzo" },
  { n: "Smoked oak", c: "oak" },
  { n: "Linen", c: "linen" },
  { n: "Brushed brass", c: "brass" },
  { n: "Indigo plaster", c: "indigo" },
  { n: "Cane", c: "cane" },
];

const PROJECTS = [
  { t: "3 BHK, Kokapet", s: "1,650 sq ft · 11 weeks", d: "Warm oak, terrazzo floors and a reading nook cut into the living-room wall.", tone: "oak" },
  { t: "Villa, Kollur", s: "3,400 sq ft · 16 weeks", d: "Indigo lime plaster, brass details, a courtyard kitchen that opens to the garden.", tone: "indigo" },
  { t: "2 BHK, Kondapur", s: "1,100 sq ft · 8 weeks", d: "A rental-friendly refit: storage walls, cane panels and lighting on a tight budget.", tone: "cane" },
];

const PROCESS = [
  { t: "Site visit", d: "We measure every wall and listen to how you actually live." },
  { t: "Concept and board", d: "A layout, a 3D view of each room and a physical material board." },
  { t: "Fixed quote", d: "Every item, finish and labour line priced before work starts." },
  { t: "Build and handover", d: "One site supervisor, weekly photo updates, a snag list closed before we leave." },
];

const PACKAGES = [
  { t: "Design only", p: "Sample: from ₹45 per sq ft", d: "Drawings, 3D views and a full material list. You build with your own team." },
  { t: "Design and build", p: "Sample: from ₹1,450 per sq ft", d: "We design, make the woodwork in our workshop and hand over a finished home." },
];

export default function InteriorDemo() {
  return (
    <>
      <JsonLd data={[webPageSchema({ path: "/demos/interior-designer", title: TITLE, description: DESC }), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Interior Designer Demo", path: "/demos/interior-designer" }])]} />
      <DemoShell businessName="Atelier Nila Interiors" industryPath="/websites-for-small-businesses" industryLabel="interior designers and small businesses">
        <div className={`${styles.page} ${display.variable} ${body.variable}`}>
          <header className={styles.header}>
            <div className={styles.headerInner}>
              <a href="#top" className={styles.brand}>Atelier Nila<small>Interiors, Hyderabad (Sample)</small></a>
              <nav className={styles.nav} aria-label="Primary">
                <a href="#work">Work</a>
                <a href="#process">Process</a>
                <a href="#packages">Packages</a>
                <a href="#contact">Contact</a>
              </nav>
              <a href="#contact" className={styles.headerBtn}>Book a site visit</a>
            </div>
          </header>

          <section className={styles.hero} id="top">
            <div className={styles.heroInner}>
              <div className={styles.heroText}>
                <h1>Homes that feel lived in from the first day.</h1>
                <p className={styles.heroSub}>We design and build apartment and villa interiors across Hyderabad, with every material chosen in person and every rupee quoted up front.</p>
                <div className={styles.heroCtas}>
                  <a href="#contact" className={styles.btnPrimary}>Book a site visit</a>
                  <a href="#work" className={styles.btnLine}>See recent homes</a>
                </div>
              </div>
              <div className={styles.board} aria-label="Material board for a sample project">
                <div className={styles.boardRoom} aria-hidden="true">
                  <span className={styles.arch} />
                  <span className={styles.sofa} />
                  <span className={styles.lamp} />
                  <span className={styles.rug} />
                </div>
                <ul className={styles.swatches}>
                  {SWATCHES.map((s) => (
                    <li key={s.n}><span className={styles[s.c]} aria-hidden="true" />{s.n}</li>
                  ))}
                </ul>
                <p className={styles.boardTag}>Material board, Kokapet 3 BHK (Sample)</p>
              </div>
            </div>
          </section>

          <section className={styles.section} id="work">
            <div className={styles.inner}>
              <h2>Recent homes</h2>
              <div className={styles.projects}>
                {PROJECTS.map((p) => (
                  <article key={p.t} className={styles.project}>
                    <div className={`${styles.projectArt} ${styles[p.tone]}`} aria-hidden="true"><span /></div>
                    <h3>{p.t}</h3>
                    <p className={styles.meta}>{p.s}</p>
                    <p>{p.d}</p>
                  </article>
                ))}
              </div>
              <p className={styles.note}>Project names, sizes and timelines are illustrative for this sample site.</p>
            </div>
          </section>

          <section className={`${styles.section} ${styles.dark}`} id="process">
            <div className={styles.inner}>
              <h2>From empty flat to finished home</h2>
              <ol className={styles.process}>
                {PROCESS.map((s) => (
                  <li key={s.t}><strong>{s.t}</strong><span>{s.d}</span></li>
                ))}
              </ol>
            </div>
          </section>

          <section className={styles.section} id="packages">
            <div className={styles.inner}>
              <h2>Two ways to work with us</h2>
              <div className={styles.packages}>
                {PACKAGES.map((p) => (
                  <article key={p.t}>
                    <h3>{p.t}</h3>
                    <p className={styles.price}>{p.p}</p>
                    <p>{p.d}</p>
                    <a href={demoWhatsAppLink(`Hello Atelier Nila, I'd like to know more about ${p.t}.`)} target="_blank" rel="noopener noreferrer" className={styles.btnLine}>Ask about {p.t.toLowerCase()}</a>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className={`${styles.section} ${styles.contact}`} id="contact">
            <div className={`${styles.inner} ${styles.contactGrid}`}>
              <div>
                <h2>Book a site visit</h2>
                <p>Tell us about your home. We visit within the week, measure up and share a first layout idea at no cost.</p>
                <p className={styles.contactLine}>Studio: <a href={DEMO_PHONE_LINK}>{DEMO_PHONE_DISPLAY}</a></p>
                <p className={styles.contactLine}>Road No. 36, Jubilee Hills, Hyderabad (Sample)</p>
              </div>
              <DemoEnquiryForm
                intro="Hello Atelier Nila, I'd like to book a site visit. (Demo enquiry)"
                fields={[
                  { name: "name", label: "Your name", required: true, placeholder: "Full name" },
                  { name: "phone", label: "Phone", type: "tel", required: true, placeholder: "+91" },
                  { name: "home", label: "Home type", type: "select", required: true, options: ["1 BHK", "2 BHK", "3 BHK", "4 BHK or more", "Villa", "Office"] },
                  { name: "area", label: "Locality", placeholder: "e.g. Kokapet" },
                  { name: "notes", label: "Anything we should know?", type: "textarea", placeholder: "Possession date, budget, rooms to do" },
                ]}
                button="Send on WhatsApp"
                className={styles.form}
                buttonClassName={styles.btnPrimary}
                noteClassName={styles.formNote}
              />
            </div>
          </section>

          <footer className={styles.footer}>
            <div className={styles.inner}>
              <p className={styles.footBrand}>Atelier Nila</p>
              <p>A fictional sample studio created to show what an interior designer&apos;s website could look like.</p>
            </div>
          </footer>
        </div>
      </DemoShell>
    </>
  );
}
