"use client";

import { useState } from "react";
import { FAQ_ITEMS } from "@/lib/faq-data";
import styles from "./FAQ.module.css";

const WHATSAPP_LINK =
  "https://wa.me/917396991624?text=Hi%20ProjectKaro%2C%20I%20have%20a%20question.";

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className={styles.faq} aria-labelledby="faq-heading">
      <div className="container">
        <div className={styles.faqLayout}>
          <div className={styles.faqAside}>
            <h2 id="faq-heading" className={styles.title}>
              Frequently Asked Questions
            </h2>
            <p className={styles.faqSub}>
              Everything you need to know about ProjectKaro (Project Karo): our services and how we work.
            </p>
            <a className={styles.whatsappLink} href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
              Ask us on WhatsApp
            </a>
            <p className={styles.note}>A person on our team answers, not a bot.</p>
          </div>

          <ul className={styles.faqList} role="list">
            {FAQ_ITEMS.map((item, index) => {
              const open = openIndex === index;
              return (
                <li key={index} className={styles.faqItem} data-open={open}>
                  <h3 className={styles.faqHeading}>
                    <button
                      type="button"
                      className={styles.faqQuestion}
                      onClick={() => setOpenIndex(open ? null : index)}
                      aria-expanded={open}
                      aria-controls={`faq-answer-${index}`}
                      id={`faq-question-${index}`}
                    >
                      <span>{item.question}</span>
                      <span className={styles.icon} aria-hidden="true" />
                    </button>
                  </h3>
                  <div
                    id={`faq-answer-${index}`}
                    role="region"
                    aria-labelledby={`faq-question-${index}`}
                    className={styles.faqAnswerWrap}
                  >
                    <div className={styles.faqAnswer}>
                      <p>{item.answer}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
