import DemoShell from "@/components/DemoShell/DemoShell";
import GymDemo from "./demo";
import { Anton, Barlow } from "next/font/google";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--gy-display", display: "swap" });
const body = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--gy-body", display: "swap" });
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
