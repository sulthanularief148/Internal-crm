import type { MetadataRoute } from 'next';

/** Lets the panel sit on a phone's home screen and receive shared photos. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'WebFarm',
    short_name: 'WebFarm',
    description: 'The WebFarm admin panel.',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#120d20',
    theme_color: '#120d20',
    lang: 'en-IN',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Add a bill', url: '/?add=bill' },
      { name: 'Log a call', url: '/?add=touch' },
      { name: 'New task', url: '/?add=task' },
    ],
    share_target: {
      action: '/share/in',
      method: 'post',
      enctype: 'multipart/form-data',
      params: { title: 'title', text: 'text', url: 'url', files: [{ name: 'photo', accept: ['image/*', 'application/pdf'] }] },
    },
  };
}
