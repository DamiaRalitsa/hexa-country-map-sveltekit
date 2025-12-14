<!--
  -- STEP 4 --
  After creating the login page,
  i created the Map Page (map/+page.svelte) here.
  So basically this creates /map route and only accessible after login
  
  In This page it will display:
  - Interactive world map with all countries
  - Sidebar with country list
  - Selection functionality (click country on map or in list)
  - PDF export button
  - Logout button
  
  Components:
  - Uses Leaflet for map rendering (as it is a required stack in the test pdf as one of Mapping Library can be used)
  - Fetches GeoJSON from datahub.io API (as it is a required stack in the test pdf)
  - Uses jsPDF to generate PDF with selected countries (I installed earlier, after installing SvelteKit)
  
  So what I learn in Backend comparison:
  1. In Go, i think its like when i want to consume an external API. 
     And in this case i am fetching loadCountries API. Usually use library
     like go-resty. But here it's all client-side (runs in browser)
  2. When server starts, in Go all routes are initialized and are set, But Here
     All routes run when all component loads in browser (onMount)
  3. In Go, every variable store state in memory/session, But here it uses $state (like in -- STEP 2 --)
  4. For the authentication check, its pretty much similar. Since this is using supabase, 
     So the logic should be basically the same, check session -> if exist next -> if not login
  5. For even handling, here its like define when user make an "action" in the page, like 
     clicking a country, hovering, etc.. Equivalent to toggle/action handler in backend-side.

-->

<script>
    import { onMount } from 'svelte';
    import { supabase } from '$lib/supabaseClient';
    import { goto } from '$app/navigation';
    import { jsPDF } from 'jspdf';

    let map = $state(null);
    let countries = $state([]);
    let selectedCountries = $state([]);
    let geoJsonLayer = $state(null);
    let userEmail = $state('');
    let rawGeoJSON = $state(null); // added at the end to handle error while develop this
    let loading = $state(true);
    let error = $state('');

    onMount(async () => {
        const {
            data: { session }
        } = await supabase.auth.getSession();

        if (!session) {
            goto('/');
            return;
        }

        userEmail = session.user.email;

        // Here is the use of Leaflet CSS, it loads dynamically
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);

        setTimeout(() => {
            initMap();
            // i set timeout to 500 so it can wait the map to be fully loaded first
            // earlier I got error 301 Moved Permanently - Failed to load country data earlier
            setTimeout(loadCountries, 500);
        }, 100);
    });

    // So Leaflet is a mapping library that handle interactive map rendering and functionality
    // So we dont have to do it manually (just learned it today..)
    function initMap() {
        import('leaflet').then((L) => {
            map = L.default.map('map').setView([20, 0], 2);

            // Add tile layer, for the background of the map
            L.default
                .tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '© OpenStreetMap contributors'
                })
                .addTo(map);
        });
    }

    async function loadCountries() {
        try {
            const response = await fetch('https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson'); // (as it is required from the test pdf)
            const data = await response.json();

            // I got error 301 Moved Permanently - Failed to load country data earlier
            // so i added rawGeoJSON to store the data and later reuse it
            rawGeoJSON = data;

            countries = data.features.map((feature, index) => ({
                id: index,
                name: feature.properties.name ||feature.properties.ADMIN || feature.properties.NAME || 'Unknown',
                feature: feature
            }));

            displayGeoJSON(data);
            loading = false;
        } catch (err) {
            error = 'Failed to load country data';
            loading = false;
        }
    }

    // Finally, Let's display the GeoJSON on map with styling and interactions
    function displayGeoJSON(data) {
        import('leaflet').then((L) => {

            if (!map) {
            console.error('Map not initialized yet');
            return;
            }
            
            if (geoJsonLayer) {
                map.removeLayer(geoJsonLayer);
            }

            // Here are some custom styling for the layer
            geoJsonLayer = L.default
                .geoJSON(data, {
                    style: (feature) => {
                        const countryName = feature.properties.name ||feature.properties.ADMIN || feature.properties.NAME || 'Unknown';
                        const isSelected = selectedCountries.some((c) => c.name === countryName);

                        return {
                            fillColor: isSelected ? '#3b82f6' : '#93c5fd',
                            weight: 1,
                            opacity: 1,
                            color: '#1e40af',
                            fillOpacity: isSelected ? 0.7 : 0.5
                        };
                    },
                    onEachFeature: (feature, layer) => {
                        const countryName = feature.properties.name ||feature.properties.ADMIN || feature.properties.NAME || 'Unknown';

                        layer.on('click', () => {
                            toggleCountrySelection(countryName, feature);
                        });

                        layer.on('mouseover', (e) => {
                            e.target.setStyle({
                                weight: 3,
                                fillOpacity: 0.9
                            });
                        });

                        layer.on('mouseout', (e) => {
                            geoJsonLayer.resetStyle(e.target);
                        });

                        layer.bindPopup(`<strong>${countryName}</strong>`);
                    }
                })
                .addTo(map);
        });
    }

    function toggleCountrySelection(countryName, feature) {
        const index = selectedCountries.findIndex((c) => c.name === countryName);

        // This logic here handles country selection, if selected remove it, if havent add it
        if (index > -1) {
            selectedCountries = selectedCountries.filter((c) => c.name !== countryName);
        } else {
            selectedCountries = [...selectedCountries, { name: countryName, feature }];
        }

        // reuse rawGeoJSON data here
        if (rawGeoJSON) {
            displayGeoJSON(rawGeoJSON)
        }
    }

    // Finally, Let's export selected countries to PDF using jsPDF that we installed earlier
    function exportToPDF() {
        const doc = new jsPDF();

        doc.setFontSize(16);
        doc.text('Hexa Country Map - Export', 20, 20);

        doc.setFontSize(11);
        doc.text(`User: ${userEmail}`, 20, 35);
        doc.text(`Date: ${new Date().toLocaleString()}`, 20, 42);
        doc.text(`Total Countries: ${countries.length}`, 20, 49);
        doc.text(`Selected Countries: ${selectedCountries.length}`, 20, 56);

        doc.setFontSize(14);
        doc.text('Selected Countries:', 20, 70);
        doc.setFontSize(10);

        if (selectedCountries.length === 0) {
            doc.text('(No countries selected)', 20, 80);
        } else {
            selectedCountries.forEach((country, index) => {
                doc.text(`${index + 1}. ${country.name}`, 25, 80 + index * 7);
            });
        }

        doc.addPage();
        doc.setFontSize(14);
        doc.text('All Countries:', 20, 20);
        doc.setFontSize(9);

        let yPos = 30;
        countries.forEach((country, index) => {
            if (yPos > 280) {
                doc.addPage();
                yPos = 20;
            }
            doc.text(`${index + 1}. ${country.name}`, 20, yPos);
            yPos += 5;
        });

        // Save PDF in to a named file (can change this to any file name we like)
        doc.save('hexa-country-export.pdf');
    }

    async function handleLogout() {
        await supabase.auth.signOut();
        goto('/');
    }
