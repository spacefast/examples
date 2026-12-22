"use client";

import { Lamp } from "./lamp";

export default function ErrorPage() {
  return (
    <section className="notice" role="alert">
      <Lamp />
      <h1>This page didn’t load</h1>
      <button type="button" onClick={() => window.location.reload()}>
        Try again
      </button>
    </section>
  );
}
