import { createPageMetadata } from "@/lib/seo";
import DemoShell from "@/components/DemoShell/DemoShell";
import DemoClient from "./DemoClient";
import { Bodoni_Moda, Jost } from "next/font/google";

const display = Bodoni_Moda({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--sl-display", display: "swap" });
const body = Jost({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--sl-body", display: "swap" });
import JsonLd from "@/components/JsonLd";
import { webPageSchema, breadcrumbSchema } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Lumiere Salon & Spa | Demo Website by ProjectKaro",
  description:
    "A sample salon and spa website concept by ProjectKaro: services, stylists, gallery, testimonials and online appointment booking.",
  noIndex: true,
  path: "/demos/salon",
});

export default function SalonDemoPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            path: "/demos/salon",
            title: 'Lumiere Salon & Spa | Demo Website by ProjectKaro',
            description: 'A sample salon and spa website concept by ProjectKaro: services, stylists, gallery, testimonials and online appointment booking.',
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: 'Salon Demo', path: "/demos/salon" },
          ]),
        ]}
      />
    <DemoShell businessName="Lumiere Salon & Spa"
      industryPath="/websites-for-salons"
      industryLabel="salons and spas">
      <div className={`${display.variable} ${body.variable}`}>
        <DemoClient />
      </div>
    </DemoShell>
    </>
  );
}
