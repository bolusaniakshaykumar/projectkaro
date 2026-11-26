import Link from "next/link";
import BlogArticle from "@/components/BlogArticle/BlogArticle";
import JsonLd from "@/components/JsonLd";
import { RESOURCES } from "@/lib/resources";
import { breadcrumbSchema, createPageMetadata, webPageSchema } from "@/lib/seo";

const SECTION = { label: "Resources", href: "/resources", eyebrow: "ProjectKaro Resources" };
const TITLE = "Free resources for students and business owners";
const DESCRIPTION =
  "Free checklists and question lists from ProjectKaro: viva questions, project ideas, AI prompts for students, and Google Maps guides for local business owners in Hyderabad.";

export const metadata = createPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/resources",
  keywords: ["free resources", "viva questions", "final year project ideas", "google business profile checklist"],
});

export default function ResourcesPage() {
  const groups: Array<"Students" | "Business owners"> = ["Students", "Business owners"];
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ path: "/resources", title: TITLE, description: DESCRIPTION }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Resources", path: "/resources" },
          ]),
        ]}
      />
      <main>
        <BlogArticle title={TITLE} date="Updated November 27, 2026" dateTime="2026-11-27" section={SECTION}>
          <p>
            The lists we share on Instagram, in full and free. No sign-up needed.
          </p>
          {groups.map((g) => (
            <section key={g}>
              <h2>{g === "Students" ? "For students" : "For business owners"}</h2>
              <ul>
                {RESOURCES.filter((r) => r.audience === g).map((r) => (
                  <li key={r.slug}>
                    <Link href={`/resources/${r.slug}`}>{r.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </BlogArticle>
      </main>
    </>
  );
}
