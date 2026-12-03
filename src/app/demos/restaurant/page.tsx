import { createPageMetadata } from "@/lib/seo";
import DemoShell from "@/components/DemoShell/DemoShell";
import DemoClient from "./DemoClient";
import { Rozha_One, Work_Sans } from "next/font/google";

const display = Rozha_One({ subsets: ["latin"], weight: "400", variable: "--rs-display", display: "swap" });
const body = Work_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--rs-body", display: "swap" });
import JsonLd from "@/components/JsonLd";
import { webPageSchema, breadcrumbSchema } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Spice Route Kitchen | Demo Website by ProjectKaro",
  description:
    "A sample restaurant website concept by ProjectKaro: menu, gallery, reviews and online table reservations for a fictional eatery.",
  noIndex: true,
  path: "/demos/restaurant",
});

export default function RestaurantDemoPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            path: "/demos/restaurant",
            title: 'Spice Route Kitchen | Demo Website by ProjectKaro',
            description: 'A sample restaurant website concept by ProjectKaro: menu, gallery, reviews and online table reservations for a fictional eatery.',
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: 'Restaurant Demo', path: "/demos/restaurant" },
          ]),
        ]}
      />
    <DemoShell businessName="Spice Route Kitchen"
      industryPath="/websites-for-restaurants"
      industryLabel="restaurants">
      <div className={`${display.variable} ${body.variable}`}>
        <DemoClient />
      </div>
    </DemoShell>
    </>
  );
}
