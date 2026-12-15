// TikTok logo as a line icon, drawn to match the other social icons (lucide-react
// has no brand icons for TikTok). Path from Tabler Icons "brand-tiktok" (MIT licence).
interface TikTokIconProps {
  size?: number;
  className?: string;
  strokeWidth?: number;
}

const TikTokIcon = ({ size = 24, className, strokeWidth = 2 }: TikTokIconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M21 7.917v4.034a9.948 9.948 0 0 1 -5 -1.951v4.5a6.5 6.5 0 1 1 -8 -6.326v4.326a2.5 2.5 0 1 0 4 2v-11.5h4.083a6.005 6.005 0 0 0 4.917 4.917z" />
  </svg>
);

export default TikTokIcon;
