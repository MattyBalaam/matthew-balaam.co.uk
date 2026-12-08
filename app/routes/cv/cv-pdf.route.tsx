import { renderToBuffer } from "@react-pdf/renderer";

import { isMasked } from "~/utilities/mask";

import type { Route } from "./+types/cv-pdf.route";
import { CvDocument } from "./pdf/cv-document";
import { getResume } from "./resume";

export async function loader({ request }: Route.LoaderArgs) {
  const mask = isMasked(new URL(request.url).searchParams);

  const pdf = await renderToBuffer(
    <CvDocument resume={getResume()} mask={mask} />,
  );

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${
        mask ? "CV.pdf" : "Matthew-Balaam_Developer.pdf"
      }"`,
      "Cache-Control": "public, max-age=3600",
      // Render each variant once per deploy: new deploys invalidate the CDN cache
      "Netlify-CDN-Cache-Control": "public, durable, s-maxage=31536000",
      "Netlify-Vary": "query=mask",
    },
  });
}
