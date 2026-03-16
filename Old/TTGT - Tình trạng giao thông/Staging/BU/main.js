

    (function () {
        Liferay.on('allPortletsReady', function () {
            const slider = document.getElementById("routeList");
            const prevBtn = document.getElementById("prevBtn");
            const nextBtn = document.getElementById("nextBtn");

            if (!slider) return;

            const updateNavButtons = () => {
                const { scrollLeft, scrollWidth, clientWidth } = slider;

                if (prevBtn) {
                    // Ẩn nếu ở sát lề trái
                    if (scrollLeft <= 5) prevBtn.classList.add('hidden');
                    else prevBtn.classList.remove('hidden');
                }

                if (nextBtn) {
                    // Ẩn nếu ở sát lề phải
                    if (scrollLeft + clientWidth >= scrollWidth - 5) nextBtn.classList.add('hidden');
                    else nextBtn.classList.remove('hidden');
                }
            };

            const scrollStep = 400;

            if (prevBtn) {
                prevBtn.addEventListener("click", () => {
                    slider.scrollBy({ left: -scrollStep, behavior: "smooth" });
                });
            }

            if (nextBtn) {
                nextBtn.addEventListener("click", () => {
                    slider.scrollBy({ left: scrollStep, behavior: "smooth" });
                });
            }

            slider.addEventListener("scroll", updateNavButtons);

            // Cập nhật trạng thái sau khi render nội dung
            setTimeout(updateNavButtons, 600);

            let isDown = false;
        })
    })();
    // ============ GOOGLE MAPS LOADER ============
    (function () {
        const loadGoogleMaps = () => {
            if (window.google && window.google.maps) {
                initMap();
                return;
            }

            const script = document.createElement("script");
            script.src = "https://maps.googleapis.com/maps/api/js?key=AIzaSyB1hMVFgbfsjv4AMtE0T3eoQds-TuZQkrY";
            script.async = true;
            script.defer = true;

            script.onload = initMap;
            script.onerror = () => {
                console.error("Không load được Google Maps API");
            };

            document.head.appendChild(script);
        };

        window.__loadGoogleMaps__ = loadGoogleMaps;
    })();

    // ============ SLIDER SCRIPT ============
    const slider = document.getElementById("routeList");
    let isDown = false;
    let startX;
    let scrollLeft;
    let velocity = 0;
    let rafID;

    slider.addEventListener("mousedown", (e) => {
        isDown = true;
        startX = e.pageX;
        scrollLeft = slider.scrollLeft;
        velocity = 0;
        cancelAnimationFrame(rafID);
    });
    slider.addEventListener("mouseleave", endDrag);
    slider.addEventListener("mouseup", endDrag);
    slider.addEventListener("mousemove", (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX;
        const walk = x - startX;
        slider.scrollLeft = scrollLeft - walk;
        velocity = walk * 0.15;
    });
    function endDrag() {
        if (!isDown) return;
        isDown = false;
        momentum();
    }
    function momentum() {
        slider.scrollLeft -= velocity;
        velocity *= 0.95;
        if (Math.abs(velocity) > 0.5) {
            rafID = requestAnimationFrame(momentum);
        }
    }
    slider.addEventListener(
        "wheel",
        (e) => {
            if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.preventDefault();
                slider.scrollLeft += e.deltaY;
            }
        },
        { passive: false }
    );

    // ============ API CONFIGURATION ===========
    const API_BASE_URL = "";
    const API_HIGHWAYS_URL = `${API_BASE_URL}/o/c/highways/`;
    const API_HEADERS = {
        accept: "application/json",
    };

    // ============ ROUTE DATA (populated from API) ===========
    let ROUTE_DATA = [];

    // ============ MOCK DATA FALLBACK ===========
    const MOCK_DATA_ITEMS = []
    // ============ API FETCH FUNCTION ===========
    async function fetchHighwaysData() {
        try {
            const response = await fetch(API_HIGHWAYS_URL, {
                method: "GET",
                headers: API_HEADERS,
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            return data.items || [];
        } catch (error) {
            return MOCK_DATA_ITEMS;
        }
    }

    // Fetch toll station details for a highway
    async function fetchTollDetail(highwayId) {
        try {
            const response = await fetch(`${API_BASE_URL}/o/c/highways/${highwayId}/stationInfoAndHighwayFK`, {
                method: "GET",
                headers: API_HEADERS,
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();

            // Map API response to toll locations format
            return (data.items || []).map((item) => ({
                lat: Number(item.lat),
                lng: Number(item.lng),
                name: item.name,
                id: item.id,
                img: item.image?.link?.href ? `${API_BASE_URL}${item.image.link.href}` : "https://placehold.co/104x104",
                address: item.location || item.name,
                status: "Mở cả ngày",
                type: item.type?.key || "tollStation",
                fees: [],
            }));
        } catch (error) {
            return [];
        }
    }

    // ============ DATA MAPPING FUNCTION ===========
    function mapApiDataToRouteData(apiItems) {
        return apiItems.map((item) => {
            // Extract start and end locations from the location string
            const locationParts = (item.location || "").split(" - ");
            const startName = locationParts[0] || "";
            const endName = locationParts[locationParts.length - 1] || "";

            // Build image URL
            const imgUrl = item.image && item.image.link && item.image.link.href ? `${API_BASE_URL}${item.image.link.href}` : "https://placehold.co/400x165";

            // Parse coordinates
            const startLat = parseFloat(item.startLat) || 0;
            const startLng = parseFloat(item.startLng) || 0;
            const endLat = parseFloat(item.endLat) || 0;
            const endLng = parseFloat(item.endLng) || 0;

            // Build lane info string
            const drivingLanes = item.drivingLaneNum || "";
            const emergencyLanes = item.emergencyLaneNum || "";
            let lanesInfo = "";
            if (drivingLanes) {
                lanesInfo = `${drivingLanes} làn xe chạy`;
                if (emergencyLanes) {
                    lanesInfo += `, ${emergencyLanes} làn dừng khẩn cấp`;
                }
            }

            return {
                id: item.id, // Highway ID for fetching toll details
                title: item.name || "",
                location: item.location || "",
                img: imgUrl,
                info: {
                    time: "",
                    progress: "",
                    investment: "",
                    lanes: item.drivingLaneNum || "",
                    start: startName,
                    end: endName,
                },
                intro: item.description || "",
                intersections: [],
                tolls: [],
                rests: [],
                content: [],
                lanesInfo: lanesInfo,
                mapData: {
                    origin: { lat: startLat, lng: startLng, name: startName },
                    destination: { lat: endLat, lng: endLng, name: endName },
                    waypoints: [],
                    intersectionLocations: [],
                    tollLocations: [],
                    restLocations: [],
                },
            };
        });
    }

    // ============ RENDER ROUTE CARDS FUNCTION ===========
    function renderRouteCards(routeData) {
        const routeList = document.getElementById("routeList");
        if (!routeList || !routeData.length) return;

        routeList.innerHTML = routeData
            .map(
                (route, index) => `
      <div class="td-route__card${index === 0 ? " active" : ""}" data-index="${index}">
        <img src="${route.img}" alt="${route.title}" />
        <div class="td-route__info">
          <h4 title="${route.title}">${route.title}</h4>
          <p class="route-info__row gap-1" title="${route.location}">
            <svg class="icon icon-location inline" viewBox="0 0 11 14">
              <path d="M4.71045 13.7175C0.737461 7.95788 0 7.36676 0 5.25C0 2.3505 2.3505 0 5.25 0C8.1495 0 10.5 2.3505 10.5 5.25C10.5 7.36676 9.76254 7.95788 5.78955 13.7175C5.52882 14.0942 4.97115 14.0941 4.71045 13.7175ZM5.25 7.4375C6.45813 7.4375 7.4375 6.45813 7.4375 5.25C7.4375 4.04187 6.45813 3.0625 5.25 3.0625C4.04187 3.0625 3.0625 4.04187 3.0625 5.25C3.0625 6.45813 4.04187 7.4375 5.25 7.4375Z" />
            </svg>
            ${route.location}
          </p>
          <span class="route-info__row gap-1" title="${route.lanesInfo}">
            <svg class="icon icon-lane inline" viewBox="0 0 14 11">
              <path d="M13.125 6.125C13.125 3.93066 11.7775 2.05297 9.8659 1.2682L8.75 3.5V0.4375C8.75 0.321468 8.70391 0.210188 8.62186 0.128141C8.53981 0.0460937 8.42853 0 8.3125 0H5.6875C5.57147 0 5.46019 0.0460937 5.37814 0.128141C5.29609 0.210188 5.25 0.321468 5.25 0.4375V3.5L4.1341 1.2682C2.2225 2.05297 0.875 3.93066 0.875 6.125V7.875H13.125V6.125ZM13.5625 8.75H0.4375C0.321468 8.75 0.210188 8.79609 0.128141 8.87814C0.0460936 8.96019 0 9.07147 0 9.1875L0 10.0625C0 10.1785 0.0460936 10.2898 0.128141 10.3719C0.210188 10.4539 0.321468 10.5 0.4375 10.5H13.5625C13.6785 10.5 13.7898 10.4539 13.8719 10.3719C13.9539 10.2898 14 10.1785 14 10.0625V9.1875C14 9.07147 13.9539 8.96019 13.8719 8.87814C13.7898 8.79609 13.6785 8.75 13.5625 8.75Z" />
            </svg>
            ${route.lanesInfo || "Chưa có thông tin"}
          </span>
        </div>
      </div>
    `
            )
            .join("");

        // Re-attach event listeners to new cards with the current route data
        attachRouteCardListeners(routeData);
    }

    // ============ ATTACH ROUTE CARD LISTENERS ===========
    function attachRouteCardListeners(routeDataArray) {
        const cards = document.querySelectorAll(".td-route__card");
        cards.forEach((card) => {
            card.addEventListener("click", () => {
                const index = parseInt(card.dataset.index, 10);
                cards.forEach((c) => c.classList.remove("active"));
                card.classList.add("active");
                const route = routeDataArray[index];
                if (route) {
                    renderDetail(route);
                    // Use selectedDate if available for traffic data
                    displayRoute(route, selectedDate);
                }
            });
        });
    }

    // ============ INITIALIZE APP WITH API DATA ===========
    async function initializeApp() {
        // Set today's date as default for date filter
        const dateFilter = document.getElementById("dateFilter");
        if (dateFilter) {
            const today = new Date().toISOString().split("T")[0];
            dateFilter.value = today;
        }

        const apiItems = await fetchHighwaysData();
        ROUTE_DATA = mapApiDataToRouteData(apiItems);
        filteredRouteData = [...ROUTE_DATA]; // Initialize filtered data

        if (ROUTE_DATA.length > 0) {
            populateRouteSelect(ROUTE_DATA);
            renderRouteCards(ROUTE_DATA);
            renderDetail(ROUTE_DATA[0]);
            // Display route on map if map is already initialized
            if (map) {
                // Initialize selectedDate from dateFilter if available
                const dateFilter = document.getElementById("dateFilter");
                if (dateFilter && dateFilter.value) {
                    const dateObj = new Date(dateFilter.value);
                    const now = new Date();
                    if (dateObj.toDateString() === now.toDateString()) {
                        selectedDate = now.getTime();
                    } else {
                        dateObj.setHours(8, 0, 0, 0);
                        selectedDate = dateObj.getTime();
                    }
                }
                displayRoute(ROUTE_DATA[0], selectedDate);
            }
            // Setup filter listeners after data is loaded
            setupFilterListeners();

            // Fetch toll details for each highway
            ROUTE_DATA.forEach(async (route, index) => {
                if (route.id) {
                    const tollLocations = await fetchTollDetail(route.id);
                    ROUTE_DATA[index].mapData.tollLocations = tollLocations;
                    // Update map markers if this is the currently displayed route
                    if (index === 0 && map) {
                        displayMarkers(ROUTE_DATA[0]);
                    }
                }
            });
        }
    }

    // ============ FILTER FUNCTIONALITY ============
    let filteredRouteData = [];

    // Populate route select dropdown
    function populateRouteSelect(routes) {
        const routeSelect = document.getElementById("routeSelect");
        if (!routeSelect) return;

        // Keep the first "all routes" option
        routeSelect.innerHTML = '<option value="">Tất cả tuyến đường</option>';

        routes.forEach((route, index) => {
            const option = document.createElement("option");
            option.value = index;
            option.textContent = route.title;
            routeSelect.appendChild(option);
        });
    }

    // Filter routes based on search, select, and date
    function filterRoutes() {
        const searchInput = document.getElementById("searchInputTtgt");
        const routeSelect = document.getElementById("routeSelect");
        const dateFilter = document.getElementById("dateFilter");

        const searchTerm = (searchInput?.value || "").toLowerCase().trim();
        const selectedRoute = routeSelect?.value || "";
        const selectedDate = dateFilter?.value || "";

        // If a specific route is selected from dropdown
        if (selectedRoute !== "") {
            const index = parseInt(selectedRoute, 10);
            if (index >= 0 && index < ROUTE_DATA.length) {
                const route = ROUTE_DATA[index];
                filteredRouteData = [route];
                renderRouteCards(filteredRouteData);
                selectRouteCard(0);
                renderDetail(route);
                // Use selectedDate if available for traffic data
                displayRoute(route, selectedDate);
                return;
            }
        }

        // Filter by search term
        if (searchTerm) {
            filteredRouteData = ROUTE_DATA.filter((route) => {
                const titleMatch = route.title.toLowerCase().includes(searchTerm);
                const locationMatch = route.location.toLowerCase().includes(searchTerm);
                const introMatch = (route.intro || "").toLowerCase().includes(searchTerm);
                return titleMatch || locationMatch || introMatch;
            });
        } else {
            filteredRouteData = [...ROUTE_DATA];
        }

        // Render filtered results
        if (filteredRouteData.length > 0) {
            renderRouteCards(filteredRouteData);
            selectRouteCard(0);
            renderDetail(filteredRouteData[0]);
            // Use selectedDate if available for traffic data
            displayRoute(filteredRouteData[0], selectedDate);
        } else {
            // No results found
            const routeList = document.getElementById("routeList");
            if (routeList) {
                routeList.innerHTML = '<div class="p-4 text-gray-500">Không tìm thấy tuyến đường phù hợp</div>';
            }
        }
    }

    // Select a route card visually
    function selectRouteCard(index) {
        const cards = document.querySelectorAll(".td-route__card");
        cards.forEach((card, i) => {
            if (i === index) {
                card.classList.add("active");
            } else {
                card.classList.remove("active");
            }
        });
    }

    // Setup filter event listeners
    function setupFilterListeners() {
        const searchInput = document.getElementById("searchInputTtgt");
        const routeSelect = document.getElementById("routeSelect");
        const dateFilter = document.getElementById("dateFilter");

        // Debounce function for search input
        let searchTimeout;
        if (searchInput) {
            searchInput.addEventListener("input", () => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    // Reset route select when searching
                    if (routeSelect) routeSelect.value = "";
                    filterRoutes();
                }, 300);
            });
        }

        // Route select change
        if (routeSelect) {
            routeSelect.addEventListener("change", () => {
                // Clear search when selecting a route
                if (searchInput) searchInput.value = "";
                filterRoutes();
            });
        }

        // Date filter change - fetch traffic data from Google Maps
        if (dateFilter) {
            dateFilter.addEventListener("change", async () => {
                const selectedDateValue = dateFilter.value;

                if (selectedDateValue) {
                    // Convert date string to Date object and set time to current time or a specific time
                    const dateObj = new Date(selectedDateValue);
                    // Set time to current time if date is today, or 8:00 AM if future date
                    const now = new Date();
                    if (dateObj.toDateString() === now.toDateString()) {
                        // Today - use current time
                        selectedDate = now.getTime();
                    } else {
                        // Future date - set to 8:00 AM
                        dateObj.setHours(8, 0, 0, 0);
                        selectedDate = dateObj.getTime();
                    }

                    // Ensure traffic layer is visible and refresh it
                    if (trafficLayer) {
                        trafficLayer.setMap(map);
                        // Refresh traffic layer to update with new date
                        refreshTrafficLayer();
                    }

                    // Update route traffic data without clearing markers
                    if (currentRoute) {
                        updateRouteTraffic(selectedDate);
                    } else if (ROUTE_DATA.length > 0) {
                        // If no current route but we have route data, display the first route
                        displayRoute(ROUTE_DATA[0], selectedDate, false);
                    }
                } else {
                    // No date selected - use current time
                    selectedDate = null;
                    // Refresh traffic layer
                    if (trafficLayer) {
                        refreshTrafficLayer();
                    }
                    if (currentRoute) {
                        updateRouteTraffic(null);
                    }
                }
            });
        }
    }

    // ============ GOOGLE MAPS INTEGRATION ============
    let map;
    let directionsService;
    let directionsRenderer;
    let markers = [];
    let routePolylines = [];
    let currentRoute = null;
    let selectedDate = null;

    function initMap() {
        const mapElement = document.getElementById("google-map");
        if (!mapElement) {
            console.error("Map element #google-map not found!");
            return;
        }

        map = new google.maps.Map(mapElement, {
            zoom: 10,
            center: { lat: 10.8231, lng: 106.6297 },
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false,
        });

        directionsService = new google.maps.DirectionsService();
        directionsRenderer = new google.maps.DirectionsRenderer({
            map: map,
            suppressMarkers: true,
            suppressPolylines: true, // We draw traffic-colored segments ourselves
        });

        if (ROUTE_DATA.length > 0) {
            displayRoute(ROUTE_DATA[0]);
        }
    }

    // Clear previous route polylines
    function clearRoutePolylines() {
        routePolylines.forEach((p) => p.setMap(null));
        routePolylines = [];
    }

    // Get traffic color based on speed (m/s)
    function getTrafficColor(speed) {
        const kmh = speed * 3.6;
        if (kmh > 50) return "#0F9D58";      // Green  - smooth
        if (kmh > 25) return "#F4B400";      // Yellow - moderate
        if (kmh > 10) return "#FF6D00";      // Orange - slow
        return "#DB4437";                     // Red    - heavy traffic
    }

    // Draw traffic-colored polylines on the route only
    function drawTrafficRoute(result) {
        clearRoutePolylines();
        if (!result.routes || !result.routes[0]) return;

        const route = result.routes[0];
        const legs = route.legs || [];

        legs.forEach((leg) => {
            // Traffic ratio: how much slower is traffic vs. normal
            const normalDuration = leg.duration ? leg.duration.value : 1;
            const trafficDuration = leg.duration_in_traffic
                ? leg.duration_in_traffic.value
                : normalDuration;
            const trafficRatio = trafficDuration / normalDuration;

            const steps = leg.steps || [];
            steps.forEach((step) => {
                const path = step.path;
                if (!path || path.length < 2) return;

                // Speed for this step, adjusted by leg traffic ratio
                const rawSpeed = step.distance.value / step.duration.value; // m/s
                const adjustedSpeed = rawSpeed / trafficRatio;
                const color = getTrafficColor(adjustedSpeed);

                // Border polyline (dark outline)
                const border = new google.maps.Polyline({
                    path: path,
                    strokeColor: "#263238",
                    strokeWeight: 8,
                    strokeOpacity: 0.35,
                    map: map,
                    zIndex: 1,
                });
                routePolylines.push(border);

                // Traffic-colored polyline
                const segment = new google.maps.Polyline({
                    path: path,
                    strokeColor: color,
                    strokeWeight: 5,
                    strokeOpacity: 0.9,
                    map: map,
                    zIndex: 2,
                });
                routePolylines.push(segment);
            });
        });

        // Fit map to route bounds
        const bounds = new google.maps.LatLngBounds();
        route.overview_path.forEach((p) => bounds.extend(p));
        map.fitBounds(bounds);
    }

    function displayRoute(routeData, departureTime = null, preserveMarkers = false) {
        if (!routeData || !routeData.mapData || !map) return;

        currentRoute = routeData;

        if (!preserveMarkers) {
            clearMarkers();
        }

        const { origin, destination, waypoints } = routeData.mapData;

        const googleWaypoints = waypoints
            ? waypoints.map((wp) => ({
                location: new google.maps.LatLng(wp.lat, wp.lng),
                stopover: true,
            }))
            : [];

        const drivingDepartureTime = (departureTime && departureTime > Date.now())
            ? new Date(departureTime)
            : new Date(Date.now() + 60000);

        const request = {
            origin: new google.maps.LatLng(origin.lat, origin.lng),
            destination: new google.maps.LatLng(destination.lat, destination.lng),
            waypoints: googleWaypoints,
            travelMode: google.maps.TravelMode.DRIVING,
            optimizeWaypoints: false,
            drivingOptions: {
                departureTime: drivingDepartureTime,
                trafficModel: google.maps.TrafficModel.BEST_GUESS,
            },
        };

        directionsService.route(request, (result, status) => {
            if (status === "OK") {
                directionsRenderer.setDirections(result);
                drawTrafficRoute(result);

                if (!preserveMarkers) {
                    setTimeout(() => {
                        displayMarkers(routeData);
                    }, 300);
                }
            } else {
                console.error("Directions request failed:", status);
                if (!preserveMarkers) {
                    drawStraightLine(routeData);
                }
            }
        });
    }

    // Update route traffic data without clearing markers
    function updateRouteTraffic(departureTime = null) {
        if (!currentRoute || !map) return;

        const { origin, destination, waypoints } = currentRoute.mapData;

        const googleWaypoints = waypoints
            ? waypoints.map((wp) => ({
                location: new google.maps.LatLng(wp.lat, wp.lng),
                stopover: true,
            }))
            : [];

        const drivingDepartureTime = (departureTime && departureTime > Date.now())
            ? new Date(departureTime)
            : new Date(Date.now() + 60000);

        const request = {
            origin: new google.maps.LatLng(origin.lat, origin.lng),
            destination: new google.maps.LatLng(destination.lat, destination.lng),
            waypoints: googleWaypoints,
            travelMode: google.maps.TravelMode.DRIVING,
            optimizeWaypoints: false,
            drivingOptions: {
                departureTime: drivingDepartureTime,
                trafficModel: google.maps.TrafficModel.BEST_GUESS,
            },
        };

        directionsService.route(request, (result, status) => {
            if (status === "OK") {
                directionsRenderer.setDirections(result);
                drawTrafficRoute(result);
            } else {
                console.error("Directions request failed:", status);
            }
        });
    }

    function drawStraightLine(routeData) {
        const { origin, destination } = routeData.mapData;

        const request = {
            origin: new google.maps.LatLng(origin.lat, origin.lng),
            destination: new google.maps.LatLng(destination.lat, destination.lng),
            travelMode: google.maps.TravelMode.DRIVING,
            drivingOptions: {
                departureTime: new Date(Date.now() + 60000),
                trafficModel: google.maps.TrafficModel.BEST_GUESS,
            },
        };

        directionsService.route(request, (result, status) => {
            if (status === "OK") {
                directionsRenderer.setDirections(result);
                drawTrafficRoute(result);
            } else {
                console.error("Fallback directions also failed:", status);
                const pathCoordinates = [origin, ...(routeData.mapData.waypoints || []), destination];
                new google.maps.Polyline({
                    path: pathCoordinates,
                    geodesic: true,
                    strokeColor: "#4285F4",
                    strokeOpacity: 0.8,
                    strokeWeight: 5,
                    map: map,
                });
                const bounds = new google.maps.LatLngBounds();
                pathCoordinates.forEach((coord) => bounds.extend(coord));
                map.fitBounds(bounds);
            }
            displayMarkers(routeData);
        });
    }

    // Get option checked state by id
    function isOptionChecked(optionId) {
        // dataOptions may not be defined yet during initial load
        if (typeof dataOptions === "undefined") return true;
        const option = dataOptions.find((opt) => opt.id === optionId);
        return option ? option.checked : true;
    }

    function displayMarkers(routeData) {
        if (!routeData.mapData || !map) return;

        const { intersectionLocations, tollLocations, restLocations } = routeData.mapData;

        // Check visibility settings
        const showTolls = isOptionChecked("toll");

        //   if (intersectionLocations && intersectionLocations.length > 0) {
        //       intersectionLocations.forEach((intersection) => {
        //           const marker = new google.maps.Marker({
        //               position: { lat: intersection.lat, lng: intersection.lng },
        //               map: map,
        //               title: intersection.name,
        //               icon: {
        //                   url: "https://res.cloudinary.com/wfnguyen/image/upload/v1768501876/Group_1000002472_x9vssf.png",
        //                   scaledSize: new google.maps.Size(35, 35),
        //               },
        //           });
        //
        //           const infoWindow = new google.maps.InfoWindow({
        //               content: `
        //   <div style="padding: 8px; min-width: 150px;">
        //     <h4 style="margin: 0 0 5px 0; color: #f39c12; font-size: 14px;">🔀 ${intersection.name}</h4>
        //     <p style="margin: 0; font-size: 12px; color: #666;">Nút giao thông</p>
        //   </div>
        // `,
        //           });
        //
        //           marker.addListener("click", () => {
        //               closeAllInfoWindows();
        //               infoWindow.open(map, marker);
        //           });
        //
        //           markers.push({ marker, infoWindow, type: "intersection" });
        //       });
        //   }
        //
        //   if (tollLocations && tollLocations.length > 0) {
        //       tollLocations.forEach((toll) => {
        //           const marker = new google.maps.Marker({
        //               position: { lat: toll.lat, lng: toll.lng },
        //               map: map,
        //               title: toll.name,
        //               visible: showTolls,
        //               icon: {
        //                   url: "https://res.cloudinary.com/wfnguyen/image/upload/v1768501876/Group_1000002472_x9vssf.png",
        //                   scaledSize: new google.maps.Size(35, 35),
        //               },
        //           });
        //
        //           const infoWindow = new google.maps.InfoWindow({
        //               content: `
        //   <div style="padding: 8px; min-width: 150px;">
        //     <h4 style="margin: 0 0 5px 0; color: #d32f2f; font-size: 14px;">🚦 ${toll.name}</h4>
        //     <p style="margin: 0; font-size: 12px; color: #666;">Trạm thu phí</p>
        //   </div>
        // `,
        //           });
        //
        //           marker.addListener("click", () => {
        //               closeAllInfoWindows();
        //               infoWindow.open(map, marker);
        //           });
        //
        //           markers.push({ marker, infoWindow, type: "toll" });
        //       });
        //   }
        //
        //   if (restLocations && restLocations.length > 0) {
        //       restLocations.forEach((rest) => {
        //           const marker = new google.maps.Marker({
        //               position: { lat: rest.lat, lng: rest.lng },
        //               map: map,
        //               title: rest.name,
        //               icon: {
        //                   url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
        //                   scaledSize: new google.maps.Size(35, 35),
        //               },
        //           });
        //
        //           const infoWindow = new google.maps.InfoWindow({
        //               content: `
        //   <div style="padding: 8px; min-width: 150px;">
        //     <h4 style="margin: 0 0 5px 0; color: #1976d2; font-size: 14px;">☕ ${rest.name}</h4>
        //     <p style="margin: 0; font-size: 12px; color: #666;">Trạm dừng nghỉ</p>
        //   </div>
        // `,
        //           });
        //
        //           marker.addListener("click", () => {
        //               closeAllInfoWindows();
        //               infoWindow.open(map, marker);
        //           });
        //
        //           markers.push({ marker, infoWindow, type: "rest" });
        //       });
        //   }
    }

    function clearMarkers() {
        markers.forEach(({ marker }) => marker.setMap(null));
        markers = [];
    }

    function closeAllInfoWindows() {
        markers.forEach(({ infoWindow }) => infoWindow.close());
    }

    function toggleIntersections(show) {
        markers.forEach(({ marker, type }) => {
            if (type === "intersection") {
                marker.setVisible(show);
            }
        });
    }

    function toggleTollStations(show) {
        markers.forEach(({ marker, type }) => {
            if (type === "toll") {
                marker.setVisible(show);
            }
        });
    }

    function toggleRestStations(show) {
        markers.forEach(({ marker, type }) => {
            if (type === "rest") {
                marker.setVisible(show);
            }
        });
    }

    function toggleRoute(show) {
        if (directionsRenderer) {
            directionsRenderer.setMap(show ? map : null);
        }
    }

    // ============ RENDER DETAIL ============
    const img = document.querySelector(".td-detail__img");
    const title = document.querySelector(".td-detail h3");
    const locationEl = document.querySelector(".td-detail__location");
    const contentEl = document.querySelector(".td-detail__content");
    function renderDetail(data) {
        img.src = data.img;
        title.textContent = data.title;
        locationEl.textContent = "📍 " + data.location;

        // Load news for the selected highway
        if (data.title) {
            loadNewsForHighway(data.title);
        } else {
            console.warn("No title found in route data:", data);
        }
    }

    // ============ EVENT HANDLERS ============
    (async () => {
        // Initialize taxonomy categories first
        await initializeTaxonomyCategories();
        taxonomyInitialized = true;

        // Then initialize app with API data
        await initializeApp();

        // Load Google Maps after data is ready
        if (window.__loadGoogleMaps__) {
            window.__loadGoogleMaps__();
        }
    })();

    const dataOptions = [
        {
            id: "route",
            title: "Hiển thị tuyến",
            checked: true,
            icon: `<svg width="20" class="text-gray-500" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g clip-path="url(#clip0_647_13613)">
        <path d="M8.40101 1.66602C4.55885 2.44593 1.66699 5.84283 1.66699 9.91516C1.66699 14.564 5.43565 18.3327 10.0845 18.3327C14.1568 18.3327 17.5537 15.4408 18.3337 11.5987" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        <path
          d="M15.7813 15.0007C16.1013 14.9312 16.3976 14.8207 16.6667 14.6698M12.2396 14.4512C12.7359 14.6686 13.2147 14.8297 13.6709 14.9355M9.04551 12.4571C9.39007 12.699 9.75836 12.9891 10.1169 13.2394M2.5 11.5214C2.76861 11.3903 3.05859 11.2397 3.38542 11.1107M5.37587 10.834C5.84411 10.886 6.36917 11.0195 6.96453 11.27"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path d="M15.417 5.83398C15.417 5.14363 14.8573 4.58398 14.167 4.58398C13.4766 4.58398 12.917 5.14363 12.917 5.83398C12.917 6.52434 13.4766 7.08398 14.167 7.08398C14.8573 7.08398 15.417 6.52434 15.417 5.83398Z" stroke="currentColor" stroke-width="1.5" />
        <path d="M14.1667 1.66602C16.4216 1.66602 18.3333 3.51446 18.3333 5.75699C18.3333 8.03523 16.3904 9.634 14.5958 10.7212C14.465 10.7943 14.3172 10.8327 14.1667 10.8327C14.0162 10.8327 13.8683 10.7943 13.7375 10.7212C11.9462 9.6234 10 8.04311 10 5.75699C10 3.51446 11.9118 1.66602 14.1667 1.66602Z" stroke="currentColor" stroke-width="1.5" />
      </g>
      <defs>
        <clipPath id="clip0_647_13613">
          <rect width="20" height="20" fill="white" />
        </clipPath>
      </defs>
    </svg>`,
        },
        {
            id: "toll",
            title: "Hiển thị trạm thu phí",
            checked: true,
            icon: `<svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path>
    </svg>`,
        },
        {
            id: "stop",
            title: "Hiển thị điểm dừng",
            checked: false,
            icon: `<svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z"></path>
    </svg>`,
        },
        {
            id: "construction",
            title: "Hiển thị công trường",
            checked: false,
            icon: `<svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
    </svg>`,
        },
        {
            id: "incident",
            title: "Hiển thị sự cố",
            checked: false,
            icon: `<svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
    </svg>`,
        },
        {
            id: "camera",
            title: "Camera trực tuyến",
            checked: false,
            icon: `<svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
    </svg>`,
        },
    ];

    // Render options using map
    function renderOptions() {
        const optionsContainer = document.getElementById("optionsContainer");
        if (!optionsContainer) return;

        optionsContainer.innerHTML = dataOptions
            .map((option) => {
                const isChecked = option.checked;
                const textColor = isChecked ? "text-blue-500" : "";
                const bgColor = isChecked ? "bg-blue-50" : "";
                const iconColor = isChecked ? "text-blue-500" : "text-gray-500";
                const checkedAttr = isChecked ? "checked" : "";

                return `
      <div class="mt-2">
        <label class="option-item flex items-center gap-3 rounded-lg cursor-pointer" data-option-id="${option.id}">
        <div class="w-8 h-8 ${bgColor} rounded-lg flex items-center justify-center">
          ${option.icon.replace("text-gray-500", iconColor)}
        </div>
        <span class="flex-1 text-sm ${textColor} ">${option.title}</span>
        <div class="custom-checkbox">
          <input type="checkbox" ${checkedAttr} />
          
        </div>
      </label></div>
    `;
            })
            .join("");
    }

    // Panel toggle functionality
    const settingsPanel = document.getElementById("settingsPanel");
    const closeBtn = document.getElementById("closeBtn");
    const openBtn = document.getElementById("openBtn");
    settingsPanel.classList.add("hidden");
    openBtn.classList.remove("hidden");

    // Initialize options on page load
    renderOptions();

    closeBtn.addEventListener("click", () => {
        settingsPanel.classList.add("hidden");
        openBtn.classList.remove("hidden");
    });

    openBtn.addEventListener("click", () => {
        settingsPanel.classList.remove("hidden");
        openBtn.classList.add("hidden");
    });

    // Map layer selection
    const mapLayerCards = document.querySelectorAll(".map-layer-card");
    mapLayerCards.forEach((card) => {
        card.addEventListener("click", () => {
            mapLayerCards.forEach((c) => {
                c.classList.remove("active");
            });
            card.classList.add("active");

            const layer = card.dataset.layer;
            // Switch map layer type
            if (map) {
                if (layer === "street") {
                    map.setMapTypeId(google.maps.MapTypeId.ROADMAP);
                } else if (layer === "satellite") {
                    map.setMapTypeId(google.maps.MapTypeId.HYBRID);
                }
            }
        });
    });

    // Checkbox state change handling using event delegation
    const optionsContainer = document.getElementById("optionsContainer");
    optionsContainer.addEventListener("change", (e) => {
        if (e.target.type === "checkbox") {
            const label = e.target.closest("label");
            const optionId = label.dataset.optionId;
            const text = label.querySelector("span").textContent;
            const icon = label.querySelector(".w-8.h-8");
            const span = label.querySelector("span");

            // Update data in array
            const option = dataOptions.find((opt) => opt.id === optionId);
            if (option) {
                option.checked = e.target.checked;
            }

            // Apply settings to Google Map
            const isChecked = e.target.checked;
            switch (optionId) {
                case "route":
                    toggleRoute(isChecked);
                    break;
                case "toll":
                    toggleTollStations(isChecked);
                    break;
                case "stop":
                    toggleRestStations(isChecked);
                    break;
                case "construction":
                    markers.forEach(({ marker, type }) => {
                        if (type === "construction") marker.setVisible(isChecked);
                    });
                    break;
                case "incident":
                    markers.forEach(({ marker, type }) => {
                        if (type === "incident") marker.setVisible(isChecked);
                    });
                    break;
                case "camera":
                    markers.forEach(({ marker, type }) => {
                        if (type === "camera") marker.setVisible(isChecked);
                    });
                    break;
            }

            if (e.target.checked) {
                span.classList.add("text-blue-500");
                span.classList.remove("text-gray-700");
                icon.classList.remove("bg-gray-100");
                icon.classList.add("bg-blue-50");
                const svg = icon.querySelector("svg");
                if (svg) {
                    svg.classList.remove("text-gray-500");
                    svg.classList.add("text-blue-500");
                }
            } else {
                span.classList.remove("text-blue-500");
                span.classList.add("text-gray-700");
                icon.classList.add("bg-gray-100");
                icon.classList.remove("bg-blue-50");
                const svg = icon.querySelector("svg");
                if (svg) {
                    svg.classList.add("text-gray-500");
                    svg.classList.remove("text-blue-500");
                }
            }
        }
    });
    // ============ NEWS LOADING FUNCTIONS ============
    let highwayCategoryMap = {}; // Map highway name to category ID
    let highwayCategoryMapNormalized = {}; // Map normalized highway name to category ID
    let contentStructureId = null;

    // Normalize Vietnamese text for matching (optimized for all Vietnamese words)
    function normalizeHighwayName(name) {
        if (!name) return "";

        let normalized = name
            // Convert to lowercase first
            .toLowerCase()

            // Normalize common Vietnamese words and phrases BEFORE removing accents
            // This ensures we catch variations like "Đường", "đường", "ĐƯỜNG"
            .replace(/đường\s*cao\s*tốc/gi, "cao toc")
            .replace(/cao\s*tốc/gi, "cao toc")
            .replace(/quốc\s*lộ/gi, "quoc lo")
            .replace(/tỉnh\s*lộ/gi, "tinh lo")
            .replace(/thành\s*phố/gi, "thanh pho")
            .replace(/thành\s*pho/gi, "thanh pho") // Handle "pho" without accent
            .replace(/tp\.?\s*/gi, "tp")
            .replace(/hồ\s*chí\s*minh/gi, "hochiminh")
            .replace(/ho\s*chi\s*minh/gi, "hochiminh") // Handle without accent
            .replace(/hcm/gi, "hochiminh")

            // Normalize Vietnamese diacritics - remove all accents for flexible matching
            // This handles: á, à, ả, ã, ạ, ă, ắ, ằ, ẳ, ẵ, ặ, â, ấ, ầ, ẩ, ẫ, ậ, etc.
            .normalize("NFD") // Decompose characters (é -> e + ´, ố -> o + ố)
            .replace(/[\u0300-\u036f]/g, "") // Remove all diacritical marks

            // Handle special Vietnamese characters
            .replace(/đ/g, "d") // đ -> d
            .replace(/Đ/g, "d") // Đ -> d (shouldn't happen after toLowerCase, but just in case)

            // Normalize punctuation and spacing
            .replace(/\s*\.\s*/g, "") // Remove dots and spaces around them
            .replace(/\s*-\s*/g, "-") // Normalize spaces around dashes
            .replace(/\s*,\s*/g, ",") // Normalize spaces around commas
            .replace(/\s*:\s*/g, ":") // Normalize spaces around colons
            .replace(/\s*;\s*/g, ";") // Normalize spaces around semicolons

            // Remove all remaining spaces for comparison
            .replace(/\s+/g, "")

            // Remove special characters except dashes, commas, colons, semicolons
            // Keep alphanumeric, dashes, and common punctuation
            .replace(/[^\w\-,:;]/g, "")

            .trim();

        return normalized;
    }

    // Initialize taxonomy categories mapping
    async function initializeTaxonomyCategories() {
        try {
            const siteId = Liferay.ThemeDisplay.getScopeGroupId();

            // Step 1: Get all taxonomy vocabularies
            const resVocabularies = await fetch(`/o/headless-admin-taxonomy/v1.0/sites/${siteId}/taxonomy-vocabularies`, { credentials: "include" });
            const dataVocabularies = await resVocabularies.json();

            // Step 2: Find "Đường cao tốc" vocabulary
            const duongCaoTocVocab = dataVocabularies.items?.find((item) => item.name === "Đường cao tốc");
            if (!duongCaoTocVocab || !duongCaoTocVocab.id) {
                console.error("Không tìm thấy taxonomy vocabulary 'Đường cao tốc'");
                return;
            }

            // Step 3: Get all categories for "Đường cao tốc" (with pagination)
            let allCategories = [];
            let page = 1;
            let lastPage = 1;

            do {
                const resCategories = await fetch(`/o/headless-admin-taxonomy/v1.0/taxonomy-vocabularies/${duongCaoTocVocab.id}/taxonomy-categories?page=${page}&pageSize=20`, { credentials: "include" });
                const dataCategories = await resCategories.json();


                if (dataCategories.items && dataCategories.items.length > 0) {
                    allCategories = allCategories.concat(dataCategories.items);
                }

                lastPage = dataCategories.lastPage || 1;
                page++;
            } while (page <= lastPage);

            // Step 4: Create mapping: highway name -> category ID (both original and normalized)
            if (allCategories.length > 0) {
                allCategories.forEach((category) => {
                    // Map original name
                    highwayCategoryMap[category.name] = category.id;
                    // Map normalized name for flexible matching
                    const normalizedName = normalizeHighwayName(category.name);
                    highwayCategoryMapNormalized[normalizedName] = category.id;
                });
            }

        } catch (error) {
            console.error("Error initializing taxonomy categories:", error);
        }
    }

    // Get content structure ID for NEWS_ARTICLES
    async function getContentStructureId() {
        if (contentStructureId) return contentStructureId;

        try {
            const siteId = Liferay.ThemeDisplay.getScopeGroupId();
            const res = await fetch(`/o/headless-delivery/v1.0/sites/${siteId}/content-structures`, { credentials: "include" });
            const data = await res.json();
            const id = data.items.find((item) => item.name === "NEWS_ARTICLES")?.id;
            contentStructureId = id;
            return id;
        } catch (error) {
            console.error("Error getting content structure ID:", error);
            return null;
        }
    }

    // Load news for a specific highway
    async function loadNewsForHighway(highwayName) {
        if (!contentEl) {
            console.error("contentEl is not available");
            return;
        }

        // Wait a bit if taxonomy is still initializing (shouldn't happen, but safety check)
        if (!taxonomyInitialized) {
            // Wait up to 5 seconds for taxonomy to initialize
            let waitCount = 0;
            while (!taxonomyInitialized && waitCount < 50) {
                await new Promise(resolve => setTimeout(resolve, 100));
                waitCount++;
            }
        }

        try {

            // Get category ID for this highway - try exact match first
            let categoryId = highwayCategoryMap[highwayName];

            // If not found, try normalized match
            if (!categoryId) {
                const normalizedHighwayName = normalizeHighwayName(highwayName);
                categoryId = highwayCategoryMapNormalized[normalizedHighwayName];
            }

            // If still not found, try to find a partial match
            if (!categoryId) {
                console.warn("Exact and normalized match not found, trying partial match...");
                const normalizedHighwayName = normalizeHighwayName(highwayName);
                const matchingKey = Object.keys(highwayCategoryMapNormalized).find(key => {
                    const normalizedKey = normalizeHighwayName(key);
                    return normalizedHighwayName.includes(normalizedKey) || normalizedKey.includes(normalizedHighwayName);
                });
                if (matchingKey) {
                    categoryId = highwayCategoryMapNormalized[matchingKey];
                }
            }

            if (!categoryId) {
                console.warn("No category ID found for highway:", highwayName);
                contentEl.innerHTML = `
                    <div class="p-4">
                        <p class="text-sm text-gray-700 leading-relaxed">Chưa có tin tức cho tuyến đường này.</p>
                    </div>
                `;
                return;
            }

            // Get content structure ID
            const structureId = await getContentStructureId();
            if (!structureId) {
                console.error("Content structure ID is null");
                contentEl.innerHTML = `
                    <div class="p-4">
                        <p class="text-sm text-gray-700 leading-relaxed">Không thể tải tin tức.</p>
                    </div>
                `;
                return;
            }

            // Step 4: Call API with category ID filter
            const filter = `taxonomyCategoryIds/any(c:c eq ${categoryId})`;
            const apiUrl = `/o/headless-delivery/v1.0/content-structures/${structureId}/structured-contents?filter=${encodeURIComponent(filter)}`;
            const resNews = await fetch(apiUrl, { credentials: "include" });

            if (!resNews.ok) {
                throw new Error(`API call failed with status: ${resNews.status}`);
            }

            const dataNews = await resNews.json();

            // Store items data globally for modal access
            window.newsItems = dataNews.items || [];

            if (dataNews.items && dataNews.items.length > 0) {
                contentEl.innerHTML = dataNews.items
                    .map((item, index) => {
                        let textTime = "Hôm nay";
                        const time = new Date(item.dateModified).getTime();
                        const now = new Date().getTime();
                        const diffTime = Math.abs(now - time);
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        const imgUrl = item.contentFields.find((field) => field.name === "image")?.contentFieldValue.image?.contentUrl || "https://placehold.co/165x165";
                        if (diffDays > 1) {
                            textTime = diffDays + " ngày trước";
                        } else if (diffDays <= 1) {
                            const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
                            textTime = diffHours + " giờ trước";
                        }
                        return `
              <div class="flex items-start gap-2 mb-4 cursor-pointer content-item" data-index="${index}">
                <img src="${imgUrl}" alt="icon" class="w-[100px] h-[100px] rounded-lg" />
                <div class="flex-1">
                  <h4 class="content-title font-semibold" title="${item.title}">${item.title}</h4>
                  <p class="text-gray-500 mb-2 mt-2 content-description" title="${item.description}">${item.description?.slice(0, 70)}...</p>
                  <div class="flex items-center gap-1">
                    <span class="text-red-500 font-semibold"> ATGT </span>
                    <svg width="6" height="6" viewBox="0 0 6 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="6" height="6" rx="3" fill="#848380" />
                    </svg>
                    <span>${textTime}</span>
                  </div>
                </div>
              </div>`;
                    })
                    .join("");

                // Add click event listeners to content items
                const contentItems = contentEl.querySelectorAll(".content-item");
                contentItems.forEach((itemEl) => {
                    itemEl.addEventListener("click", function () {
                        const index = parseInt(this.getAttribute("data-index"));
                        const item = window.newsItems[index];
                        if (item) {
                            openNewsModal(item);
                        }
                    });
                });
            } else {
                // Show message when no content available
                contentEl.innerHTML = `
                    <div class="p-4">
                        <p class="text-sm text-gray-700 leading-relaxed">Chưa có tin tức cho tuyến đường này.</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error("Error loading news for highway:", error);
            contentEl.innerHTML = `
                <div class="p-4">
                    <p class="text-sm text-gray-700 leading-relaxed">Có lỗi xảy ra khi tải tin tức.</p>
                </div>
            `;
        }
    }

    // Track taxonomy initialization status
    let taxonomyInitialized = false;

    // Modal functions
    function openNewsModal(item) {
        const modal = document.getElementById("newsModal");
        const modalContent = document.getElementById("newsModalContent");

        if (!modal || !modalContent) return;

        // Format date
        let textTime = "Hôm nay";
        const time = new Date(item.dateModified).getTime();
        const now = new Date().getTime();
        const diffTime = Math.abs(now - time);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays > 1) {
            textTime = diffDays + " ngày trước";
        } else if (diffDays <= 1) {
            const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
            textTime = diffHours + " giờ trước";
        }

        // Get image URL
        const imgUrl = item.contentFields.find((field) => field.name === "image")?.contentFieldValue.image?.contentUrl || "https://placehold.co/800x400";

        // Get category
        const category = item.taxonomyCategoryBriefs?.[0]?.taxonomyCategoryName || "ATGT";

        // Format date created
        const dateCreated = new Date(item.dateCreated).toLocaleString("vi-VN", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });

        // Get photo credit
        const photoCredit = item.creator?.name || "";

        // Populate modal content
        modalContent.innerHTML = `
      <div class="relative" >
        <button id="btnCloseNewsModal" style="transform: translate(40%, -40%);" class="absolute top-0 right-0 z-10 text-gray-500 hover:text-gray-700 transition-colors bg-white rounded-full" >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
        
        
        <div class="flex flex-wrap gap-6 mb-4">
          <div class="flex-shrink-0  max-w-[553px]" style="flex: 0 0 calc(60% - 12px); min-width: 300px;">
            <img src="${imgUrl}" alt="${item.title}" class="w-full h-auto rounded-lg object-cover max-w-[553px]" />
            <p class="text-sm text-gray-600 mt-2 text-center">${item.title || "Không có tiêu đề"}.${photoCredit ? ` Ảnh: ${photoCredit}` : ""}</p>
          </div>
          
          <div class="flex-1" style="min-width: 250px;">
            <p class="text-2xl font-bold text-gray-900 mb-6 pr-10 leading-tight color-[#272727]">${item.title || "Không có tiêu đề"}</p>
            <div class="flex items-center gap-2 mb-4 text-sm text-gray-600 flex-wrap">
              <span class="text-red-500 font-semibold">ATGT</span>
              <svg width="6" height="6" viewBox="0 0 6 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="6" height="6" rx="3" fill="#848380" />
              </svg>
              <span>${textTime}</span>
            </div>
            
            <div class="prose max-w-none">
              <p class="text-gray-700 leading-relaxed text-base">
                ${item.description || "Không có mô tả chi tiết."}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div class="flex items-center justify-center">
        <a href="${window.location.origin + "/web/guest/w/" + item.friendlyUrlPath}" class="flex items-center gap-2 font-semibold cursor-pointer btn-view-detail">Xem chi tiết 
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12.0259 3.09354C11.9013 2.96889 11.7539 2.90657 11.584 2.90657C11.414 2.90657 11.2667 2.96889 11.142 3.09354C11.0174 3.20685 10.9551 3.3485 10.9551 3.51847C10.9551 3.68844 11.0174 3.83575 11.142 3.96039L15.5953 8.41365H0.90975C0.739778 8.41365 0.595302 8.47314 0.476322 8.59212C0.357342 8.7111 0.297852 8.85558 0.297852 9.02555C0.297852 9.19552 0.357342 9.34 0.476322 9.45898C0.595302 9.57796 0.739778 9.63745 0.90975 9.63745H15.5953L11.142 14.0907C11.0174 14.204 10.9551 14.3485 10.9551 14.5241C10.9551 14.6998 11.0174 14.8442 11.142 14.9576C11.2667 15.0822 11.414 15.1445 11.584 15.1445C11.7539 15.1445 11.9013 15.0822 12.0259 14.9576L17.516 9.46748C17.6406 9.34283 17.703 9.19552 17.703 9.02555C17.703 8.85558 17.6406 8.70827 17.516 8.58362L12.0259 3.09354Z" fill="#1E1E1E"/>
          </svg>
        </a>
      </div>
    `;

        modal.classList.remove("hidden");
        document.body.style.overflow = "hidden";

        function closeNewsModal() {
            const modal = document.getElementById("newsModal");
            if (modal) {
                modal.classList.add("hidden");
                document.body.style.overflow = "";
            }
        }

        const btnCloseNewsModal = document.getElementById("btnCloseNewsModal");
        const bgNewsModal = document.getElementById("bgNewsModal");
        btnCloseNewsModal.addEventListener("click", closeNewsModal);
        bgNewsModal.addEventListener("click", closeNewsModal);
    }

    (function () {
        const timeNow = document.getElementById("time-now");
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const time = `${hours}:${minutes}`;
        if (timeNow) {
            timeNow.textContent = time;
        }
    })();


