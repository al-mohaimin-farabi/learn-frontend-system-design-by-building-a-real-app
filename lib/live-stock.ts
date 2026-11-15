// A pretend warehouse. Every few seconds it sells (and sometimes restocks) products,
// so there is something for the live stock count to show.
// It is one shared object, so every visitor sees the same numbers.

const TICK_MS = 3000;
const RESTOCK_TO = 8;

type Listener = (stock: number) => void;

type Warehouse = {
  stock: Map<string, number>;
  listeners: Map<string, Set<Listener>>;
  timer: ReturnType<typeof setInterval> | undefined;
};

// Kept on globalThis so a code reload in development doesn't create a second warehouse.
const globalForWarehouse = globalThis as { cartwheelWarehouse?: Warehouse };
const warehouse = (globalForWarehouse.cartwheelWarehouse ??= {
  stock: new Map(),
  listeners: new Map(),
  timer: undefined,
});

function tick() {
  for (const [productId, listeners] of warehouse.listeners) {
    const current = warehouse.stock.get(productId) ?? 0;
    // Mostly a sale; when the shelf is empty, a delivery arrives.
    const next =
      current === 0
        ? RESTOCK_TO
        : Math.max(0, current - (Math.random() < 0.7 ? 1 : 0));
    if (next === current) continue;
    warehouse.stock.set(productId, next);
    for (const listener of listeners) listener(next);
  }
}

/** The stock now, starting from `initialStock` the first time a product is asked about. */
export function getLiveStock(productId: string, initialStock: number) {
  if (!warehouse.stock.has(productId))
    warehouse.stock.set(productId, initialStock);
  return warehouse.stock.get(productId) ?? initialStock;
}

/** Calls `listener` whenever this product's stock changes. Returns a function that stops it. */
export function subscribeToStock(
  productId: string,
  initialStock: number,
  listener: Listener,
) {
  getLiveStock(productId, initialStock);
  const listeners = warehouse.listeners.get(productId) ?? new Set<Listener>();
  listeners.add(listener);
  warehouse.listeners.set(productId, listeners);
  // The clock only runs while somebody is watching.
  warehouse.timer ??= setInterval(tick, TICK_MS);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) warehouse.listeners.delete(productId);
    if (warehouse.listeners.size === 0 && warehouse.timer) {
      clearInterval(warehouse.timer);
      warehouse.timer = undefined;
    }
  };
}
