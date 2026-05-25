const baseURL = typeof globalThis !== 'undefined' && 'process' in globalThis
  ? (globalThis as any).process.env.BASE_URL || 'https://account-dev.syndewos.com'
  : 'https://account-dev.syndewos.com';

export const testConfig = {
  baseURL,
  timeout: 30000,
  navigationTimeout: 30000,
};

export const testUsers = {
    email: 'j.shalom@apatatech.com',
    password: 'AD38iS334ZDRX^xmA',
};
