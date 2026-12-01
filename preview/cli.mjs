import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { dependency, plgRequire, plgSource, plgRoot, pmRoot, plgVersion, projectRoot } from './paths.mjs';

try {
  const version = plgVersion();
  const viteModule = await import(pathToFileURL(dependency('vite')).href);
  const vite = viteModule.default || viteModule;
  const vue = plgRequire('@vitejs/plugin-vue2');
  const tailwindcss = plgRequire('tailwindcss');
  const autoprefixer = plgRequire('autoprefixer');
  const tailwind = (await import(pathToFileURL(resolve(plgRoot, 'tailwind.config.js')).href)).default;
  const port = Number(process.env.PORT || 5173);
  const options = {
    configFile: false,
    root: projectRoot,
    base: './',
    cacheDir: resolve(projectRoot, '.vite'),
    plugins: [vue()],
    define: { __PLG_VERSION__: JSON.stringify(version) },
    resolve: {
      alias: [
        { find: /^vue$/, replacement: dependency('vue/dist/vue.esm.js') },
        { find: '@plg', replacement: plgSource },
        { find: '@', replacement: plgSource },
        { find: 'SharedComponents', replacement: resolve(plgRoot, '.storybook/SharedComponents.js') },
        { find: /^bootstrap-vue$/, replacement: dependency('bootstrap-vue/dist/bootstrap-vue.esm.js') },
        { find: /^portal-vue$/, replacement: dependency('portal-vue/dist/portal-vue.esm.js') },
        { find: 'bootstrap-css', replacement: dependency('bootstrap/dist/css/bootstrap.css') },
        { find: 'bootstrap-vue-css', replacement: dependency('bootstrap-vue/dist/bootstrap-vue.css') },
        { find: 'font-awesome-css', replacement: dependency('@fortawesome/fontawesome-free/css/all.min.css') },
        { find: 'mustache', replacement: dependency('mustache') },
      ],
      extensions: ['.mjs', '.js', '.vue', '.json'],
    },
    css: {
      postcss: {
        plugins: [
          tailwindcss({
            ...tailwind,
            content: [
              `${plgSource}/**/*.{js,vue}`,
              `${projectRoot}exported_screens.txt`,
            ],
          }),
          autoprefixer(),
        ],
      },
    },
    optimizeDeps: { entries: ['index.html', 'frame.html'], include: ['vue', 'bootstrap-vue', 'mustache'] },
    server: { host: '127.0.0.1', port, strictPort: true, hmr: false, fs: { allow: [projectRoot, plgRoot, resolve(pmRoot, 'node_modules')] } },
    preview: { host: '127.0.0.1', port, strictPort: true },
    build: {
      target: 'es2022',
      rollupOptions: {
        input: { lab: resolve(projectRoot, 'index.html'), frame: resolve(projectRoot, 'frame.html') },
      },
    },
  };
  switch (process.argv[2]) {
    case 'dev': {
      const server = await vite.createServer(options);
      await server.listen();
      server.printUrls();
      break;
    }
    case 'build':
      await vite.build(options);
      break;
    case 'preview': {
      const server = await vite.preview(options);
      server.printUrls();
      break;
    }
    default:
      throw new Error('Usa npm run dev, npm run build o npm run preview.');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
