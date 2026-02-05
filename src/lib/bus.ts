// Ultra-simple cross-tab sync using BroadcastChannel + storage events.
// This is MVP-only. We'll swap to realtime backend next.

export const channelName = (code: string) => `officefeud:${code}`;

export function makeBus(code: string) {
  const bc = new BroadcastChannel(channelName(code));
  return {
    post(type: string, payload?: any) {
      bc.postMessage({ type, payload, ts: Date.now() });
    },
    on(handler: (msg: any) => void) {
      bc.addEventListener("message", (ev) => handler(ev.data));
      return () => bc.close();
    },
  };
}
