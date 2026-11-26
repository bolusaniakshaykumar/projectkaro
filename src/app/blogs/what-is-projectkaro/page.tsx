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

const PATH = "/blogs/what-is-projectkaro";
const TITLE = "What is ProjectKaro? What we build and who we help";
const DESCRIPTION =
  "ProjectKaro is a Hyderabad team founded in January 2024. We build websites for businesses, help students understand and present their own projects, and build AI solutions and web applications.";
const DATE_PUBLISHED = "2026-11-27";

export const metadata = createPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["projectkaro", "project karo", "projectkaro hyderabad", "project karo website", "projectkaro reviews"],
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
            Maybe a friend mentioned Project Karo. Maybe you saw one of our reels on Instagram and searched for us, spelling it a few different ways. However you got here, this page answers the simple questions: who we are, what we build, who we help, and what working with us looks like.
          </p>
          <p>
            ProjectKaro is a team based in Hyderabad, founded in January 2024. We work with two groups of people: business owners who want customers to find them online, and students who want to understand and present their final year projects with confidence. We also build AI solutions and web applications for teams that need more than a website.
          </p>
          <h2>1. Websites for local businesses</h2>
          <p>
            Most of our work is websites for businesses: clinics, restaurants, salons, coaching centres, consultants, shops and small companies. A good business website does three things well. It shows clearly what you offer, it makes calling or messaging you take one tap, and it helps people nearby find you when they search.
          </p>
          <p>
            We build for phones first, because that is how your customers will see your site, and we put the domain and hosting in your name so the website is truly yours. You can read about our approach on <Link href="/websites-for-businesses">websites for businesses</Link> and <Link href="/websites-for-small-businesses">websites for small businesses</Link>.
          </p>
          <h2>2. Industry-specific websites</h2>
          <p>
            Different businesses need different things from a website. A clinic needs doctor profiles, treatment pages and appointment booking. A restaurant needs a menu, photos and directions. A coaching centre needs course details, results and enquiry forms. We have pages that explain what we build for each.
          </p>
          <p>
            See our pages for <Link href="/websites-for-doctors">doctors</Link>, <Link href="/websites-for-dental-clinics">dental clinics</Link>, <Link href="/websites-for-restaurants">restaurants</Link>, <Link href="/websites-for-salons">salons</Link> and <Link href="/websites-for-coaching-centres">coaching centres</Link>, or browse working examples on our <Link href="/demos">demos page</Link>.
          </p>
          <h2>3. Help for students: understanding your own project</h2>
          <p>
            For final year students, we help with understanding your project: how it works, why it is built the way it is, how to write the documentation, and how to prepare for the viva. The goal is that you can explain every part of your project yourself, in your own words, in front of an examiner.
          </p>
          <p>
            We also share free material for students on Instagram and on our <Link href="/resources">resources page</Link>, such as the viva questions examiners ask most, real-problem project ideas and prompts for using AI as a learning tool. Read more on <Link href="/academic-projects">academic project support</Link>.
          </p>
          <h2>4. What we will not do</h2>
          <p>
            We do not sell ready-made projects, and we do not promise marks or results. A student who cannot explain their own project will struggle in the viva no matter who built it, and we would rather help you learn it properly. For businesses, we do not promise top rankings on Google, because nobody can honestly promise that.
          </p>
          <p>
            We would rather tell you clearly what we can and cannot do at the start than surprise you later. If something you ask for is not a good fit for us, we will say so.
          </p>
          <h2>5. AI solutions and web applications</h2>
          <p>
            Some teams need more than a website: a booking system, a dashboard, an internal tool, or an AI feature such as a chatbot that answers questions from their own documents. We build these too, from a first version that tests the idea to a full product.
          </p>
          <p>
            You can read about <Link href="/services/ai-solutions">AI solutions</Link>, <Link href="/services/full-stack-development">full stack development</Link> and <Link href="/services/startup-mvp-development">startup MVP development</Link>. If you are not sure whether you need an application or a website, our guide to <Link href="/blogs/full-stack-development-company-india">choosing a full stack development company</Link> explains the difference.
          </p>
          <h2>6. How working with us looks</h2>
          <p>
            It starts with a conversation. You tell us what you need in plain words, without technical terms. We ask questions about your customers or your project, then send you a clear written scope before any work begins, so you know exactly what you will get.
          </p>
          <p>
            While we build, you see progress and can give feedback. At the end, you keep ownership of what we built for you: the domain, the hosting, the content and the files. You can read the full process on <Link href="/how-it-works">how it works</Link>.
          </p>
          <h2>7. Where to find us</h2>
          <p>
            Our website is projectkaro.com, and our Instagram is @projectkaro, where we post short videos with practical tips for business owners and students. If you comment the keyword mentioned in a post, we send you the full checklist or list in your DMs.
          </p>
          <p>
            For longer guides, read our <Link href="/blogs">blogs</Link>, which cover topics like website costs, choosing a developer, and what clinic and business websites should contain.
          </p>
          <h2>The bottom line</h2>
          <p>
            ProjectKaro is a Hyderabad team that builds websites for businesses, helps students understand and present their own projects, and builds AI solutions and web applications. We write the scope down before we start, keep what we build in your name, and say clearly what we will not do.
          </p>
          <p>
            If you searched for project karo, projectkaro or something close, you are in the right place. Learn more <Link href="/about">about us</Link>, or <Link href="/start-a-project">tell us what you need</Link> and we will reply with an honest plan.
          </p>
        </BlogArticle>

        <section className={extras.ctaBand} aria-label="Get started">
          <div className={extras.ctaCard}>
            <h2 className={extras.ctaTitle}>Have something to build?</h2>
            <p className={extras.ctaText}>
              A business website, help understanding your final year project, or a web application with AI features. Tell us what you need in plain words.
            </p>
            <div className={extras.ctaButtons}>
              <Link href="/start-a-project" className={extras.btnPrimary}>
                Start a Project
              </Link>
              <Link href="/about" className={extras.btnSecondary}>
                About ProjectKaro
              </Link>
            </div>
          </div>
        </section>

        <nav className={extras.related} aria-label="Related articles">
          <h2 className={extras.relatedHeading}>Keep reading</h2>
          <ul className={extras.relatedList}>
            <li className={extras.relatedItem}>
              <Link href="/about" className={extras.relatedLink}>
                About ProjectKaro
                <small>Who we are and how we work.</small>
              </Link>
            </li>
            <li className={extras.relatedItem}>
              <Link href="/how-it-works" className={extras.relatedLink}>
                How it works
                <small>From the first conversation to handover.</small>
              </Link>
            </li>
            <li className={extras.relatedItem}>
              <Link href="/resources" className={extras.relatedLink}>
                Free resources
                <small>Viva questions, project ideas and Google Maps checklists.</small>
              </Link>
            </li>
            <li className={extras.relatedItem}>
              <Link href="/academic-projects" className={extras.relatedLink}>
                Academic project support
                <small>Understand your project, documentation and viva prep.</small>
              </Link>
            </li>
          </ul>
        </nav>
      </main>
    </>
  );
}
