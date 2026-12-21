import { Link, Navigate, useLocation } from "react-router-dom";
import { articleRoute, findArticle } from "../lib/articles.js";
import { usePage } from "../lib/theme.js";
import { Footer } from "../components/common.jsx";

// Old addresses from the earlier versions of the site keep working.
const OLD_SECTIONS_01 = ["cover", "columns", "reports", "fun", "team"];
const OLD_SECTIONS_02 = ["top", "spotlight", "photos", "food"];

export default function NotFound() {
  usePage("", "Page not found · The Pakistan Naama");
  const { pathname } = useLocation();
  const slug = pathname.replace(/^\/+|\/+$/g, "").replace(/\.html$/, "");

  if (/^(issue-?0?3|issue3|winter)$/.test(slug)) return <Navigate to="/issue-03" replace />;
  if (/^(issue-?0?2|issue2)$/.test(slug)) return <Navigate to="/issue-02" replace />;
  if (/^(issue-?0?1|issue1|index)$/.test(slug)) return <Navigate to="/issue-01" replace />;
  if (slug === "sports") return <Navigate to="/issue-02/sports" replace />;
  const hit = findArticle(slug);
  if (hit) return <Navigate to={articleRoute(hit.issue, slug)} replace />;
  if (OLD_SECTIONS_01.includes(slug)) return <Navigate to={`/issue-01?s=${slug}`} replace />;
  if (OLD_SECTIONS_02.includes(slug)) return <Navigate to={`/issue-02?s=${slug}`} replace />;

  return (
    <>
      <main className="wrap notfound">
        <span className="label">Page not found</span>
        <h1>That page isn't in the paper.</h1>
        <p>The link may be old or mistyped. Everything is still here:</p>
        <p className="notfound-links">
          <Link className="btn" to="/issue-03">Issue 03</Link>
          <Link className="btn" to="/issue-02">Issue 02</Link>
          <Link className="btn" to="/issue-01">Issue 01</Link>
          <Link className="btn ghost" to="/issue-02/sports">Sports</Link>
          <Link className="btn ghost" to="/">All issues</Link>
        </p>
      </main>
      <Footer />
    </>
  );
}
