import { order, product, productCategory, productTag, store } from "spacepress/commerce";

// A native WooCommerce store. Prices are exact decimal strings.
export const shop = store({
  currency: "USD",
  country: "US",
  sellTo: ["US", "CA"],
  shipping: [
    {
      name: "North America",
      countries: ["US", "CA"],
      methods: [
        { type: "flatRate", title: "Standard", cost: "9.00" },
        { type: "freeShipping", title: "Free over $100", minimum: "100.00" },
      ],
    },
  ],
  payments: ["cod"],
});

// Products and categories are Markdown in content/, synced with WooCommerce.
export const products = product({ sync: "content/products/*.md" });
export const categories = productCategory({ sync: "content/product-categories/*.md" });
export const tags = productTag();
export const orders = order();
