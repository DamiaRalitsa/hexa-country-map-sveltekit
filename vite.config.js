import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// -- STEP 3 --
// I set the port to 8888 to avoid conflicts with other projects i have
export default defineConfig({ 
    plugins: [tailwindcss(), sveltekit()],
    server: {
        port: 8888 // I set the port to 8888 here, then run the project with: bunx dev and open it in browser at http://localhost:8888
    }
});
