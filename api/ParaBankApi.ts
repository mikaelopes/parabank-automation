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
