import House from "./components/House.jsx";
import MortgageCalculator from "./components/MortgageCalculator.jsx";
import TourForm from "./components/TourForm.jsx";
import { property, highlights, features, neighborhood, agent, fmtUSD } from "./data.js";

export default function App() {
  return (
    <>
      <a className="skip" href="#story">Skip to the details</a>
      <main id="top">
        <div className="front">
          <header className="masthead">
            <div>
              <h1>{property.address}</h1>
              <p>{property.cityState}</p>
            </div>
            <div className="masthead__terms">
              <p className="masthead__price">{fmtUSD(property.price)}</p>
              <p>
                {property.beds} bedrooms, {property.baths} bathrooms, {property.sqft.toLocaleString()} sq ft
              </p>
            </div>
            <a className="btn" href="#tour">Request a tour</a>
          </header>
          <House />
        </div>

        <section id="story" className="story">
          <h2>{property.tagline}</h2>
          <p>
            Taken to the studs in 2019 on a bluff in lower La Jolla, 1428 Vista Del Mar pairs white
            oak floors with floor-to-ceiling ocean glass. The main level combines kitchen, dining,
            and living space opening through pocketing sliders onto the terrace and infinity pool.
            Upstairs holds the primary suite and three bedrooms; the lower level houses the gym,
            infrared sauna, wine room, and guest suite.
          </p>
        </section>

        <section className="details" aria-labelledby="highlights-title">
          <div>
            <h2 id="highlights-title">Highlights</h2>
            <dl className="highlights">
              {highlights.map((item) => (
                <div key={item.title}>
                  <dt>{item.title}</dt>
                  <dd>{item.body}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2>Facts and features</h2>
            <dl className="facts">
              {features.map(([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <MortgageCalculator />

        <section className="hood" aria-labelledby="hood-title">
          <div>
            <h2 id="hood-title">{neighborhood.name}</h2>
            <p>{neighborhood.blurb}</p>
            <p>Walk Score {neighborhood.walkScore}, most errands on foot.</p>
          </div>
          <dl className="facts">
            {neighborhood.points.map(([place, distance]) => (
              <div key={place}>
                <dt>{place}</dt>
                <dd>{distance}</dd>
              </div>
            ))}
          </dl>
        </section>

        <TourForm />
      </main>

      <footer>
        <p>
          {property.address}, {property.cityState}. MLS# {property.mlsId}. {property.propertyType},{" "}
          {property.lotSqft.toLocaleString()} sq ft lot, built {property.yearBuilt}.
        </p>
        <p>
          Information deemed reliable but not guaranteed. Square footage, lot size, and room counts
          are approximate and should be independently verified. This is not an offer of
          representation. Equal Housing Opportunity. © {new Date().getFullYear()} {agent.brokerage}.
        </p>
      </footer>
    </>
  );
}
