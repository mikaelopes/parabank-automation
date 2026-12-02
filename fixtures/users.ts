export const USERS = {
  valid: {
    username: 'john',
    password: 'demo',
    firstName: 'John',
    lastName: 'Smith',
  },
  // Random per run: ParaBank is a shared public demo, so anyone can register a
  // fixed "invalid" username and silently turn negative tests into logins.
  invalid: {
    username: `nouser_${Date.now().toString(36)}`,
    password: `wrong_${Math.random().toString(36).slice(2, 10)}`,
  },
};

export const TRANSFER = {
  amount: '100',
};

export const BILL_PAY = {
  payee: {
    name: 'Acme Corp',
    address: '123 Main St',
    city: 'Anytown',
    state: 'CA',
    zipCode: '12345',
    phone: '555-0100',
    accountNumber: '99001',
  },
  amount: '50',
};
