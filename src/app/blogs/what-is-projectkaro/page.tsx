import Link from "next/link";
import BlogArticle from "@/components/BlogArticle/BlogArticle";
import JsonLd from "@/components/JsonLd";
import {
  absoluteUrl,
  breadcrumbSchema,
  createPageMetadata,
  webPageSchema,
} from "@/lib/seo";

const PATH = "/blogs/what-is-projectkaro";
const TITLE = "ProjectKaro: what we build and who we help in Hyderabad";
const DESCRIPTION =
  "ProjectKaro is a Hyderabad team founded in January 2024 that builds websites for businesses, helps students understand and present their projects, and builds AI solutions.";
const DATE_PUBLISHED = "2026-11-27";

export const metadata = createPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["projectkaro", "project karo", "projectkaro hyderabad", "projectkaro website development"],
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
            If you searched for ProjectKaro, project karo, or something close to it, this page explains who we are and what we do. ProjectKaro is a team based in Hyderabad, founded in January 2024.
          </p>
          <h2>For business owners</h2>
          <p>
            We build websites for businesses: clinics, restaurants, salons, coaching centres, consultants, and small companies that want customers to find them online. A good website shows what you offer, makes it easy to call or message you, and appears when people search for you nearby.
          </p>
          <ul>
            <li><Link href="/websites-for-businesses">Websites for businesses</Link> and <Link href="/websites-for-small-businesses">small businesses</Link></li>
            <li>Industry pages such as <Link href="/websites-for-doctors">doctors</Link>, <Link href="/websites-for-restaurants">restaurants</Link>, and <Link href="/websites-for-salons">salons</Link></li>
            <li>Help connecting your website to your Google Business Profile and WhatsApp</li>
          </ul>
          <h2>For students</h2>
          <p>
            We help final year students understand their own project: how it works, how to write the documentation, and how to prepare for the viva. The goal is that you can explain every part yourself. We do not hand over ready-made projects or promise marks.
          </p>
          <ul>
            <li><Link href="/academic-projects">Academic project support</Link> for <Link href="/academic-projects/major-projects">major</Link> and <Link href="/academic-projects/minor-projects">minor</Link> projects</li>
            <li>Viva preparation, with free question lists on our <Link href="/resources">resources page</Link></li>
          </ul>
          <h2>AI solutions and applications</h2>
          <p>
            For teams that need more than a website, we build custom applications and AI-based tools. You can read about <Link href="/services/ai-solutions">AI solutions</Link> and <Link href="/services/full-stack-development">full stack development</Link>.
          </p>
          <h2>How we work</h2>
          <ul>
            <li>You tell us what you need, in plain words.</li>
            <li>We reply with a clear scope in writing, before work starts.</li>
            <li>You see progress as we go and keep ownership of what we build for you.</li>
          </ul>
          <p>
            Read <Link href="/how-it-works">how it works</Link> and <Link href="/about">about us</Link>, or start by telling us about your business or project on <Link href="/start-a-project">the project form</Link>. You can also follow our Instagram and read the <Link href="/blogs">blogs</Link> for practical guides.
          </p>
        </BlogArticle>
      </main>
    </>
  );
}
