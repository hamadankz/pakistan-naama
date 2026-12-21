import { imageUrl } from "../lib/images.js";
import { Fmt } from "./common.jsx";

/* Turns an article's "body" list into paragraphs. Markup (Issue 02):
   "## " subheading · "> " pull quote · "~ " credit line · "!img path|caption" photo · "- " bullet · "+ " numbered step.
   `notes` = true shows "[draft notes]" as to-do marks (Issue 01 only). */
export function ArticleBody({ body = [], notes = false, className = "body" }) {
  const T = ({ t }) => (notes ? <Fmt text={t} /> : t);
  const out = [];
  let list = null;
  const flush = () => {
    if (!list) return;
    const Tag = list.type;
    out.push(<Tag key={"l" + list.key}>{list.items}</Tag>);
    list = null;
  };
  body.forEach((p, i) => {
    if (p.startsWith("- ") || p.startsWith("+ ")) {
      const type = p[0] === "-" ? "ul" : "ol";
      if (!list || list.type !== type) { flush(); list = { type, items: [], key: i }; }
      list.items.push(<li key={i}><T t={p.slice(2)} /></li>);
      return;
    }
    flush();
    if (p.startsWith("> ")) out.push(<blockquote key={i}><T t={p.slice(2)} /></blockquote>);
    else if (p.startsWith("## ")) out.push(<h3 key={i}>{p.slice(3)}</h3>);
    else if (p.startsWith("~ ")) out.push(<p className="credit" key={i}>{p.slice(2)}</p>);
    else if (p.startsWith("!img ")) {
      const [src, cap = ""] = p.slice(5).split("|");
      const url = imageUrl(src);
      if (url) out.push(<figure key={i}><img loading="lazy" src={url} alt={cap} /><figcaption>{cap}</figcaption></figure>);
    } else out.push(<p key={i}><T t={p} /></p>);
  });
  flush();
  return <div className={className}>{out}</div>;
}
