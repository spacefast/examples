export const metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main>
      <h1>Item not found</h1>
      <p>This item may have been deleted, or it belongs to someone else.</p>
      <p><a href="/list/">Back to the list</a></p>
    </main>
  );
}
