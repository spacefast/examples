import React, { useEffect, useRef, useState } from "react";
import Dish from "./Dish.jsx";
import { categories, cook, cuisines, diets, findRecipe, recipes } from "./data.js";
import { formatQty, pluralizeUnit } from "./format.js";
import "./lib/example-notice.js";
import { postReply } from "./lib/save-reply.js";

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash || "#/");
  useEffect(() => {
    const onChange = () => {
      // In-page links such as #main and #method are not routes.
      if (window.location.hash && !window.location.hash.startsWith("#/")) return;
      setHash(window.location.hash || "#/");
      window.scrollTo({ top: 0 });
      document.getElementById("main")?.focus({ preventScroll: true });
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash;
}

function jumpTo(id) {
  return (event) => {
    event.preventDefault();
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView();
  };
}

const Prose = ({ children }) =>
  children.split(/(\d[\d/.]*)/).map((part, i) => (i % 2 ? <span key={i} className="num">{part}</span> : part));

function Header({ route }) {
  const links = [
    ["#/recipes", "Recipes"],
    ["#/about", "About"],
  ];
  return (
    <header className="site-header">
      <a href="#/" className="brand">{cook.blog}</a>
      <nav aria-label="Primary">
        {links.map(([to, label]) => (
          <a key={to} href={to} aria-current={route.startsWith(to) ? "page" : undefined}>{label}</a>
        ))}
      </nav>
    </header>
  );
}

/* ---- Newsletter ---- */
function Newsletter() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      event.currentTarget.querySelector("[type=email]").focus();
      return;
    }
    setError("");
    setState("sending");
    try {
      await postReply({ name, email });
      setName(name); // thank the person who was sent, even if the field changed meanwhile
      setState("saved");
    } catch (problem) {
      setError(problem.message);
      setState("idle");
    }
  }

  return (
    <section className="newsletter" aria-labelledby="nl-title">
      <div>
        <h2 id="nl-title">Weekly recipe notes</h2>
        <p>Join the list for new weeknight recipes and seasonal market notes from Nora.</p>
      </div>
      {state === "saved" ? (
        <div className="saved" role="status">
          <h3>You're on the recipe list{name.trim() ? `, ${name.trim().split(" ")[0]}` : ""}</h3>
          <p>Your email is saved for Nora's weekly recipe notes.</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <div>
            <label htmlFor="nl-name">First name</label>
            <input id="nl-name" type="text" autoComplete="given-name" maxLength={120} placeholder="Sam" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="nl-email">Email address</label>
            <input
              id="nl-email" type="email" autoComplete="email" maxLength={191} placeholder="sam@example.com" required
              value={email} onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error)} aria-describedby={error ? "nl-error" : undefined}
            />
          </div>
          <button type="submit" className="btn" disabled={state === "sending"}>Join the recipe list</button>
          <example-notice />
          {error && <p id="nl-error" className="form-error" role="alert">{error}</p>}
        </form>
      )}
    </section>
  );
}

/* ---- Ingredients: scale, check off, count ---- */
function useIngredients(recipe) {
  const [servings, setServings] = useState(recipe.servings);
  const [checked, setChecked] = useState(() => new Set());
  const toggle = (index) =>
    setChecked((before) => {
      const after = new Set(before);
      if (!after.delete(index)) after.add(index);
      return after;
    });
  return { servings, setServings, checked, toggle, reset: () => setChecked(new Set()), multiplier: servings / recipe.servings };
}

function amount(ing, multiplier) {
  const scaled = ing.qty * multiplier;
  return `${formatQty(scaled)} ${pluralizeUnit(ing.unit, scaled)}`.trim();
}

function Servings({ recipe, servings, setServings, multiplier }) {
  return (
    <div className="servings" role="group" aria-label="Servings">
      <button type="button" aria-label="Fewer servings" disabled={servings <= 1} onClick={() => setServings(servings - 1)}>−</button>
      <output aria-live="polite"><b>{servings}</b> {servings === 1 ? "serving" : "servings"}</output>
      <button type="button" aria-label="More servings" disabled={servings >= 16} onClick={() => setServings(servings + 1)}>+</button>
      {servings !== recipe.servings && (
        <button type="button" className="text-button" onClick={() => setServings(recipe.servings)}>
          {Math.round(multiplier * 100) / 100}x batch, reset
        </button>
      )}
    </div>
  );
}

