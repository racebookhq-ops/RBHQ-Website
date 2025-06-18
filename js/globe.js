// Store the root instance globally to prevent multiple instances
let root;

am5.ready(function () {
  try {
    console.log("Initializing map chart...");
    
    // Clean up any existing chart
    if (root) {
      root.dispose();
    }
    
    // Create root element
    // root = am5.Root.new("chartdiv");
    root._logo.dispose();

    // Set themes
    root.setThemes([
      am5themes_Animated.new(root)
    ]);

    // Create the map chart
    var chart = root.container.children.push(am5map.MapChart.new(root, {
      panX: "translateX",
      panY: "translateY",
      projection: am5map.geoMercator(),
      paddingBottom: 20,
      paddingTop: 20,
      paddingLeft: 20,
      paddingRight: 20
    }));

    console.log("Map chart created");

    // Create series for the background fill (water)
    var backgroundSeries = chart.series.push(am5map.MapPolygonSeries.new(root, {}));
    backgroundSeries.mapPolygons.template.setAll({
      fill: am5.color(0x0A84FF),
      fillOpacity: 0.2,
      strokeOpacity: 0
    });
    backgroundSeries.data.push({
      geometry: am5map.getGeoRectangle(90, 180, -90, -180)
    });

    console.log("Background series added");

    // Create main polygon series for countries
    var polygonSeries = chart.series.push(am5map.MapPolygonSeries.new(root, {
      geoJSON: am5geodata_worldLow
    }));

    polygonSeries.mapPolygons.template.setAll({
      tooltipText: "{name}",
      toggleKey: "active",
      fill: am5.color(0x00C853),
      interactive: true,
      strokeOpacity: 0.2
    });

    polygonSeries.mapPolygons.template.states.create("hover", {
      fill: am5.color(0x2c7873)
    });

    console.log("Country polygons added");

    // Create point series for flags
    var pointSeries = chart.series.push(am5map.MapPointSeries.new(root, {}));

    // Add data for points with flag codes
    pointSeries.data.setAll([
      { geometry: { type: "Point", coordinates: [-58.3816, -34.6037] }, name: "Argentina", flagCode: "ar" },
      { geometry: { type: "Point", coordinates: [149.131, -35.282] }, name: "Australia", flagCode: "au" },
      { geometry: { type: "Point", coordinates: [-47.9292, -15.7801] }, name: "Brazil", flagCode: "br" },
      { geometry: { type: "Point", coordinates: [-75.6972, 45.4215] }, name: "Canada", flagCode: "ca" },
      { geometry: { type: "Point", coordinates: [-70.6483, -33.4489] }, name: "Chile", flagCode: "cl" },
      { geometry: { type: "Point", coordinates: [12.5683, 55.6761] }, name: "Denmark", flagCode: "dk" },
      { geometry: { type: "Point", coordinates: [2.3522, 48.8566] }, name: "France", flagCode: "fr" },
      { geometry: { type: "Point", coordinates: [13.405, 52.52] }, name: "Germany", flagCode: "de" },
      { geometry: { type: "Point", coordinates: [114.1095, 22.3964] }, name: "Hong Kong", flagCode: "hk" },
      { geometry: { type: "Point", coordinates: [77.209, 28.6139] }, name: "India", flagCode: "in" },
      { geometry: { type: "Point", coordinates: [-6.2603, 53.3498] }, name: "Ireland", flagCode: "ie" },
      { geometry: { type: "Point", coordinates: [12.4964, 41.9028] }, name: "Italy", flagCode: "it" },
      { geometry: { type: "Point", coordinates: [139.6917, 35.6895] }, name: "Japan", flagCode: "jp" },
      { geometry: { type: "Point", coordinates: [126.978, 37.5665] }, name: "Korea", flagCode: "kr" },
      { geometry: { type: "Point", coordinates: [101.6869, 3.139] }, name: "Malaysia", flagCode: "my" },
      { geometry: { type: "Point", coordinates: [174.7762, -41.2865] }, name: "New Zealand", flagCode: "nz" },
      { geometry: { type: "Point", coordinates: [10.7522, 59.9139] }, name: "Norway", flagCode: "no" },
      { geometry: { type: "Point", coordinates: [46.6753, 24.7136] }, name: "Saudi Arabia", flagCode: "sa" },
      { geometry: { type: "Point", coordinates: [103.8198, 1.3521] }, name: "Singapore", flagCode: "sg" },
      { geometry: { type: "Point", coordinates: [28.0473, -26.2041] }, name: "South Africa", flagCode: "za" },
      { geometry: { type: "Point", coordinates: [-3.7038, 40.4168] }, name: "Spain", flagCode: "es" },
      { geometry: { type: "Point", coordinates: [18.0632, 59.3346] }, name: "Sweden", flagCode: "se" },
      { geometry: { type: "Point", coordinates: [54.3773, 24.4539] }, name: "United Arab Emirates", flagCode: "ae" },
      { geometry: { type: "Point", coordinates: [-0.1276, 51.5074] }, name: "United Kingdom", flagCode: "gb" },
      { geometry: { type: "Point", coordinates: [-77.0369, 38.9072] }, name: "United States", flagCode: "us" },
      { geometry: { type: "Point", coordinates: [-56.1645, -34.9011] }, name: "Uruguay", flagCode: "uy" },
      { geometry: { type: "Point", coordinates: [-99.1332, 19.4326] }, name: "Mexico", flagCode: "mx" },
      { geometry: { type: "Point", coordinates: [21.0175, 52.2370] }, name: "Poland", flagCode: "pl" },
      { geometry: { type: "Point", coordinates: [50.5821, 26.2278] }, name: "Bahrain", flagCode: "bh" }
    ]);

    console.log("Point data added");

    // Add flag bullets with circular mask
    pointSeries.bullets.push(function(root, series, dataItem) {
      var container = am5.Container.new(root, {
        centerX: am5.p50,
        centerY: am5.p50,
        cursorOverStyle: "pointer"
      });

      // Create circle background for the flag
      var circle = container.children.push(am5.Circle.new(root, {
        radius: 15,
        fill: am5.color(0xffffff),
        stroke: am5.color(0x333333),
        strokeWidth: 1,
        tooltipText: "{name}"
      }));

      // Get flag code from data context
      var flagCode = dataItem.dataContext.flagCode;
      var flagPath = `images/flags/${flagCode}.png`;
      
      console.log(`Loading flag: ${flagPath} for ${dataItem.dataContext.name}`);

      // Create flag image with error handling
      var flag = container.children.push(am5.Picture.new(root, {
        width: 26,
        height: 26,
        centerX: am5.p50,
        centerY: am5.p50,
        src: flagPath,
        // Add mask to make it circular
        mask: am5.Circle.new(root, {
          radius: 13
        })
      }));

      // Handle image load error - fallback to country code text
      flag.onPrivate("image", function() {
        var img = flag.getPrivate("image");
        if (img) {
          img.onerror = function() {
            console.warn(`Failed to load flag image: ${flagPath}`);
            // Remove the flag image and add country code text instead
            flag.dispose();
            container.children.push(am5.Label.new(root, {
              text: flagCode.toUpperCase(),
              fontSize: 10,
              fontWeight: "bold",
              centerX: am5.p50,
              centerY: am5.p50,
              fill: am5.color(0x333333)
            }));
          };
          img.onload = function() {
            console.log(`Successfully loaded flag: ${flagPath}`);
          };
        }
      });

      // Add hover states
      circle.states.create("hover", {
        scale: 1.2,
        fill: am5.color(0xf0f0f0)
      });

      container.states.create("hover", {
        scale: 1.1
      });

      return am5.Bullet.new(root, {
        sprite: container
      });
    });

    console.log("Flag bullets added");

    // Make stuff animate on load
    chart.appear(1000, 100);

    // Disable zoom and pan
    chart.set("zoomable", false);
    chart.set("panX", "none");
    chart.set("panY", "none");

    console.log("Map chart initialization complete");
  } catch (error) {
    console.error("Error initializing map chart:", error);
  }
});

// Clean up on page unload
window.addEventListener("beforeunload", function() {
  if (root) {
    root.dispose();
  }
});