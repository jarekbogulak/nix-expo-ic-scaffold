import { by, device, element, expect, waitFor } from 'detox';

// Basic Detox test placeholder
describe('App', () => {
  it('launches and shows greet text', async () => {
    await device.launchApp({ delete: true });
    await expect(element(by.id('app-root'))).toBeVisible();
    // Wait for greet result to render; increase timeout as needed
    await waitFor(element(by.id('greet-text')))
      .toBeVisible()
      .withTimeout(15000);
  });
});
