class GlobalAdvantageMap {
    constructor(containerId, options = {}) {
        this.containerId = containerId;
        this.options = {
            center: [20, 0],
            zoom: 1.4,
            minZoom: 1.2,
            maxZoom: 2.5,
            ...options
        };
        
        this.countries = [
            { name: "Canada", lat: 56.13, lng: -106.34, flag: 'ca.svg', stats: "Races: 10,000+<br>Venues: 20+" },
            { name: "USA", lat: 37.09, lng: -95.71, flag: 'us.svg', stats: "Races: 25,000+<br>Venues: 50+" },
            { name: "Brazil", lat: -14.23, lng: -51.92, flag: 'br.svg', stats: "Races: 8,000+<br>Venues: 15+" },
            { name: "Argentina", lat: -38.41, lng: -63.61, flag: 'ar.svg', stats: "Races: 7,500+<br>Venues: 12+" },
            { name: "Chile", lat: -35.67, lng: -71.54, flag: 'cl.svg', stats: "Races: 4,000+<br>Venues: 8+" },
            { name: "UK", lat: 55.37, lng: -3.43, flag: 'gb.svg', stats: "Races: 30,000+<br>Venues: 60+" },
            { name: "Ireland", lat: 53.41, lng: -8.24, flag: 'ie.svg', stats: "Races: 12,000+<br>Venues: 26+" },
            { name: "Sweden", lat: 62.12, lng: 16.64, flag: 'se.svg', stats: "Races: 5,000+<br>Venues: 10+" },
            { name: "Germany", lat: 51.16, lng: 10.45, flag: 'de.svg', stats: "Races: 9,000+<br>Venues: 18+" },
            { name: "France", lat: 46.22, lng: 2.21, flag: 'fr.svg', stats: "Races: 15,000+<br>Venues: 30+" },
            { name: "Italy", lat: 41.87, lng: 12.56, flag: 'it.svg', stats: "Races: 11,000+<br>Venues: 22+" },
            { name: "Turkey", lat: 38.96, lng: 35.24, flag: 'tr.svg', stats: "Races: 6,000+<br>Venues: 9+" },
            { name: "UAE", lat: 23.42, lng: 53.84, flag: 'ae.svg', stats: "Races: 3,000+<br>Venues: 5+" },
            { name: "South Africa", lat: -30.55, lng: 22.93, flag: 'za.svg', stats: "Races: 10,000+<br>Venues: 15+" },
            { name: "India", lat: 20.59, lng: 78.96, flag: 'in.svg', stats: "Races: 7,000+<br>Venues: 11+" },
            { name: "Hong Kong", lat: 22.31, lng: 114.16, flag: 'hk.svg', stats: "Races: 800+<br>Venues: 2" },
            { name: "South Korea", lat: 35.90, lng: 127.76, flag: 'kr.svg', stats: "Races: 2,500+<br>Venues: 3" },
            { name: "Japan", lat: 36.20, lng: 138.25, flag: 'jp.svg', stats: "Races: 21,000+<br>Venues: 25" },
            { name: "Singapore", lat: -1.35, lng: 103.81, flag: 'sg.svg', stats: "Races: 1,000+<br>Venues: 1" },
            { name: "Australia", lat: -25.27, lng: 133.77, flag: 'au.svg', stats: "Races: 22,000+<br>Venues: 45+" },
            { name: "New Zealand", lat: -40.90, lng: 174.88, flag: 'nz.svg', stats: "Races: 6,000+<br>Venues: 14+" },
            { name: "Denmark", lat: 55.67, lng: 12.56, flag: 'dk.svg', stats: "Races: 2000+<br>Venues: 5+" },
            { name: "Malaysia", lat: 3.13, lng: 101.68, flag: 'my.svg', stats: "Races: 700+<br>Venues: 3+" },
            { name: "Norway", lat: 60.80, lng: 7.75, flag: 'no.svg', stats: "Races: 4000+<br>Venues: 10+" },
            { name: "Saudi Arabia", lat: 24.71, lng: 41.67, flag: 'sa.svg', stats: "Races: 1000+<br>Venues: 2" },
            { name: "Spain", lat: 40.41, lng: -3.70, flag: 'es.svg', stats: "Races: 500+<br>Venues: 4+" },
            { name: "Uruguay", lat: -34.90, lng: -56.16, flag: 'uy.svg', stats: "Races: 1000+<br>Venues: 2" },
            { name: "Mexico", lat: 19.43, lng: -99.13, flag: 'mx.svg', stats: "Races: 1000+<br>Venues: 1" },
            { name: "Poland", lat: 52.24, lng: 21.01, flag: 'pl.svg', stats: "Races: 500+<br>Venues: 3" },
            { name: "Bahrain", lat: 28.23, lng: 50.58, flag: 'bh.svg', stats: "Races: 200+<br>Venues: 1" }
        ];

        this.init();
    }

