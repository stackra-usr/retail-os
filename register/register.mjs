import { DatabaseSync } from "node:sqlite";
import { quoteCash } from "../services/example/src/modules/checkout/functions/quote-cash.function.ts";

// One local register and currency per file. Seed only when opening a fresh demo.
export function openRegister(path, seed = []) {
  const db = new DatabaseSync(path);
  db.exec(`CREATE TABLE IF NOT EXISTS items(sku TEXT PRIMARY KEY, price INTEGER NOT NULL, stock INTEGER NOT NULL CHECK(stock >= 0));
           CREATE TABLE IF NOT EXISTS sales(id TEXT PRIMARY KEY, request TEXT NOT NULL, receipt TEXT NOT NULL);`);
  for (const item of seed) db.prepare("INSERT OR IGNORE INTO items VALUES(?,?,?)").run(...item);
  const lookup = (sku) => db.prepare("SELECT price, stock FROM items WHERE sku = ?").get(sku);
  return {
    lookup,
    close: () => db.close(),
    sell(id, lines, tender) {
      if (typeof id !== "string" || !id.trim()) throw Error("missing_sale_id");
      const request = JSON.stringify([lines, tender]);
      db.exec("BEGIN IMMEDIATE");
      try {
        const prior = db.prepare("SELECT * FROM sales WHERE id = ?").get(id);
        if (prior && prior.request !== request) throw Error("sale_id_conflict");
        if (prior) {
          db.exec("COMMIT");
          return JSON.parse(prior.receipt);
        }
        const receipt = { id, ...quoteCash(lines, tender, lookup) };
        for (const { sku, quantity } of receipt.items)
          db.prepare("UPDATE items SET stock = stock - ? WHERE sku = ?").run(quantity, sku);
        db.prepare("INSERT INTO sales VALUES(?,?,?)").run(id, request, JSON.stringify(receipt));
        db.exec("COMMIT");
        return receipt;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  };
}
