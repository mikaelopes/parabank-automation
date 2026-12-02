import { expect, type Locator, type Page } from '@playwright/test';

export class ActivityPage {
  readonly page: Page;
  readonly transactionTable: Locator;

  constructor(page: Page) {
    this.page = page;
    this.transactionTable = page.locator('#transactionTable');
  }

  async goto(accountId: number) {
    await this.page.goto(`activity.htm?id=${accountId}`);
  }

  async expectTransactionListed(description: string, amount: string) {
    const row = this.transactionTable
      .locator('tr')
      .filter({ hasText: description })
      .filter({ hasText: amount });
    await expect(row.first()).toBeVisible();
  }
}