    init() {
        // Initialize the map
        this.map = L.map(this.containerId, {
            center: this.options.center,
            zoom: this.options.zoom || 2.5,
            minZoom: this.options.minZoom !== undefined ? this.options.minZoom : 1.0,
            maxZoom: this.options.maxZoom !== undefined ? this.options.maxZoom : 3.0,
            dragging: false,
            zoomControl: false,
            attributionControl: false,
            boxZoom: false,
            doubleClickZoom: false,
            scrollWheelZoom: false,
            touchZoom: false,
        });

        // Load and style the world map
        this.loadWorldMap();
        
        // Add country markers
        this.addCountryMarkers();
    }

    loadWorldMap() {
        fetch('https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json')
            .then(res => res.json())
            .then(data => {
                const filteredFeatures = data.features.filter(feature => feature.id !== 'ATA');
                const filteredGeoJSON = {
                    type: "FeatureCollection",
                    features: filteredFeatures
                };

                L.geoJSON(filteredGeoJSON, {
                    style: {
                        fillColor: "#f5f5f5",
                        fillOpacity: 1,
                        color: "#888888",
                        weight: 1
                    }
                }).addTo(this.map);
            });
    }

    addCountryMarkers() {
        this.countries.forEach(country => {
            const flagIcon = L.divIcon({
                html: `<div class="country-marker-icon"><img src="https://hatscripts.github.io/circle-flags/flags/${country.flag.toLowerCase()}" alt="${country.name}"></div>`,
                className: '',
                iconSize: [26, 18],
                iconAnchor: [13, 9]
            });

            const marker = L.marker([country.lat, country.lng], { icon: flagIcon }).addTo(this.map);

            marker.bindTooltip(country.stats, {
                permanent: false,
                direction: 'top',
                offset: L.point(0, -18),
                className: 'stats-tooltip'
            });
        });
    }

    resizeAndCenter() {
        if (this.map) {
            this.map.invalidateSize();
            let zoom = this.options.zoom || 2.5;
            if (window.innerWidth < 600) {
                zoom = 1.2; // More zoomed out for mobile
            }
            this.map.setView(this.options.center, zoom, { animate: false });
        }
    }
}

// Add the required CSS
const style = document.createElement('style');
style.textContent = `
    .country-marker-icon {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
        background-color: #fff;
    }

    .country-marker-icon:hover {
        transform: scale(1.25);
        box-shadow: 0 6px 18px rgba(0,0,0,0.5);
    }

    .country-marker-icon img {
        width: 100%;
        height: 100%;
        border-radius: 70%;
        object-fit: cover;
    }

    .stats-tooltip {
        background-color: #464081;
        color: #ffffff;
        border: none;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        border-radius: 5px;
        padding: 8px 12px;
        font-size: 14px;
        font-weight: 500;
        white-space: nowrap;
    }

    .stats-tooltip .leaflet-tooltip-content {
        line-height: 1.6;
    }

    .leaflet-tooltip-top.stats-tooltip::before {
        border-top-color: #ffffff;
    }
`;
document.head.appendChild(style); 