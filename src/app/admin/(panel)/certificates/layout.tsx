import { certSans, certSerif } from "@/components/Certificate/fonts";

export default function CertificatesLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${certSerif.variable} ${certSans.variable}`}>{children}</div>;
}
