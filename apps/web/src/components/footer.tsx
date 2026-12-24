import { Link, useRouterState } from "@tanstack/react-router";

import { SUPPORT_EMAIL } from "../lib/site";

const LINK_CLASS = "text-neutral-300 transition-colors hover:text-white";

const Footer = () => {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // The admin console has its own full-height layout.
  if (pathname.startsWith("/admin")) {
    return null;
  }
  return (
    <footer className="mt-20 border-t border-white/10 text-sm text-neutral-400">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <img
            src="/images/ghn-logo.png"
            alt="Glowing House Numbers"
            width={415}
            height={154}
            className="h-10 w-auto"
          />
          <p className="max-w-xs leading-relaxed">
            3D-printed house numbers, made to order in Searcy, AR
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3 sm:flex sm:flex-wrap sm:gap-x-8">
            <li>
              <Link to="/shop" className={LINK_CLASS}>
                Shop
              </Link>
            </li>
            <li>
              <Link to="/about" className={LINK_CLASS}>
                About
              </Link>
            </li>
            <li>
              <Link to="/policies" className={LINK_CLASS}>
                Shipping &amp; returns
              </Link>
            </li>
            <li>
              <Link to="/privacy" className={LINK_CLASS}>
                Privacy
              </Link>
            </li>
            <li className="col-span-2 sm:col-span-1">
              <a href={`mailto:${SUPPORT_EMAIL}`} className={LINK_CLASS}>
                {SUPPORT_EMAIL}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
