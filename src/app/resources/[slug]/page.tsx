import Link from "next/link";
import { notFound } from "next/navigation";
import BlogArticle from "@/components/BlogArticle/BlogArticle";
import JsonLd from "@/components/JsonLd";
import CopyLine from "@/components/CopyLine/CopyLine";
import { getResource, RESOURCES } from "@/lib/resources";
import {
  absoluteUrl,
  breadcrumbSchema,
  createPageMetadata,
  webPageSchema,
} from "@/lib/seo";

const SECTION = { label: "Resources", href: "/resources", eyebrow: "ProjectKaro Resources" };

export function generateStaticParams() {
  return RESOURCES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const r = getResource(params.slug);
  if (!r) return {};
  return createPageMetadata({
    title: r.title,
    description: r.description,
    path: `/resources/${r.slug}`,
    keywords: [r.title.toLowerCase(), "free resource", r.audience.toLowerCase(), "Hyderabad"],
  });
}

export default async function ResourcePage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const r = getResource(params.slug);
  if (!r) notFound();

  const path = `/resources/${r.slug}`;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: r.title,
    description: r.description,
    author: { "@type": "Organization", name: "ProjectKaro" },
    publisher: {
      "@type": "Organization",
      name: "ProjectKaro",
      url: absoluteUrl("/"),
      logo: { "@type": "ImageObject", url: absoluteUrl("/logo.png") },
    },
    datePublished: r.datePublished,
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(path) },
  };
  const ctaText =
    r.audience === "Students"
      ? "Need help understanding your project, writing the documentation, or preparing for the viva?"
      : "Want help getting your business found online?";

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ path, title: r.title, description: r.description }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Resources", path: "/resources" },
            { name: r.title, path },
          ]),
          articleSchema,
        ]}
      />
      <main>
        <BlogArticle title={r.title} date={r.dateLabel} dateTime={r.datePublished} section={SECTION}>
          <p>{r.intro}</p>
          {r.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.intro ? <p>{s.intro}</p> : null}
              {s.items?.map((it, i) =>
                it.title ? (
                  <div key={i}>
                    <h3>{it.title}</h3>
                    <p>{it.text}</p>
                    {it.copy?.map((c) => <CopyLine key={c.value} label={c.label} value={c.value} />)}
                    {it.link ? (
                      <p>
                        <a
                          href={it.link.href}
                          target={it.link.href.startsWith("http") ? "_blank" : undefined}
                          rel={it.link.sponsored ? "sponsored nofollow noopener" : "noopener"}
                        >
                          {it.link.label}
                        </a>
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <ul key={i}>
                    <li>
                      {it.text}
                      {it.copy?.map((c) => <CopyLine key={c.value} label={c.label} value={c.value} />)}
                    </li>
                  </ul>
                ),
              )}
            </section>
          ))}
          <p>{r.closing}</p>
          <p>
            {ctaText}{" "}
            <Link href={`/start-a-project?utm_source=website&utm_medium=resource&utm_campaign=${r.slug}`}>
              Tell us what you need.
            </Link>
          </p>
          <p>
            <Link href="/resources">More free resources</Link>
          </p>
        </BlogArticle>
      </main>
    </>
  );
}
