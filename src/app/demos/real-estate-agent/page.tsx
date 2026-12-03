import { createPageMetadata } from "@/lib/seo";
import DemoShell from "@/components/DemoShell/DemoShell";
import DemoClient from "./DemoClient";
import { DM_Serif_Display, Outfit } from "next/font/google";

const display = DM_Serif_Display({ subsets: ["latin"], weight: "400", variable: "--re-display", display: "swap" });
const body = Outfit({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--re-body", display: "swap" });
import JsonLd from "@/components/JsonLd";
import { webPageSchema, breadcrumbSchema } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "CityNest Properties | Demo Website by ProjectKaro",
  description:
    "A sample real estate agent website concept by ProjectKaro: featured Hyderabad listings, agent profile, testimonials and enquiry form.",
  noIndex: true,
  path: "/demos/real-estate-agent",
});

export default function RealEstateDemoPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            path: "/demos/real-estate-agent",
            title: 'CityNest Properties | Demo Website by ProjectKaro',
            description: 'A sample real estate agent website concept by ProjectKaro: featured Hyderabad listings, agent profile, testimonials and enquiry form.',
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: 'Real Estate Demo', path: "/demos/real-estate-agent" },
          ]),
        ]}
      />
    <DemoShell businessName="CityNest Properties"
      industryPath="/websites-for-real-estate"
      industryLabel="real estate professionals">
      <div className={`${display.variable} ${body.variable}`}>
        <DemoClient />
      </div>
    </DemoShell>
    </>
  );
}
