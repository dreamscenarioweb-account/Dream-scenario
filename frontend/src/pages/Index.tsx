import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import Layout from "@/components/Layout";
import HeroSlider from "@/components/HeroSlider";
import SectionTitle from "@/components/SectionTitle";
import { ScrollReveal, StaggerReveal, StaggerItem, HoverCard } from "@/components/animations";
import { fetchPublicServices, fetchPublicAlbums, fetchPublicTestimonials, fetchPublicBlogPosts, fetchPublicShowcase } from "@/lib/publicApi";
import ServiceIcon from "@/components/ServiceIcon";
import type { Service, Album, Testimonial, BlogPost, ShowcaseItem } from "@/types";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import hero3 from "@/assets/hero-3.jpg";
import { optimizedImage, imgFallback } from "@/lib/image";

const Index = () => {
  const { getSetting, getImage } = useSiteSettings();
  const sloganTitle = getSetting("slogan_title");
  const sloganSubtitle = getSetting("slogan_subtitle");
  const sloganDescription = getSetting("slogan_description");
  const sloganImageUrl = getImage("slogan_image_url", hero3);

  const [services, setServices] = useState<Service[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [tips, setTips] = useState<BlogPost[]>([]);
  const [showcaseItems, setShowcaseItems] = useState<ShowcaseItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchPublicServices().catch(() => ({ data: [] })),
      fetchPublicAlbums().catch(() => ({ data: [] })),
      fetchPublicTestimonials().catch(() => ({ data: [] })),
      fetchPublicBlogPosts().catch(() => ({ data: [] })),
      fetchPublicShowcase().catch(() => ({ data: [] })),
    ]).then(([servicesRes, albumsRes, testimonialsRes, tipsRes, showcaseRes]) => {
      if (Array.isArray(servicesRes.data)) setServices(servicesRes.data);
      if (Array.isArray(albumsRes.data)) setAlbums(albumsRes.data.slice(0, 6));
      if (Array.isArray(testimonialsRes.data)) setTestimonials(testimonialsRes.data.slice(0, 3));
      if (Array.isArray(tipsRes.data)) setTips(tipsRes.data.slice(0, 2));
      if (Array.isArray(showcaseRes.data)) {
        const activeShowcase = showcaseRes.data
          .filter((item: ShowcaseItem) => item.is_active !== false)
          .sort((a: ShowcaseItem, b: ShowcaseItem) => (a.display_order || 0) - (b.display_order || 0));
        setShowcaseItems(activeShowcase);
      }
      setLoading(false);
    });
  }, []);

  return (
    <Layout>
      <HeroSlider />

      {/* Services Section */}
      {services.length > 0 && (
        <section className="pt-20 pb-12 px-4">
          <div className="container mx-auto">
            <SectionTitle
              title="Our Services"
              subtitle="With 8 years of experience in capturing celebrations across the globe, our team is here to make sure you have the best day of your life."
              titleClassName="uppercase !text-2xl md:!text-4xl"
            />
            <StaggerReveal className="grid grid-cols-1 md:grid-cols-3 mt-12 max-w-5xl mx-auto">
              {[...services].sort((a, b) => a.display_order - b.display_order).slice(0, 3).map((s: Service) => (
                // A fine line separates the services: across on phones, upright on wider screens
                <StaggerItem
                  key={s.id || s.title}
                  className="relative py-9 md:py-2 md:px-6 before:absolute before:bg-border before:left-1/2 before:top-0 before:h-px before:w-12 before:-translate-x-1/2 md:before:left-0 md:before:h-full md:before:w-px md:before:translate-x-0 first:before:hidden first:pt-0 md:first:pt-2"
                >
                  <HoverCard className="text-center flex flex-col items-center h-full max-w-sm mx-auto">
                    <div className="service-badge w-24 h-24 flex items-center justify-center mb-6 text-white">
                      <ServiceIcon name={s.icon_name} className="w-[58px] h-[58px]" strokeWidth={0.56} size={58} />
                    </div>

                    <h3 className="font-display text-lg tracking-[0.15em] lg:tracking-[0.2em] uppercase text-primary">
                      {s.title}
                    </h3>

                    {s.description && (
                      <p className="font-body text-xs md:text-sm text-muted-foreground leading-relaxed max-w-xs mt-3 font-light">
                        {s.description}
                      </p>
                    )}
                  </HoverCard>
                </StaggerItem>
              ))}
            </StaggerReveal>
            <ScrollReveal className="text-center mt-10">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/services"
                  className="inline-block font-body text-xs font-medium tracking-[0.15em] uppercase px-10 py-4 bg-transparent border border-[#232323] text-[#232323] hover:bg-[#232323] hover:text-white transition-all duration-300 hover:scale-[1.01] active:scale-95 rounded-sm"
                >
                  Know More
                </Link>
              </motion.div>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* Slogan Section */}
      <section className="relative py-12 bg-muted/20 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            {/* Left Image column */}
            <div className="md:col-span-5 relative z-10 mb-8 md:mb-0 flex items-center justify-center">
              <ScrollReveal className="w-full">
                <div className="overflow-hidden rounded-sm shadow-xl">
                  {sloganImageUrl ? (
                    <motion.img
                      key={sloganImageUrl}
                      src={optimizedImage(sloganImageUrl, 1080)}
                      onError={imgFallback(sloganImageUrl)}
                      alt={sloganTitle}
                      className="w-full h-auto object-contain z-10"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.7 }}
                    />
                  ) : (
                    // Keeps the space while the photo is loading, so the text beside it doesn't jump.
                    <div className="w-full aspect-[4/5] bg-muted/40" />
                  )}
                </div>
              </ScrollReveal>
            </div>
            {/* Right Slogan Text column — slides in from behind the image */}
            <div className="md:col-span-7 md:pl-8 space-y-6">
              <ScrollReveal
                variants={{ hidden: { opacity: 0, x: -200 }, visible: { opacity: 1, x: 0 } }}
                delay={0.3}
              >
                <span className="font-body text-xs md:text-sm text-accent tracking-[0.25em] uppercase block mb-2">
                  {sloganSubtitle}
                </span>
                <h2 className="font-display text-2xl md:text-4xl text-primary leading-snug uppercase mb-4">
                  {sloganTitle}
                </h2>
                <p className="font-body text-sm text-muted-foreground leading-loose font-light max-w-xl">
                  {sloganDescription}
                </p>
                <div className="pt-4">
                  <Link
                    to="/slogan"
                    className="inline-flex items-center gap-4 font-body text-xs font-semibold tracking-[0.2em] uppercase text-foreground hover:text-accent transition-colors pl-4 border-l border-foreground hover:border-accent py-1"
                  >
                    Read More
                  </Link>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Stories We've Told / Showcase Section */}
      {showcaseItems.length > 0 && (
        <section className="dark-showcase bg-muted/20 text-foreground">
          <div className="container mx-auto px-4">
            <SectionTitle title="Stories We've Told" titleClassName="uppercase !text-2xl md:!text-4xl" />
          </div>

          <div className="showcase-track-container">
            <div className="showcase-track">
              {[...showcaseItems.slice(0, 12), ...showcaseItems.slice(0, 12)].map((item, index) => (
                <div key={`${item.id}-${index}`} className="showcase-item">
                  <div className="showcase-image-wrap group">
                    <img
                      src={optimizedImage(item.image_url, 828)}
                      onError={imgFallback(item.image_url)}
                      alt={item.title}
                      width={340}
                      height={453}
                      loading="lazy"
                    />
                    <div className="showcase-grain" />
                  </div>
                  <div className="showcase-meta">
                    <span className="showcase-category">
                      {item.category}
                    </span>
                    <h3 className="showcase-item-title text-foreground">
                      {item.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </section>
      )}

      {/* Featured Albums */}
      {albums.length > 0 && (
        <section className="py-12 px-4">
          <div className="container mx-auto">
            <SectionTitle
              title="Featured Albums"
              subtitle="Throughout the years we have had the opportunity to photograph many wonderful couples."
              titleClassName="uppercase !text-2xl md:!text-4xl"
            />
            <StaggerReveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {albums.map((a: Album) => (
                <StaggerItem key={a.id || a.title} className="group relative overflow-hidden block rounded-sm shadow-sm">
                  <Link to={a.slug ? `/portfolio/${a.slug}` : "/portfolio"} className="block w-full h-full">
                    <motion.img
                      src={optimizedImage(a.cover_image_url, 828)}
                      onError={imgFallback(a.cover_image_url)}
                      alt={a.title}
                      loading="lazy"
                      width={800}
                      height={800}
                      className="w-full aspect-[3/2] object-cover rounded-sm"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.7 }}
                    />
                    <div className="absolute inset-0 bg-hero-overlay/0 group-hover:bg-hero-overlay/30 transition-all duration-500 flex items-end p-6">
                      <div className="translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                        <h3 className="font-display text-xl text-primary-foreground">{a.title}</h3>
                        <p className="font-body text-xs text-primary-foreground/70">{a.category || "Wedding Shoot"}</p>
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerReveal>
            <ScrollReveal className="text-center mt-10">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-block">
                <Link
                  to="/portfolio"
                  className="inline-block font-body text-xs font-medium tracking-[0.15em] uppercase px-10 py-4 bg-transparent border border-[#232323] text-[#232323] hover:bg-[#232323] hover:text-white transition-all duration-300 hover:scale-[1.01] active:scale-95 rounded-sm"
                >
                  View All Albums
                </Link>
              </motion.div>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="bg-[#232323] py-14 md:py-20 px-4 text-white">
          <div className="container mx-auto">
            <SectionTitle
              title="What Others Have Experienced"
              subtitle="You deserve the absolute best. That's why we want to make sure we are the right choice for you."
              light={true}
              titleClassName="!text-2xl md:!text-4xl !text-white"
            />
            <StaggerReveal className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((t: Testimonial) => (
                <StaggerItem key={t.id || t.couple}>
                  <HoverCard className="bg-white/5 border border-white/10 p-10 h-full backdrop-blur-sm hover:bg-white/10 transition-colors flex flex-col justify-center items-center text-center rounded-lg shadow-luxury">
                    {t.image_url && (
                      <div className="mb-6">
                        <img 
                          src={optimizedImage(t.image_url, 256)}
                          onError={imgFallback(t.image_url)}
                          alt={t.couple} 
                          className="w-24 h-24 rounded-full object-cover border-2 border-white/20 shadow-lg mx-auto"
                        />
                      </div>
                    )}
                    <span className="text-white/30 text-5xl font-display leading-[0] block mb-4 opacity-50">"</span>
                    <p className="font-body text-sm md:text-base text-white/80 leading-loose italic mb-8 flex-grow font-light">
                      {t.quote}
                    </p>
                    <h4 className="font-display text-xl md:text-2xl text-white">{t.couple}</h4>
                    <div className="w-12 h-px bg-white/20 mt-4 mx-auto" />
                  </HoverCard>
                </StaggerItem>
              ))}
            </StaggerReveal>
          </div>
        </section>
      )}

      {/* Tips Preview */}
      {tips.length > 0 && (
        <section className="py-20 px-4">
          <div className="container mx-auto">
            <SectionTitle
              title="Wedding Inspiration & Tips"
              subtitle="Wedding Planning Tips to better organise your wedding & make your wedding unforgettable!"
            />
            <StaggerReveal className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {tips.map((tip: BlogPost) => (
                <StaggerItem key={tip.id || tip.title}>
                  <Link to="/tips" className="group block">
                    <span className="font-body text-xs tracking-[0.1em] uppercase text-accent">{tip.category || "Tips"}</span>
                    <h3 className="font-display text-2xl mt-2 mb-2 group-hover:text-accent transition-colors">{tip.title}</h3>
                    <p className="font-body text-sm text-muted-foreground">{tip.excerpt}</p>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerReveal>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-14 md:py-20 px-4 text-center overflow-hidden bg-[#434343]">
        <ScrollReveal>
          <h2 className="font-display text-2xl md:text-4xl text-white mb-4">
            Ready to Tell Your Story?
          </h2>
          <p className="font-body text-sm text-white/80 mb-8 max-w-lg mx-auto">
            Let us capture the moments that matter most. Get in touch to discuss your special day.
          </p>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-block">
            <Link
              to="/contact"
              className="inline-block font-body text-xs font-medium tracking-[0.15em] uppercase px-12 py-5 bg-white text-[#232323] hover:bg-[#232323] hover:text-white border border-transparent shadow-luxury hover:shadow-luxury-hover transition-all duration-300 translate-y-0 hover:-translate-y-0.5 hover:scale-[1.01] active:scale-95 rounded-sm"
            >
              Request a Quote
            </Link>
          </motion.div>
        </ScrollReveal>
      </section>
    </Layout>
  );
};

export default Index;
