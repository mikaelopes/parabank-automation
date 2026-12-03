import { test } from '@playwright/test';
import { ParaBankApi } from '../api/ParaBankApi';
import { TRANSFER, USERS } from '../fixtures/users';
import { uiLoginDown } from '../health-check';
import { LoginPage } from '../pages/LoginPage';
import { TransferPage } from '../pages/TransferPage';

test.describe('Fund Transfer', () => {
  let transferPage: TransferPage;

  test.beforeEach(async ({ page, request }) => {
    test.skip(!!uiLoginDown(), `ParaBank UI login down: ${uiLoginDown()}`);
    // Transfers need two accounts; the shared demo data doesn't always have them.
    await new ParaBankApi(request).ensureAccounts(
      USERS.valid.username,
      USERS.valid.password,
    );

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(USERS.valid.username, USERS.valid.password);
    await loginPage.expectLoggedIn();

    transferPage = new TransferPage(page);
    await transferPage.goto();
  });

  test('page renders required elements', async () => {
    await transferPage.expectPageLoaded();
  });

  test('successful fund transfer between accounts', async () => {
    await transferPage.transfer(TRANSFER.amount, 0, 1);
    await transferPage.expectTransferSuccess();
  });

  test('success confirmation includes the transferred amount', async () => {
    await transferPage.transfer(TRANSFER.amount, 0, 1);
    await transferPage.expectSuccessContainerContains(TRANSFER.amount);
  });

  test('error shown when amount field is empty', async () => {
    await transferPage.transferButton.click();
    await transferPage.expectAmountError();
  });
});
