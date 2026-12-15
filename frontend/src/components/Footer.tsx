import { Link } from "react-router-dom";
import { Instagram, Facebook, Youtube, Mail, Phone, MapPin } from "lucide-react";
import { StaggerReveal, StaggerItem } from "./animations";
import TikTokIcon from "./TikTokIcon";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { socialHref, mailtoHref, telHref } from "@/lib/contactLinks";

const Footer = () => {
  const { settings, getSetting } = useSiteSettings();
  const siteName = getSetting("site_name");
  const contactEmail = getSetting("contact_email");
  const contactPhone = getSetting("contact_phone");
  const address = getSetting("address");
  const instagramUrl = getSetting("instagram_url");
  const facebookUrl = getSetting("facebook_url");
  const youtubeUrl = getSetting("youtube_url");
  const tiktokUrl = getSetting("tiktok_url");
  const socialLinks = [
    { url: instagramUrl, label: "Instagram", Icon: Instagram },
    { url: facebookUrl, label: "Facebook", Icon: Facebook },
    { url: youtubeUrl, label: "YouTube", Icon: Youtube },
    { url: tiktokUrl, label: "TikTok", Icon: TikTokIcon },
  ]
    .map((s) => ({ ...s, url: socialHref(s.url) }))
    .filter((s) => s.url);
  const contactItems = [
    { key: "email", Icon: Mail, value: contactEmail, href: mailtoHref(settings.contact_email) },
    { key: "phone", Icon: Phone, value: contactPhone, href: telHref(settings.contact_phone) },
    { key: "address", Icon: MapPin, value: address, href: "" },
  ];

  return (
    <footer className="bg-[#232323] text-white/90">
      <div className="container mx-auto px-4 py-16">
        <StaggerReveal className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand */}
          <StaggerItem>
            <h3 className="font-display text-2xl md:text-3xl tracking-[0.15em] uppercase mb-4">
              {siteName}
            </h3>
            <p className="font-body text-sm leading-relaxed opacity-70">
              Light, airy, and beautifully ethereal. Capturing your love story with artistry and passion.
            </p>
            {socialLinks.length > 0 && (
              <div className="flex gap-4 mt-8">
                {socialLinks.map(({ url, label, Icon }) => (
                  <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 hover:text-white transition-all duration-300" aria-label={label}>
                    <Icon size={24} />
                  </a>
                ))}
              </div>
            )}
          </StaggerItem>

          {/* Quick Links */}
          <StaggerItem>
            <h4 className="font-display text-xl mb-4">Quick Links</h4>
            <div className="flex flex-col gap-3">
              {[
                { label: "Home", path: "/" },
                { label: "Services", path: "/services" },
                { label: "Portfolio", path: "/portfolio" },
                { label: "About Us", path: "/about" },
                { label: "Tips & Blog", path: "/tips" },
                { label: "Contact", path: "/contact" },
              ].map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="font-body text-sm opacity-70 hover:opacity-100 transition-opacity"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </StaggerItem>

          {/* Contact Info */}
          <StaggerItem>
            <h4 className="font-display text-xl mb-4">Get in Touch</h4>
            <div className="flex flex-col gap-3">
              {contactItems.map(({ key, Icon, value, href }) => (
                <div key={key} className="flex items-center gap-3">
                  <Icon size={16} className="opacity-70" />
                  {href ? (
                    <a href={href} className="font-body text-sm opacity-70 hover:opacity-100 transition-opacity">{value}</a>
                  ) : (
                    <span className="font-body text-sm opacity-70">{value}</span>
                  )}
                </div>
              ))}
            </div>
          </StaggerItem>
        </StaggerReveal>

        {/* Not wrapped in a scroll animation: at the very bottom of the page it could
            never scroll far enough into view to trigger, so it stayed invisible. */}
        <div className="border-t border-white/10 mt-12 pt-8 text-center">
          <p className="font-body text-xs opacity-50">
            &copy; {new Date().getFullYear()} {siteName}. All rights reserved.
            <span className="mx-2">·</span>
            <Link to="/privacy" className="hover:opacity-100 underline-offset-4 hover:underline">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
