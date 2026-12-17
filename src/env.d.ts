/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ContactDatabaseStatement {
  bind(...values: Array<string | number | null>): ContactDatabaseStatement;
  run(): Promise<{ success: boolean; error?: string }>;
}

interface ContactDatabase {
  prepare(query: string): ContactDatabaseStatement;
}

declare module 'cloudflare:workers' {
  export const env: {
    CONTACT_DB: ContactDatabase;
    [key: string]: unknown;
  };
}

declare namespace App {
  interface Locals extends import('@astrojs/cloudflare').Runtime {}
}
