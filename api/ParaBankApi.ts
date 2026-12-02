import type { APIRequestContext, APIResponse } from '@playwright/test';

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
}

export interface Account {
  id: number;
  customerId: number;
  type: 'CHECKING' | 'SAVINGS' | 'LOAN';
  balance: number;
}

export interface Transaction {
  id: number;
  accountId: number;
  type: 'Credit' | 'Debit';
  amount: number;
  description: string;
}

/**
 * Thin client for the ParaBank REST API (services/bank).
 * Returns raw responses so specs can assert on status codes as well as bodies.
 */
export class ParaBankApi {
  constructor(private readonly request: APIRequestContext) {}

  private get(path: string): Promise<APIResponse> {
    return this.request.get(`services/bank/${path}`, {
      headers: { Accept: 'application/json' },
    });
  }

  login(username: string, password: string) {
    return this.get(
      `login/${encodeURIComponent(username)}/${encodeURIComponent(password)}`,
    );
  }

  accounts(customerId: number) {
    return this.get(`customers/${customerId}/accounts`);
  }

  account(accountId: number) {
    return this.get(`accounts/${accountId}`);
  }

  transactions(accountId: number) {
    return this.get(`accounts/${accountId}/transactions`);
  }

  transfer(fromAccountId: number, toAccountId: number, amount: number) {
    return this.request.post('services/bank/transfer', {
      params: { fromAccountId, toAccountId, amount },
      headers: { Accept: 'application/json' },
    });
  }

  createAccount(
    customerId: number,
    type: 'CHECKING' | 'SAVINGS',
    fromAccountId: number,
  ) {
    return this.request.post('services/bank/createAccount', {
      params: {
        customerId,
        newAccountType: type === 'CHECKING' ? 0 : 1,
        fromAccountId,
      },
      headers: { Accept: 'application/json' },
    });
  }

  /**
   * ParaBank is a shared public demo and its data gets reset, so the demo user
   * sometimes has a single account. Opens extra accounts until there are `count`.
   */
  async ensureAccounts(username: string, password: string, count = 2) {
    let { customer, accounts } = await this.customerWithAccounts(
      username,
      password,
    );
    while (accounts.length < count) {
      const res = await this.createAccount(
        customer.id,
        'SAVINGS',
        accounts[0].id,
      );
      if (!res.ok())
        throw new Error(
          `createAccount failed: ${res.status()} ${await res.text()}`,
        );
      ({ customer, accounts } = await this.customerWithAccounts(
        username,
        password,
      ));
    }
    return { customer, accounts };
  }

  /** Logs in and returns the customer plus their accounts — handy for setting up UI tests. */
  async customerWithAccounts(username: string, password: string) {
    const customer = (await (
      await this.login(username, password)
    ).json()) as Customer;
    const accounts = (await (
      await this.accounts(customer.id)
    ).json()) as Account[];
    return { customer, accounts };
  }
}
