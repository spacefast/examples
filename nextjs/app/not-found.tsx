import { Lamp } from "./lamp";

export default function NotFound() {
  return (
    <section className="notice">
      <Lamp />
      <h1>Page not found</h1>
      <a className="button" href="/">Back to dispatch</a>
    </section>
  );
}
