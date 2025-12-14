<!-- 
  -- STEP 2 --
  After creating the supabase client, 
  i created the Login Page (+page.svelte) here.
  This is the main entry point at route "/"
  
  Because i am a fully heavy (pure) on the backend-side experties, here i
  also learn a bit about making login page (like a full-stack dev),
  So basically, in my usual backend work, if i want to make a routing (entry point),
  I usually use http handler, and each endpoint (path) listed to one controller that 
  represents as a route explicitly (code-defined) in a MVC Pattern, returns as JSON.

  for example : i use go, with framework go-fiber
  go = Backend framework (like node.js)
  go-fiber = Web framework built on top of Fasthttp (handles routing for API)

  meanwhile what i learn about Svelte :
  Svelte = Frontend framework (like React/Vue)
  SvelteKit = Full-stack framework (handles routing, server-side rendering, API routes)

  As in Svelte (using SvelteKit), routing are Implicit (file-based), so i can just add
  the function i want inside the file, without needing to define it manually since
  its Co-located (routes contain both logic & UI)

  example comparison :
  go-fiber -> SvelteKit
  app.Get("/") (route path) -> src/routes/+page.svelte (both view and the route)

  Lets try creating a simple login scripts below.

  So What this file does:
  - Displays a login form with email and password fields
  - Uses Supabase authentication to verify user credentials
  - On successful login, redirects user to /map page
  - Shows error messages if login fails

  Here is the overall to explain what is happening on the login script.
  
  There are some key concepts:
  - $state() = Svelte 5 runes for reactive variables (auto-updates UI when changed)
  - bind:value = two-way data binding (connects input to variable)
  - on:submit|preventDefault = handles form submission without page reload
  - goto() = SvelteKit function to navigate to another page

  After finishing the HTML template, I tested the login page in http://localhost:8888
  I set the port in hexa-country-map/vite.config.js to port: 8888 (-- STEP 3 --)


-->

<script>
    // Import Supabase client
    import { supabase } from '$lib/supabaseClient';
    // Import SvelteKit navigation helper to redirect after login
    import { goto } from '$app/navigation';

    // Reactive state variables using Svelte 5 runes (as it is a required stack in the test pdf)
    // Using $state() makes it reactive, so UI updates automatically when they change
    let email = $state('test@hexa-project-test.com'); // The email that i created in supabase users
    let password = $state(''); // Empty at first, user must input it manually (password provided in .env file)
    let error = $state('');
    let loading = $state(false);

    // Lets make the login function to handle after submit
    async function handleLogin() {
        loading = true;
        error = '';

        // Call Supabase auth API to sign in with email/password that already created before
        const { data, error: loginError } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        // Then lets add a little error handling in case login failed
        if (loginError) {
            error = loginError.message; // Show error to user
            loading = false;
        } else {
            goto('/map');
        }
    }
</script>

<!-- Finally I add HTML Template using TailwindCSS styling -->
<div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="bg-white p-8 rounded-lg shadow-md w-96">
        <h1 class="text-2xl font-bold mb-6 text-center">Hexa Country Map</h1>
        <p class="text-gray-600 mb-6 text-center text-sm">Sign in to view country data</p>

        <form onsubmit={(e) => { e.preventDefault(); handleLogin(); }}>
            <div class="mb-4">
                <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                    id="email"
                    type="email"
                    bind:value={email}
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="test@hexa-project-test.com"
                />
            </div>

            <div class="mb-6">
                <label for="password" class="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input
                    id="password"
                    type="password"
                    bind:value={password}
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your password"
                />
            </div>

            {#if error}
                <div class="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">{error}</div>
            {/if}

            <button
                type="submit"
                disabled={loading}
                class="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {loading ? 'Signing in...' : 'Sign In'}
            </button>
        </form>
    </div>
</div>