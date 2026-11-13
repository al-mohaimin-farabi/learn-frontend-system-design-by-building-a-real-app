export type InventoryRow = {
  id: number;
  name: string;
  sku: string;
  stock: number;
  price: number;
};

export const INVENTORY_SIZE = 10_000;

const ADJECTIVES = ["Canvas", "Ceramic", "Wool", "Steel", "Linen", "Oak"];
const THINGS = ["Tote", "Mug", "Beanie", "Bottle", "Lamp", "Notebook", "Plant"];

// A seller with 10,000 products. The numbers are made up from the row number,
// so every visit shows the same table without needing a database.
export function buildInventory(): InventoryRow[] {
  return Array.from({ length: INVENTORY_SIZE }, (_, index) => ({
    id: index + 1,
    name: `${ADJECTIVES[index % ADJECTIVES.length]} ${THINGS[index % THINGS.length]} ${index + 1}`,
    sku: `CW-${String(index + 1).padStart(5, "0")}`,
    stock: (index * 37) % 200,
    price: 5 + ((index * 13) % 60),
  }));
}
