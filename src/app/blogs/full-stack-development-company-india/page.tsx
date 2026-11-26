import Link from "next/link";
import BlogArticle from "@/components/BlogArticle/BlogArticle";
import JsonLd from "@/components/JsonLd";
import {
  absoluteUrl,
  breadcrumbSchema,
  createPageMetadata,
  webPageSchema,
} from "@/lib/seo";

const PATH = "/blogs/full-stack-development-company-india";
const TITLE = "Full stack development company in India: what it means and how to choose one";
const DESCRIPTION =
  "What a full stack development company actually does, when you need one, and how to choose in India: questions about architecture, code ownership, testing, security, and support.";
const DATE_PUBLISHED = "2026-11-27";

export const metadata = createPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["full stack development company india", "full stack development", "web application development india", "custom software development india"],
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
            Full stack development company is a phrase every agency uses, so it helps to know what it should mean and what to ask. This guide is for founders and business owners who need a web application, not just a brochure website.
          </p>
          <h2>What full stack covers</h2>
          <ul>
            <li>Front end: what users see and click, built to work on phones and laptops.</li>
            <li>Back end: the server logic, such as sign-in, payments, orders, and reports.</li>
            <li>Database: where your data lives and how it is organised.</li>
            <li>Deployment: putting the application on a server, with backups, monitoring, and a domain.</li>
            <li>Integrations: connecting to payment gateways, WhatsApp, email, maps, or other services.</li>
          </ul>
          <p>
            A company that is truly full stack can take your idea from design to a running product and keep it running. If they only do one layer, you will need to coordinate the others yourself.
          </p>
          <h2>Do you need full stack, or just a website?</h2>
          <p>
            If visitors only read information and contact you, a well-built website is enough. You need full stack when users sign in, when data changes, or when staff work inside the system: booking systems, dashboards, marketplaces, learning platforms, internal tools. If you are unsure, describe what a user should be able to do, and let that decide.
          </p>
          <h2>How to evaluate a company</h2>
          <ul>
            <li>Ask them to explain the architecture of a past project in simple words. A good team can.</li>
            <li>Ask why they chose a specific technology. The answer should be about your needs, not about fashion.</li>
            <li>Ask who owns the code and the repository, and whether you receive full access at handover.</li>
            <li>Ask how they test, and how they release updates without breaking things.</li>
            <li>Ask about security basics: how passwords are stored, how inputs are validated, how access is controlled.</li>
            <li>Ask for documentation, so another developer can continue the work later.</li>
            <li>Ask how support works after launch, and how fast they respond.</li>
          </ul>
          <h2>Red flags</h2>
          <ul>
            <li>A fixed promise of features and timeline before they understand your requirements.</li>
            <li>No written scope and no list of what is excluded.</li>
            <li>They keep your code, your hosting account, or your domain under their name.</li>
            <li>They cannot show a working project or explain how it was built.</li>
            <li>Only one person knows how your system works.</li>
          </ul>
          <h2>Write a short brief first</h2>
          <p>
            Before you talk to any company, write one page: who your users are, the three most important things they should be able to do, any systems you already use, and your target launch date. A clear brief gets you clearer answers and a fairer comparison between companies.
          </p>
          <p>
            ProjectKaro is a Hyderabad team that builds websites and applications. You can read about our <Link href="/services/full-stack-development">full stack development service</Link>, how <Link href="/how-it-works">the process works</Link>, or share your idea on <Link href="/start-a-project">the project form</Link>.
          </p>
        </BlogArticle>
      </main>
    </>
  );
}
