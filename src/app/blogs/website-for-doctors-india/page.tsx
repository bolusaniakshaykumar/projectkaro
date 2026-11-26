import Link from "next/link";
import BlogArticle from "@/components/BlogArticle/BlogArticle";
import JsonLd from "@/components/JsonLd";
import {
  absoluteUrl,
  breadcrumbSchema,
  createPageMetadata,
  webPageSchema,
} from "@/lib/seo";
import extras from "../post-extras.module.css";

const PATH = "/blogs/website-for-doctors-india";
const TITLE = "What a doctor’s website needs: a practical guide for clinics in India";
const DESCRIPTION =
  "A practical guide to a doctor’s or clinic website in India: what patients look for, how to show trust, how to handle appointments and patient data, and where medical advertising rules apply.";
const DATE_PUBLISHED = "2026-11-27";

export const metadata = createPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["website for doctors", "doctor website india", "clinic website", "website for clinics hyderabad", "doctor website design"],
});

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: TITLE,
  description: DESCRIPTION,
  author: { "@type": "Organization", name: "ProjectKaro" },
  publisher: {
    "@type": "Organization",
    name: "ProjectKaro",
    url: absoluteUrl("/"),
    logo: { "@type": "ImageObject", url: absoluteUrl("/logo.png") },
  },
  datePublished: DATE_PUBLISHED,
  mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(PATH) },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ path: PATH, title: TITLE, description: DESCRIPTION }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blogs", path: "/blogs" },
            { name: TITLE, path: PATH },
          ]),
          articleSchema,
        ]}
      />
      <main>
        <BlogArticle title={TITLE} date="November 27, 2026" dateTime="2026-11-27">
          <p>
            A mother in Kondapur notices her child’s fever has lasted three days. Before she calls anyone, she searches for a paediatrician near me, opens four results, and decides in under two minutes. One site shows the doctor’s name, qualifications, timings and a WhatsApp button on the first screen. Another opens with a slow banner of stock photos and a contact form at the bottom of a long page. She calls the first clinic.
          </p>
          <p>
            Patients choose doctors online every day, and they do it quickly and under stress. A good doctor’s website does not need to be fancy. It needs to answer a worried person’s questions fast and make booking easy, while staying within the rules that apply to medical practice in India. Here is what that looks like in practice.
          </p>
          <h2>1. Say who you are and where you are on the first screen</h2>
          <p>
            The first thing a visitor sees should be your name, your specialisation, the area of the city where your clinic is, and one clear way to call or book. A patient with a problem should never have to scroll or hunt for these. If you practise at more than one location, list them clearly with the days you are at each.
          </p>
          <p>
            Write your headline the way patients search. Paediatrician in Kondapur, child specialist, weekday evening OPD tells a parent more than a generic welcome to our hospital line. Plain, specific words help both patients and search engines understand what you do.
          </p>
          <h2>2. Write a doctor profile patients can trust</h2>
          <p>
            Patients want to know who they are going to see. Include a real photograph, your qualifications, your years of experience and the conditions you focus on, written in simple language rather than a copied CV. A short paragraph about how you like to work with patients helps people feel comfortable before the first visit.
          </p>
          <p>
            Show your registration details and credentials in the way your medical council expects. Rules about what doctors may display and claim exist in India, so check your council’s current guidelines rather than copying what other clinic sites do. Accuracy here builds more trust than any design choice.
          </p>
          <h2>3. Give each condition or treatment its own page</h2>
          <p>
            A single services list with twenty items tells patients very little. A short page for each condition or treatment you handle works much better: what it is, common symptoms, when to see a doctor, and what to expect at your clinic. Keep the tone informational and calm.
          </p>
          <p>
            These pages also help your clinic appear when people search for a specific problem, such as child asthma doctor or knee pain specialist in your area. Over time, a set of clear, helpful pages does more for visibility than any one-time promotion.
          </p>
          <h2>4. Make booking and contact effortless on a phone</h2>
          <p>
            Most patients will visit your site on a phone. Put a tap-to-call button and a WhatsApp button where they are always visible. Show clinic timings clearly, including holidays and days you are closed, so patients do not travel and find the door shut.
          </p>
          <p>
            Add a map that opens directions in one tap, and a short note about parking or the nearest landmark. If you use an online appointment system, link to it directly. If you take bookings over WhatsApp or phone, say so plainly. The goal is that a patient can go from search to booked in under a minute.
          </p>
          <h2>5. Build trust honestly, within the rules</h2>
          <p>
            Medical council rules in India restrict how doctors may advertise and solicit patients. In practice, this means keeping your website informational: describe what you treat and how, but avoid promises of cures, guaranteed results, discount offers or comparisons with other doctors. When in doubt, check your council’s current guidelines before publishing.
          </p>
          <p>
            Be careful with patient testimonials and before-and-after photos for the same reason, and never publish any patient information without clear written consent. Linking to your Google reviews, rather than quoting them selectively, is often the simplest honest option.
          </p>
          <h2>6. Handle patient data carefully</h2>
          <p>
            If your site has an appointment form, ask only for what you need to call the patient back: a name, a phone number and a preferred time. Do not ask patients to type their medical history into an open form. That information belongs in your clinic records, not in an email inbox.
          </p>
          <p>
            The Digital Personal Data Protection Act, 2023 sets rules for how personal data is collected and used in India. A short privacy notice that says what you collect, why, and how to contact you, along with a consent line on the form, is a sensible baseline. If you use third-party booking or chat tools, check how they store patient data too.
          </p>
          <h2>7. Keep it fast and readable</h2>
          <p>
            Patients often open your site on mobile data, in a waiting room or at home late at night. Heavy image sliders and auto-playing videos slow everything down. Use a few good photos of the clinic and the doctor, compress them, and keep text large enough to read without zooming.
          </p>
          <p>
            Check your site on an older phone, not just your own. If the call button is hard to tap or the text is too small, fix that before adding anything new. Simple and fast beats impressive and slow for every patient.
          </p>
          <h2>8. Connect your website and Google Business Profile</h2>
          <p>
            Many patients find clinics through Google Maps first. Link your Google Business Profile to your website, and keep your clinic name, address, phone number and timings exactly the same in both places. Mismatched details confuse patients and make your clinic look less reliable.
          </p>
          <p>
            Update your profile when timings change, reply politely to reviews, and add real photos of your clinic. You can read more in <Link href="/blogs/google-business-profile-website-link">why your Google Business Profile should link to your website</Link>.
          </p>
          <h2>The bottom line</h2>
          <p>
            A good doctor’s website is calm, clear and useful. It says who you are and where you are on the first screen, shows real credentials, explains what you treat in plain language, and makes calling or booking take one tap. It stays within medical advertising rules, collects as little patient data as possible, and loads quickly on any phone.
          </p>
          <p>
            If you run a dental practice, the <Link href="/blogs/dental-clinic-website-checklist">dental clinic website checklist</Link> covers the extra details dentists need. For everything else, start with the eight points above and fix the ones your current site misses.
          </p>
          <p>
            ProjectKaro builds websites for doctors and clinics in Hyderabad and across India, designed for phones first, with clear booking and careful handling of patient details. See <Link href="/websites-for-doctors">websites for doctors</Link>, or <Link href="/start-a-project">tell us about your clinic</Link> and we will suggest what your site needs.
          </p>
        </BlogArticle>

        <section className={extras.ctaBand} aria-label="Get started">
          <div className={extras.ctaCard}>
            <h2 className={extras.ctaTitle}>Want a clinic website patients trust?</h2>
            <p className={extras.ctaText}>
              Clear doctor profiles, treatment pages, one-tap calling and WhatsApp, timings and maps, built for phones and kept within the rules.
            </p>
            <div className={extras.ctaButtons}>
              <Link href="/start-a-project" className={extras.btnPrimary}>
                Start a Project
              </Link>
              <Link href="/websites-for-doctors" className={extras.btnSecondary}>
                Websites for Doctors
              </Link>
            </div>
          </div>
        </section>

        <nav className={extras.related} aria-label="Related articles">
          <h2 className={extras.relatedHeading}>Keep reading</h2>
          <ul className={extras.relatedList}>
            <li className={extras.relatedItem}>
              <Link href="/websites-for-doctors" className={extras.relatedLink}>
                Websites for Doctors
                <small>How we build websites for doctors and clinics.</small>
              </Link>
            </li>
            <li className={extras.relatedItem}>
              <Link href="/blogs/dental-clinic-website-checklist" className={extras.relatedLink}>
                Dental Clinic Website Checklist
                <small>Everything a dental clinic site needs to turn searches into appointments.</small>
              </Link>
            </li>
            <li className={extras.relatedItem}>
              <Link href="/blogs/google-business-profile-website-link" className={extras.relatedLink}>
                Link your Google profile to your website
                <small>Why your Business Profile should point to your own site.</small>
              </Link>
            </li>
            <li className={extras.relatedItem}>
              <Link href="/blogs/website-development-near-me-hyderabad" className={extras.relatedLink}>
                Website development near me
                <small>How to choose a website developer in Hyderabad.</small>
              </Link>
            </li>
          </ul>
        </nav>
      </main>
    </>
  );
}
