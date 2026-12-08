import { expect, test } from "@playwright/test";

const PDF_URL = "http://localhost:3000/Matthew-Balaam_Developer.pdf";

test.describe("CV PDF", () => {
  test("is generated as a cacheable PDF", async ({ request }) => {
    const response = await request.get(PDF_URL);

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("application/pdf");
    expect(response.headers()["netlify-vary"]).toBe("query=mask");
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
  });

  test("masked variant is a different document", async ({ request }) => {
    const [full, masked] = await Promise.all([
      request.get(PDF_URL),
      request.get(`${PDF_URL}?mask=true`),
    ]);

    expect(masked.headers()["content-disposition"]).toContain("CV.pdf");
    expect((await masked.body()).equals(await full.body())).toBe(false);
  });

  test("CV page links to the PDF, keeping the mask", async ({ page }) => {
    await page.goto("http://localhost:3000/cv?mask=true");

    await expect(
      page.getByRole("link", { name: "Download CV as PDF" }),
    ).toHaveAttribute("href", "/Matthew-Balaam_Developer.pdf?mask=true");
  });
});
