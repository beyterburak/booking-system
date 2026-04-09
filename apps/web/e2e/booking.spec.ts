import { APIRequestContext, expect, Page, test } from "@playwright/test";

async function registerAndLogin(page: Page) {
  const email = `booking-${Date.now()}@test.com`;

  await page.goto("/ar/login");
  await page.getByTestId("auth-toggle-mode").click();
  await page.getByTestId("auth-name-input").fill("Booking User");
  await page.getByTestId("auth-email-input").fill(email);
  await page.getByTestId("auth-password-input").fill("123456");
  await page.getByTestId("auth-submit").click();
  await expect(page).toHaveURL("/ar");
}

function nthUpcomingWeekdayDate(offset = 1) {
  const date = new Date();
  let remaining = offset;

  while (remaining > 0) {
    date.setDate(date.getDate() + 1);
    if (![0, 6].includes(date.getDay())) {
      remaining -= 1;
    }
  }

  date.setHours(0, 0, 0, 0);
  return date;
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

async function findDateWithAvailability(
  request: APIRequestContext,
  startOffset: number,
) {
  for (let offset = startOffset; offset < startOffset + 20; offset += 1) {
    const candidate = nthUpcomingWeekdayDate(offset);
    const dateKey = formatDateKey(candidate);
    const response = await request.get(
      `http://localhost:4000/bookings/available?date=${dateKey}&timezone=UTC`,
    );

    if (!response.ok()) {
      continue;
    }

    const body = (await response.json()) as Array<{ available: boolean }>;
    if (body.some((slot) => slot.available)) {
      return candidate;
    }
  }

  throw new Error("No available booking date found for tests");
}

async function openDateInCalendar(page: Page, date: Date) {
  const today = new Date();
  const monthDifference =
    (date.getFullYear() - today.getFullYear()) * 12 +
    (date.getMonth() - today.getMonth());

  for (let step = 0; step < monthDifference; step += 1) {
    await page.getByTestId("calendar-next-month").click();
  }

  await page.getByTestId(`calendar-day-${formatDateKey(date)}`).click();
}

function firstEnabledSlot(page: Page) {
  return page.locator('[data-testid^="slot-"]:not([disabled])');
}

test.describe("Booking flow", () => {
  test.beforeEach(async ({ page }) => {
    await registerAndLogin(page);
  });

  test("calendar, slot, confirmation, and success flow works", async ({
    page,
    request,
  }) => {
    const bookingDate = await findDateWithAvailability(request, 1);

    await openDateInCalendar(page, bookingDate);
    await expect(page.getByTestId("book-session-button")).toBeVisible();
    await expect(firstEnabledSlot(page).first()).toBeVisible();

    await firstEnabledSlot(page).first().click();
    await page.getByTestId("book-session-button").click();

    await expect(page.getByTestId("confirm-booking-button")).toBeVisible();
    await expect(page.getByTestId("booking-duration-value")).toBeVisible();

    await page.getByTestId("confirm-booking-button").click();
    await expect(page.getByTestId("new-booking-button")).toBeVisible();
  });

  test("returns to slot selection when the modal is cancelled", async ({
    page,
    request,
  }) => {
    const bookingDate = await findDateWithAvailability(request, 2);

    await openDateInCalendar(page, bookingDate);
    await expect(firstEnabledSlot(page).first()).toBeVisible();
    await firstEnabledSlot(page).first().click();
    await page.getByTestId("book-session-button").click();

    await expect(page.getByTestId("confirm-booking-button")).toBeVisible();
    await page.getByTestId("cancel-booking-button").click();

    await expect(page.getByTestId("confirm-booking-button")).not.toBeVisible();
    await expect(page.getByTestId("book-session-button")).toBeVisible();
  });

  test("resets the widget after choosing book another session", async ({
    page,
    request,
  }) => {
    const bookingDate = await findDateWithAvailability(request, 3);

    await openDateInCalendar(page, bookingDate);
    await expect(firstEnabledSlot(page).first()).toBeVisible();
    await firstEnabledSlot(page).first().click();
    await page.getByTestId("book-session-button").click();
    await page.getByTestId("confirm-booking-button").click();

    await expect(page.getByTestId("new-booking-button")).toBeVisible();
    await page.getByTestId("new-booking-button").click();

    await expect(page.getByTestId("book-session-button")).toBeVisible();
    await expect(page.getByTestId("new-booking-button")).not.toBeVisible();
  });

  test("updates live when a slot is taken by another user", async ({
    page,
    request,
  }) => {
    const bookingDate = await findDateWithAvailability(request, 4);
    const formattedDate = formatDateKey(bookingDate);

    await openDateInCalendar(page, bookingDate);
    await expect(firstEnabledSlot(page).first()).toBeVisible();

    const slotButton = firstEnabledSlot(page).first();
    const slotTestId = await slotButton.getAttribute("data-testid");

    expect(slotTestId).not.toBeNull();

    const selectedTimeSlot = slotTestId!.replace("slot-", "");
    await slotButton.click();

    const registerResponse = await request.post(
      "http://localhost:4000/auth/register",
      {
        data: {
          name: "Realtime User",
          email: `realtime-${Date.now()}@test.com`,
          password: "123456",
        },
      },
    );

    expect(registerResponse.ok()).toBeTruthy();

    const registerBody = (await registerResponse.json()) as {
      access_token: string;
    };

    const bookingResponse = await request.post("http://localhost:4000/bookings", {
      data: {
        date: formattedDate,
        timeSlot: selectedTimeSlot,
      },
      headers: {
        Authorization: `Bearer ${registerBody.access_token}`,
      },
    });

    expect(bookingResponse.ok()).toBeTruthy();

    await expect(page.getByTestId("slot-notice")).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByTestId(`slot-${selectedTimeSlot}`)).toBeDisabled({
      timeout: 10_000,
    });
  });
});

test.describe("Profile page", () => {
  test.beforeEach(async ({ page }) => {
    await registerAndLogin(page);
  });

  test("shows user information and statistics on the profile page", async ({
    page,
  }) => {
    await page.goto("/ar/profile");

    await expect(page).toHaveURL("/ar/profile");
    await expect(page.getByTestId("logout-button")).toBeVisible();
    await expect(page.locator("text=/\\d+/").first()).toBeVisible();
  });

  test("signs out and redirects to the login page", async ({ page }) => {
    await page.goto("/ar/profile");
    await page.getByTestId("logout-button").click();
    await expect(page).toHaveURL("/ar/login");
  });
});
