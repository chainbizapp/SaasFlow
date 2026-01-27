import { test, expect } from '@playwright/test';

test.describe('Task Creation (User Story 1)', () => {
    test.beforeEach(async ({ page }) => {
        // Mock Login or actual login if possible. For now, assuming explicit login flow or mock.
        // Navigate to tasks
        // page.goto('/tasks'); 
        // Need to be logged in. Assuming /tasks redirects to login if not.
    });

    test('should allow creating a task with required fields', async ({ page }) => {
        // Mock API responses if we aren't running against real backend yet?
        // But "Independent Test" usually implies testing integration or UI against API.
        // Assuming backend is running locally.

        await page.goto('http://localhost:4200/auth/login');
        await page.fill('input[formControlName="email"]', 'jdoe@example.com');
        await page.fill('input[formControlName="password"]', 'password');
        await page.click('button[type="submit"]');
        await page.waitForURL('**/app/dashboard');

        await page.goto('http://localhost:4200/app/tasks');

        // Wait for board to load
        await expect(page.locator('text=Backlog')).toBeVisible();

        // Open Modal
        await page.click('button#new-task-btn');

        // Fill Form
        await page.fill('input#objective', 'Test Task Objective');
        await page.fill('textarea#utils-dod', 'Test DoD');
        await page.selectOption('select#evidence-type', 'Link'); // Using select
        await page.selectOption('select#size', 'S');

        // Submit
        await page.click('button#save-task-btn');

        // Verify
        await expect(page.locator('text=Test Task Objective')).toBeVisible();
        await expect(page.locator('text=S')).toBeVisible();
    });
});
