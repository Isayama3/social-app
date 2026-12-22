import {defineConfig} from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    env: {
      JWT_SECRET: 'test-only-jwt-secret',
      PASSWORD_SALT: 'test-only-salt',
    },
  },
});
