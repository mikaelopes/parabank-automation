import { test } from '@playwright/test';
import { ParaBankApi } from '../api/ParaBankApi';
import { TRANSFER, USERS } from '../fixtures/users';
import { uiLoginDown } from '../health-check';
import { ActivityPage } from '../pages/ActivityPage';
import { LoginPage } from '../pages/LoginPage';

// Hybrid test: create state through the API (fast, no UI clicks), then verify it in the UI.
test.describe('Transfer made via API shows in account activity', () => {
  test('debit appears on the source account activity page', async ({
    page,
    request,
  }) => {
    test.skip(!!uiLoginDown(), `ParaBank UI login down: ${uiLoginDown()}`);
    const api = new ParaBankApi(request);
    const { accounts } = await api.ensureAccounts(
      USERS.valid.username,
      USERS.valid.password,
    );
    const [from, to] = accounts;

    await api.transfer(from.id, to.id, Number(TRANSFER.amount));

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(USERS.valid.username, USERS.valid.password);
    await loginPage.expectLoggedIn();

    const activity = new ActivityPage(page);
    await activity.goto(from.id);
    await activity.expectTransactionListed(
      'Funds Transfer Sent',
      TRANSFER.amount,
    );
  });
});
