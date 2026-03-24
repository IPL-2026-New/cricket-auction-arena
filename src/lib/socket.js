// ─── MOCK SOCKET (EventEmitter pattern) ─────────────────────────────────────
// Simulates real-time pub/sub without an actual backend.
// Replace emit/on calls with Socket.IO later.

const listeners = {};

const socket = {
  on(event, cb) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(cb);
    return () => this.off(event, cb);
  },
  off(event, cb) {
    if (!listeners[event]) return;
    listeners[event] = listeners[event].filter((fn) => fn !== cb);
  },
  emit(event, data) {
    // Small delay to simulate network
    setTimeout(() => {
      (listeners[event] || []).forEach((fn) => fn(data));
    }, 80);
  },
};

export default socket;
