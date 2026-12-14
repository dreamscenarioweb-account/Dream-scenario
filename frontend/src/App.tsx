import { lazy, Suspense } from "react";
import { MotionConfig } from "framer-motion";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SpeedInsights } from "@vercel/speed-insights/react";
import Index from "./pages/Index";
import Services from "./pages/Services";
import About from "./pages/About";
import Portfolio from "./pages/Portfolio";
import Album from "./pages/Album";
import Tips from "./pages/Tips";
import Contact from "./pages/Contact";
import Slogan from "./pages/Slogan";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/Privacy";
import { SiteSettingsProvider } from "./contexts/SiteSettingsContext";

// Admin pages are loaded only when someone opens /admin, so normal visitors
// download a much smaller file and the site opens faster.
const AdminRoot = lazy(() => import("./components/admin/AdminRoot"));
const ProtectedRoute = lazy(() => import("./components/admin/ProtectedRoute"));
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const Login = lazy(() => import("./pages/admin/Login"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const Albums = lazy(() => import("./pages/admin/Albums"));
const AlbumPhotos = lazy(() => import("./pages/admin/AlbumPhotos"));
const Categories = lazy(() => import("./pages/admin/Categories"));
const HeroSlides = lazy(() => import("./pages/admin/HeroSlides"));
const Showcase = lazy(() => import("./pages/admin/Showcase"));
const Testimonials = lazy(() => import("./pages/admin/Testimonials"));
const AdminServices = lazy(() => import("./pages/admin/Services"));
const Team = lazy(() => import("./pages/admin/Team"));
const Messages = lazy(() => import("./pages/admin/Messages"));
const Settings = lazy(() => import("./pages/admin/Settings"));
const BlogPosts = lazy(() => import("./pages/admin/BlogPosts"));

const AdminLoading = () => (
  <div className="flex h-screen w-screen items-center justify-center bg-white text-black">
    <div className="text-sm font-medium animate-pulse">Initializing Application...</div>
  </div>
);

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    {/* Respect the visitor's "reduce motion" setting: movement is skipped, fades stay. */}
    <MotionConfig reducedMotion="user">
    <TooltipProvider>
      <Toaster />
        <Sonner />
        <SiteSettingsProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Index />} />
              <Route path="/services" element={<Services />} />
              <Route path="/about" element={<About />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/portfolio/:id" element={<Album />} />
              <Route path="/tips" element={<Tips />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/slogan" element={<Slogan />} />
              <Route path="/privacy" element={<Privacy />} />

              {/* Admin Routes */}
              <Route element={<Suspense fallback={<AdminLoading />}><AdminRoot /></Suspense>}>
                <Route path="/admin/login" element={<Login />} />
                <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                  <Route index element={<Dashboard />} />
                  <Route path="albums" element={<Albums />} />
                  <Route path="albums/:id/photos" element={<AlbumPhotos />} />
                  <Route path="categories" element={<Categories />} />
                  <Route path="hero-slides" element={<HeroSlides />} />
                  <Route path="showcase" element={<Showcase />} />
                  <Route path="testimonials" element={<Testimonials />} />
                  <Route path="services" element={<AdminServices />} />
                  <Route path="team" element={<Team />} />
                  <Route path="messages" element={<Messages />} />
                  <Route path="blog-posts" element={<BlogPosts />} />
                  <Route path="settings" element={<Settings />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </SiteSettingsProvider>
        <SpeedInsights />
    </TooltipProvider>
    </MotionConfig>
  </QueryClientProvider>
);

export default App;
