import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Layout from "@/components/Layout";

const NotFound = ({ noindex = true }: { noindex?: boolean }) => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
    if (!noindex) return;
    // Tell search engines not to list this page.
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [location.pathname, noindex]);

  return (
    <Layout title="Page Not Found">
      <section className="min-h-[70vh] flex items-center justify-center px-4 pt-32 pb-20 bg-background">
        <div className="text-center max-w-xl">
          <p className="font-body text-xs tracking-[0.2em] uppercase text-accent mb-4">404</p>
          <h1 className="font-display text-4xl md:text-5xl mb-6">Page Not Found</h1>
          <p className="font-body text-sm md:text-base text-muted-foreground leading-relaxed mb-10">
            Sorry, the page you are looking for doesn&apos;t exist or has been moved.
          </p>
          <Link
            to="/"
            className="inline-block font-body text-xs font-medium tracking-[0.15em] uppercase px-12 py-5 bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground transition-colors duration-300 rounded-sm"
          >
            Back to Home
          </Link>
        </div>
      </section>
    </Layout>
  );
};

export default NotFound;
