import DemoShell from "@/components/DemoShell/DemoShell";
import GymDemo from "./demo";
import localFont from "next/font/local";

const display = localFont({
  src: [
    { path: "../../../fonts/anton/anton-400-normal.woff2", weight: "400", style: "normal" },
  ],
  variable: "--gy-display",
  display: "swap",
});
const body = localFont({
  src: [
    { path: "../../../fonts/barlow/barlow-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../../fonts/barlow/barlow-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../../fonts/barlow/barlow-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../../fonts/barlow/barlow-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--gy-body",
  display: "swap",
});
import JsonLd from "@/components/JsonLd";
import { webPageSchema, breadcrumbSchema, createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "IronPulse Fitness Studio | Sample Gym Website by ProjectKaro",
  description:
    "A sample fitness studio website concept crafted by ProjectKaro: strength training, HIIT, yoga and personal training with flexible membership plans.",
  noIndex: true,
  path: "/demos/gym",
});

export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            path: "/demos/gym",
            title: 'IronPulse Fitness Studio | Sample Gym Website by ProjectKaro',
            description: 'A sample fitness studio website concept crafted by ProjectKaro: strength training, HIIT, yoga and personal training with flexible membership plans.',
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: 'Gym Demo', path: "/demos/gym" },
          ]),
        ]}
      />
    <DemoShell businessName="IronPulse Fitness Studio"
      industryPath="/websites-for-small-businesses"
      industryLabel="small businesses">
      <div className={`${display.variable} ${body.variable}`}>
        <GymDemo />
      </div>
    </DemoShell>
    </>
  );
}
