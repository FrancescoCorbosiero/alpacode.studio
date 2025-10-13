// vite.config.js - Modern build configuration
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { imagetools } from 'vite-imagetools';
import { visualizer } from 'rollup-plugin-visualizer';
import path from 'path';

export default defineConfig(({ mode }) => {
  const isDev = mode === 'development';
  
  return {
    // Base configuration
    base: '/',
    root: './',
    publicDir: 'public',
    
    // Build options
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: isDev,
      minify: 'terser',
      
      // Terser options for better compression
      terserOptions: {
        compress: {
          drop_console: !isDev,
          drop_debugger: !isDev,
          pure_funcs: isDev ? [] : ['console.log', 'console.info']
        },
        format: {
          comments: false
        }
      },
      
      // Rollup options for code splitting
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html')
        },
        output: {
          // Manual chunks for better caching
          manualChunks(id) {
            // Vendor chunks
            if (id.includes('node_modules')) {
              if (id.includes('hammerjs')) {
                return 'vendor-hammer';
              }
              return 'vendor';
            }
            
            // Component chunks
            if (id.includes('components/')) {
              return 'components';
            }
          },
          
          // Asset naming
          assetFileNames: (assetInfo) => {
            let extType = assetInfo.name.split('.').at(-1);
            if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(extType)) {
              extType = 'images';
            } else if (/woff2?|ttf|eot/i.test(extType)) {
              extType = 'fonts';
            }
            return `assets/${extType}/[name]-[hash][extname]`;
          },
          
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
        }
      },
      
      // Target modern browsers
      target: 'es2020',
      
      // CSS code splitting
      cssCodeSplit: true,
      
      // Report compressed size
      reportCompressedSize: true,
      
      // Chunk size warning limit
      chunkSizeWarningLimit: 500
    },
    
    // CSS processing
    css: {
      devSourcemap: isDev,
      
      // PostCSS configuration
      postcss: {
        plugins: [
          require('autoprefixer')({
            overrideBrowserslist: ['> 0.5%', 'last 2 versions', 'not dead']
          }),
          require('cssnano')({
            preset: ['advanced', {
              discardComments: { removeAll: true },
              reduceIdents: false,
              zindex: false
            }]
          })
        ]
      }
    },
    
    // Development server
    server: {
      port: 3000,
      open: true,
      cors: true,
      
      // HMR configuration
      hmr: {
        overlay: true
      },
      
      // Proxy API requests if needed
      proxy: {
        '/api': {
          target: 'http://localhost:8080',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        }
      }
    },
    
    // Preview server (for production build preview)
    preview: {
      port: 4173,
      open: true
    },
    
    // Resolve configuration
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@assets': path.resolve(__dirname, './assets'),
        '@components': path.resolve(__dirname, './src/components'),
        '@utils': path.resolve(__dirname, './src/utils')
      }
    },
    
    // Optimization options
    optimizeDeps: {
      include: ['hammerjs'],
      exclude: ['@vite/client', '@vite/env']
    },
    
    // Plugins
    plugins: [
      // Image optimization
      imagetools({
        defaultDirectives: (url) => {
          if (url.searchParams.has('responsive')) {
            return new URLSearchParams({
              format: 'webp;avif;jpg',
              w: '400;800;1200',
              quality: '80'
            });
          }
          return new URLSearchParams({
            format: 'webp',
            quality: '85'
          });
        }
      }),
      
      // PWA configuration
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'robots.txt', 'apple-touch-icon.png'],
        
        manifest: {
          name: 'Global Portfolio',
          short_name: 'Global',
          description: 'Modern interactive portfolio template',
          theme_color: '#0f33ff',
          background_color: '#0c0c0c',
          display: 'standalone',
          orientation: 'portrait',
          scope: '/',
          start_url: '/',
          icons: [
            {
              src: 'icons/icon-72x72.png',
              sizes: '72x72',
              type: 'image/png',
              purpose: 'any maskable'
            },
            {
              src: 'icons/icon-96x96.png',
              sizes: '96x96',
              type: 'image/png'
            },
            {
              src: 'icons/icon-128x128.png',
              sizes: '128x128',
              type: 'image/png'
            },
            {
              src: 'icons/icon-144x144.png',
              sizes: '144x144',
              type: 'image/png'
            },
            {
              src: 'icons/icon-152x152.png',
              sizes: '152x152',
              type: 'image/png'
            },
            {
              src: 'icons/icon-192x192.png',
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: 'icons/icon-384x384.png',
              sizes: '384x384',
              type: 'image/png'
            },
            {
              src: 'icons/icon-512x512.png',
              sizes: '512x512',
              type: 'image/png'
            }
          ]
        },
        
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,woff2}'],
          
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365
                }
              }
            },
            {
              urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|avif)$/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'images-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 30 // 30 days
                }
              }
            }
          ]
        }
      }),
      
      // Bundle analyzer (production only)
      !isDev && visualizer({
        filename: './dist/stats.html',
        open: false,
        gzipSize: true,
        brotliSize: true
      })
    ].filter(Boolean),
    
    // Esbuild options
    esbuild: {
      drop: isDev ? [] : ['console', 'debugger'],
      legalComments: 'none'
    }
  };
});
