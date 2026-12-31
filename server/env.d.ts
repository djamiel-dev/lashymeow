/** contract.ts also describes the payment form, which only exists in the browser */
interface HTMLElement {}

declare namespace Cloudflare {
  interface GlobalProps { mainModule: typeof import('./worker') }
  interface Env {
    ASSETS: Fetcher;
    DESK: DurableObjectNamespace<import('./worker').BookingDesk>;
    // In .dev.vars on our own computer, and in the settings of Cloudflare online. Never in the repo. See docs/tech.md
    STRIPE_SECRET_KEY?: string;
    STRIPE_PUBLISHABLE_KEY?: string;
    STRIPE_WEBHOOK_SECRET?: string;
    SETMORE_REFRESH_TOKEN?: string;
    /** 'setmore': Emily's real calendar. Anything else: the made-up one. */
    CALENDAR?: string;
  }
}
