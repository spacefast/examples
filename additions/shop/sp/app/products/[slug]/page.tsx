import { Html, Link, notFound } from "spacepress/app";
import { get_option } from "spacepress/server/wp";

export default async function ProductPage({ params, db }) {
  const item = await db.products.get({ slug: params.slug });
  if (!item) notFound();
  const currency = String(get_option("woocommerce_currency"));
  return (
    <main style={{ maxWidth: "40rem", margin: "0 auto", padding: "2rem 1.25rem" }}>
      <h1>{item.name}</h1>
      <p>{item.price == null ? "Price unavailable" : `${item.price} ${currency}`}</p>
      <Html value={item.description} />
      {item.purchasable && item.availability !== "outofstock" ? (
        <a href={`/checkout/?add-to-cart=${item.id}`}>Add to cart</a>
      ) : (
        <p>Currently unavailable</p>
      )}
      <p><Link href="/checkout">Go to checkout</Link></p>
    </main>
  );
}
