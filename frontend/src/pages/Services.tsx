import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import Layout from "@/components/Layout";
import SectionTitle from "@/components/SectionTitle";
import { ScrollReveal, StaggerReveal, StaggerItem, HoverCard } from "@/components/animations";
import { fetchPublicServices } from "@/lib/publicApi";
import ServiceIcon from "@/components/ServiceIcon";
import type { Service } from "@/types";
import hero2 from "@/assets/hero-2.jpg";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { optimizedImage, optimizedSrcSet, imgFallback } from "@/lib/image";


const Services = () => {
  const [servicesList, setServicesList] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const { getSetting, getImage } = useSiteSettings();
  const heroImage = getImage("hero_image_services", hero2);


  useEffect(() => {
    fetchPublicServices()
      .then((res) => {
        if (Array.isArray(res.data)) setServicesList(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      {/* Hero */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden bg-hero-overlay">
        {heroImage && (
          <motion.img
            key={heroImage}
            src={optimizedImage(heroImage, 1920)}
            srcSet={optimizedSrcSet(heroImage, [828, 1080, 1920])}
            sizes="100vw"
            onError={imgFallback(heroImage)}
            alt="Services"
            className="absolute inset-0 w-full h-full object-cover origin-center"
            width={1920}
            height={1080}
            style={{ animation: "kenburns 15s ease-out forwards" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          />
        )}
        <div className="absolute inset-0 bg-hero-overlay/30 backdrop-blur-[2px]" />
        <motion.div
          className="relative z-10 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Title gently settles into place, then the tagline rises */}
          <motion.h1
            className="font-display text-5xl md:text-7xl text-white drop-shadow-xl tracking-wide uppercase"
            initial={{ opacity: 0, y: 24, scale: 1.06 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            Our Services
          </motion.h1>
          <motion.p
            className="font-body text-sm md:text-base text-white/90 tracking-[0.3em] uppercase mt-6"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.1, ease: "easeOut" }}
          >
            CAPTURING LIFE'S BEAUTIFUL MOMENTS
          </motion.p>
        </motion.div>
      </section>

      {/* Services Detail */}
      <section className="pt-20 pb-16 md:pb-10 px-4">
        <div className="container mx-auto">
          <SectionTitle title="What We Offer" subtitle="With 8 years of experience in capturing celebrations across the globe, we offer a range of photography services tailored to your needs." />

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
            </div>
          ) : servicesList.length === 0 ? (
            <p className="text-center text-muted-foreground py-16 font-body">Services coming soon. Check back later!</p>
          ) : (
            <StaggerReveal className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12 md:gap-y-16 mt-16">
              {[...servicesList].sort((a, b) => a.display_order - b.display_order).map((service: Service, i: number) => (
                <StaggerItem key={service.id || service.title}>
                  <HoverCard className="text-center flex flex-col items-center h-full max-w-sm mx-auto transition-transform duration-500 hover:scale-[1.02]">
                    {/* Circle Icon Container */}
                    {/* Icon circle pops in when scrolled into view; icon sways on hover */}
                    <motion.div
                      className="w-24 h-24 bg-[hsl(206,21%,63%)] hover:bg-[hsl(206,21%,58%)] rounded-full flex items-center justify-center mb-6 text-white shadow-md transition-colors duration-500"
                      initial={{ scale: 0.6, opacity: 0, rotate: -20 }}
                      whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
                      viewport={{ once: true, margin: "-60px" }}
                      transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.15 }}
                    >
                      <motion.span
                        className="inline-flex"
                        whileHover={{ rotate: [0, -10, 10, -6, 0] }}
                        transition={{ duration: 0.8 }}
                      >
                        <ServiceIcon name={service.icon_name} className="w-16 h-16" strokeWidth={0.5} size={64} />
                      </motion.span>
                    </motion.div>

                    <h3 className="font-display text-lg tracking-[0.2em] uppercase text-primary mb-3">
                      {service.title}
                    </h3>
                    
                    <p className={`font-body text-xs md:text-sm text-muted-foreground leading-relaxed max-w-xs mb-6 flex-grow font-light ${service.description ? "" : "hidden md:block"}`}>
                      {service.description}
                    </p>

                    {service.features && service.features.length > 0 && (
                      <ul className="space-y-2 pt-2 w-full text-center">
                        {service.features.map((f: string) => (
                          <li key={f} className="font-body text-xs text-muted-foreground/80 flex items-center justify-center gap-2">
                            <span className="w-1 h-1 bg-[hsl(206,21%,63%)] rounded-full" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    )}
                  </HoverCard>
                </StaggerItem>
              ))}
            </StaggerReveal>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Services;
