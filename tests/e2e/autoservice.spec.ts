import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.join(process.cwd(), "test-results");
const ADMIN_PASSWORD =
  process.env.ADMIN_PASSWORD?.trim() || "kontur-admin-2026";

function ensureScreenshotDir() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

test.describe.serial("Контур Авто E2E", () => {
  let browserChatSessionPrefix = "";

  test("1. Публичный сайт: визуал, изображения, фильтры, анимации и адаптив", async ({
    page,
  }) => {
    ensureScreenshotDir();
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    // Header height <= 80px and no horizontal overflow
    const headerBox = await page.locator("header").first().boundingBox();
    expect(headerBox).not.toBeNull();
    expect(headerBox!.height).toBeLessThanOrEqual(80);

    const desktopOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(desktopOverflow).toBe(false);

    // Zero em-dashes, zero middle dots, and zero visible "админка" text on public homepage
    const bodyText = await page.evaluate(() => document.body.innerText);
    expect(bodyText).not.toContain("\u2014");
    expect(bodyText).not.toContain("\u00b7");
    expect(bodyText.toLowerCase()).not.toContain("админка");

    // Hero video renders without controls and plays valid frames
    const heroVideo = page.getByTestId("hero-video");
    await expect(heroVideo).toBeVisible();
    await expect
      .poll(async () => {
        return heroVideo.evaluate((v: HTMLVideoElement) => ({
          hasControls: v.hasAttribute("controls"),
          readyState: v.readyState,
          videoWidth: v.videoWidth,
        }));
      })
      .toEqual(
        expect.objectContaining({
          hasControls: false,
          videoWidth: expect.any(Number),
        }),
      );
    const videoInfo = await heroVideo.evaluate((v: HTMLVideoElement) => ({
      hasControls: v.hasAttribute("controls"),
      readyState: v.readyState,
      videoWidth: v.videoWidth,
    }));
    expect(videoInfo.hasControls).toBe(false);
    expect(videoInfo.readyState).toBeGreaterThanOrEqual(2);
    expect(videoInfo.videoWidth).toBeGreaterThan(0);

    // Hidden admin link exists in footer without visible "Админка" word
    const hiddenAdminLink = page.getByTestId("hidden-admin-link");
    await expect(hiddenAdminLink).toHaveAttribute("href", "/admin");

    // Scroll-scrubbed Remotion/FFmpeg showcase section + video mode toggle
    const driveShowcase = page.getByTestId("drive-showcase");
    await driveShowcase.scrollIntoViewIfNeeded();
    await expect(driveShowcase).toBeVisible();
    const driveCanvas = page.getByTestId("drive-canvas");
    await expect(driveCanvas).toBeVisible();
    await expect
      .poll(async () =>
        driveCanvas.evaluate(
          (c: HTMLCanvasElement) => c.width > 0 && c.height > 0,
        ),
      )
      .toBe(true);

    const driveModeToggle = page.getByTestId("drive-video-mode-toggle");
    await driveModeToggle.click();
    const driveVideo = page.getByTestId("drive-video-player");
    await expect(driveVideo).toBeVisible();
    await expect
      .poll(async () =>
        driveVideo.evaluate(
          (v: HTMLVideoElement) => v.readyState >= 2 && v.videoWidth > 0,
        ),
      )
      .toBe(true);

    await driveModeToggle.click();
    await expect(driveCanvas).toBeVisible();

    // Fixed Gift Widget + Mini-Game (10s speed ramp, 5-15% discount on crash)
    const giftTrigger = page.getByTestId("gift-game-trigger");
    await expect(giftTrigger).toBeVisible();
    await giftTrigger.click();
    const giftModal = page.getByTestId("gift-game-modal");
    await expect(giftModal).toBeVisible();

    await page.getByTestId("game-start-btn").click();
    const gameCanvas = page.getByTestId("gift-game-canvas");
    await expect(gameCanvas).toBeVisible();
    await expect
      .poll(async () =>
        gameCanvas.evaluate(
          (c: HTMLCanvasElement) => c.width > 0 && c.height > 0,
        ),
      )
      .toBe(true);

    const gameOverPanel = page.getByTestId("game-over-panel");
    await expect(gameOverPanel).toBeVisible({ timeout: 8000 });
    await expect(page.getByTestId("game-discount-badge")).toHaveText(
      /Скидка (5|10|15)%/,
    );
    await expect(gameOverPanel).toContainText(/KONTUR(5|10|15)/);

    await page.getByTestId("game-apply-discount").click();
    await expect(giftModal).toBeHidden();
    await expect(page.locator("#booking-comment")).toHaveValue(
      /KONTUR(5|10|15)/,
    );

    // Service category filter tabs
    const allCardsCount = await page.locator("#services article").count();
    expect(allCardsCount).toBeGreaterThanOrEqual(6);

    await page.getByRole("tab", { name: "Диагностика" }).click();
    const diagCardsCount = await page.locator("#services article").count();
    expect(diagCardsCount).toBeGreaterThan(0);
    expect(diagCardsCount).toBeLessThan(allCardsCount);

    await page.getByRole("tab", { name: "Все" }).click();
    await expect(page.locator("#services article")).toHaveCount(allCardsCount);

    // Interactive Calculator: switch brand, add work, prefill booking form
    const calcTotal = page.getByTestId("calc-total-price");
    const initialCalcText = await calcTotal.innerText();
    await page.getByTestId("calc-brand-Porsche").click();
    await expect(calcTotal).not.toHaveText(initialCalcText);
    await page.getByTestId("calc-op-brakes").click();
    await expect(page.getByTestId("calc-estimate-card")).toContainText(
      "Комплексная скидка 7%",
    );
    await page.getByTestId("calc-prefill-booking").click();
    await expect(page.locator("#booking-car")).toHaveValue(/Porsche/);

    // Interactive 42-point Inspection tabs
    await page.getByTestId("inspection-tab-transmission").click();
    await expect(page.getByTestId("inspection-panel")).toContainText(
      "Коррекции времени наполнения пакетов АКПП",
    );

    // Scroll to GSAP process section, verify all lazy images load cleanly
    await page.locator("#process").scrollIntoViewIfNeeded();
    await expect(page.locator(".process-step-card")).toHaveCount(4);
    await expect
      .poll(async () => {
        const states = await page.evaluate(() =>
          Array.from(document.querySelectorAll("img")).map((img) => ({
            complete: img.complete,
            naturalWidth: img.naturalWidth,
          })),
        );
        return (
          states.length >= 2 &&
          states.every((s) => s.complete && s.naturalWidth > 0)
        );
      })
      .toBe(true);

    await page.locator("#about").scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);

    // Interactive FAQ accordion
    const faqTriggers = page.getByTestId("faq-trigger");
    expect(await faqTriggers.count()).toBeGreaterThanOrEqual(3);
    await faqTriggers.nth(1).click();
    await expect(page.getByTestId("faq-answer").first()).toBeVisible();

    await page.locator("#booking").scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);

    // Ensure every section heading is revealed cleanly in viewport and about stat preserves spaces
    const sectionHeadings = page.locator("main h2");
    const headingCount = await sectionHeadings.count();
    expect(headingCount).toBeGreaterThanOrEqual(7);
    for (let i = 0; i < headingCount; i++) {
      const heading = sectionHeadings.nth(i);
      await heading.scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
      await expect(heading).toBeVisible();
      await expect
        .poll(async () =>
          heading.evaluate((el) =>
            Array.from(el.querySelectorAll("span")).every(
              (s) => getComputedStyle(s).opacity === "1",
            ),
          ),
        )
        .toBe(true);
    }

    await expect(page.locator("#about")).toContainText("24 мес");

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "verify-desktop-home.png"),
      fullPage: true,
    });

    // Mobile layout check (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);
    const mobileOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(mobileOverflow).toBe(false);
    await expect(page.getByLabel("Открыть меню")).toBeVisible();

    const giftBox = await page.getByTestId("gift-game-trigger").boundingBox();
    const assistantBox = await page.getByTestId("assistant-toggle").boundingBox();
    expect(giftBox).not.toBeNull();
    expect(assistantBox).not.toBeNull();
    if (giftBox && assistantBox) {
      expect(giftBox.x + giftBox.width).toBeLessThan(assistantBox.x);
    }

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "verify-mobile-home.png"),
      fullPage: false,
    });

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("2. Отправка заявки на запись в бокс сохраняется в Neon", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await page.locator("#booking-name").fill("Тест Клиент E2E");
    await page.locator("#booking-phone").fill("+7 (999) 555-44-33");
    await page.locator("#booking-car").fill("Porsche Cayenne E2E");
    await page.locator("#booking-comment").fill("Тестовая запись Playwright");

    const responsePromise = page.waitForResponse(
      (res) =>
        res.url().includes("/api/requests") && res.request().method() === "POST",
    );

    await page
      .locator("#booking")
      .getByRole("button", { name: "Записаться в сервис" })
      .click();

    const response = await responsePromise;
    expect(response.status()).toBe(201);
    await expect(
      page.getByRole("heading", { name: "Заявка принята в обработку" }),
    ).toBeVisible();
  });

  test("3. Фиксированный AI-ассистент: БД ответ, AI fallback + автосохранение в Neon, повтор из БД, правка и удаление сообщений", async ({
    page,
  }) => {
    ensureScreenshotDir();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const toggleBtn = page.getByTestId("assistant-toggle");
    await expect(toggleBtn).toBeVisible();

    // Verify fixed bottom-right positioning
    const pos = await toggleBtn.evaluate((el) => {
      const parent = el.closest(".fixed");
      const style = parent ? window.getComputedStyle(parent) : null;
      const rect = el.getBoundingClientRect();
      return {
        position: style?.position,
        rightEdge: rect.right,
        bottomEdge: rect.bottom,
        viewportW: window.innerWidth,
        viewportH: window.innerHeight,
      };
    });
    expect(pos.position).toBe("fixed");
    expect(pos.rightEdge).toBeGreaterThan(pos.viewportW * 0.7);
    expect(pos.bottomEdge).toBeGreaterThan(pos.viewportH * 0.7);

    await toggleBtn.click();
    await expect(page.getByTestId("assistant-panel")).toBeVisible();

    // Record session prefix from localStorage for cleanup in Admin test
    const sid = await page.evaluate(() =>
      window.localStorage.getItem("kontur_chat_session"),
    );
    expect(sid).toBeTruthy();
    browserChatSessionPrefix = sid!.slice(0, 14);

    // 3A. Known DB question -> "База сервиса"
    const input = page.getByTestId("assistant-input");
    const sendBtn = page.getByTestId("assistant-send");

    await input.fill("Сколько стоит плановое ТО и замена масла?");
    await sendBtn.click();

    const assistantMessages = page.getByTestId("chat-message-assistant");
    await expect(assistantMessages).toHaveCount(1);
    await expect(
      assistantMessages.nth(0).getByTestId("message-source-badge"),
    ).toHaveText("База сервиса");
    await expect(assistantMessages.nth(0)).toContainText("6 500");

    // 3B. New unique question -> Live Gemini/Groq AI -> saved to Neon
    const uniqueAiQuestion =
      "Выполняете ли вы адаптацию пневмоподвески Porsche Panamera 971 после замены компрессора?";
    await input.fill(uniqueAiQuestion);
    await sendBtn.click();

    await expect(assistantMessages).toHaveCount(2, { timeout: 35_000 });
    const aiBadge = assistantMessages
      .nth(1)
      .getByTestId("message-source-badge");
    await expect(aiBadge).toHaveText("AI-мастер");
    const aiReplyText = await assistantMessages.nth(1).innerText();
    expect(aiReplyText.length).toBeGreaterThan(30);
    expect(aiReplyText).not.toContain("\u2014");

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "verify-assistant-chat.png"),
      fullPage: false,
    });

    // 3C. Repeat exact same question -> now answered directly from Neon DB ("База сервиса")
    await input.fill(uniqueAiQuestion);
    await sendBtn.click();

    await expect(assistantMessages).toHaveCount(3);
    await expect(
      assistantMessages.nth(2).getByTestId("message-source-badge"),
    ).toHaveText("База сервиса");

    // 3D. Edit first user message + verify persistence after reload
    const userMessages = page.getByTestId("chat-message-user");
    await expect(userMessages).toHaveCount(3);

    await userMessages.nth(0).getByTestId("message-edit-btn").click();
    await userMessages
      .nth(0)
      .getByTestId("message-edit-input")
      .fill("Отредактированный вопрос Playwright E2E");
    await userMessages.nth(0).getByTestId("message-edit-save").click();

    await expect(userMessages.nth(0)).toContainText(
      "Отредактированный вопрос Playwright E2E",
    );
    await expect(userMessages.nth(0)).toContainText("(изменено)");

    await page.reload();
    await page.getByTestId("assistant-toggle").click();
    await expect(page.getByTestId("chat-message-user").nth(0)).toContainText(
      "Отредактированный вопрос Playwright E2E",
    );
    await expect(page.getByTestId("chat-message-user").nth(0)).toContainText(
      "(изменено)",
    );

    // 3E. Delete first user message + verify persistence after reload
    await page
      .getByTestId("chat-message-user")
      .nth(0)
      .getByTestId("message-delete-btn")
      .click();
    await expect(page.getByTestId("chat-message-user")).toHaveCount(2);

    await page.reload();
    await page.getByTestId("assistant-toggle").click();
    await expect(page.getByTestId("chat-message-user")).toHaveCount(2);
    await expect(page.getByTestId("assistant-panel")).not.toContainText(
      "Отредактированный вопрос Playwright E2E",
    );
  });

  test("4. Админ-панель (/admin): вход, редактирование контента, база Q&A, модерация сообщений и очистка", async ({
    page,
  }) => {
    ensureScreenshotDir();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/admin");

    // Wrong password rejection
    await page.getByTestId("admin-password-input").fill("wrong-password-123");
    await page.getByTestId("admin-login-btn").click();
    await expect(
      page.getByText("Неверный пароль администратора"),
    ).toBeVisible();

    // Valid login
    await page.getByTestId("admin-password-input").fill(ADMIN_PASSWORD);
    await page.getByTestId("admin-login-btn").click();
    await expect(page.getByTestId("admin-tab-content")).toBeVisible();

    // Edit Hero headline -> check on "/" -> restore original
    const headlineInput = page.getByTestId("admin-hero-headline");
    const originalHeadline = await headlineInput.inputValue();
    await headlineInput.fill("Контур Авто: тестовый заголовок E2E");
    await page.getByTestId("admin-save-content").click();
    await expect(page.getByTestId("admin-content-saved")).toBeVisible();

    await page.goto("/");
    await expect(page.locator("h1")).toHaveText(
      "Контур Авто: тестовый заголовок E2E",
    );

    await page.goto("/admin");
    await page.getByTestId("admin-hero-headline").fill(originalHeadline);
    await page.getByTestId("admin-save-content").click();
    await expect(page.getByTestId("admin-content-saved")).toBeVisible();

    // Q&A Tab: check AI entry was saved + add custom admin Q&A + test via /api/chat + clean up
    await page.getByTestId("admin-tab-qa").click();
    const aiPanameraRow = page
      .getByTestId("admin-qa-row")
      .filter({ hasText: "Porsche Panamera 971" })
      .first();
    await expect(aiPanameraRow).toBeVisible();
    await expect(aiPanameraRow).toContainText("AI");

    const customQuestion =
      "Сколько стоит мойка пакета радиаторов со снятием бампера?";
    const customAnswer =
      "Мойка пакета радиаторов со снятием бампера стоит 9 500 ₽ и занимает 4 часа.";

    await page.getByTestId("admin-qa-question").fill(customQuestion);
    await page.getByTestId("admin-qa-answer").fill(customAnswer);
    await page.getByTestId("admin-qa-submit").click();

    const customQaRow = page
      .getByTestId("admin-qa-row")
      .filter({ hasText: customQuestion })
      .first();
    await expect(customQaRow).toBeVisible();

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "verify-admin-qa.png"),
      fullPage: false,
    });

    // Confirm assistant immediately serves the new admin Q&A entry from DB
    const apiSessionId = `e2e_api_${Date.now()}`;
    const chatApiRes = await page.request.post("/api/chat", {
      data: {
        sessionId: apiSessionId,
        message: customQuestion,
      },
    });
    expect(chatApiRes.ok()).toBe(true);
    const chatApiData = (await chatApiRes.json()) as {
      matchedFromDb: boolean;
      assistantMessage: { content: string; source: string };
    };
    expect(chatApiData.matchedFromDb).toBe(true);
    expect(chatApiData.assistantMessage.source).toBe("db");
    expect(chatApiData.assistantMessage.content).toContain("9 500");

    // Delete both test Q&A rows via Admin UI
    await customQaRow.getByLabel("Удалить запись Q&A").click();
    await expect(
      page.getByTestId("admin-qa-row").filter({ hasText: customQuestion }),
    ).toHaveCount(0);

    await aiPanameraRow.getByLabel("Удалить запись Q&A").click();
    await expect(
      page.getByTestId("admin-qa-row").filter({ hasText: "Porsche Panamera 971" }),
    ).toHaveCount(0);

    // Reload /admin to verify fresh messages list in MessagesTab
    await page.reload();
    await page.getByTestId("admin-tab-messages").click();

    const apiMsgRow = page
      .getByTestId("admin-message-row")
      .filter({ hasText: apiSessionId.slice(0, 14) })
      .first();
    await expect(apiMsgRow).toBeVisible();

    // Edit a message in Admin UI
    await apiMsgRow.getByLabel("Редактировать сообщение").click();
    await apiMsgRow
      .getByTestId("admin-message-edit-input")
      .fill("Отредактировано админом E2E");
    await apiMsgRow.getByTestId("admin-message-edit-save").click();
    await expect(
      page
        .getByTestId("admin-message-row")
        .filter({ hasText: "Отредактировано админом E2E" }),
    ).toContainText("(изменено)");

    // Delete all test chat messages (including any leftover e2e_api_ / Test 3 sessions)
    const sessionPrefixes = [
      browserChatSessionPrefix,
      "e2e_api_",
      "Porsche Panamera 971",
    ].filter(Boolean);

    for (const prefix of sessionPrefixes) {
      while (
        (await page
          .getByTestId("admin-message-row")
          .filter({ hasText: prefix })
          .count()) > 0
      ) {
        await page
          .getByTestId("admin-message-row")
          .filter({ hasText: prefix })
          .first()
          .getByLabel("Удалить сообщение")
          .click();
        await page.waitForTimeout(150);
      }
    }

    // Switch to Booking Requests sub-tab, verify & delete all test requests
    await page.getByRole("button", { name: /Заявки на запись/ }).click();
    const testRequestRow = page
      .getByTestId("admin-request-row")
      .filter({ hasText: "Тест Клиент E2E" })
      .first();
    await expect(testRequestRow).toBeVisible();

    await testRequestRow.getByLabel("Статус заявки").selectOption("confirmed");

    while (
      (await page
        .getByTestId("admin-request-row")
        .filter({ hasText: "Тест Клиент E2E" })
        .count()) > 0
    ) {
      await page
        .getByTestId("admin-request-row")
        .filter({ hasText: "Тест Клиент E2E" })
        .first()
        .getByLabel("Удалить заявку")
        .click();
      await page.waitForTimeout(150);
    }
    await expect(page.getByText("Тест Клиент E2E")).toHaveCount(0);
  });
});
