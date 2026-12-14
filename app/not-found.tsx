import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="not-found-code">404</p>
      <h1>This page isn&rsquo;t on the syllabus.</h1>
      <p>
        The link may be old, or the page was moved. Your training needs,
        cohorts and materials are all on the overview.
      </p>
      <Link className="button button-accent" href="/">
        Back to the overview
      </Link>
    </main>
  );
}
