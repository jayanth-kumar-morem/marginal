import type { MetadataRoute } from 'next';

/** The installable-app manifest. The colours are the brand tokens `globals.css` defines. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Marginal: pay only for what you didn’t already know',
    short_name: 'Marginal',
    description: 'A private marketplace for research, tips and data, priced by what’s new to you.',
    start_url: '/',
    display: 'standalone',
    background_color: '#070a14',
    theme_color: '#FF204E',
  };
}
