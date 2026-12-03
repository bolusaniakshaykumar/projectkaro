import Link from "next/link";
import { WHATSAPP_LINK } from "@/lib/site-config";
import styles from "./CTA.module.css";

interface CTAProps {
  title?: string;
  description?: string;
  showButton?: boolean;
}

export default function CTA({
  title = "Ready to start your project?",
  description = "Submit your requirements and receive a detailed proposal within 24 hours: a clear quote, defined timeline, no surprises.",
  showButton = true,
}: CTAProps) {
  return (
    <section className={styles.section} aria-labelledby="cta-heading">
      <div className="container">
        <div className={styles.sheet}>
          <div className={styles.copy}>
            <h2 id="cta-heading" className={styles.title}>
              {title}
            </h2>
            <p className={styles.description}>{description}</p>
          </div>
          {showButton && (
            <div className={styles.actions}>
              <Link href="/start-a-project" className={styles.primaryBtn}>
                Get a free quote
              </Link>
              <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className={styles.secondaryBtn}>
                Chat on WhatsApp
              </a>
              <Link href="/services" className={styles.textLink}>
                Or browse all services
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
