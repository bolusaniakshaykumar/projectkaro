import { createPageMetadata, webPageSchema, breadcrumbSchema } from "@/lib/seo";
import DemoShell from "@/components/DemoShell/DemoShell";
import DemoEnquiryForm from "@/components/DemoShell/DemoEnquiryForm";
import { DEMO_PHONE_DISPLAY, DEMO_PHONE_LINK, demoWhatsAppLink } from "@/components/DemoShell/demo-constants";
import JsonLd from "@/components/JsonLd";
import localFont from "next/font/local";
import Image from "next/image";
import styles from "./page.module.css";

const display = localFont({
  src: [
    { path: "../../../fonts/fredoka/fredoka-500-700-normal.woff2", weight: "500 700", style: "normal" },
  ],
  variable: "--sc-display",
  display: "swap",
});
const body = localFont({
  src: [
    { path: "../../../fonts/nunito-sans/nunito-sans-400-700-normal.woff2", weight: "400 700", style: "normal" },
  ],
  variable: "--sc-body",
  display: "swap",
});

const TITLE = "Greenfield High School (Sample) | ProjectKaro Demo";
const DESC = "A sample school website concept by ProjectKaro: admissions, academics, a day at school, facilities, fees and an enquiry form for parents.";

export const metadata = createPageMetadata({ title: TITLE, description: DESC, noIndex: true, path: "/demos/school" });

const WHY = [
  { t: "Small sections", d: "No more than 30 children per class, so every teacher knows every child." },
  { t: "Concept-first teaching", d: "Labs, projects and field trips, not just textbook answers." },
  { t: "Safe transport", d: "GPS-tracked buses with a lady attendant on every route." },
  { t: "Parents in the loop", d: "Daily diary on the app and a teacher meeting every month." },
];

const DAY = [
  ["8:00", "Assembly", "Prayer, news and one student's two-minute talk."],
  ["8:20", "Morning classes", "Maths, science and languages while minds are fresh."],
  ["10:40", "Snack break", "Home-packed snacks; no junk food on campus."],
  ["11:00", "Labs and projects", "Science, computer or art lab on rotation."],
  ["1:00", "Lunch", "Teachers eat with their class."],
  ["1:40", "Sport and clubs", "Football, chess, music, robotics."],
  ["3:30", "Dispersal", "Buses leave by 3:45; parents get a pickup alert."],
];

const STAGES = [
  { s: "Pre-primary", g: "Nursery to UKG", seats: "Seats open" },
  { s: "Primary", g: "Grades 1 to 5", seats: "Few seats" },
  { s: "Middle", g: "Grades 6 to 8", seats: "Seats open" },
  { s: "Secondary", g: "Grades 9 and 10", seats: "Waitlist" },
];

const STEPS = [
  { t: "Enquire", d: "Send the form or WhatsApp us with your child's grade." },
  { t: "Visit the campus", d: "A 45-minute tour with a teacher, any weekday." },
  { t: "Meet us", d: "A friendly chat with your child. Not an entrance test." },
  { t: "Confirm admission", d: "Documents, fee schedule and uniform list, all in one visit." },
];

const LIFE = [
  { src: "/images/demos/school/walk.webp", alt: "Students in uniform walking to school along a tree-lined road", cap: "Walk-in gate opens at 7:40 AM", size: "wide" },
  { src: "/images/demos/school/chalkboard.webp", alt: "A student solving a problem on the chalkboard", cap: "Board work, every class", size: "tall" },
  { src: "/images/demos/school/friends.webp", alt: "Two smiling schoolboys with their arms around each other in the school courtyard", cap: "Buddy system for new joiners", size: "std" },
  { src: "/images/demos/school/cheer.webp", alt: "A group of cheering students waving at the camera", cap: "Sports day, house finals", size: "wide2" },
];

const REVIEWS = [
  { q: "My son was shy in his old school. Here his class teacher noticed in the first week and put him in the drama club. He hasn't stopped talking since.", n: "Parent of a Grade 4 student (Sample)" },
  { q: "The bus app alone is worth it. I know exactly when he gets on and gets off.", n: "Parent of a Grade 7 student (Sample)" },
  { q: "Board results were good, but what I liked more was how calm the exam months felt at home.", n: "Parent of a Grade 10 student (Sample)" },
];

