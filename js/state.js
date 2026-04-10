/** Lightweight UI state (expand in later phases). */
const listeners = new Set();

const state = {
  theme: "dark",
  loading: false,
  error: null,
};

export function getState() {
  return { ...state };
}

export function setState(partial) {
  Object.assign(state, partial);
  listeners.forEach((fn) => fn(getState()));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
