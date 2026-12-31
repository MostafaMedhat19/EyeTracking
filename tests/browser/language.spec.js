import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Exercise the real controls without loading a model or using a camera or microphone.
  await page.route('https://**', route => route.request().url().startsWith('https://cdn.jsdelivr.net/')
    ? route.fulfill({ contentType: 'text/javascript', body: 'export const FaceLandmarker = {}, FilesetResolver = {};' })
    : route.abort());
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: async () => { throw new DOMException('Denied', 'NotAllowedError'); } }
    });
    const voices = [{ name: 'English voice', lang: 'en-US' }, { name: 'صوت عربي', lang: 'ar-EG' }];
    window.spoken = [];
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => voices,
        cancel: () => {},
        speak: utterance => window.spoken.push([utterance.text, utterance.lang, utterance.voice?.lang])
      }
    });
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  });
  await page.goto('/');
});

test('the language in Settings changes speech, text and accessible names without reversing gaze', async ({ page }) => {
  await page.evaluate(() => {
    document.querySelector('#permissionScreen').hidden = true;
    document.querySelector('#app').hidden = false;
  });
  const html = page.locator('html');
  const word = page.locator('.carousel-word');
  const language = page.locator('#language');
  await expect(html).toHaveAttribute('lang', 'en');
  await expect(word).toHaveText('YES');
  await language.press('ArrowDown');
  await language.press('Enter');
  await expect(language).toHaveValue('ar-EG');
  await expect(html).toHaveAttribute('dir', 'rtl');
  await expect(html).toHaveAttribute('lang', 'ar');
  await expect(language).toHaveAccessibleName('اللغة');
  await expect(word).toHaveText('نعم');
  await expect(page.locator('#clearMessage')).toHaveAccessibleName('مسح الرسالة');
  await expect(page.locator('#calibrationText')).toHaveText('انظر إلى النقطة');
  const left = page.locator('[data-direction="LEFT"]');
  const right = page.locator('[data-direction="RIGHT"]');
  await expect(left).toHaveAccessibleName('الكلمة السابقة');
  await expect(right).toHaveAccessibleName('الكلمة التالية');
  expect((await left.boundingBox()).x).toBeLessThan((await right.boundingBox()).x);
  await left.press('Tab');
  await expect(right).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(word).toHaveText('لا');
  await page.locator('#quickSelect').press('Enter');
  expect(await page.evaluate(() => window.spoken)).toEqual([['لا', 'ar-EG', 'ar-EG']]);
  await expect(page.locator('#sentence')).toHaveText('لا');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.setViewportSize({ width: 510, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await language.selectOption('en-US');
  await expect(html).toHaveAttribute('dir', 'ltr');
  await expect(right).toHaveAccessibleName('Next word');
  await expect(word).toHaveText('NO');
  await expect(page.locator('#sentence')).toHaveText('لا');
});

test('the saved language applies before requesting camera access and on denial', async ({ page }) => {
  await page.getByRole('button', { name: 'العربية' }).press('Enter', { timeout: 5000 });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.locator('#startTracking').press('Enter');
  await expect(page.locator('#permissionMessage')).toContainText('الكاميرا');
  await expect(page.locator('#startTracking')).toBeFocused();
  await page.getByRole('button', { name: 'English' }).press('Enter');
  await expect(page.locator('#permissionMessage')).toContainText('Camera permission was denied');
});

test('a missing Arabic voice leaves the voice choice to the browser', async ({ page }) => {
  await page.evaluate(() => {
    window.speechSynthesis.getVoices = () => [{ name: 'English voice', lang: 'en-US' }];
    document.querySelector('#permissionScreen').hidden = true;
    document.querySelector('#app').hidden = false;
  });
  await page.locator('#language').selectOption('ar-EG');
  await expect(page.locator('#voiceSelect')).toHaveText('صوت النظام الافتراضي');
  await page.locator('#quickSelect').press('Enter');
  expect(await page.evaluate(() => window.spoken)).toEqual([['نعم', 'ar-EG', undefined]]);
});