export default function SchoolDemo() {
  return (
    <>
      <JsonLd data={[webPageSchema({ path: "/demos/school", title: TITLE, description: DESC }), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "School Demo", path: "/demos/school" }])]} />
      <DemoShell businessName="Greenfield High School" industryPath="/websites-for-small-businesses" industryLabel="schools and small businesses">
        <div className={`${styles.page} ${display.variable} ${body.variable}`}>
          <header className={styles.header}>
            <div className={styles.headerInner}>
              <a href="#top" className={styles.brand}>
                <span className={styles.crest} aria-hidden="true">G</span>
                <span>Greenfield High School<small>CBSE, Gachibowli, Hyderabad (Sample)</small></span>
              </a>
              <nav className={styles.nav} aria-label="Primary">
                <a href="#academics">Academics</a>
                <a href="#day">A day here</a>
                <a href="#life">Campus life</a>
                <a href="#admissions">Admissions</a>
                <a href="#contact">Contact</a>
              </nav>
              <a href="#admissions" className={styles.headerBtn}>Apply for 2027-28</a>
            </div>
          </header>

          <section className={styles.hero} id="top">
            <Image src="/images/demos/school/classroom.webp" alt="Students at their desks in a bright classroom while a teacher walks between the rows" fill priority sizes="100vw" className={styles.heroPhoto} />
            <div className={styles.heroShade} aria-hidden="true" />
            <div className={styles.heroInner}>
              <div>
                <p className={styles.kicker}>Nursery to Grade 10, CBSE (Sample)</p>
                <h1>A school where your child is known by name.</h1>
                <p className={styles.heroSub}>Small classes, teachers who stay for years, and a campus built for curious children. Admissions for 2027-28 are open.</p>
                <div className={styles.heroCtas}>
                  <a href="#admissions" className={styles.btnPrimary}>Book a campus visit</a>
                  <a href={demoWhatsAppLink("Hello Greenfield, I'd like to know about admissions for my child.")} target="_blank" rel="noopener noreferrer" className={styles.btnGhost}>Ask on WhatsApp</a>
                </div>
              </div>
              <aside className={styles.notice} aria-label="Admissions notice">
                <span className={styles.pin} aria-hidden="true" />
                <p className={styles.noticeHead}>Admissions 2027-28</p>
                <ul>
                  {STAGES.map((st) => (
                    <li key={st.s}>
                      <span><strong>{st.s}</strong>{st.g}</span>
                      <em data-state={st.seats}>{st.seats}</em>
                    </li>
                  ))}
                </ul>
                <p className={styles.noticeFoot}>Campus visits Mon to Sat, 9 AM to 1 PM</p>
              </aside>
            </div>
          </section>

          <section className={styles.section} id="academics">
            <div className={styles.inner}>
              <div className={styles.whyHead}>
                <h2>Why parents choose Greenfield</h2>
                <figure className={styles.whyPhoto}>
                  <Image src="/images/demos/school/study.webp" alt="Two students in uniform writing in their notebooks" fill sizes="(min-width: 1000px) 520px, 100vw" />
                </figure>
              </div>
              <div className={styles.whyGrid}>
                {WHY.map((w, i) => (
                  <article key={w.t} className={styles.whyCard} data-tone={i}>
                    <h3>{w.t}</h3>
                    <p>{w.d}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className={`${styles.section} ${styles.board}`} id="day">
            <div className={styles.inner}>
              <h2>A day at Greenfield</h2>
              <p className={styles.sub}>What a Grade 5 timetable looks like on a normal Tuesday. (Sample)</p>
              <ol className={styles.day}>
                {DAY.map(([time, what, detail]) => (
                  <li key={time}>
                    <time>{time}</time>
                    <div><strong>{what}</strong><span>{detail}</span></div>
                  </li>
                ))}
              </ol>
            </div>
          </section>


          <section className={styles.section} id="life">
            <div className={styles.inner}>
              <h2>Life on campus</h2>
              <p className={styles.sub}>Assemblies, labs, sports days and the walk home. A few moments from a normal week. (Sample photos)</p>
              <div className={styles.mosaic}>
                {LIFE.map((m) => (
                  <figure key={m.src} className={styles.tile} data-size={m.size}>
                    <Image src={m.src} alt={m.alt} fill sizes={m.size.startsWith("wide") ? "(min-width: 900px) 760px, 100vw" : "(min-width: 900px) 380px, 100vw"} />
                    <figcaption>{m.cap}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.inner}>
              <h2>Parents say</h2>
              <div className={styles.reviews}>
                {REVIEWS.map((r) => (
                  <figure key={r.n}>
                    <blockquote>{r.q}</blockquote>
                    <figcaption>{r.n}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>

          <section className={`${styles.section} ${styles.admissions}`} id="admissions">
            <div className={styles.inner}>
              <h2>Admissions in four steps</h2>
              <ol className={styles.steps}>
                {STEPS.map((s) => (
                  <li key={s.t}><strong>{s.t}</strong><span>{s.d}</span></li>
                ))}
              </ol>
              <div className={styles.enquiry} id="contact">
                <div>
                  <h3>Book a campus visit</h3>
                  <p>Tell us your child&apos;s grade and a day that suits you. The admissions desk confirms on WhatsApp.</p>
                  <p className={styles.contactLine}>Admissions desk: <a href={DEMO_PHONE_LINK}>{DEMO_PHONE_DISPLAY}</a></p>
                  <p className={styles.contactLine}>Plot 8, Sample Road, Gachibowli, Hyderabad (Sample)</p>
                  <p className={styles.contactLine}>Office: Mon to Sat, 8:30 AM to 4 PM</p>
                </div>
                <DemoEnquiryForm
                  intro="Hello Greenfield, I'd like to book a campus visit. (Demo enquiry)"
                  fields={[
                    { name: "parent", label: "Parent's name", required: true, placeholder: "Your name" },
                    { name: "phone", label: "Phone", type: "tel", required: true, placeholder: "+91" },
                    { name: "grade", label: "Grade applying for", type: "select", required: true, options: ["Nursery", "LKG", "UKG", "Grade 1 to 5", "Grade 6 to 8", "Grade 9", "Grade 10"] },
                    { name: "date", label: "Preferred visit date", type: "date" },
                  ]}
                  button="Book visit on WhatsApp"
                  className={styles.form}
                  buttonClassName={styles.btnPrimary}
                  noteClassName={styles.formNote}
                />
              </div>
            </div>
          </section>

          <footer className={styles.footer}>
            <div className={styles.inner}>
              <p className={styles.footBrand}>Greenfield High School</p>
              <p>A fictional sample school created to show what a school website could look like.</p>
              <p className={styles.credit}>Photos are free stock images from Unsplash and Pexels, used for illustration only.</p>
            </div>
          </footer>
        </div>
      </DemoShell>
    </>
  );
}
