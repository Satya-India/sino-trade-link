/// <reference types="astro/client" />

declare const __SITEMAP_LASTMOD__: Record<string, string | undefined> | undefined;

type D1Database = any;

type ENV = {
  DB: D1Database;
};

type Runtime = {
  env: ENV;
  waitUntil: (promise: Promise<any>) => void;
  passThroughOnException: () => void;
};

declare namespace App {
  interface Locals {
    cfContext?: {
      waitUntil: (promise: Promise<any>) => void;
      passThroughOnException: () => void;
    };
    runtime?: Runtime;
  }
}
