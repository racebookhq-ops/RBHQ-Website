am5.ready(function () {
let isChartInitialized = false;

function initializeChart() {
    if (isChartInitialized) return;
    
    try {
        // Your existing chart initialization code
        isChartInitialized = true;
        
        // Add visibility check
        document.addEventListener('visibilitychange', function() {
            if (!document.hidden && chart) {
                chart.appear(1000, 100);
            }
        });
        
    } catch (error) {
        console.error("Error initializing chart:", error);
        isChartInitialized = false;
    }
}

// Add error handling for chart creation
window.addEventListener('error', function(event) {
    if (event.target.id === 'chartdiv') {
        console.log('Attempting to reinitialize chart...');
        isChartInitialized = false;
        initializeChart();
    }
});

  // Create root element
  // https://www.amcharts.com/docs/v5/getting-started/#Root_element
  var root = am5.Root.new("chartdiv");
  root._logo.dispose();
  //root.fps = 30; // Reduce from default (60fps) to 30fps



  // Set themes
  // https://www.amcharts.com/docs/v5/concepts/themes/
  root.setThemes([
      am5themes_Animated.new(root) //Using will turn on animations on chart, including zoom, fading in and out, color cross-fades, etc.
  ]);

  // Create the map chart
  // https://www.amcharts.com/docs/v5/charts/map-chart/
  var chart = root.container.children.push(am5map.MapChart.new(root, {
      panX: "rotateX",
      panY: "none",
      projection: am5map.geoOrthographic(),
      paddingBottom: 20,
      paddingTop: 20,
      paddingLeft: 20,
      paddingRight: 20,
      inertia: 0.8
  }));

  // Create series for the background fill (water)
var backgroundSeries = chart.series.push(am5map.MapPolygonSeries.new(root, {}));

// Set the fill color for the water
backgroundSeries.mapPolygons.template.setAll({
  fill: am5.color(0x0A84FF), // Light blue for water
  fillOpacity: 1,            // Ensure it's fully visible
  strokeOpacity: 0           // Remove borders if any
});

// Add data for the background geometry
backgroundSeries.data.push({
  geometry: am5map.getGeoRectangle(90, 180, -90, -180) // Full globe rectangle
});

  // Create main polygon series for countries
  // https://www.amcharts.com/docs/v5/charts/map-chart/map-polygon-series/
  var polygonSeries = chart.series.push(am5map.MapPolygonSeries.new(root, {
      geoJSON: am5geodata_worldLow
      //geoJSON: am5geodata_continetsLow
  }));

  polygonSeries.mapPolygons.template.setAll({
      tooltipText: "{name}",
      toggleKey: "active",
      fill: am5.color(0x00C853), //Earth colour
      //background: am5.color(0x008000),
      interactive: true,
      strokeOpacity: 0
  });

  polygonSeries.mapPolygons.template.states.create("hover", {
      fill: root.interfaceColors.get("primaryButtonHover")
  });

  // Create a Map Point Series
  // https://www.amcharts.com/docs/v5/charts/map-chart/map-point-series/
  var pointSeries = chart.series.push(am5map.MapPointSeries.new(root, {}));

  // Add data for points
  // https://www.amcharts.com/docs/v5/charts/map-chart/map-point-series/#Setting_data
  pointSeries.data.setAll([
      { geometry: { type: "Point", coordinates: [-58.3816, -34.6037] }, tooltipText: "Argentina" },
      { geometry: { type: "Point", coordinates: [149.131, -35.282] }, tooltipText: "Australia" }, 
      { geometry: { type: "Point", coordinates: [-47.9292, -15.7801] }, tooltipText: "Brazil" }, 
      { geometry: { type: "Point", coordinates: [-75.6972, 45.4215] }, tooltipText: "Canada" }, 
      { geometry: { type: "Point", coordinates: [-70.6483, -33.4489] }, tooltipText: "Chile" }, 
      { geometry: { type: "Point", coordinates: [12.5683, 55.6761] }, tooltipText: "Denmark" },  
      { geometry: { type: "Point", coordinates: [2.3522, 48.8566] }, tooltipText: "France" }, 
      { geometry: { type: "Point", coordinates: [13.405, 52.52] }, tooltipText: "Germany" },
      { geometry: { type: "Point", coordinates: [114.1095, 22.3964] }, tooltipText: "Hong Kong" }, 
      { geometry: { type: "Point", coordinates: [77.209, 28.6139] }, tooltipText: "India" },
      { geometry: { type: "Point", coordinates: [-6.2603, 53.3498] }, tooltipText: "Ireland" }, 
      { geometry: { type: "Point", coordinates: [12.4964, 41.9028] }, tooltipText: "Italy" }, 
      { geometry: { type: "Point", coordinates: [139.6917, 35.6895] }, tooltipText: "Japan" },
      { geometry: { type: "Point", coordinates: [126.978, 37.5665] }, tooltipText: "Korea" }, 
      { geometry: { type: "Point", coordinates: [101.6869, 3.139] }, tooltipText: "Malaysia" },
      { geometry: { type: "Point", coordinates: [174.7762, -41.2865] }, tooltipText: "New Zealand" },
      { geometry: { type: "Point", coordinates: [10.7522, 59.9139] }, tooltipText: "Norway" },
      { geometry: { type: "Point", coordinates: [46.6753, 24.7136] }, tooltipText: "Saudi Arabia" }, 
      { geometry: { type: "Point", coordinates: [103.8198, 1.3521] }, tooltipText: "Singapore" },
      { geometry: { type: "Point", coordinates: [28.0473, -26.2041] }, tooltipText: "South Africa" },
      { geometry: { type: "Point", coordinates: [-3.7038, 40.4168] }, tooltipText: "Spain" },
      { geometry: { type: "Point", coordinates: [18.0632, 59.3346] }, tooltipText: "Sweden" }, 
      { geometry: { type: "Point", coordinates: [54.3773, 24.4539] }, tooltipText: "United Arab Emirates" },
      { geometry: { type: "Point", coordinates: [-0.1276, 51.5074] }, tooltipText: "United Kingdom" },
      { geometry: { type: "Point", coordinates: [-77.0369, 38.9072] }, tooltipText: "United States" },    
      { geometry: { type: "Point", coordinates: [-56.1645, -34.9011] }, tooltipText: "Uruguay" },
      { geometry: { type: "Point", coordinates: [-99.1332, 19.4326] }, tooltipText: "Mexico" },
      { geometry: { type: "Point", coordinates: [21.0175, 52.2370] }, tooltipText: "Poland" },
      { geometry: { type: "Point", coordinates: [50.5821, 26.2278] }, tooltipText: "Bahrain" },
      { geometry: { type: "Point", coordinates: [46.6754, 24.7136] }, tooltipText: "Saudi Arabia" },
  ]);

  // Add a circle to represent each point
  // https://www.amcharts.com/docs/v5/charts/map-chart/map-point-series/#Bullets
  pointSeries.bullets.push(function () {
      return am5.Bullet.new(root, {
          sprite: am5.Circle.new(root, {
              radius: 5,
              fill: am5.color(0xFFC107),//root.interfaceColors.get("primaryButton"),
              tooltipText: "{tooltipText}",
          }),
      });
  });

  // Rotate animation
  // https://www.amcharts.com/docs/v5/concepts/animations/#Animations
  chart.animate({
      key: "rotationX",
      from: 0,
      to: 360,
      duration: 30000, // Increase duration to reduce CPU load
      loops: Infinity
  });

  // Make stuff animate on load
  // https://www.amcharts.com/docs/v5/concepts/animations/#Initial_animations
  chart.appear(1000, 100);
  
  chart.chartContainer.set("wheelable", false);

  // Disable zoom gestures
  chart.set("zoomable", false);
  
  // Stop mouse wheel events from propagating
  // Update in globe.js
chart.chartContainer.events.on("wheel", function(event) {
    /* disable the wheel event */
    event.preventDefault();
    event.stopPropagation();
});


}); // end am5.ready()
