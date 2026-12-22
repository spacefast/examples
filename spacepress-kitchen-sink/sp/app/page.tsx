import { walks } from "../walks";

export const metadata = {
  title: "Field Notes",
  description: "Short walks along the harbor, with tide reports from readers.",
};

export default function Index() {
  return (
    <main>
      <img className="coast" src="/harbor.svg" alt="" width="900" height="250" />
      <h1>Harbor walks</h1>
      <p className="intro">Pick a walk below, then report the tide when you pass.</p>
      <ol className="walks">
        {walks.map((walk) => (
          <li key={walk.slug}>
            <span>{walk.start}</span>
            <div>
              <h2>
                <a href={`/posts/${walk.slug}/`}>{walk.title}</a>
              </h2>
              <p>{walk.summary}</p>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
