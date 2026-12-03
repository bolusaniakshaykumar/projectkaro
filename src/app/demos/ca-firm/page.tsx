import DemoShell from "@/components/DemoShell/DemoShell";
import CaFirmDemo from "./demo";
import { IBM_Plex_Serif, IBM_Plex_Sans } from "next/font/google";

const display = IBM_Plex_Serif({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--ca-display", display: "swap" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--ca-body", display: "swap" });
import JsonLd from "@/components/JsonLd";
import { webPageSchema, breadcrumbSchema, createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Verma & Associates, Chartered Accountants | Sample Website by ProjectKaro",
  description:
    "A sample CA firm website concept crafted by ProjectKaro: income tax filing, GST, audits and bookkeeping for growing businesses.",
  noIndex: true,
  path: "/demos/ca-firm",
});

export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            path: "/demos/ca-firm",
            title: 'Verma & Associates, Chartered Accountants | Sample Website by ProjectKaro',
            description: 'A sample CA firm website concept crafted by ProjectKaro: income tax filing, GST, audits and bookkeeping for growing businesses.',
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: 'CA Firm Demo', path: "/demos/ca-firm" },
          ]),
        ]}
      />
    <DemoShell businessName="Verma & Associates"
      industryPath="/websites-for-cas"
      industryLabel="CA firms">
      <div className={`${display.variable} ${body.variable}`}>
        <CaFirmDemo />
      </div>
    </DemoShell>
    </>
  );
}
