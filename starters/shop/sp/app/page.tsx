import { Link } from "spacepress/app";
import { db } from "spacepress/server";

export default async function Shop() {
  const items = await db.products.list({ columns: { name: true, slug: true }, limit: 24 });
  return (
    <main>
      <h1>Shop</h1>
      <ul>{items.map((item) => <li><Link href={`/products/${item.slug}`}>{item.name}</Link></li>)}</ul>
    </main>
  );
}
