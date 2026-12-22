import { Link, notFound } from "spacepress/app";
import { get_option } from "spacepress/server/wp";

export default async function CategoryPage({ params, db }) {
  const item = await db.categories.get({ path: params.path });
  if (!item) notFound();
  const currency = String(get_option("woocommerce_currency"));
  const items = await db.products.list({
    where: { categories: { has: item.id } },
    limit: 24,
    orderBy: { id: "asc" },
  });
  return (
    <main style={{ maxWidth: "40rem", margin: "0 auto", padding: "2rem 1.25rem" }}>
      <h1>{item.name}</h1>
      <ul>
        {items.map((product) => (
          <li key={product.id}>
            <Link href={`/products/${product.slug}`}>{product.name}</Link>
            {" - "}
            {product.price == null ? "Price unavailable" : `${product.price} ${currency}`}
          </li>
        ))}
      </ul>
    </main>
  );
}
