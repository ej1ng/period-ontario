import { MouseEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

// Sections the nav can highlight, in page order.
const TRACKED_SECTIONS = ["mission", "events", "team", "donate", "contact"];
// A section counts as "current" once its top passes this far below the top of the window.
const ACTIVE_OFFSET = 140;

// Returns the id of the section the reader is currently in, or null at the top of the page.
function useActiveSection() {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const id of TRACKED_SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= ACTIVE_OFFSET) current = id;
      }
      // At the very bottom, the last section may be too short to reach the offset.
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom && window.scrollY > 0) {
        current = TRACKED_SECTIONS[TRACKED_SECTIONS.length - 1];
      }
      setActive(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return active;
}

export default function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const activeSection = useActiveSection();

  // Keep the # in the address bar in step with the section on screen, and drop it
  // at the top of the page. replaceState avoids adding a history entry per section.
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const hash = activeSection ? `#${activeSection}` : "";
    if (window.location.hash !== hash) {
      window.history.replaceState(
        window.history.state,
        "",
        `${window.location.pathname}${window.location.search}${hash}`,
      );
    }
  }, [activeSection]);

  const navLinks = [
    { label: "HOME", to: "/" },
    { label: "OUR MISSION", to: "/#mission" },
    { label: "EVENTS", to: "/#events" },
    { label: "OUR TEAM", to: "/#team" },
    { label: "CONTACT US", to: "/#contact" },
  ];

  // Highlight follows the scroll position, not the # left in the address bar.
  const isActive = (to: string) =>
    to === "/" ? activeSection === null : activeSection === to.slice(2);
  const donateActive = activeSection === "donate";

  function scrollHome(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    setMenuOpen(false);
    navigate("/");
    window.history.replaceState(null, "", "/");
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  return (
    <nav className="w-full bg-white z-50 sticky top-0 shadow-sm">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 flex items-center justify-between h-16 md:h-20">
        {/* Logo */}
        <Link to="/" onClick={scrollHome} className="h-12 md:h-16 flex items-center">
          <img
            src="/period-logo.png"
            alt="PERIOD. Ontario"
            className="h-full w-auto"
          />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8 lg:gap-12">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={link.to === "/" ? scrollHome : undefined}
              className={`font-inter font-medium text-sm lg:text-base tracking-wide transition-colors hover:text-[#EF4036] ${
                isActive(link.to) ? "text-[#EF4036]" : "text-black"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/#donate"
            className={`text-white font-inter font-medium text-sm px-5 py-2.5 rounded-lg hover:bg-[#EF4036] transition-colors whitespace-nowrap ${
              donateActive ? "bg-[#EF4036]" : "bg-black"
            }`}
          >
            DONATE
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-2"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span
            className={`block w-6 h-0.5 bg-black transition-transform duration-300 ${menuOpen ? "rotate-45 translate-y-2" : ""}`}
          />
          <span
            className={`block w-6 h-0.5 bg-black transition-opacity duration-300 ${menuOpen ? "opacity-0" : ""}`}
          />
          <span
            className={`block w-6 h-0.5 bg-black transition-transform duration-300 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`}
          />
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-6 py-4 flex flex-col gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={link.to === "/" ? scrollHome : () => setMenuOpen(false)}
              className={`font-inter font-medium text-base tracking-wide py-1 transition-colors hover:text-[#EF4036] ${
                isActive(link.to) ? "text-[#EF4036]" : "text-black"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/#donate"
            className={`text-white font-inter font-medium text-sm px-5 py-3 rounded-lg text-center hover:bg-[#EF4036] transition-colors mt-2 ${
              donateActive ? "bg-[#EF4036]" : "bg-black"
            }`}
            onClick={() => setMenuOpen(false)}
          >
            DONATE
          </Link>
        </div>
      )}
    </nav>
  );
}
