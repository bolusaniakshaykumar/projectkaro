import Link from "next/link";
import BlogArticle from "@/components/BlogArticle/BlogArticle";
import JsonLd from "@/components/JsonLd";
import {
  absoluteUrl,
  breadcrumbSchema,
  createPageMetadata,
  webPageSchema,
} from "@/lib/seo";

const PATH = "/blogs/website-for-doctors-india";
const TITLE = "What a doctor's website needs: a practical guide for clinics in India";
const DESCRIPTION =
  "A practical guide to a doctor's or clinic website in India: what patients look for, how to show trust, how to handle appointments, privacy, and medical advertising rules.";
const DATE_PUBLISHED = "2026-11-27";

export const metadata = createPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["website for doctors", "doctor website india", "clinic website hyderabad", "website for clinics"],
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
            Patients check a doctor online before they visit. They search for a specialist near them, open a few profiles, and decide in a minute or two. A good doctor&rsquo;s website answers their questions quickly and makes it easy to book. Here is what it should contain.
          </p>
          <h2>1. Say who you are and where you are, immediately</h2>
          <p>
            The first screen should show your name, your specialisation, your clinic’s area in the city, and a clear way to call or book. A patient with a problem should never have to hunt for these.
          </p>
          <h2>2. A proper doctor profile</h2>
          <ul>
            <li>Your qualifications, experience, and areas of focus, in plain language.</li>
            <li>A real photograph of you and of the clinic.</li>
            <li>Registration details and credentials, shown in line with your medical council’s rules.</li>
          </ul>
          <h2>3. Pages for what you treat</h2>
          <p>
            Create a short page for each condition or treatment you handle, explaining in simple words what it is, when to see a doctor, and what to expect. These pages help patients and also help your clinic appear when people search for that treatment.
          </p>
          <h2>4. Make booking and contact effortless</h2>
          <ul>
            <li>A call button that works with one tap on a phone.</li>
            <li>A WhatsApp link for questions and appointments.</li>
            <li>Clinic timings, including days you are closed.</li>
            <li>A map with directions and a note on parking or the nearest landmark.</li>
          </ul>
          <h2>5. Build trust honestly</h2>
          <p>
            Patient reviews help, but Indian medical council rules restrict how doctors can advertise and solicit patients. Keep your content informational, avoid promises of cures or guaranteed results, and check the current guidelines of your council before publishing claims, offers, or testimonials.
          </p>
          <h2>6. Handle patient data carefully</h2>
          <p>
            If you collect names and phone numbers through a form, ask only for what you need, say why you need it, and store it safely. The Digital Personal Data Protection Act, 2023 sets rules on how personal data is processed, so a short privacy notice and a consent line are worth adding. Never ask patients to put detailed medical history in an open form.
          </p>
          <h2>7. Speed and mobile</h2>
          <p>
            Most patients will open your site on a phone, often on a mobile network. Keep pages light, text readable, and buttons large enough to tap.
          </p>
          <h2>8. Connect it to Google</h2>
          <p>
            Link your Google Business Profile to your website, and keep the name, address, and phone number the same everywhere. This helps patients nearby find the right clinic. See <Link href="/blogs/google-business-profile-website-link">why your Business Profile should link to your website</Link>.
          </p>
          <p>
            We build websites for clinics and doctors. You can read about <Link href="/websites-for-doctors">websites for doctors</Link> or see the <Link href="/blogs/dental-clinic-website-checklist">dental clinic website checklist</Link>. If you want a plan for your clinic, start on <Link href="/start-a-project">the project form</Link>.
          </p>
        </BlogArticle>
      </main>
    </>
  );
}
