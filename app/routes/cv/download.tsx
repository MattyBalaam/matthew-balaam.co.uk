import { href, useSearchParams } from "react-router";

import { isMasked, MASK_PARAM } from "~/utilities/mask";

import * as styles from "./download.css";

export function Download() {
  const [searchParams] = useSearchParams();

  const pdfUrl = `${href("/Matthew-Balaam_Developer.pdf")}${
    isMasked(searchParams) ? `?${MASK_PARAM}=true` : ""
  }`;

  return (
    <section className={styles.downloadPDF}>
      <a className={styles.link} href={pdfUrl} target="_blank" rel="noreferrer">
        <>
          <span>Download CV as PDF</span>
          <span className={styles.icon} />
        </>
      </a>
    </section>
  );
}
