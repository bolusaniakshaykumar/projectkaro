import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import {
  breadcrumbSchema,
  createPageMetadata,
  webPageSchema,
} from "@/lib/seo";
import styles from "./page.module.css";

const PATH = "/demos";
const pageTitle = "Demo Websites";
const pageDescription =
  "Sample websites crafted by ProjectKaro: clinics, restaurants, salons, real estate, CA firms, coaching, gyms and more. Fictional concepts showing what we build.";

export const metadata = createPageMetadata({
  title: `${pageTitle}`,
  description: pageDescription,
  path: PATH,
  keywords: [
    "projectkaro demo websites",
    "sample business websites",
    "website design examples hyderabad",
  ],
});

const CRUMBS = [
  { name: "Home", path: "/" },
  { name: pageTitle, path: PATH },
];

const DEMOS = [
  { path: "/demos/restaurant", img: "/images/demos/restaurant.webp", name: "Spice Route Kitchen", industry: "Restaurant", blurb: "Menu-first design with today's special and table booking." },
  { path: "/demos/dental-clinic", img: "/images/demos/dental-clinic.webp", name: "SmileCare Dental Clinic", industry: "Dental clinic", blurb: "Treatments, a tooth chart, tariffs and WhatsApp appointments." },
  { path: "/demos/gym", img: "/images/demos/gym.webp", name: "IronPulse Fitness Studio", industry: "Gym", blurb: "Programs, a weekly timetable and membership enquiries." },
  { path: "/demos/school", img: "/images/demos/school.webp", name: "Greenfield High School", industry: "School", blurb: "Admissions notice board, a day at school and campus visit booking." },
  { path: "/demos/ca-firm", img: "/images/demos/ca-firm.webp", name: "Verma & Associates", industry: "CA firm", blurb: "Services, a compliance due-date calendar and consultation booking." },
  { path: "/demos/salon", img: "/images/demos/salon.webp", name: "Lumiere Salon & Spa", industry: "Salon", blurb: "Services, open slots and booking for a premium salon." },
  { path: "/demos/real-estate-agent", img: "/images/demos/real-estate-agent.webp", name: "CityNest Properties", industry: "Real estate", blurb: "Listings with floor plans, locality finder and site-visit enquiries." },
  { path: "/demos/manufacturer", img: "/images/demos/manufacturer.webp", name: "Deccan Precision Works", industry: "Manufacturer", blurb: "Capabilities, spec sheets and RFQ flow for industrial buyers." },
  { path: "/demos/interior-designer", img: "/images/demos/interior-designer.webp", name: "Atelier Nila Interiors", industry: "Interior designer", blurb: "Material boards, recent homes, packages and site-visit booking." },
  { path: "/demos/dermatologist", img: "/images/demos/dermatologist.webp", name: "GlowSkin Clinic", industry: "Skin clinic", blurb: "Treatments, skin-type guide and online appointment booking." },
  { path: "/demos/coaching-centre", img: "/images/demos/coaching-centre.webp", name: "Aspire Academy", industry: "Coaching centre", blurb: "Batches, results, faculty and admissions enquiries." },
  { path: "/demos/consultant", img: "/images/demos/consultant.webp", name: "A. Rao, Business Consultant", industry: "Consultant", blurb: "Authority-building site with case numbers and engagement models." },
];

export default function DemosIndexPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            path: PATH,
            title: pageTitle,
            description: pageDescription,
          }),
          breadcrumbSchema(CRUMBS),
        ]}
      />
      <div className="container">
        <header className={styles.hero}>
          <p className={styles.eyebrow}>Sample work</p>
          <h1 className={styles.title}>
            Demo websites, <span className={styles.accent}>built to win customers.</span>
          </h1>
          <p className={styles.intro}>
            Every demo below is a fictional sample business, crafted to show what
            a ProjectKaro website looks like for that industry. Open one, click
            around, then imagine your business in its place.
          </p>
        </header>

        <ul className={styles.grid} role="list">
          {DEMOS.map((demo) => (
            <li key={demo.path}>
              <Link href={demo.path} className={styles.card}>
                <span className={styles.shot}>
                  <Image src={demo.img} alt={`${demo.name} sample website, hero section`} fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className={styles.shotImg} />
                </span>
                <span className={styles.cardBody}>
                  <span className={styles.industry}>{demo.industry}</span>
                  <span className={styles.name}>{demo.name}</span>
                  <span className={styles.blurb}>{demo.blurb}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <section className={styles.cta}>
          <h2 className={styles.ctaTitle}>Like what you see?</h2>
          <p className={styles.ctaText}>
            Tell us about your business. ProjectKaro responds within 24 hours
            with a detailed proposal.
          </p>
          <Link href="/start-a-project" className={styles.ctaButton}>
            Start a project
          </Link>
        </section>
      </div>
    </>
  );
}
