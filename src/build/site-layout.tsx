import { renderToStaticMarkup } from "react-dom/server";
import type { Plugin } from "vite";

type Section = "home" | "work" | "about" | "project";

function SiteHeader({ section }: { section: Section }) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="top wrap">
        <a className="brand" href="/" aria-label="Precious Okolo, home">
          Precious Okolo
        </a>
        <nav aria-label="Main navigation">
          <a
            href="/work/"
            aria-current={section === "work" ? "page" : undefined}
            className={section === "project" ? "active-section" : undefined}
          >
            Work
          </a>
          <a
            href="/about/"
            aria-current={section === "about" ? "page" : undefined}
          >
            About
          </a>
          <a className="nav-contact" href="/about/#contact">
            Connect
          </a>
        </nav>
      </header>
    </>
  );
}

function SiteFooter() {
  return (
    <footer className="wrap">
      <span>
        Precious Okolo <span className="footer-handle">· @kayceejenz</span>
      </span>
      <a href="/work/">Projects</a>
      <a href="/about/#contact">Contact</a>
    </footer>
  );
}

const headerMarker = /<!-- site-header:(home|work|about|project) -->/;
const footerMarker = "<!-- site-footer -->";

export function siteLayout(): Plugin {
  return {
    name: "portfolio-site-layout",
    transformIndexHtml(html, { filename }) {
      const section = headerMarker.exec(html)?.[1] as Section | undefined;
      if (!section && !html.includes(footerMarker)) return html;
      if (!section || !html.includes(footerMarker)) {
        throw new Error(`Both site layout markers are required in ${filename}`);
      }
      return html
        .replace(
          headerMarker,
          renderToStaticMarkup(<SiteHeader section={section} />),
        )
        .replace(footerMarker, renderToStaticMarkup(<SiteFooter />));
    },
  };
}
