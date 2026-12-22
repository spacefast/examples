import { order, product, store } from "spacepress/commerce";

// The store's currency, where it sells, and how buyers pay.
export const shop = store({
  currency: "USD",
  country: "US",
  sellTo: ["US"],
  payments: ["cod"],
});

// Products sync from content/products/*.md, so they live in Git.
export const products = product({ sync: "content/products/*.md" });
export const orders = order();
