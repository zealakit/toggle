import { ToggleShowcase } from "./toggle-showcase";

export default function HomePage() {
  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">@zealakit/toggle-react + Next.js App Router</p>
        <h1>Toggle Primitives Showcase</h1>
        <p className="subtitle">
          SSR-safe <code>Switch</code>, <code>ToggleButton</code>, and{" "}
          <code>ToggleGroup</code> hydrated inside a{" "}
          <code>&quot;use client&quot;</code> boundary.
        </p>
      </header>
      <ToggleShowcase />
    </main>
  );
}
