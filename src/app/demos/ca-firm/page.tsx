import DemoShell from "@/components/DemoShell/DemoShell";
import CaFirmDemo from "./demo";
import localFont from "next/font/local";

const display = localFont({
  src: [
    { path: "../../../fonts/ibm-plex-serif/ibm-plex-serif-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../../fonts/ibm-plex-serif/ibm-plex-serif-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../../fonts/ibm-plex-serif/ibm-plex-serif-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--ca-display",
  display: "swap",
});
const body = localFont({
  src: [
    { path: "../../../fonts/ibm-plex-sans/ibm-plex-sans-400-600-normal.woff2", weight: "400 600", style: "normal" },
  ],
  variable: "--ca-body",
  display: "swap",
});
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
