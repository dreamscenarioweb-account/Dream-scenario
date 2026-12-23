import { useState } from "react";
import { motion } from "framer-motion";
import Layout from "@/components/Layout";
import SectionTitle from "@/components/SectionTitle";
import { ScrollReveal, StaggerReveal, StaggerItem, fadeLeft, fadeRight } from "@/components/animations";
import { Mail, Phone, MapPin, Instagram, Facebook, Youtube, MessageCircle } from "lucide-react";
import hero3 from "@/assets/hero-3.jpg";
import { useToast } from "@/hooks/use-toast";
import { submitQuote } from "@/lib/publicApi";
import TikTokIcon from "@/components/TikTokIcon";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { socialHref, mailtoHref, telHref, whatsappHref } from "@/lib/contactLinks";
import { optimizedImage, optimizedSrcSet, imgFallback } from "@/lib/image";

const Contact = () => {
  const { toast } = useToast();
  const { settings, getSetting, getImage } = useSiteSettings();
  const [form, setForm] = useState({
    name: "", email: "", phone: "", date: "", venue: "", message: "", service: "wedding",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await submitQuote({
        names: form.name,
        email: form.email,
        phone: form.phone,
        event_type: form.service,
        event_date: form.date,
        event_venue: form.venue,
        message: form.message,
        budget: "",
        hear_about_us: "",
      });
      toast({ title: "Thank you!", description: "We've received your inquiry and will get back to you within 24 hours." });
      setForm({ name: "", email: "", phone: "", date: "", venue: "", message: "", service: "wedding" });
    } catch {
      toast({ title: "Error", description: "Failed to send your message. Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const contactEmail = settings.contact_email || "info@dreamscenariophotography.com";
  const contactPhone = settings.contact_phone || "+1 (555) 123-4567";
  const contactAddress = settings.address || "Worldwide Coverage";
  const socialLinks = [
    { url: getSetting("instagram_url"), label: "Instagram", Icon: Instagram },
    { url: getSetting("facebook_url"), label: "Facebook", Icon: Facebook },
    { url: getSetting("youtube_url"), label: "YouTube", Icon: Youtube },
    { url: getSetting("tiktok_url"), label: "TikTok", Icon: TikTokIcon },
  ]
    .map((s) => ({ ...s, url: socialHref(s.url) }))
    .filter((s) => s.url);
  const whatsappUrl = whatsappHref(settings.contact_phone);
  const heroImage = getImage("hero_image_contact", hero3);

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
            alt="Contact"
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
          <h1 className="font-display text-5xl md:text-7xl text-white drop-shadow-xl tracking-wide uppercase">Contact Us</h1>
          <p className="font-body text-sm md:text-base text-white/90 tracking-[0.3em] uppercase mt-6">LET'S PLAN YOUR SPECIAL DAY</p>
        </motion.div>
      </section>

      {/* Contact Form & Info */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <SectionTitle title="Request a Quote" subtitle="Fill out the form below and we'll get back to you within 24 hours." />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 max-w-6xl mx-auto">
            {/* Form */}
            <ScrollReveal variants={fadeLeft} className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { label: "Your Name *", name: "name", type: "text", required: true },
                    { label: "Email Address *", name: "email", type: "email", required: true },
                    { label: "Phone Number", name: "phone", type: "tel" },
                    { label: "Wedding Date", name: "date", type: "date" },
                    { label: "Venue / Location", name: "venue", type: "text" },
                  ].map((field, i) => (
                    <motion.div
                      key={field.name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + i * 0.08, duration: 0.4 }}
                    >
                      <label className="font-body text-xs tracking-[0.1em] uppercase text-muted-foreground block mb-2">{field.label}</label>
                      <input
                        type={field.type}
                        name={field.name}
                        value={form[field.name as keyof typeof form]}
                        onChange={handleChange}
                        required={field.required}
                        className="w-full border-t-0 border-l-0 border-r-0 border-b border-border bg-transparent px-0 py-3 font-body text-sm text-foreground focus:outline-none focus:border-accent focus:ring-0 transition-colors"
                      />
                    </motion.div>
                  ))}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.4 }}
                  >
                    <label className="font-body text-xs tracking-[0.1em] uppercase text-muted-foreground block mb-2">Service Type</label>
                    <select
                      name="service"
                      value={form.service}
                      onChange={handleChange}
                      className="w-full border-t-0 border-l-0 border-r-0 border-b border-border bg-transparent px-0 py-3 font-body text-sm text-foreground focus:outline-none focus:border-accent focus:ring-0 transition-colors"
                    >
                      <option value="wedding">Wedding Photography</option>
                      <option value="engagement">Engagement Shoot</option>
                      <option value="casual">Casual Shoot</option>
                      <option value="other">Other</option>
                    </select>
                  </motion.div>
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9, duration: 0.4 }}
                >
                  <label className="font-body text-xs tracking-[0.1em] uppercase text-muted-foreground block mb-2">Your Message *</label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    className="w-full border-t-0 border-l-0 border-r-0 border-b border-border bg-transparent px-0 py-3 font-body text-sm text-foreground focus:outline-none focus:border-accent focus:ring-0 transition-colors resize-none"
                    placeholder="Tell us about your special day..."
                  />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1, duration: 0.4 }}
                  className="pt-4"
                >
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-block font-body text-xs font-medium tracking-[0.15em] uppercase px-12 py-5 bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground shadow-luxury hover:shadow-luxury-hover transition-all duration-300 translate-y-0 hover:-translate-y-0.5 hover:scale-[1.01] active:scale-95 rounded-sm w-full md:w-auto disabled:opacity-50"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isSubmitting ? "Sending..." : "Send Message"}
                  </motion.button>
                </motion.div>
              </form>
            </ScrollReveal>

            {/* Contact Info */}
            <ScrollReveal variants={fadeRight} delay={0.3}>
              <StaggerReveal className="space-y-8">
                <StaggerItem>
                  <h3 className="font-display text-2xl mb-4">Contact Info</h3>
                  <div className="space-y-4">
                    {[
                      { icon: Mail, label: "Email", value: contactEmail, href: mailtoHref(settings.contact_email) },
                      { icon: Phone, label: "Phone", value: contactPhone, href: telHref(settings.contact_phone) },
                      ...(whatsappUrl ? [{ icon: MessageCircle, label: "WhatsApp", value: "Chat with us on WhatsApp", href: whatsappUrl }] : []),
                      { icon: MapPin, label: "Location", value: contactAddress, href: "" },
                    ].map((item) => (
                      <motion.div
                        key={item.label}
                        className="flex items-start gap-3"
                        whileHover={{ x: 4 }}
                        transition={{ duration: 0.2 }}
                      >
                        <item.icon size={18} className="text-accent mt-0.5" />
                        <div>
                          <p className="font-body text-xs text-muted-foreground uppercase tracking-wider">{item.label}</p>
                          {item.href ? (
                            <a
                              href={item.href}
                              {...(item.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                              className="font-body text-sm hover:text-accent transition-colors"
                            >
                              {item.value}
                            </a>
                          ) : (
                            <p className="font-body text-sm">{item.value}</p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </StaggerItem>

                {socialLinks.length > 0 && (
                <StaggerItem>
                  <h3 className="font-display text-2xl mb-4">Follow Us</h3>
                  <div className="flex gap-4">
                    {socialLinks.map(({ url, label, Icon }) => (
                      <motion.a
                        key={label}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-accent transition-colors"
                        aria-label={label}
                        whileHover={{ scale: 1.3, rotate: 5 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <Icon size={22} />
                      </motion.a>
                    ))}
                  </div>
                </StaggerItem>
                )}

                <StaggerItem>
                  <div className="bg-section-alt p-6">
                    <h4 className="font-display text-xl mb-2">Office Hours</h4>
                    <p className="font-body text-sm text-muted-foreground">Monday – Friday: 9am – 6pm</p>
                    <p className="font-body text-sm text-muted-foreground">Saturday: 10am – 4pm</p>
                    <p className="font-body text-sm text-muted-foreground">Sunday: By appointment only</p>
                  </div>
                </StaggerItem>
              </StaggerReveal>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