</script>

<div class="flex h-screen">
    <!-- Sidebar -->
    <div class="w-80 bg-white shadow-lg overflow-hidden flex flex-col">
        <!-- Header -->
        <div class="p-4 bg-blue-600 text-white">
            <h2 class="text-xl font-bold">Country List</h2>
            <p class="text-sm opacity-90 mt-1">{userEmail}</p>
        </div>

        <!-- Stats -->
        <div class="p-4 bg-gray-50 border-b">
            <div class="text-sm">
                <p>Total: <strong>{countries.length}</strong> countries</p>
                <p>Selected: <strong>{selectedCountries.length}</strong> countries</p>
            </div>
        </div>

        <!-- Country List -->
        <div class="flex-1 overflow-y-auto p-4">
            {#if loading}
                <p class="text-gray-500">Loading countries...</p>
            {:else if error}
                <p class="text-red-500">{error}</p>
            {:else}
                <ul class="space-y-1">
                    {#each countries as country}
                        {@const isSelected = selectedCountries.some((c) => c.name === country.name)}
                        <li>
                            <button
                                onclick={() => toggleCountrySelection(country.name, country.feature)}
                                class="w-full text-left px-3 py-2 rounded hover:bg-gray-100 transition-colors {isSelected
                                    ? 'bg-blue-100 text-blue-700 font-semibold'
                                    : 'text-gray-700'}"
                            >
                                {country.name}
                            </button>
                        </li>
                    {/each}
                </ul>
            {/if}
        </div>

        <!-- Action Buttons -->
        <div class="p-4 border-t bg-gray-50 space-y-2">
            <button
                onclick={exportToPDF}
                class="w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 transition-colors"
            >
                Download as PDF
            </button>
            <button
                onclick={handleLogout}
                class="w-full bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition-colors"
            >
                Logout
            </button>
        </div>
    </div>

    <!-- Map Container -->
    <div class="flex-1 relative">
        <div id="map" class="w-full h-full"></div>
        {#if loading}
            <div
                class="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center text-gray-600"
            >
                Loading map...
            </div>
        {/if}
    </div>
</div>

<style>
    :global(#map) {
        height: 100%;
        width: 100%;
    }
</style>