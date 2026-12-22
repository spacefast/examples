import { Html, Link, notFound } from "spacepress/app";
import { get_option } from "spacepress/server/wp";

export default async function ProductPage({ params, db }) {
  const item = await db.products.get({ slug: params.slug });
  if (!item) notFound();
  const currency = String(get_option("woocommerce_currency"));
  return (
    <main>
      <Link href="/">All products</Link>
      <h1>{item.name}</h1>
      <p className="price">{item.price == null ? "Price unavailable" : `${item.price} ${currency}`}</p>
      <Html value={item.description} />
      {item.purchasable && item.availability !== "outofstock" ? (
        <a className="add-to-cart" href={`/checkout/?add-to-cart=${item.id}`}>Add to cart</a>
      ) : (
        <p>Currently unavailable</p>
      )}
      <p><Link href="/checkout">Go to checkout</Link></p>
    </main>
  );
}
