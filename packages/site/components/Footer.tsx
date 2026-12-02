import { CALC, editUrl, inRepo, NAME, PAGES, REPO, repoUrl, TAGLINE } from "../lib/site";
import { Mark } from "./Mark";

const build =
  process.env.PHOSPHOROS_BUILD ?? process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "dev";

/**
 * Every page ends with where it came from. A generated page names where to `edit` it instead, since
 * its own file is rewritten from there.
 */
export function Footer({ doc, edit }: { doc?: string; edit?: string }) {
  return (
    <footer className="site-footer">
      {doc && (
        <div className="page-source">
          <span>This page is</span>
          <a href={repoUrl(doc)}>{inRepo(doc)}</a>
          <span aria-hidden="true">·</span>
          {edit ? (
            <a href={repoUrl(edit)}>{`Edit it in ${inRepo(edit)} on GitHub`}</a>
          ) : (
            <a href={editUrl(doc)}>Edit it on GitHub</a>
          )}
          <span aria-hidden="true">·</span>
          <a href={`${REPO}/issues/new?template=challenge-a-number.yml`}>Challenge a number</a>
        </div>
      )}
      <div className="footer-inner">
        <div className="footer-brand">
          <Mark size={22} id="mark-footer" />
          <div>
            <p className="footer-name">{NAME}</p>
            <p className="footer-tag">{TAGLINE}</p>
          </div>
        </div>
        <nav aria-label="Footer" className="footer-links">
          {PAGES.map((p) => (
            <a key={p.href} href={p.href}>
              {p.label}
            </a>
          ))}
        </nav>
        <div className="footer-fine">
          <p>
            A speculative engineering plan. Every invention is labelled; every number is computed
            from <a href={repoUrl("data/")}>open data</a> by{" "}
            <a href={repoUrl("model/")}>open code</a>. Rerun it with <code>{CALC}</code>.
          </p>
          <p>
            Code MIT; text, data and figures CC BY 4.0. <a href={REPO}>Source on GitHub</a>. Build{" "}
            <a href={`${REPO}/commit/${build}`}>{build}</a>.
          </p>
        </div>
      </div>
    </footer>
  );
}
