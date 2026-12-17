import { drawing } from "../lib/drawings";

const OFFICIAL_LOGO_URL =
  "https://c.animaapp.com/aHKprMUX2Pa954m0_61D7A/img/uploaded-asset-1797532343154-0.webp";

type TopNavLinkProps = {
  navHref: string;
  navLabel: string;
};

function TopNavLink({ navHref, navLabel }: TopNavLinkProps) {
  return (
    <a
      className="text-gray-600 hover:text-[#00A651] tracking-tight transition-colors duration-300 whitespace-nowrap text-[13px] font-semibold [letter-spacing:-0.025em] [transition-duration:0.3s] [@media(prefers-reduced-motion:reduce)]:duration-[0.01ms]!"
      href={navHref}
    >
      {navLabel}
    </a>
  );
}

const topNavLinks: TopNavLinkProps[] = [
  { navHref: "#about", navLabel: "About" },
  { navHref: "#pricing", navLabel: "Pricing" },
  { navHref: "#download", navLabel: "Download" },
  { navHref: "#blog", navLabel: "Blog" },
  { navHref: "#guide", navLabel: "Guide" },
  { navHref: "#contact", navLabel: "Contact" },
];

export function Navbar() {
  return (
    <div className="w-full flex md:p-6 pointer-events-none fixed left-0 top-0 z-100 [display:flex] [width:100%] justify-center p-4 min-[768px]:p-6">
      <nav
        data-l2c-css=""
        className={
          "\n        pointer-events-auto\n        flex items-center justify-between gap-4\n        w-full max-w-[1080px]\n        px-4 py-2 md:px-6 md:py-3\n        rounded-full border border-[#C0C0C0]\n        bg-white/95 backdrop-blur-xl\n        transition-all duration-500\n        shadow-[0_10px_30px_-20px_rgba(0,0,0,0.2)]\n      "
        }
      >
        <div className="flex items-center [display:flex] shrink-0 [align-items:center]">
          <a
            className="flex items-center gap-2 group [display:flex] [align-items:center] [gap:0.5rem]"
            aria-label="Zavi AI — Home"
            href="#home"
          >
            <img
              src={OFFICIAL_LOGO_URL}
              alt="Zavi AI logo"
              className="duration-300 group-hover:scale-110 object-contain rounded-full [transition-property:transform] ease-in-out [transition-duration:0.3s] size-[1.75rem] min-[768px]:size-[2rem] [@media(prefers-reduced-motion:reduce)]:duration-[0.01ms]!"
              loading="eager"
              decoding="sync"
              width="768"
              height="768"
              {...{ fetchpriority: "high" }}
            />
            <span className="text-black font-bold tracking-tight hidden text-[0.875rem] leading-5 [font-weight:700] uppercase min-[640px]:block">
              Zavi AI
            </span>
          </a>
        </div>
        <div className="items-center hidden [align-items:center] gap-6 min-[1024px]:flex min-[1280px]:gap-7">
          <a
            className="text-gray-600 hover:text-[#00A651] tracking-tight transition-colors duration-300 text-[13px] font-semibold whitespace-nowrap [transition-duration:0.3s] [@media(prefers-reduced-motion:reduce)]:duration-[0.01ms]!"
            href="#home"
          >
            Home
          </a>
          {topNavLinks.map((item, index) => (
            <TopNavLink key={index} {...item} />
          ))}
        </div>
        <div className="flex items-center gap-2 [display:flex] shrink-0 [align-items:center] [gap:0.5rem] min-[768px]:gap-3">
          <a
            className="text-gray-600 hover:text-[#00A651] text-[12px] tracking-tight transition-colors duration-300 block whitespace-nowrap font-semibold [transition-duration:0.3s] px-1 min-[640px]:text-[13px] [@media(prefers-reduced-motion:reduce)]:duration-[0.01ms]!"
            href="#account"
          >
            Sign in
          </a>
          <a
            data-l2c-css=""
            className="group relative flex items-center gap-2 px-4 py-2 md:px-5 md:py-2.5 rounded-full bg-[#00A651] text-white font-bold text-[12px] md:text-[13px] tracking-tight transition-all duration-300 hover:bg-[#8DC63F] hover:shadow-[0_8px_30px_-8px_rgba(0,166,81,0.45)] active:scale-95"
            href="#pricing"
          >
            <span>Start Free</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-3.5 h-3.5 duration-300 group-hover:translate-x-0.5 [transition-property:transform] ease-in-out [transition-duration:0.3s] size-[0.875rem] [@media(prefers-reduced-motion:reduce)]:duration-[0.01ms]!"
            >
              <use href={drawing("svg/graphic.svg#i")} />
            </svg>
          </a>
          <button
            className="text-black rounded-full transition-colors p-2 min-[1024px]:hidden focus-visible:rounded-md hover:bg-[rgba(192,192,192,0.2)]"
            aria-label="Open menu"
            aria-expanded="false"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-[1.25rem]"
            >
              <use href={drawing("svg/open-menu.svg#i")} />
            </svg>
          </button>
        </div>
      </nav>
    </div>
  );
}
