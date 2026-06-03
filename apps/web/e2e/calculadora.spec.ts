import { expect, test } from "@playwright/test";

test("SCN-001..008 main calculator flow and visual evidence", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByText("Alexandria UFSC")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Simulador de Notas" })).toBeVisible();
  await expect(page.getByText("Criterios UFSC")).toBeVisible();
  await expect(page.getByRole("link", { name: "Grade Curricular" })).toBeVisible();

  await page.getByRole("button", { name: "Calcular Resultado" }).click();
  await expect(page.getByText(/Voce precisa tirar/)).toContainText("5,8");

  await page.getByLabel("Frequencia (%)").fill("60");
  await page.getByRole("button", { name: "Calcular Resultado" }).click();
  await expect(page.getByRole("heading", { name: "Frequencia insuficiente" })).toBeVisible();

  await page.getByLabel("Frequencia (%)").fill("80");
  await page.getByLabel("Nota P1").fill("5");
  await page.getByLabel("Nota P2").fill("4");
  await page.getByRole("button", { name: "Calcular Resultado" }).click();
  await expect(page.getByText(/direito potencial a REC/)).toBeVisible();

  await page.getByLabel("Nota da REC").fill("8");
  await page.getByRole("button", { name: "Calcular Resultado" }).click();
  await expect(page.getByText(/Media final apos REC/)).toBeVisible();

  await page.getByLabel("Nota P1").fill("5.75");
  await page.getByLabel("Nota P2").fill("");
  await page.getByRole("button", { name: "Calcular Resultado" }).click();
  await expect(page.getByText("Media 5,75 pode arredondar para 6,0 pela regra pratica da UFSC.")).toBeVisible();

  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeVisible();

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({ path: "../../output/playwright/calculadora-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 900 });
  await expect(page.getByRole("link", { name: "Perfil" })).toBeVisible();
  await page.screenshot({ path: "../../output/playwright/calculadora-mobile.png", fullPage: true });
});
