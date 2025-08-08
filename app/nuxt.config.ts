import { rules } from './config/routes-rules'

export default defineNuxtConfig({
  components: true,
  devtools: true,
  ssr: false,
  build: { transpile: ['@vuepic/vue-datepicker'] },

  // app: {
  //   head: {
  //     script: [
  //       {
  //         children:
  //           'var d=document;s=d.createElement("script"),s.type="text/javascript",s.id="zohodeskasapscript",s.defer=!0,s.nonce="{place_your_nonce_value_here}",s.src="https://desk.zoho.com/portal/api/web/asapApp/1000424000000735003?orgId=854692002",t=d.getElementsByTagName("script")[0],t.parentNode.insertBefore(s,t),window.ZohoDeskAsapReady=function(s){var e=window.ZohoDeskAsap_asyncalls=window.ZohoDeskAsapasyncalls||[];window.ZohoDeskAsapReadyStatus?(s&&e.push(s),e.forEach(s=>s&&s()),window.ZohoDeskAsap_asyncalls=null):s&&e.push(s)};',
  //       },
  //     ],
  //   },
  // },

  //test

  extends: [
    // 'gh:cssninjaStudio/tairo/layers/tairo#v1.5.1',
    '../layers/tairo-layout-collapse',
    '../layers/tairo-layout-topnav',
    '../layers/tairo',
  ],

  modules: ['nuxt-swiper', '@pinia/nuxt', '@nuxtjs/tailwindcss', 'nuxt3-meta-pixel'],

  facebook: {
    /* module options */
    track: 'PageView',
    pixelId: process.env.FACEBOOK_PIXEL_ID,
    autoPageView: true,
    disabled: true,
  },

  pinia: {
    autoImports: ['defineStore'],
  },

  imports: {
    dirs: ['./stores'],
  },

  css: [
    '~/assets/css/colors.css',
    '@fontsource-variable/fira-code/index.css',
    '@fontsource-variable/inter/index.css',
    '@fontsource-variable/karla/index.css',
  ],

  tailwindcss: {
    configPath: '~/tailwind.config.ts',
  },

  experimental: {
    watcher: 'chokidar-granular',
    // Write early hints when using node server.
    writeEarlyHints: true,
    // Render JSON payloads with support for revivifying complex types.
    renderJsonPayloads: true,
  },

  // nuxt behavior configuration
  runtimeConfig: {
    public: {
      storagekey: process.env.STORAGE_KEY,
      apiurl: process.env.API_URL,
      cryptochillprofile: process.env.CRYPTOCHILL_PROFILE,
      landingurl: process.env.LANDING_URL,
      expiration_token: process.env.EXP_API,
      mapboxToken: process.env.NUXT_PUBLIC_MAPBOX_TOKEN,
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL,
      propfirmdash: process.env.PROP_FIRM_DASH,
      enable_addons: process.env.ENABLE_ADDONS,
      propfirmname: process.env.PROP_FIRM_NAME,
    },
  },

  routeRules: {
    ...rules,
  },

  // nuxt build configuration
  nitro: {
    preset: 'node',
    esbuild: {
      options: {
        target: 'esnext',
      },
    },
    prerender: {
      crawlLinks: true,
      failOnError: false,
    },
  },

  vite: {
    define: {
      'process.test': false,
      'process.env.VSCODE_TEXTMATE_DEBUG': false,
      'process.env.ENABLE_A11Y_AXE': process.env.ENABLE_A11Y_AXE,
    },
    build: {
      target: ['esnext'],
    },
  },

  compatibilityDate: '2024-09-02',
})
