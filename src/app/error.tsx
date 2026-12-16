"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="section page-top">
      <div className="wrap">
        <p className="eyebrow">Harbor & Home</p>
        <h1>Something went wrong on our side.</h1>
        <p className="lede">The page did not load. You can try it again.</p>
        <button className="btn btn-primary" type="button" onClick={() => reset()}>
          Try again
        </button>
      </div>
    </main>
  );
}
