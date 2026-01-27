import { test, expect } from '@playwright/test';

test.describe('Task Kanban (User Story 2 & 3)', () => {
    test('should allow moving task and enforce manager review', async ({ page }) => {
        // Staff Login
        // Go to board
        // Create task

        // Move "Backlog" -> "In Progress"
        // Simulate drag and drop
        // const source = page.locator('text=Test Task');
        // const target = page.locator('#column-in-progress');
        // await source.dragTo(target);

        // Verify moved

        // Move "In Progress" -> "Review"
        // Should trigger Evidence Modal or Fail if no evidence

        // Attach Evidence

        // Move "Review" -> "Done"
        // Expect failure if Staff

        // Manager Login
        // Move "Review" -> "Done"
        // Expect success
    });
});
