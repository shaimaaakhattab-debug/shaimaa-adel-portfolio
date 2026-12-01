/**
 * Single source of truth for site-wide configuration.
 * Canonical URLs, sitemap, Open Graph URLs, JSON-LD and robots.txt all derive from SITE_URL.
 */

// Production URL (Cloudflare Pages). Change the domain here only.
export const SITE_URL = 'https://shaimaa-adel-portfolio.pages.dev';

export const SITE_NAME = 'Shaimaa Adel';

export const SITE_DESCRIPTION =
  'Portfolio of Shaimaa Adel, Senior Software Engineer and Team Lead with 7+ years of experience building enterprise-scale, cloud-native systems with .NET and AWS.';

export const OG_IMAGE = '/og-image.png';

export const CV_PATH = '/cv/Shaimaa-Adel-CV.pdf';

/**
 * Social and contact links.
 * An empty string hides the link everywhere (hero, footer, contact, JSON-LD).
 */
export const socials = {
  // NOTE: the CV only shows the word "LinkedIn". This URL comes from the earlier portfolio and must be confirmed.
  linkedin: 'https://linkedin.com/in/shaimaa-adel-07a18a139',
  // Set the GitHub profile URL here once confirmed. Empty = hidden everywhere.
  github: '',
  // Published with the owner's explicit authorisation. Empty = hidden everywhere.
  email: 'shaimaaakhattab@gmail.com',
  // Display format and tel: format of the phone number (owner-authorised). Empty = hidden everywhere.
  phone: '+20 115 308 7285',
  phoneTel: '+201153087285',
};
