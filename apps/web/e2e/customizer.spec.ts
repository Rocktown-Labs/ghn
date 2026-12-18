import { test, expect } from "@playwright/test";

test.describe("Glowing House Numbers eCommerce End-to-End Flow", () => {
  test.beforeEach(async ({ page }) => {
    // Open home page (Vite dev server usually runs on port 3001)
    await page.goto("http://localhost:3001/");
  });

  test("should load landing page and display 3D Customizer studio", async ({
    page,
  }) => {
    // Assert page title contains branding
    await expect(page).toHaveTitle(/Glowing House Numbers/u);

    // Verify main header logo circles exist
    const logoGroup = page.locator("header a").first();
    await expect(logoGroup).toBeVisible();

    // Verify 3D canvas container exists
    const viewport = page.locator("div:has-text('Studio Viewport')");
    await expect(viewport).toBeVisible();
  });

  test("should allow customizing an individual number and adding to cart", async ({
    page,
  }) => {
    // 1. Choose digit '5' on the grid
    const digitButton5 = page.locator("button:has-text('5')").first();
    await expect(digitButton5).toBeVisible();
    await digitButton5.click();

    // 2. Select Pink Color Filament
    const pinkColorButton = page.locator("button:has-text('Pink')").first();
    await expect(pinkColorButton).toBeVisible();
    await pinkColorButton.click();

    // 3. Select Large Sizing
    const largeSizeButton = page.locator("button:has-text('Large')").first();
    await expect(largeSizeButton).toBeVisible();
    await largeSizeButton.click();

    // 4. Select Elegant Script Typeface
    const scriptFontButton = page
      .locator("button:has-text('Elegant Script')")
      .first();
    await expect(scriptFontButton).toBeVisible();
    await scriptFontButton.click();

    // 5. Verify price updates dynamically to Large tier price ($19.99)
    const priceBadge = page.locator("span:has-text('$19.99')").first();
    await expect(priceBadge).toBeVisible();

    // 6. Click Add to Cart
    const addToCartButton = page
      .locator("button:has-text('Add Custom Number')")
      .first();
    await expect(addToCartButton).toBeVisible();
    await addToCartButton.click();

    // 7. Verify Sonner success toast feedback flashes
    const toast = page.locator("div[data-sonner-toast]");
    await expect(toast).toBeVisible();
    await expect(toast).toContainText(/Added custom/u);

    // 8. Verify Header Cart Counter badge displays '1'
    const cartCounter = page.locator("header span").first();
    await expect(cartCounter).toHaveText("1");
  });

  test("should allow building a bundle, editing digits, and checking out in cart", async ({
    page,
  }) => {
    // 1. Switch to Bundle Builder Tab
    const bundleTab = page.locator("button:has-text('Bundle Builder')").first();
    await expect(bundleTab).toBeVisible();
    await bundleTab.click();

    // 2. Locate digit input box and type a house number address
    const digitInput = page.locator("input[placeholder='e.g. 104B']");
    await expect(digitInput).toBeVisible();
    await digitInput.fill("204C");

    // 3. Select Blue Color
    const blueColorButton = page.locator("button:has-text('Blue')").first();
    await expect(blueColorButton).toBeVisible();
    await blueColorButton.click();

    // 4. Click Add Launch Bundle to Cart
    const addBundleButton = page
      .locator("button:has-text('Add Launch Bundle')")
      .first();
    await expect(addBundleButton).toBeVisible();
    await addBundleButton.click();

    // 5. Navigate to the Cart page via header
    const cartLink = page.locator("header a[href='/cart']").first();
    await cartLink.click();
    await expect(page).toHaveURL(/.*\/cart/u);

    // 6. Assert Cart Item displays bundle configuration details
    await expect(page.locator("h4")).toContainText('Digits: "204C"');
    await expect(page.locator("div")).toContainText("Color: Fluorescent Blue");

    // 7. Trigger simulated Secure Guest Checkout
    const checkoutButton = page
      .locator("button:has-text('CHECKOUT NOW')")
      .first();
    await expect(checkoutButton).toBeVisible();
    await checkoutButton.click();

    // 8. Assert loading and checkout success state flows
    const stripeToast = page.locator("div[data-sonner-toast]");
    await expect(stripeToast).toBeVisible();
  });
});
