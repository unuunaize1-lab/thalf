import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'THALF Chocolates | Handcrafted Luxury',
    short_name: 'THALF',
    description: 'Homemade sweetness, wrapped in memories. Handcrafted luxury chocolates and custom hampers.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FAF7F2',
    theme_color: '#1F1610',
    categories: ['shopping', 'food', 'lifestyle'],
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Shop Chocolates',
        short_name: 'Shop',
        description: 'Browse our artisanal chocolate collection',
        url: '/shop',
        icons: [{ src: '/icon-192.png', sizes: '192x192' }],
      },
      {
        name: 'My Profile & Orders',
        short_name: 'Orders',
        description: 'View your orders and account status',
        url: '/profile',
        icons: [{ src: '/icon-192.png', sizes: '192x192' }],
      },
      {
        name: 'Admin Portal',
        short_name: 'Admin',
        description: 'Management portal for orders and inventory',
        url: '/secret-admin',
        icons: [{ src: '/icon-192.png', sizes: '192x192' }],
      },
    ],
  };
}

