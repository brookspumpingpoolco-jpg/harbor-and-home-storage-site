import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Office sign-in",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await getSession()) redirect("/admin");
  const { error } = await searchParams;
  const notice =
    error === "rate"
      ? "Too many attempts. Wait a few minutes and try again."
      : error === "unconfigured"
        ? "Office sign-in is not set up yet."
        : error
          ? "That password did not match."
          : "";

  return (
    <main className="login">
      <div className="login-panel">
        <Link className="brand" href="/">
          <img className="brand-logo" src="/logo.jpg" alt="Harbor & Home Storage" />
        </Link>
        <p className="eyebrow">Office</p>
        <h1>Sign in</h1>
        <p className="lede">For the people who run Harbor & Home.</p>
        <form action="/api/admin/login" method="post">
          <label>
            Office password
            <input type="password" name="password" autoComplete="current-password" required maxLength={200} />
          </label>
          {notice ? <p className="error-text">{notice}</p> : null}
          <button className="btn btn-primary" type="submit">
            Enter
          </button>
        </form>
      </div>
    </main>
  );
}