function IngredientList({ recipe, checked, toggle, reset, multiplier }) {
  return (
    <>
      <ul className="ingredients">
        {recipe.ingredients.map((ing, index) => (
          <li key={index}>
            <label>
              <input type="checkbox" checked={checked.has(index)} onChange={() => toggle(index)} />
              <span className="amount" key={multiplier}>{ing.text ? "" : amount(ing, multiplier)}</span>
              <span>{ing.text ?? ing.item}{ing.note ? <small>, {ing.note}</small> : null}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="prepped">
        <span role="status">{checked.size} of {recipe.ingredients.length} prepped</span>
        {checked.size > 0 && <button type="button" className="text-button" onClick={reset}>Reset checklist</button>}
      </p>
    </>
  );
}

const times = (r) => (r.cook ? `${r.prep} min prep, ${r.cook} min cooking` : `${r.prep} min, no cooking`);

/* ---- Recipe list ---- */
function RecipeList({ items, heading: Heading = "h3" }) {
  return (
    <ul className="recipe-list">
      {items.map((r) => (
        <li key={r.slug}>
          <a href={`#/recipe/${r.slug}`}>
            <Dish name={r.dish} />
            <Heading>{r.title}</Heading>
            <p>{r.blurb}</p>
            <span className="minutes"><b>{r.prep + r.cook}</b> min</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Home() {
  const featured = recipes.find((r) => r.featured) ?? recipes[0];
  const list = useIngredients(featured);
  return (
    <>
      <section className="lead" aria-labelledby="lead-title">
        <a className="lead-dish" href={`#/recipe/${featured.slug}`} tabIndex={-1} aria-hidden="true"><Dish name={featured.dish} /></a>
        <div>
          <h1 id="lead-title">{featured.title}</h1>
          <p className="intro"><Prose>{featured.blurb}</Prose></p>
          <Servings recipe={featured} {...list} />
          <IngredientList recipe={featured} {...list} />
          <a className="btn" href={`#/recipe/${featured.slug}`}>Read the recipe</a>
        </div>
      </section>
      <section className="wrap">
        <div className="list-head">
          <h2>Latest recipes</h2>
          <a href="#/recipes">All {recipes.length} recipes</a>
        </div>
        <RecipeList items={recipes.filter((r) => r !== featured).slice(0, 6)} />
      </section>
      <Newsletter />
    </>
  );
}

/* ---- Index ---- */
const NO_FILTERS = { q: "", category: "", cuisine: "", diet: "" };

function Filter({ id, label, options, value, onChange }) {
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">All</option>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </div>
  );
}

function RecipeIndex() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const set = (key) => (value) => setFilters((before) => ({ ...before, [key]: value }));
  const needle = filters.q.trim().toLowerCase();
  const results = recipes.filter((r) => {
    const text = [r.title, r.blurb, r.category, r.cuisine, ...r.diets, ...r.ingredients.map((i) => i.item ?? i.text)].join(" ").toLowerCase();
    return (
      (!filters.category || r.category === filters.category) &&
      (!filters.cuisine || r.cuisine === filters.cuisine) &&
      (!filters.diet || r.diets.includes(filters.diet)) &&
      text.includes(needle)
    );
  });
  const filtered = Object.values(filters).some(Boolean);

  return (
    <section className="wrap index">
      <h1>All recipes</h1>
      <div className="filters" role="search" aria-label="Filter recipes">
        <div className="search">
          <label htmlFor="search">Search recipes</label>
          <input id="search" type="search" placeholder="lemon, shrimp, one-pot" value={filters.q} onChange={(e) => set("q")(e.target.value)} />
        </div>
        <Filter id="course" label="Course" options={categories} value={filters.category} onChange={set("category")} />
        <Filter id="cuisine" label="Cuisine" options={cuisines} value={filters.cuisine} onChange={set("cuisine")} />
        <Filter id="diet" label="Dietary" options={diets} value={filters.diet} onChange={set("diet")} />
      </div>
      <p className="count">
        <span role="status">{results.length} {results.length === 1 ? "recipe" : "recipes"}</span>
        {filtered && <button type="button" className="text-button" onClick={() => setFilters(NO_FILTERS)}>Clear filters</button>}
      </p>
      {results.length ? (
        <RecipeList items={results} heading="h2" />
      ) : (
        <div className="empty">
          <Dish name="emptyPan" />
          <p>No recipes match those filters. Clear a filter or try another ingredient.</p>
        </div>
      )}
    </section>
  );
}

/* ---- Recipe page ---- */
function RecipePage({ recipe: r }) {
  const list = useIngredients(r);
  const drawer = useRef(null);
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 56rem)").matches);

  // The list is a drawer on phones and always open beside the method on wider screens.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 56rem)");
    const sync = () => {
      setWide(query.matches);
      drawer.current.open = query.matches;
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <article className="recipe">
      <header className="wrap recipe-head">
        <Dish name={r.dish} label={r.dishAlt} />
        <div>
          <h1>{r.title}</h1>
          <p className="intro"><Prose>{r.intro}</Prose></p>
          <p className="facts">{times(r)}. {r.cuisine}. {r.diets.join(", ")}.</p>
          <button type="button" className="text-button" onClick={() => window.print()}>Print recipe</button>
        </div>
      </header>

      <div className="wrap cook">
        <details className="panel" ref={drawer}>
          <summary tabIndex={wide ? -1 : undefined}>
            Ingredients <span>({list.servings} {list.servings === 1 ? "serving" : "servings"})</span>
          </summary>
          <div className="panel-body">
            <Servings recipe={r} {...list} />
            <IngredientList recipe={r} {...list} />
            <a className="jump" href="#method" onClick={(event) => { drawer.current.open = false; jumpTo("method")(event); }}>Jump to method</a>
          </div>
        </details>

        <section aria-labelledby="method">
          <h2 id="method" tabIndex={-1}>Method</h2>
          <ol className="steps">
            {r.method.map((step) => <li key={step}><Prose>{step}</Prose></li>)}
          </ol>
          <aside className="tip">
            <h3>Nora's tip</h3>
            <p>{r.tip}</p>
          </aside>
        </section>
      </div>

      <div className="print-card" aria-hidden="true">
        <h1>{r.title}</h1>
        <p>{cook.blog}. {times(r)}. Serves {list.servings}.</p>
        <div>
          <ul>
            {r.ingredients.map((ing, i) => (
              <li key={i}>{ing.text ?? `${amount(ing, list.multiplier)} ${ing.item}`}{ing.note ? `, ${ing.note}` : ""}</li>
            ))}
          </ul>
          <ol>{r.method.map((step) => <li key={step}>{step}</li>)}</ol>
        </div>
        <p>Tip: {r.tip}</p>
      </div>
      <Newsletter />
    </article>
  );
}

function NotFound() {
  return (
    <section className="wrap empty">
      <Dish name="emptyPan" />
      <h1>Recipe not found</h1>
      <p>This recipe is not in the index.</p>
      <a href="#/recipes" className="btn">Back to all recipes</a>
    </section>
  );
}

function About() {
  return (
    <>
      <section className="wrap about">
        <Dish name="emptyPan" label="An empty copper skillet, seen from above" />
        <div>
          <h1>About {cook.name}</h1>
          <p>
            I cook in a galley kitchen in Brooklyn with a copper skillet passed down from my grandmother.
            The Copper Skillet collects the weeknight recipes I make most often: fast, pantry-heavy
            dishes built around olive oil, herbs, and citrus.
          </p>
          <p>
            Growing up between a Greek grandmother and a mother who wanted dinner done in half an hour
            shaped how I cook. Every recipe here is tested on a regular weeknight and uses as few pans as
            possible.
          </p>
          <p>Salt as you go, taste before serving, and give vegetables room to char.</p>
          <a href="#/recipes" className="btn">Browse recipes</a>
        </div>
      </section>
      <Newsletter />
    </>
  );
}

export default function App() {
  const route = useHashRoute();
  const slug = route.startsWith("#/recipe/") ? decodeURIComponent(route.slice("#/recipe/".length)) : null;
  const recipe = slug ? findRecipe(slug) : null;

  let page = <Home />;
  let title = `${cook.blog} | Recipes by ${cook.name}`;
  if (recipe) {
    page = <RecipePage key={slug} recipe={recipe} />;
    title = `${recipe.title} | ${cook.blog}`;
  } else if (slug !== null) {
    page = <NotFound />;
    title = `Recipe not found | ${cook.blog}`;
  } else if (route.startsWith("#/recipes")) {
    page = <RecipeIndex />;
    title = `All recipes | ${cook.blog}`;
  } else if (route.startsWith("#/about")) {
    page = <About />;
    title = `About ${cook.name} | ${cook.blog}`;
  }
  useEffect(() => { document.title = title; }, [title]);

  return (
    <>
      <a href="#main" className="skip-link" onClick={jumpTo("main")}>Skip to content</a>
      <Header route={route} />
      <main id="main" tabIndex={-1}>{page}</main>
      <footer className="site-footer">
        <p>© {new Date().getFullYear()} {cook.name}</p>
        <a href="#/recipes">All recipes</a>
        <a href="#/about">About Nora</a>
      </footer>
    </>
  );
}
