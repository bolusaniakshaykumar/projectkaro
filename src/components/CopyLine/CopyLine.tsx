"use client";

import { useState } from "react";
import styles from "./CopyLine.module.css";

export default function CopyLine({ label, value }: { label?: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      // Older in-app browsers (Instagram's included) can block the Clipboard API.
      const t = document.createElement("textarea");
      t.value = value;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      ok = document.execCommand("copy");
      document.body.removeChild(t);
    }
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className={styles.row}>
      {label ? <span className={styles.label}>{label}</span> : null}
      <div className={styles.box}>
        <code className={styles.code}>{value}</code>
        <button type="button" className={styles.button} onClick={copy} aria-label={`Copy ${value}`}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
