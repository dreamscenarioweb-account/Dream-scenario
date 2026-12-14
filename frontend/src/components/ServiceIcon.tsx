import { lazy, Suspense } from "react";
import { customIconsMap } from "@/components/CustomIcons";

type IconProps = { name: string; className?: string; strokeWidth?: number; size?: number };

// Only needed when an admin picks a Lucide icon by name, so it is loaded
// separately instead of being part of the main file every visitor downloads.
const LucideByName = lazy(() => import("@/components/LucideByName"));

/** Service icon: one of our custom drawings, or a Lucide icon by name. */
const ServiceIcon = ({ name, className, strokeWidth = 2, size = 32 }: IconProps) => {
  const CustomIconComponent = customIconsMap[name];
  if (CustomIconComponent) {
    return <CustomIconComponent className={className} size={size} strokeWidth={strokeWidth} />;
  }
  return (
    <Suspense fallback={<span className={className} style={{ display: "inline-block", width: size, height: size }} />}>
      <LucideByName name={name} className={className} strokeWidth={strokeWidth} size={size} />
    </Suspense>
  );
};

export default ServiceIcon;
