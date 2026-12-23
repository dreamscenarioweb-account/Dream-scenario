import { ReactNode, useEffect, forwardRef } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "./Header";
import Footer from "./Footer";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { hideSiteLoader } from "@/lib/siteLoader";

const MainContent = forwardRef<HTMLElement, { children: ReactNode }>(
  ({ children }, ref) => (
    <main ref={ref} className="flex-1">
      {children}
    </main>
  )
);
MainContent.displayName = "MainContent";

const MotionMain = motion.create(MainContent);

// Browser-tab title for each page (also what Google shows as the page name).
const SITE_TITLE = "Dream Scenario";
const PAGE_TITLES: Record<string, string> = {
  "/": `${SITE_TITLE} | Wedding Photography in Sri Lanka`,
  "/services": `Services | ${SITE_TITLE}`,
  "/about": `About Us | ${SITE_TITLE}`,
  "/portfolio": `Portfolio | ${SITE_TITLE}`,
  "/tips": `Tips & Inspiration | ${SITE_TITLE}`,
  "/contact": `Contact Us | ${SITE_TITLE}`,
  "/slogan": `Our Promise | ${SITE_TITLE}`,
  "/privacy": `Privacy Policy | ${SITE_TITLE}`,
};

const pageTitleFor = (pathname: string, title?: string) => {
  if (title) return `${title} | ${SITE_TITLE}`;
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (PAGE_TITLES[path]) return PAGE_TITLES[path];
  if (path.startsWith("/portfolio/")) return PAGE_TITLES["/portfolio"];
  return PAGE_TITLES["/"];
};

const Layout = ({ children, title }: { children: ReactNode; title?: string }) => {
  const { pathname } = useLocation();
  const { isLoaded } = useSiteSettings();

  // Home waits for its first big photo instead (see HeroSlider).
  useEffect(() => {
    if (isLoaded && pathname !== "/") hideSiteLoader();
  }, [isLoaded, pathname]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    document.title = pageTitleFor(pathname, title);
  }, [pathname, title]);

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      <Header />
      <MotionMain
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        {children}
      </MotionMain>
      <Footer />
    </div>
  );
};

export default Layout;
