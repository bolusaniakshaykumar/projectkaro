import { createPageMetadata } from "@/lib/seo";
import DemoShell from "@/components/DemoShell/DemoShell";
import DemoClient from "./DemoClient";
import localFont from "next/font/local";

const display = localFont({
  src: [
    { path: "../../../fonts/rozha-one/rozha-one-400-normal.woff2", weight: "400", style: "normal" },
  ],
  variable: "--rs-display",
  display: "swap",
});
const body = localFont({
  src: [
    { path: "../../../fonts/work-sans/work-sans-400-700-normal.woff2", weight: "400 700", style: "normal" },
  ],
  variable: "--rs-body",
  display: "swap",
});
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
