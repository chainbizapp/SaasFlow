import { test, expect } from '@playwright/test';

test.describe('Task Review & Approval (User Story 3)', () => {
    test('should prevent staff from moving Review -> Done', async ({ page }) => {
        // Mock Staff Login
        // await loginAsStaff(page);

        // Setup state: Task in Review

        // Attempt Drag Review -> Done
        // Expect Error or Revert
    });

    test('should allow manager to move Review -> Done', async ({ page }) => {
        // Mock Manager Login
        // await loginAsManager(page);

        // Setup state: Task in Review

        // Attempt Drag Review -> Done
        // Expect Success
    });
});
