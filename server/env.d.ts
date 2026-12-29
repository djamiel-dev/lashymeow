/** contract.ts also describes the payment form, which only exists in the browser */
interface HTMLElement {}

declare namespace Cloudflare {
  interface GlobalProps { mainModule: typeof import('./worker') }
  interface Env {
    ASSETS: Fetcher;
    DESK: DurableObjectNamespace<import('./worker').BookingDesk>;
  }
}
