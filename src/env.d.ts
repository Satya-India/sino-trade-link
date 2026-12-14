/// <reference types="astro/client" />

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

interface Window {
  __stlSetWhatsAppTrackingConsent?: (granted: boolean | null) => void;
  __stlTrackWhatsAppAction?: (opts: {
    ctaSource: string;
    url: string;
    element?: Element | null;
  }) => { tracked: boolean; referenceId: string | null; updatedUrl: string };
}
