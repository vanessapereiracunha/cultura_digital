import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';

expect.extend(matchers);

Object.assign(import.meta.env, {
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL ?? 'http://localhost:54321',
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'test-anon-key',
});

afterEach(() => {
  cleanup();
});
