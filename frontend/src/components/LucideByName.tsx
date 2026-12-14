import { lazy, Suspense, type ComponentType } from "react";
import dynamicIconImports from "lucide-react/dynamicIconImports";
import { Briefcase } from "lucide-react";

type IconProps = { name: string; className?: string; strokeWidth?: number; size?: number };
type LucideComponent = ComponentType<Omit<IconProps, "name">>;
type IconKey = keyof typeof dynamicIconImports;

// Admin stores icon names like "MapPin"; Lucide files are named "map-pin".
// Compare without dashes or capitals so "MapPin" finds "map-pin".
const keyByName = new Map<string, IconKey>(
  (Object.keys(dynamicIconImports) as IconKey[]).map((k) => [k.replace(/-/g, ""), k]),
);
const cache = new Map<IconKey, LucideComponent>();

const getIcon = (key: IconKey): LucideComponent => {
  let Icon = cache.get(key);
  if (!Icon) {
    Icon = lazy(dynamicIconImports[key]) as unknown as LucideComponent;
    cache.set(key, Icon);
  }
  return Icon;
};

/** Loads just the one Lucide icon that was picked, instead of all 1,500+. */
const LucideByName = ({ name, className, strokeWidth, size }: IconProps) => {
  const key = keyByName.get((name || "").toLowerCase());
  if (!key) return <Briefcase className={className} strokeWidth={strokeWidth} size={size} />;
  const Icon = getIcon(key);
  return (
    <Suspense fallback={<span className={className} style={{ display: "inline-block", width: size, height: size }} />}>
      <Icon className={className} strokeWidth={strokeWidth} size={size} />
    </Suspense>
  );
};

export default LucideByName;
