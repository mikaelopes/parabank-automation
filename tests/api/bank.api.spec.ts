import { expect, test } from '@playwright/test';
import type { Account, Customer, Transaction } from '../../api/ParaBankApi';
import { ParaBankApi } from '../../api/ParaBankApi';
import { TRANSFER, USERS } from '../../fixtures/users';

// API specs assert directly on responses; there is no page object to hold expect*() helpers.

test.describe('ParaBank REST API', () => {
  let api: ParaBankApi;

  test.beforeEach(({ request }) => {
    api = new ParaBankApi(request);
  });

  test('login returns the customer for valid credentials', async () => {
    const res = await api.login(USERS.valid.username, USERS.valid.password);
    expect(res.status()).toBe(200);

    const customer = (await res.json()) as Customer;
    expect(customer).toMatchObject({
      id: expect.any(Number),
      firstName: USERS.valid.firstName,
      lastName: USERS.valid.lastName,
    });
  });

  test('login is rejected for invalid credentials', async () => {
    const res = await api.login(USERS.invalid.username, USERS.invalid.password);
    expect(res.status()).toBe(400);
    expect(await res.text()).toContain('Invalid username and/or password');
  });

  test('customer accounts follow the expected contract', async () => {
    const { customer, accounts } = await api.customerWithAccounts(
      USERS.valid.username,
      USERS.valid.password,
    );

    expect(accounts.length).toBeGreaterThan(0);
    for (const account of accounts) {
      expect(account).toMatchObject({
        id: expect.any(Number),
        customerId: customer.id,
        type: expect.stringMatching(/^(CHECKING|SAVINGS|LOAN)$/),
        balance: expect.any(Number),
      });
    }
  });

  test('single account lookup matches the account list', async () => {
    const { accounts } = await api.customerWithAccounts(
      USERS.valid.username,
      USERS.valid.password,
    );
    const first = accounts[0];

    const res = await api.account(first.id);
    expect(res.status()).toBe(200);
    expect((await res.json()) as Account).toMatchObject({
      id: first.id,
      type: first.type,
    });
  });

  test('transfer moves money and records matching debit and credit', async () => {
    const { accounts } = await api.customerWithAccounts(
      USERS.valid.username,
      USERS.valid.password,
    );
    test.skip(accounts.length < 2, 'Demo user needs at least two accounts');
    const [from, to] = accounts;
    const amount = Number(TRANSFER.amount);

    const res = await api.transfer(from.id, to.id, amount);
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('Successfully transferred');

    const debits = (await (
      await api.transactions(from.id)
    ).json()) as Transaction[];
    const credits = (await (
      await api.transactions(to.id)
    ).json()) as Transaction[];
    expect(debits.some((t) => t.type === 'Debit' && t.amount === amount)).toBe(
      true,
    );
    expect(
      credits.some((t) => t.type === 'Credit' && t.amount === amount),
    ).toBe(true);
  });

  test('unknown account returns an error status', async () => {
    const res = await api.account(0);
    expect(res.ok()).toBe(false);
  });
});
