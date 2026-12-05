import { useEffect, useState } from "react";
import { Navbar, Nav, Container } from "react-bootstrap";

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "projects", label: "Projects" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

/**
 * Clean white sticky navbar with smooth hover effects, refined typography,
 * active section indicator, and support for navigating back from detail pages.
 */
export default function SiteNavbar({ brand, activeSection, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);

      const offset = 130;
      let current = "home";
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= offset) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLinkClick = (e, sectionId) => {
    setExpanded(false);
    if (onNavigate) {
      e.preventDefault();
      onNavigate(sectionId);
    }
  };

  return (
    <Navbar
      expand="md"
      expanded={expanded}
      onToggle={setExpanded}
      variant="light"
      className={`sticky-top transition-all duration-300 border-b ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-slate-200 shadow-sm py-2.5"
          : "bg-white/90 backdrop-blur-sm border-slate-100 py-3.5"
      }`}
    >
      <Container>
        <Navbar.Brand
          href="#home"
          onClick={(e) => handleLinkClick(e, "home")}
          className="!m-0 !p-0 text-2xl font-extrabold tracking-tight text-slate-900 hover:text-slate-700 transition-colors"
        >
          {brand}
        </Navbar.Brand>

        <Navbar.Toggle
          aria-controls="main-nav"
          className="!border-slate-300 !rounded-lg !px-2.5 !py-1.5 focus:!shadow-none"
        />

        <Navbar.Collapse id="main-nav" className="mt-3 md:mt-0">
          <Nav className="ms-auto items-md-center gap-1 md:gap-2">
            {NAV_ITEMS.map((item) => {
              const currentActive = activeSection || activeId;
              const isActive = currentActive === item.id;
              return (
                <Nav.Link
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleLinkClick(e, item.id)}
                  className={`nav-link-fancy relative rounded-lg px-3.5 py-2 text-[15px] md:text-base font-medium tracking-tight transition-all duration-200 ${
                    isActive
                      ? "!text-slate-950 font-semibold bg-slate-100/90"
                      : "!text-slate-600 hover:!text-slate-950 hover:bg-slate-100/70"
                  }`}
                >
                  {item.label}
                  <span
                    className={`hidden md:block absolute left-3.5 right-3.5 bottom-1 h-[2px] rounded-full bg-slate-900 transition-transform duration-200 origin-left ${
                      isActive ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </Nav.Link>
              );
            })}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
