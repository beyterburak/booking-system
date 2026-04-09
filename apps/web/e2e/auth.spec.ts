import { expect, test } from "@playwright/test";

const TEST_EMAIL = `e2e-${Date.now()}@test.com`;
const TEST_PASS = "123456";
const TEST_NAME = "E2E User";

test.describe("Auth flow", () => {
  test("registers and redirects to the Arabic home page", async ({ page }) => {
    await page.goto("/ar/login");

    await page.getByTestId("auth-toggle-mode").click();
    await page.getByTestId("auth-name-input").fill(TEST_NAME);
    await page.getByTestId("auth-email-input").fill(TEST_EMAIL);
    await page.getByTestId("auth-password-input").fill(TEST_PASS);
    await page.getByTestId("auth-submit").click();

    await expect(page).toHaveURL("/ar");
    await expect(page.getByTestId("locale-switch")).toBeVisible();
    await expect(page.getByTestId("book-session-button")).toBeVisible();
  });

  test("signs in and redirects to the home page", async ({ page }) => {
    await page.goto("/ar/login");

    await page.getByTestId("auth-email-input").fill(TEST_EMAIL);
    await page.getByTestId("auth-password-input").fill(TEST_PASS);
    await page.getByTestId("auth-submit").click();

    await expect(page).toHaveURL("/ar");
  });

  test("shows the English heading after switching locale", async ({ page }) => {
    await page.goto("/ar");
    await page.getByTestId("locale-switch").click();
    await expect(page).toHaveURL("/en");
    await expect(page.getByText("Available Days")).toBeVisible();
  });
});
