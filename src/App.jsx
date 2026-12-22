import { Suspense, lazy, useLayoutEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Issue01 from "./pages/Issue01.jsx";
import Issue02 from "./pages/Issue02.jsx";
import Sports from "./pages/Sports.jsx";
import NotFound from "./pages/NotFound.jsx";
import TeamPage from "./pages/Team.jsx";
// Issue 03 (with its own styles and games) loads only when someone opens it, so the other pages stay as fast as before.
const Issue03 = lazy(() => import("./pages/Issue03.jsx"));
import { AskNaama } from "./components/AskNaama.jsx";
import { Toast } from "./components/common.jsx";

// Which page is showing (opening an article keeps the same page underneath, so it doesn't count as a page change).
const pageOf = path => (path === "/" ? "home" : path.startsWith("/issue-01") ? "issue-01" : path.startsWith("/issue-02/sports") ? "sports" : path.startsWith("/issue-02") ? "issue-02" : path.startsWith("/issue-03") ? "issue-03" : path.startsWith("/team") ? "team" : "other");

function ScrollToTopOnPageChange() {
  const { pathname, search } = useLocation();
  const page = pageOf(pathname);
  useLayoutEffect(() => {
    if (!new URLSearchParams(search).get("s")) window.scrollTo(0, 0);
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/* Pages:
   #/                     both issues
   #/issue-01             Issue 01 · Fall Edition (exactly as first published)
   #/issue-02             Issue 02 · November 2026
   #/issue-02/sports      Issue 02 Sports page
   #/issue-03             Issue 03 · Winter Edition, December 2026
   #/team                 the whole team, with photos and what each person did
   #/issue-0X/<story-id>  a story opened in the reader */
export default function App() {
  return (
    <>
      <ScrollToTopOnPageChange />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/issue-01/:articleId?" element={<Issue01 />} />
        <Route path="/issue-02/sports/:articleId?" element={<Sports />} />
        <Route path="/issue-02/:articleId?" element={<Issue02 />} />
        <Route path="/issue-03/:articleId?" element={<Suspense fallback={<div className="page-loading" aria-busy="true" />}><Issue03 /></Suspense>} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <AskNaama />
      <Toast />
    </>
  );
}
