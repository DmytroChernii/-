import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// All build artifacts land in the project-wide /dist/map folder so a single
// `dist/` is the deployable unit. `base: './'` makes the generated <script>
// and <link> tags use relative URLs, which is what we need when serving from
// a sub-path like /map/.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: '../dist/map',
    emptyOutDir: true,
  },
});
