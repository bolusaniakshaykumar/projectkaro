/**
 * Hero drawing: a business website drafted as a technical drawing (desktop + phone),
 * annotated with what every ProjectKaro site actually ships with. Lines draw in once on load.
 * Decorative: the same facts are stated in text on the page.
 */
import styles from "./page.module.css";

export default function HeroVisual() {
  return (
    <figure className={styles.drawing} aria-hidden="true">
      <svg viewBox="10 10 560 470" className={styles.drawingSvg} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Desktop frame */}
        <g className={styles.ink}>
          <rect x="40" y="60" width="380" height="250" rx="2" pathLength={1} className={styles.draw} />
          <line x1="40" y1="84" x2="420" y2="84" pathLength={1} className={styles.draw} />
          <circle cx="54" cy="72" r="3" /><circle cx="66" cy="72" r="3" /><circle cx="78" cy="72" r="3" />
          {/* nav */}
          <rect x="58" y="98" width="70" height="10" rx="1" className={styles.fillInk} />
          <line x1="250" y1="103" x2="280" y2="103" /><line x1="292" y1="103" x2="322" y2="103" /><line x1="334" y1="103" x2="350" y2="103" />
          <rect x="362" y="96" width="44" height="14" rx="2" className={styles.fillBlue} />
          {/* hero copy */}
          <rect x="58" y="134" width="190" height="14" rx="1" className={styles.fillInk} />
          <rect x="58" y="154" width="150" height="14" rx="1" className={styles.fillInk} />
          <line x1="58" y1="182" x2="226" y2="182" /><line x1="58" y1="192" x2="210" y2="192" />
          <rect x="58" y="208" width="72" height="20" rx="2" className={styles.fillBlue} />
          <rect x="138" y="208" width="72" height="20" rx="2" pathLength={1} className={styles.draw} />
          {/* image block with cross (drafting convention for "image here") */}
          <rect x="262" y="128" width="142" height="104" pathLength={1} className={styles.draw} />
          <line x1="262" y1="128" x2="404" y2="232" className={styles.faint} /><line x1="404" y1="128" x2="262" y2="232" className={styles.faint} />
          {/* three service columns */}
          <rect x="58" y="250" width="106" height="44" pathLength={1} className={styles.draw} />
          <rect x="176" y="250" width="106" height="44" pathLength={1} className={styles.draw} />
          <rect x="294" y="250" width="110" height="44" pathLength={1} className={styles.draw} />
        </g>

        {/* Phone frame */}
        <g className={styles.ink}>
          <rect x="400" y="170" width="120" height="230" rx="14" pathLength={1} className={`${styles.draw} ${styles.paperFill}`} />
          <line x1="444" y1="182" x2="476" y2="182" />
          <rect x="414" y="200" width="60" height="9" rx="1" className={styles.fillInk} />
          <rect x="414" y="222" width="92" height="11" rx="1" className={styles.fillInk} />
          <rect x="414" y="238" width="70" height="11" rx="1" className={styles.fillInk} />
          <line x1="414" y1="260" x2="500" y2="260" /><line x1="414" y1="269" x2="490" y2="269" />
          <rect x="414" y="284" width="92" height="52" pathLength={1} className={styles.draw} />
          <line x1="414" y1="284" x2="506" y2="336" className={styles.faint} /><line x1="506" y1="284" x2="414" y2="336" className={styles.faint} />
          {/* WhatsApp button */}
          <rect x="414" y="350" width="92" height="22" rx="11" className={styles.fillGreen} />
        </g>

        {/* Dimension line: phone width */}
        <g className={styles.dim}>
          <line x1="400" y1="414" x2="520" y2="414" pathLength={1} className={styles.draw} />
          <line x1="400" y1="408" x2="400" y2="420" /><line x1="520" y1="408" x2="520" y2="420" />
          <text x="460" y="432" textAnchor="middle">360 px</text>
        </g>

        {/* Callouts */}
        <g className={styles.callout}>
          <line x1="506" y1="361" x2="552" y2="361" /><line x1="552" y1="361" x2="552" y2="452" />
          <circle cx="506" cy="361" r="3" />
          <text x="552" y="470" textAnchor="end">WhatsApp enquiry button</text>
        </g>
        <g className={styles.callout}>
          <line x1="384" y1="96" x2="384" y2="34" /><circle cx="384" cy="96" r="3" />
          <text x="384" y="26" textAnchor="middle">Quote button on every page</text>
        </g>
        <g className={styles.callout}>
          <line x1="110" y1="294" x2="110" y2="350" /><circle cx="110" cy="294" r="3" />
          <text x="40" y="368">Services written for Google search</text>
        </g>
      </svg>
    </figure>
  );
}
