import Link from "next/link";

export default function NotFound() {
  return (
    <main className="section page-top">
      <div className="wrap">
        <p className="eyebrow">Harbor & Home</p>
        <h1>That page is not on the quay.</h1>
        <p className="lede">The address may have changed. The units and the inquiry form are still here.</p>
        <p>
          <Link className="btn btn-primary" href="/">
            Back to the front
          </Link>
        </p>
      </div>
    </main>
  );
}
