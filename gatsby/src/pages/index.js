import * as React from "react";

import { Layout } from "../components/layout";

const places = [
  { name: "Juniper Bakehouse", kind: "Morning", note: "Cardamom knots, good light, no laptop glare." },
  { name: "West Canal Steps", kind: "Afternoon", note: "A quiet edge of the city for reading by the water." },
  { name: "Marlow Listening Room", kind: "Evening", note: "Tiny tables, warm speakers, and records played whole." },
];

export default function IndexPage() {
  return (
    <Layout>
      <section className="hero">
        <h1>Three places in Portland, Maine</h1>
        <p className="lede">One walkable route from morning coffee to an evening record.</p>
        <a className="button" href="#places">See the places</a>
      </section>
      <section className="places" id="places" aria-labelledby="places-title">
        <div className="section-head">
          <h2 id="places-title">The route</h2>
        </div>
        {places.map((place) => (
          <article key={place.name}>
            <div>
              <h3>{place.name}</h3>
              <p>{place.kind}. {place.note}</p>
            </div>
          </article>
        ))}
      </section>
    </Layout>
  );
}

export const Head = () => <><title>Common Ground</title><meta name="description" content="Three places to spend a Saturday in Portland, Maine." /></>;
