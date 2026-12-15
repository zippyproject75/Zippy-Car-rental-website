import { expect, test } from "@playwright/test";

test("robots and sitemap", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  const robotsText = await robots.text();
  expect(robotsText).toContain("Sitemap:");
  expect(robotsText).toContain("/sitemap.xml");

  const sm = await request.get("/sitemap.xml");
  expect(sm.ok()).toBe(true);
  const xml = await sm.text();
  expect(xml).toContain("<urlset");
  expect(xml).toContain("/cars");
  expect(xml).toContain("/locations");
  expect(xml).toContain("/calculator");
  expect(xml).not.toContain("/book");
  expect(xml).not.toContain("/about");
  expect(xml).not.toContain("/admin");
  expect(xml).not.toContain("/account");
});

const publicSeoRoutes = [
  "/en",
  "/hi",
  "/mr",
  "/en/cars",
  "/en/cars/fronx",
  "/en/locations",
  "/en/locations/khadi-machine-chowk",
  "/en/calculator",
  "/en/how-it-works",
  "/en/faq",
  "/en/contact",
];

for (const route of publicSeoRoutes) {
  test(`public SEO tags and H1 on ${route}`, async ({ page }) => {
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    expect(await page.title()).not.toBe("");
    await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
  });
}

for (const privateRoute of ["/en/book", "/en/login", "/en/admin/login"]) {
  test(`noindex preserved on ${privateRoute}`, async ({ page }) => {
    await page.goto(privateRoute);
    const robotsMeta = await page.locator('meta[name="robots"]').getAttribute("content");
    expect(robotsMeta).toContain("noindex");
  });
}
