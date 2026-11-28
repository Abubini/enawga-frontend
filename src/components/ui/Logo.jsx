// The logo already contains the icon AND the "Enawga" text, so it is just an image.
// Both theme versions are rendered and CSS shows the right one, so switching theme never flickers.
//   variant="auto"  follows the current theme (default)
//   variant="light" always the light-mode file (for a light background)
//   variant="dark"  always the dark-mode file (for a dark background)
//
// Size: the `size` prop (26 in sidebars, 28 by default) is multiplied by LOGO_HEIGHT_RATIO to get the logo's height
// in px. CSS scales it down on small screens. To make the logo bigger or smaller everywhere, change only the ratio.
const LOGO_HEIGHT_RATIO = 3;

export default function Logo({ size = 28, variant = 'auto', className = '' }) {
  const height = Math.round(size * LOGO_HEIGHT_RATIO);
  return (
    <span
      className={`enawga-logo ${variant !== 'auto' ? 'logo-fixed' : ''} ${className}`}
      style={{ '--logo-h': `${height}px` }}
    >
      {variant !== 'dark' && <img className="logo-light" src="/logow.svg" alt="Enawga" />}
      {variant !== 'light' && <img className="logo-dark" src="/logod.svg" alt="Enawga" />}
    </span>
  );
}