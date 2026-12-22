import * as React from "react";

import { SharedHead, Layout } from "../components/layout";
import { StreetMap, stopPositions } from "../components/street-map";

const places = [
  { name: "Juniper Bakehouse", kind: "Morning", note: "Cardamom knots, good light, no laptop glare." },
  { name: "West Canal Steps", kind: "Afternoon", note: "A quiet edge of the city for reading by the water." },
  { name: "Marlow Listening Room", kind: "Evening", note: "Tiny tables, warm speakers, and records played whole." },
];

export default function IndexPage() {
  return (
    <Layout>
      <div className="guide">
        <div className="harbor">
          <h1>Three places in Portland, Maine</h1>
          <p>One walkable route from morning coffee to an evening record.</p>
        </div>
        <StreetMap />
        <section className="places" id="places" aria-labelledby="places-title">
          <h2 id="places-title">The route</h2>
          <ol>
            {places.map((place, index) => (
              <li key={place.name} style={stopPositions[index]}>
                <h3>{place.name}</h3>
                <p>{place.kind}. {place.note}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Layout>
  );
}

export const Head = () => <><title>Common Ground</title><meta name="description" content="Three places to spend a Saturday in Portland, Maine." /><SharedHead /></>;
