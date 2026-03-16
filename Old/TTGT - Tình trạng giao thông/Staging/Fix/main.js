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
// ============ GOOGLE MAPS LOADER (CẢI TIẾN) ============
(function () {
    let mapsReadyResolve;
    const mapsReadyPromise = new Promise((resolve) => {
        mapsReadyResolve = resolve;
    });

    const loadGoogleMaps = () => {
        if (window.google && window.google.maps) {
            initMap();
            mapsReadyResolve();
            return mapsReadyPromise;
        }

        const script = document.createElement("script");
        script.src = "https://maps.googleapis.com/maps/api/js?key=AIzaSyB1hMVFgbfsjv4AMtE0T3eoQds-TuZQkrY";
        script.async = true;
        script.defer = true;

        script.onload = () => {
            initMap();
            mapsReadyResolve();
        };

        script.onerror = () => {
            console.error("Không load được Google Maps API");
        };

        document.head.appendChild(script);
        return mapsReadyPromise;
    };

    window.__loadGoogleMaps__ = loadGoogleMaps;
    window.__mapsReady__ = mapsReadyPromise;
})();

// ============ SLIDER SCRIPT ============
window.addEventListener("DOMContentLoaded", () => {
    const slider = document.getElementById("routeList");

    if (!slider) {
        console.error("Element #routeList not found!");
        return;
    }

    let isDown = false;
    let startX;
    let scrollLeft;
    let velocity = 0;
    let rafID;

    slider.addEventListener("mousedown", (e) => {
        isDown = true;
        slider.style.cursor = "grabbing";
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
        slider.style.cursor = "grab";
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
            e.preventDefault();
            const scrollAmount = e.deltaY;
            slider.scrollBy({
                left: scrollAmount,
                behavior: "auto",
            });
        },
        { passive: false }
    );

    slider.style.cursor = "grab";
});

// ============ API DATA ============
async function getDetailSegment(segmentId) {
    const res = await fetch(`/o/c/highwaysegments/${segmentId}`).then((r) => r.json());
    return res;
}

async function getDetailSegmentLane(segmentId) {
    const res = await fetch(`/o/c/highwaysegments/${segmentId}/highwayLaneFK`).then((r) => r.json());
    return res;
}

async function getTollStationDetail(stationId) {
    return await fetch(`/o/c/stationinfos/${stationId}/stationInfoAndTollStationInfoFK?page=1&pageSize=100`).then((r) => r.json());
}

const fetchTwoTollFee = async (idToll1, idToll2) => {
    const params = new URLSearchParams();
    params.append("filter", `r_fromStationFK_c_stationInfoId eq '${idToll1}' and r_toStationFK_c_stationInfoId eq '${idToll2}'`);
    return fetch(`/o/c/tollstationinfos/?${params.toString()}`).then((r) => r.json());
};

async function fetchRouteSegments(highwayId) {
    const res = await fetch(`/o/c/highways/${highwayId}/highwaySegmentFK`).then((r) => r.json());
    return res;
}

async function fetchHighwayData() {
    const [highways, infos, stations] = await Promise.all([fetch("/o/c/highways").then((r) => r.json()), fetch("/o/c/highwayinfos").then((r) => r.json()), fetch("/o/c/stationinfos").then((r) => r.json())]);
    return highways.items.map(async (h) => {
        const stationsResponse = await fetch("/o/c/highways/" + h.id + "/stationInfoAndHighwayFK?page=1&pageSize=100").then((r) => r.json());
        const stationData = stationsResponse.items.map((item) => item);

        return {
            id: h.id,
            name: h.name,
            location: h.location,
            description: h.description,
            image: h.image ? h.image.link.href : null,
            startLat: h.startLat,
            startLng: h.startLng,
            endLat: h.endLat,
            endLng: h.endLng,
            length: h.length,
            info: infos.items.find((i) => i.r_highwayInfoFK_c_highwayId === h.id) || null,
            stations: stationData || [],
        };
    });
}

async function transformApiData(mappedData) {
    const resolvedData = await Promise.all(mappedData);
    return resolvedData.map((h) => {
        const intersections = [];
        const tollStations = [];
        const serviceAreas = [];

        h.stations.forEach((s) => {
            const stationItem = {
                id: s.id,
                name: s.name,
                address: s.address || s.location || "",
                description: s.description || "",
                detailDescription: s.detailDescription || "",
                location: s.location || s.address || "",
                image: s.image && s.image.link && s.image.link.href ? s.image.link.href : null,
                lat: Number(s.lat) || null,
                lng: Number(s.lng) || null,
                // Keep all original data from API
                ...s,
            };

            let typeValue = s.type;
            if (typeof typeValue === "object" && typeValue !== null) {
                typeValue = typeValue.name || typeValue.id || "";
            }
            const type = (typeValue || "").toLowerCase().trim();

            const typeMapping = {
                intersection: "intersection",
                tollStation: "tollStation",
                serviceArea: "serviceArea",

                "trạm thu phí": "tollStation",
                "tram thu phi": "tollStation",
                "nút giao": "intersection",
                "nut giao": "intersection",
                "nút giao thông": "intersection",
                "trạm dừng nghỉ": "serviceArea",
                "tram dung nghi": "serviceArea",
                "trạm nghỉ": "serviceArea",
                "khu nghỉ": "serviceArea",
            };

            const normalizedType = typeMapping[type] || type;

            switch (normalizedType) {
                case "intersection":
                    intersections.push(stationItem);
                    break;

                case "tollStation":
                    tollStations.push(stationItem);
                    break;

                case "serviceArea":
                    serviceAreas.push(stationItem);
                    break;
            }
        });

        return {
            highwayId: h.id,
            title: h.name || "-",
            location: h.location || "-",
            img: h.image || "https://via.placeholder.com/300x200",
            length: h.length || "-",

            info: h.info
                ? {
                    time: h.info.time || "-",
                    progress: h.info.progress || "-",
                    investment: h.info.investment || "-",
                    lanes: h.info.totalLanes || "-",
                    chainage: h.info.chainage || "-",
                    partner: h.info.partner || "-",
                    startPoint: h.info.startPoint || "-",
                    endPoint: h.info.endPoint || "-",
                }
                : null,

            description: h.description || "-",
            intersections,
            tollStations,
            serviceAreas,

            mapData: {
                origin: {
                    lat: Number(h.startLat),
                    lng: Number(h.startLng),
                    name: h.info?.startPoint || "-",
                },
                destination: {
                    lat: Number(h.endLat),
                    lng: Number(h.endLng),
                    name: h.info?.endPoint || "-",
                },
            },
        };
    });
}

let ROUTE_DATA = [];

async function initHighwayUI() {
    try {
        const rawData = await fetchHighwayData();
        ROUTE_DATA = await transformApiData(rawData);

        renderRouteList(ROUTE_DATA);

        if (ROUTE_DATA.length > 0) {
            // 1. Lấy toàn bộ chuỗi query (phần sau dấu ?)
            const queryString = window.location.search;

            // 2. Khởi tạo đối tượng URLSearchParams
            const urlParams = new URLSearchParams(queryString);

            // 3. Lấy giá trị cụ thể bằng phương thức .get('key')
            const id = urlParams.get("highway-id"); // Kết quả: "123"

            const routeIndex = id ? ROUTE_DATA.findIndex((route) => route.highwayId.toString() === id) : -1;
            const selectedIndex = routeIndex !== -1 ? routeIndex : 0;
            renderDetail(ROUTE_DATA[selectedIndex]);

            await window.__mapsReady__;
            if (map) {
                displayRoute(ROUTE_DATA[selectedIndex]);
            }
        }
    } catch (err) {
        console.error("Load highway data failed:", err);
    }
}

// ============ GOOGLE MAPS INTEGRATION ============
let map;
let directionsService;
let directionsRenderer;
let markers = [];
let routeSegments = []; // Store route segments (polylines)
let segmentMarkers = []; // Store segment markers (numbered points)
let currentRoute = null;
let currentModalMarkerData = null; // Store current modal marker data for updates
let modalSelectedStations = { station1: "", station2: "" }; // Store selected stations in modal
let hoverTooltip = null; // Store hover tooltip DOM element
let currentSegmentsData = []; // Store current segments data
let currentPreviewPopup = null; // Store current preview popup marker data
let pendingMarkerData = null; // Store marker data for detail modal
let mapBoundsListener = null; // Store map bounds changed listener
let popupOverlay = null; // Store overlay instance for popup positioning
let popupClickListeners = []; // Store click listeners for cleanup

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
        styles: [{ featureType: "poi", stylers: [{ visibility: "off" }] }],
    });

    directionsService = new google.maps.DirectionsService();
    directionsRenderer = new google.maps.DirectionsRenderer({
        map: map,
        suppressMarkers: true,
        polylineOptions: {
            // strokeColor: "#a966ff",
            // strokeWeight: 5,
            // strokeOpacity: 0.8,
            strokeColor: "#460ffb",
            strokeWeight: 5,
            strokeOpacity: 0.8,
        },
    });
}

async function displayRoute(routeData) {
    if (!routeData.mapData || !map) return;

    currentRoute = routeData;
    clearMarkers();
    clearRouteSegments();
    updateRouteTag(routeData);

    // Fetch route segments from API
    try {
        const segmentsResponse = await fetchRouteSegments(routeData.highwayId);
        const segmentsData = segmentsResponse.items || [];
        currentSegmentsData = segmentsData;

        if (segmentsData.length > 0) {
            // Use API data to create segments
            await createSegmentsFromApi(segmentsData, routeData);
            // Update tag after segments are created
            updateRouteTag(routeData, segmentsData);
        } else {
            // Fallback to manual division if no API data
            await displayRouteFallback(routeData);
        }

        setTimeout(() => {
            createAllMarkers(routeData);
        }, 300);
    } catch (error) {
        console.error("Error fetching route segments:", error);
        // Fallback to manual division
        await displayRouteFallback(routeData);
    }
}

async function displayRouteFallback(routeData) {
    const { origin, destination } = routeData.mapData;

    const request = {
        origin: new google.maps.LatLng(Number(origin.lat), Number(origin.lng)),
        destination: new google.maps.LatLng(Number(destination.lat), Number(destination.lng)),
        travelMode: google.maps.TravelMode.DRIVING,
    };

    directionsService.route(request, (result, status) => {
        if (status === "OK") {
            // Get the path from the route result
            let path = [];

            // Try to get path from overview_path first
            if (result.routes && result.routes[0] && result.routes[0].overview_path) {
                path = result.routes[0].overview_path;
            }
            // If no overview_path, extract from legs
            else if (result.routes && result.routes[0] && result.routes[0].legs) {
                result.routes[0].legs.forEach((leg) => {
                    if (leg.steps) {
                        leg.steps.forEach((step) => {
                            if (step.path) {
                                path = path.concat(step.path);
                            }
                        });
                    }
                });
            }

            if (path.length > 0) {
                // Divide route into 3 segments manually
                divideRouteIntoSegments(path, routeData);
                // Update tag for fallback route
                updateRouteTag(routeData);
            } else {
                // Fallback to directions renderer if no path
                directionsRenderer.setDirections(result);
                updateRouteTag(routeData);
            }
        } else {
            console.error("Directions request failed:", status);
            drawStraightLine(routeData);
        }
    });
}

async function createSegmentsFromApi(segmentsData, routeData) {
    // Sort segments by name (Km order) if needed, or keep original order
    const sortedSegments = segmentsData.slice().sort((a, b) => {
        // Extract numeric part from name for sorting (e.g., "Km4+000" -> 4)
        const getKmValue = (name) => {
            const match = name.match(/Km(\d+)\+/);
            return match ? parseInt(match[1]) : 0;
        };
        return getKmValue(a.name) - getKmValue(b.name);
    });

    // Get full route path for drawing
    const { origin, destination } = routeData.mapData;
    const request = {
        origin: new google.maps.LatLng(Number(origin.lat), Number(origin.lng)),
        destination: new google.maps.LatLng(Number(destination.lat), Number(destination.lng)),
        travelMode: google.maps.TravelMode.DRIVING,
    };

    directionsService.route(request, async (result, status) => {
        if (status === "OK") {
            let fullPath = [];

            // Get full path
            if (result.routes && result.routes[0] && result.routes[0].overview_path) {
                fullPath = result.routes[0].overview_path;
            } else if (result.routes && result.routes[0] && result.routes[0].legs) {
                result.routes[0].legs.forEach((leg) => {
                    if (leg.steps) {
                        leg.steps.forEach((step) => {
                            if (step.path) {
                                fullPath = fullPath.concat(step.path);
                            }
                        });
                    }
                });
            }

            if (fullPath.length === 0) {
                // Fallback to straight line segments
                createStraightLineSegmentsFromApi(sortedSegments, routeData);
                return;
            }

            // Divide path into segments based on API data
            const totalPoints = fullPath.length;
            const segmentSize = Math.floor(totalPoints / sortedSegments.length);

            sortedSegments.forEach((segmentData, idx) => {
                const startIdx = idx * segmentSize;
                const endIdx = idx === sortedSegments.length - 1 ? totalPoints - 1 : (idx + 1) * segmentSize;
                const segmentPath = fullPath.slice(startIdx, endIdx + 1);

                createSegmentPolyline(segmentPath, segmentData, idx);
            });

            // Create numbered markers at segment boundaries
            createSegmentMarkers(sortedSegments, fullPath);

            // Fit bounds
            const bounds = new google.maps.LatLngBounds();
            fullPath.forEach((point) => bounds.extend(point));
            map.fitBounds(bounds);
        } else {
            // Fallback to straight line segments
            createStraightLineSegmentsFromApi(sortedSegments, routeData);
        }
    });
}

function createStraightLineSegmentsFromApi(segmentsData, routeData) {
    const { origin, destination } = routeData.mapData;

    segmentsData.forEach((segmentData, idx) => {
        let startPoint, endPoint;

        // Parse coordinates from API response (they are strings)
        const startLat = parseFloat(segmentData.startLatitude) || origin.lat;
        const startLng = parseFloat(segmentData.startLongitude) || origin.lng;
        const endLat = parseFloat(segmentData.endLatitude) || destination.lat;
        const endLng = parseFloat(segmentData.endLongitude) || destination.lng;

        if (idx === 0) {
            startPoint = { lat: origin.lat, lng: origin.lng };
            endPoint = { lat: endLat, lng: endLng };
        } else if (idx === segmentsData.length - 1) {
            const prevSegment = segmentsData[idx - 1];
            const prevEndLat = parseFloat(prevSegment.endLatitude) || origin.lat;
            const prevEndLng = parseFloat(prevSegment.endLongitude) || origin.lng;
            startPoint = { lat: prevEndLat, lng: prevEndLng };
            endPoint = { lat: destination.lat, lng: destination.lng };
        } else {
            const prevSegment = segmentsData[idx - 1];
            const prevEndLat = parseFloat(prevSegment.endLatitude) || origin.lat;
            const prevEndLng = parseFloat(prevSegment.endLongitude) || origin.lng;
            startPoint = { lat: prevEndLat, lng: prevEndLng };
            endPoint = { lat: endLat, lng: endLng };
        }

        const polyline = new google.maps.Polyline({
            path: [startPoint, endPoint],
            geodesic: true,
            strokeColor: "#a966ff",
            strokeOpacity: 0.8,
            strokeWeight: 5,
            map: map,
            zIndex: 1,
        });

        attachSegmentListeners(polyline, segmentData, idx);
        routeSegments.push(polyline);
    });

    // Create markers
    const markerPoints = [
        { lat: origin.lat, lng: origin.lng },
        ...segmentsData.map((s) => ({
            lat: parseFloat(s.endLatitude) || destination.lat,
            lng: parseFloat(s.endLongitude) || destination.lng,
        })),
    ];

    markerPoints.forEach((point, index) => {
        createSegmentMarker(point, index + 1);
    });

    // Fit bounds
    const bounds = new google.maps.LatLngBounds();
    markerPoints.forEach((point) => bounds.extend(point));
    map.fitBounds(bounds);
}

function createSegmentPolyline(path, segmentData, index) {
    const polyline = new google.maps.Polyline({
        path: path,
        geodesic: true,
        strokeColor: "#a966ff",
        strokeOpacity: 0.8,
        strokeWeight: 5,
        map: map,
        zIndex: 1,
    });

    attachSegmentListeners(polyline, segmentData, index);
    routeSegments.push(polyline);
}

function attachSegmentListeners(polyline, segmentData, index) {
    // Make polyline clickable
    polyline.addListener("click", async (event) => {
        // Get segment detail and lane details from API
        try {
            const [segmentDetail, laneDetails] = await Promise.all([getDetailSegment(segmentData.id), getDetailSegmentLane(segmentData.id)]);

            // Parse startKm and endKm from name (e.g., "Km4+000 - Km11+253")
            const nameParts = (segmentDetail.name || segmentData.name || "").split(" - ");
            const startKm = nameParts[0] || "";
            const endKm = nameParts[1] || "";

            const segmentInfo = {
                name: segmentDetail.name || segmentData.name || `${startKm} - ${endKm}`,
                type: "routeDetails",
                segmentIndex: index,
                startKm: startKm,
                endKm: endKm,
                description: segmentDetail.description || segmentData.description || "",
                vehicleLaneDivisionn: segmentDetail.vehicleLaneDivisionn || segmentData.vehicleLaneDivisionn || "",
                vehiclesProhibited: segmentDetail.vehiclesProhibited || segmentData.vehiclesProhibited || [],
                startLatitude: segmentDetail.startLatitude || segmentData.startLatitude,
                startLongitude: segmentDetail.startLongitude || segmentData.startLongitude,
                endLatitude: segmentDetail.endLatitude || segmentData.endLatitude,
                endLongitude: segmentDetail.endLongitude || segmentData.endLongitude,
                id: segmentDetail.id || segmentData.id,
                lanes: laneDetails?.items || [],
                ...segmentDetail,
            };
            openMarkerModal(segmentInfo, "routeDetails");
        } catch (error) {
            console.error("Error fetching segment detail:", error);
            // Fallback to using segmentData if API fails
            const nameParts = (segmentData.name || "").split(" - ");
            const startKm = nameParts[0] || "";
            const endKm = nameParts[1] || "";

            const segmentInfo = {
                name: segmentData.name || `${startKm} - ${endKm}`,
                type: "routeDetails",
                segmentIndex: index,
                startKm: startKm,
                endKm: endKm,
                description: segmentData.description || "",
                vehicleLaneDivisionn: segmentData.vehicleLaneDivisionn || "",
                vehiclesProhibited: segmentData.vehiclesProhibited || [],
                startLatitude: segmentData.startLatitude,
                startLongitude: segmentData.startLongitude,
                endLatitude: segmentData.endLatitude,
                endLongitude: segmentData.endLongitude,
                lanes: [],
                ...segmentData,
            };
            openMarkerModal(segmentInfo, "routeDetails");
        }
    });

    // Add hover effect
    polyline.addListener("mouseover", (event) => {
        polyline.setOptions({ strokeWeight: 7, strokeOpacity: 1.0 });
        showSegmentTooltip(event.latLng, segmentData, index, currentSegmentsData.length);
    });

    polyline.addListener("mouseout", () => {
        polyline.setOptions({ strokeWeight: 5, strokeOpacity: 0.8 });
        hideSegmentTooltip();
    });
}

function updateRouteTag(routeData, segmentsData = null) {
    const routeTag = document.getElementById("routeTag");
    const routeTagName = document.getElementById("routeTagName");

    if (!routeTag || !routeTagName) return;

    // Always show the tag
    routeTag.style.display = "flex";

    // Update route name
    const routeName = routeData.title || "";
    routeTagName.textContent = routeName;
}

function showSegmentTooltip(position, segmentData, segmentIndex, totalSegments) {
    if (!map) return;

    // Hide existing tooltip
    hideSegmentTooltip();

    // Get segment name/range
    const segmentName = segmentData.name || "";
    let kmRange = segmentName;

    // If name is in format "Km4+000 - Km11+253", use it directly
    if (!kmRange && segmentData.startKm && segmentData.endKm) {
        kmRange = `${segmentData.startKm} - ${segmentData.endKm}`;
    }

    // Calculate segment numbers: segment n shows n and n+1
    // segmentIndex is 0-based, so we add 1 to get 1-based numbering
    const firstNumber = segmentIndex + 1;
    const secondNumber = segmentIndex + 2;

    // Create custom tooltip element
    const tooltip = document.createElement("div");
    tooltip.className = "segment-tooltip";
    tooltip.innerHTML = `
  <div class="segment-tooltip__content">
    <!-- Segment numbers - Show n and n+1 based on segment index -->
    <div class="segment-tooltip__numbers">
      <div class="segment-tooltip__number">${firstNumber}</div>
      <div class="segment-tooltip__line"></div>
      <div class="segment-tooltip__number">${secondNumber}</div>
    </div>
    
    <!-- KM Range Text -->
    <span class="segment-tooltip__text">${kmRange || "Tuyến đường"}</span>
    
    
    <!-- Pointer -->
    <div class="segment-tooltip__pointer"></div>
  </div>
`;

    // Append to map container
    const mapContainer = document.getElementById("google-map");
    if (mapContainer && mapContainer.parentElement) {
        mapContainer.parentElement.appendChild(tooltip);
    }

    // Position tooltip using OverlayView
    class TooltipOverlay extends google.maps.OverlayView {
        constructor(position, tooltip) {
            super();
            this.position = position;
            this.tooltip = tooltip;
        }

        onAdd() {
            this.getPanes().overlayMouseTarget.appendChild(this.tooltip);
        }

        draw() {
            const projection = this.getProjection();
            const point = projection.fromLatLngToDivPixel(this.position);

            if (point) {
                this.tooltip.style.left = point.x - this.tooltip.offsetWidth / 2 + "px";
                this.tooltip.style.top = point.y - this.tooltip.offsetHeight - 10 + "px";
            }
        }

        onRemove() {
            if (this.tooltip.parentElement) {
                this.tooltip.parentElement.removeChild(this.tooltip);
            }
        }
    }

    const overlay = new TooltipOverlay(position, tooltip);
    overlay.setMap(map);

    hoverTooltip = { element: tooltip, overlay: overlay };
}

function hideSegmentTooltip() {
    if (hoverTooltip) {
        if (hoverTooltip.overlay) {
            hoverTooltip.overlay.setMap(null);
        }
        if (hoverTooltip.element && hoverTooltip.element.parentElement) {
            hoverTooltip.element.parentElement.removeChild(hoverTooltip.element);
        }
        hoverTooltip = null;
    }
}

function createSegmentMarkers(segmentsData, fullPath) {
    if (!fullPath || fullPath.length === 0) return;

    // Create markers at segment boundaries
    const totalPoints = fullPath.length;
    const segmentSize = Math.floor(totalPoints / segmentsData.length);

    // First marker at start
    createSegmentMarker(fullPath[0], 1);

    // Markers at segment boundaries
    segmentsData.forEach((segmentData, idx) => {
        if (idx < segmentsData.length - 1) {
            const markerIndex = (idx + 1) * segmentSize;
            if (markerIndex < fullPath.length) {
                createSegmentMarker(fullPath[markerIndex], idx + 2);
            }
        }
    });

    // Last marker at end
    createSegmentMarker(fullPath[fullPath.length - 1], segmentsData.length + 1);
}

function createSegmentMarker(position, number) {
    const marker = new google.maps.Marker({
        position: position,
        map: map,
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            fillColor: "#E31C2A",
            fillOpacity: 1,
            strokeColor: "#FFFFFF",
            strokeWeight: 2,
            scale: 8,
        },
        label: {
            text: number.toString(),
            color: "#FFFFFF",
            fontSize: "12px",
            fontWeight: "bold",
        },
        zIndex: 2,
    });

    segmentMarkers.push(marker);
}

function divideRouteIntoSegments(path, routeData) {
    const totalPoints = path.length;
    const segmentSize = Math.floor(totalPoints / 3);

    // Calculate segment boundaries
    const segment1End = segmentSize;
    const segment2End = segmentSize * 2;

    // Create 3 segments
    const segment1Path = path.slice(0, segment1End + 1);
    const segment2Path = path.slice(segment1End, segment2End + 1);
    const segment3Path = path.slice(segment2End);

    // Create polylines for each segment
    const segments = [
        { path: segment1Path, index: 0, startKm: "Km4+000", endKm: "Km11+253" },
        { path: segment2Path, index: 1, startKm: "Km11+253", endKm: "Km17+506" },
        { path: segment3Path, index: 2, startKm: "Km17+506", endKm: "Km23+760" },
    ];

    segments.forEach((segment, idx) => {
        const polyline = new google.maps.Polyline({
            path: segment.path,
            geodesic: true,
            strokeColor: "#a966ff",
            strokeOpacity: 0.8,
            strokeWeight: 5,
            map: map,
            zIndex: 1,
        });

        // Make polyline clickable
        polyline.addListener("click", (event) => {
            const segmentData = {
                name: `${segment.startKm} - ${segment.endKm}`,
                type: "routeDetails",
                segmentIndex: idx,
                startKm: segment.startKm,
                endKm: segment.endKm,
            };
            openMarkerModal(segmentData, "routeDetails");
        });

        // Add hover effect
        polyline.addListener("mouseover", () => {
            polyline.setOptions({ strokeWeight: 7, strokeOpacity: 1.0 });
        });

        polyline.addListener("mouseout", () => {
            polyline.setOptions({ strokeWeight: 5, strokeOpacity: 0.8 });
        });

        routeSegments.push(polyline);
    });

    // Create numbered markers at segment boundaries (points 1 to 4)
    const markerPoints = [
        path[0], // Point 1 - Start
        path[segment1End], // Point 2 - End of segment 1
        path[segment2End], // Point 3 - End of segment 2
        path[path.length - 1], // Point 4 - End
    ];

    markerPoints.forEach((point, index) => {
        const marker = new google.maps.Marker({
            position: point,
            map: map,
            icon: {
                path: google.maps.SymbolPath.CIRCLE,
                fillColor: "#E31C2A",
                fillOpacity: 1,
                strokeColor: "#FFFFFF",
                strokeWeight: 2,
                scale: 8,
            },
            label: {
                text: (index + 1).toString(),
                color: "#FFFFFF",
                fontSize: "12px",
                fontWeight: "bold",
            },
            zIndex: 2,
        });

        segmentMarkers.push(marker);
    });

    // Fit bounds to show all segments
    const bounds = new google.maps.LatLngBounds();
    path.forEach((point) => bounds.extend(point));
    map.fitBounds(bounds);
}

function drawStraightLine(routeData) {
    const { origin, destination } = routeData.mapData;
    const pathCoordinates = [origin, destination];

    // Divide straight line into 3 segments
    const segment1End = {
        lat: origin.lat + (destination.lat - origin.lat) / 3,
        lng: origin.lng + (destination.lng - origin.lng) / 3,
    };
    const segment2End = {
        lat: origin.lat + ((destination.lat - origin.lat) * 2) / 3,
        lng: origin.lng + ((destination.lng - origin.lng) * 2) / 3,
    };

    const segments = [
        { path: [origin, segment1End], index: 0, startKm: "Km4+000", endKm: "Km11+253" },
        { path: [segment1End, segment2End], index: 1, startKm: "Km11+253", endKm: "Km17+506" },
        { path: [segment2End, destination], index: 2, startKm: "Km17+506", endKm: "Km23+760" },
    ];

    segments.forEach((segment, idx) => {
        const polyline = new google.maps.Polyline({
            path: segment.path,
            geodesic: true,
            strokeColor: "#a966ff",
            strokeOpacity: 0.8,
            strokeWeight: 5,
            map: map,
            zIndex: 1,
        });

        // Make polyline clickable
        polyline.addListener("click", (event) => {
            const segmentData = {
                name: `${segment.startKm} - ${segment.endKm}`,
                type: "routeDetails",
                segmentIndex: idx,
                startKm: segment.startKm,
                endKm: segment.endKm,
            };
            openMarkerModal(segmentData, "routeDetails");
        });

        // Add hover effect
        polyline.addListener("mouseover", () => {
            polyline.setOptions({ strokeWeight: 7, strokeOpacity: 1.0 });
        });

        polyline.addListener("mouseout", () => {
            polyline.setOptions({ strokeWeight: 5, strokeOpacity: 0.8 });
        });

        routeSegments.push(polyline);
    });

    // Create numbered markers (points 1 to 4)
    const markerPoints = [origin, segment1End, segment2End, destination];
    markerPoints.forEach((point, index) => {
        const marker = new google.maps.Marker({
            position: point,
            map: map,
            icon: {
                path: google.maps.SymbolPath.CIRCLE,
                fillColor: "#E31C2A",
                fillOpacity: 1,
                strokeColor: "#FFFFFF",
                strokeWeight: 2,
                scale: 8,
            },
            label: {
                text: (index + 1).toString(),
                color: "#FFFFFF",
                fontSize: "12px",
                fontWeight: "bold",
            },
            zIndex: 2,
        });

        segmentMarkers.push(marker);
    });

    const bounds = new google.maps.LatLngBounds();
    pathCoordinates.forEach((coord) => bounds.extend(coord));
    map.fitBounds(bounds);

    createAllMarkers(routeData);
}

// ============ HELPER FUNCTIONS ============
function formatIntersectionName(name) {
    if (!name) return "";
    // Check if name already starts with "Nút giao" (case insensitive)
    const normalizedName = name.trim();
    if (normalizedName.toLowerCase().startsWith("nút giao")) {
        return normalizedName;
    }
    return `Nút giao ${normalizedName}`;
}

// ============ MODAL FUNCTIONS ============
async function openMarkerModal(markerData, markerType) {
    console.log("🚀 ~ openMarkerModal ~ markerData:", markerData);

    // Close preview popup if open
    closePreviewPopup();

    const modal = document.getElementById("markerModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalBody = document.getElementById("modalBody");
    const modalButton = document.getElementById("modalButton");
    const modalFooter = document.getElementById("modalFooter");

    if (!modal || !modalTitle || !modalBody) return;

    console.log(markerData);
    // Get marker name to find mock data
    const markerName = markerData.name || markerData.title || "";
    let data = null;
    modalFooter.style.display = "flex";

    // Use data from API (stationInfoAndHighwayFK)
    if (markerType === "intersection") {
        // Use data from markerData (from API)
        data = {
            name: markerData.name || markerName,
            type: "intersection",
            location: markerData.location || markerData.address || "",
            description: markerData.detailDescription || markerData.detailDescriptionRawText || markerData.description || "",
            // These fields may come from detail API if needed
            connections: markerData.connections || [],
            relatedTollBooths: markerData.relatedTollBooths || [],
            weighStation: markerData.weighStation || "",
        };
    } else if (markerType === "toll") {
        // Store current modal marker data for potential updates
        currentModalMarkerData = { markerData, markerType };

        // Get toll stations from currentRoute if available
        const tollStations = currentRoute?.tollStations || [];

        // Find the clicked station in the tollStations list and set it as station1
        let clickedStationIndex = "";
        if (markerData.id) {
            // Try to find by ID first
            const foundIndex = tollStations.findIndex((toll) => toll.id === markerData.id || toll.stationInfoId === markerData.id);
            if (foundIndex !== -1) {
                clickedStationIndex = String(foundIndex);
            }
        }

        // If not found by ID, try to find by name
        if (!clickedStationIndex && markerData.name) {
            const foundIndex = tollStations.findIndex((toll) => toll.name === markerData.name);
            if (foundIndex !== -1) {
                clickedStationIndex = String(foundIndex);
            }
        }

        // Set the clicked station as station1 (điểm đầu trạm)
        if (clickedStationIndex) {
            modalSelectedStations.station1 = clickedStationIndex;
            // Keep station2 if it's different from station1, otherwise clear it
            if (modalSelectedStations.station2 === clickedStationIndex) {
                modalSelectedStations.station2 = "";
            }
        }

        // Check if markerData has ID to fetch from API
        if (markerData.id) {
            try {
                // Modal chỉ hiển thị giá khi có 2 trạm thu phí được chọn
                let priceDetails = [];
                let displayName = markerData.name || markerName;
                let displayLocation = markerData.location || markerData.address || "";

                // For now, priceDetails will be empty - will be populated when 2 stations are selected in modal
                // This will be handled in generateTollContent

                data = {
                    name: displayName,
                    type: "toll",
                    location: displayLocation,
                    priceDetails: priceDetails,
                    tollStations: tollStations,
                };
            } catch (error) {
                console.error("Error fetching toll station detail:", error);
                // Fallback to basic data from API
                data = {
                    name: markerData.name || markerName,
                    type: "toll",
                    location: markerData.location || markerData.address || "",
                    description: markerData.description || "",
                    priceDetails: [],
                    tollStations: currentRoute?.tollStations || [],
                };
            }
        } else {
            // Use basic data from API if no ID
            data = {
                name: markerData.name || markerName,
                type: "toll",
                location: markerData.location || markerData.address || "",
                detailDescription: markerData.detailDescription,
                description: markerData.description || "",
                priceDetails: [],
                tollStations: currentRoute?.tollStations || [],
            };
        }
    } else if (markerType === "serviceArea") {
        // Use data from markerData (from API)
        data = {
            name: markerData.name || markerName,
            type: "serviceArea",
            location: markerData.location || markerData.address || "",
            description: markerData.description || "",
            detailDescription: markerData.detailDescription,
            function: markerData.function || markerData.description || "",
            status: markerData.status || "Đang hoạt động",
        };
    } else if (markerType === "routeDetails") {
        modalFooter.style.display = "none";
        console.log("arkerData.vehiclesProhibited", markerData.vehiclesProhibited);
        // Check if markerData has API data (from route segments API)
        if (markerData.vehiclesProhibited && Array.isArray(markerData.vehiclesProhibited)) {
            // Get speed limits from lanes data if available
            const lanes = markerData.lanes || [];
            const lane1 = lanes[0] || {};
            const lane2 = lanes[1] || {};

            // Map vehiclesProhibited (API data) to UI vehicleRestrictions
            const vehicleRestrictions = (markerData.vehiclesProhibited || [])
                .map((item) => {
                    const key = typeof item === "string" ? item : item.key;

                    switch (key) {
                        case "more29Seats":
                            return {
                                icon: `<svg width="34" height="15" viewBox="0 0 34 15" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_7190_13823)">
<path d="M6.51714 13.6031C6.58849 12.9945 6.48146 12.4575 6.63606 11.9205C7.0404 10.5482 8.38422 9.66511 9.78751 9.90377C11.1313 10.1305 12.2373 11.5028 12.0708 12.8751C11.9876 13.5315 12.1898 13.615 12.7606 13.6031C16.1737 13.5792 19.5748 13.5792 22.9879 13.6031C23.4398 13.6031 23.6182 13.5792 23.5469 13.0303C23.3923 11.7534 23.9631 10.751 25.0215 10.226C26.1394 9.6651 27.1621 9.85604 28.1135 10.6198C28.7676 11.1448 28.9935 11.8608 29.0054 12.6723C29.0173 13.5911 29.0173 13.6031 29.9449 13.5911C30.9558 13.5911 31.9666 13.5911 32.9774 13.5673C33.691 13.5434 33.8218 13.4002 33.8931 12.6842C34.0477 11.0732 33.9526 9.46224 33.9883 7.85126C33.9883 7.6842 33.9764 7.51713 33.8456 7.40974C33.4056 7.06367 33.4056 6.58635 33.3699 6.08515C33.2629 4.35484 33.2629 2.62453 33.0845 0.906155C33.025 0.309496 32.7515 0.0946988 32.1569 0.0827657C24.7718 -0.0604325 17.3867 0.0230998 10.0016 0.035033C7.62312 0.035033 5.24466 0.0588993 2.8781 0.0588993C1.30832 0.0588993 0.0120659 1.33575 0.0120659 2.89899C0.0120659 5.61976 0.0120659 8.35246 0.0120659 11.0732C0.0120659 11.3119 -0.0830727 11.5863 0.297482 11.6937C2.35484 12.3143 4.4122 12.9587 6.51714 13.6031ZM25.1761 2.45747V2.4694C25.9491 2.4694 26.7221 2.48133 27.4951 2.4694C27.9827 2.45747 28.1492 2.70806 28.2086 3.14959C28.3157 3.92525 28.2443 4.7009 28.2086 5.46463C28.173 6.21642 28.0065 6.40735 27.2335 6.41928C25.7945 6.44315 24.3436 6.41928 22.9047 6.43122C22.3933 6.43122 22.1317 6.19255 22.1317 5.67942C22.1317 4.8441 22.1317 4.00878 22.1317 3.17346C22.1317 2.70806 22.3457 2.4694 22.8095 2.4694C23.5944 2.45747 24.3793 2.45747 25.1761 2.45747ZM18.2548 6.41928C17.458 6.40735 16.6731 6.41928 15.8764 6.40735C15.4363 6.40735 15.1866 6.21642 15.1985 5.71522C15.2223 4.82024 15.2223 3.92525 15.2104 3.03026C15.2104 2.62453 15.3888 2.4694 15.7812 2.45747C17.3629 2.38587 18.9446 2.37394 20.5262 2.45747C21.0019 2.48133 21.1922 2.72 21.216 3.16153C21.2754 4.05651 21.2517 4.9515 21.1803 5.83456C21.1446 6.26415 20.8949 6.40735 20.5024 6.40735C19.7532 6.41928 19.004 6.41928 18.2548 6.41928ZM4.35274 6.43122C3.99598 6.43122 3.63921 6.43122 3.28244 6.43122C2.90189 6.43122 2.53323 6.40735 2.15268 6.43122C1.56995 6.46701 1.29643 6.20448 1.29643 5.63169C1.29643 5.01117 1.27265 4.40258 1.30832 3.78205C1.35589 2.88706 1.70077 2.56487 2.59269 2.48133C3.90084 2.362 5.20899 2.44553 6.50525 2.3978C7.07607 2.37394 7.31392 2.69613 7.3377 3.17346C7.37338 4.00878 7.37338 4.8441 7.3377 5.67942C7.31392 6.14482 7.05229 6.44315 6.52903 6.43122C5.81549 6.41928 5.09007 6.43122 4.35274 6.43122ZM11.3454 6.41928C10.6081 6.41928 9.88265 6.43121 9.14533 6.41928C8.66964 6.40735 8.33666 6.21642 8.32476 5.67942C8.31287 4.8083 8.32476 3.92525 8.32476 3.05413C8.32476 2.70806 8.47936 2.5052 8.85991 2.48133C10.4178 2.38587 11.9876 2.362 13.5455 2.45747C14.0687 2.49327 14.3066 2.7558 14.2947 3.25699C14.2828 4.06845 14.2709 4.89184 14.2352 5.70329C14.2114 6.18062 13.9379 6.41928 13.4622 6.41928C12.7725 6.41928 12.0589 6.41928 11.3454 6.41928ZM29.719 7.15914H29.7308C29.7308 5.78682 29.7546 4.41451 29.719 3.05413C29.7071 2.60067 29.8854 2.44553 30.2898 2.4336C30.492 2.4336 30.6822 2.40973 30.8844 2.40973C31.6455 2.42167 31.7406 2.49327 31.7406 3.26892C31.7406 5.75102 31.7525 8.23312 31.705 10.7152C31.6812 12.0398 31.6455 12.0159 30.3492 11.9443C29.8617 11.9205 29.6952 11.7295 29.7071 11.2642C29.7308 9.90377 29.719 8.53145 29.719 7.15914Z" fill="#1E1E1E"/>
<path d="M7.11148 12.7196C7.09959 13.9606 8.08665 14.9749 9.29966 14.9988C10.5008 15.0227 11.4997 13.9606 11.5116 12.6718C11.5235 11.5382 10.4532 10.5 9.27588 10.5C8.08665 10.5 7.12337 11.4905 7.11148 12.7196ZM8.3126 12.7196C8.30071 12.1229 8.70505 11.6933 9.27588 11.6814C9.8586 11.6695 10.3462 12.1348 10.3581 12.7076C10.37 13.2804 9.89427 13.8055 9.34723 13.8174C8.81208 13.8174 8.32449 13.3162 8.3126 12.7196Z" fill="#1E1E1E"/>
<path d="M28.4463 12.7435C28.4463 11.5264 27.483 10.512 26.2938 10.5001C25.1283 10.4882 24.0461 11.5622 24.0224 12.7316C24.0105 13.8533 25.0927 14.975 26.2105 14.9989C27.376 15.0347 28.4463 13.9488 28.4463 12.7435ZM27.3165 12.8151C27.3046 13.4118 26.9003 13.8175 26.3176 13.8175C25.723 13.8175 25.2473 13.3283 25.2592 12.7674C25.2711 12.123 25.6754 11.7053 26.27 11.7053C26.9003 11.7053 27.3165 12.1469 27.3165 12.8151Z" fill="#1E1E1E"/>
</g>
<defs>
<clipPath id="clip0_7190_13823">
<rect width="34" height="15" fill="white" transform="matrix(-1 0 0 1 34 0)"/>
</clipPath>
</defs>
</svg>

          `,
                                description:
                                    typeof item === "object" && item.name
                                        ? item.name
                                        : "Ô tô khách trên 29 chỗ ngồi",
                            };
                        case "specializedTrucks":
                            return {
                                icon: `<svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect x="0.5" y="0.5" width="47" height="47" rx="7.5" fill="white" stroke="#E4E4E4"/>
<g clip-path="url(#clip0_385_23)">
<path d="M19.6978 27.78C22.6021 27.78 25.5065 27.78 28.4108 27.78C29.575 27.78 30.7391 27.78 31.9032 27.78C31.9392 27.78 31.9873 27.78 32.0233 27.78C32.1433 27.78 32.1553 27.7683 32.1553 27.6507C32.1553 27.2628 32.1553 26.8866 32.1553 26.4987C32.1553 24.6178 32.1553 22.7369 32.1553 20.8678C32.1553 19.657 32.1553 18.4462 32.1553 17.2354C32.1553 17.1883 32.1553 17.1413 32.1553 17.1061C32.1553 17.0238 32.1193 16.9885 32.0473 17.0003C31.8552 17.0003 31.6512 17.0003 31.4592 17.0003C30.4871 17.0003 29.503 17.0003 28.5308 17.0003C25.2065 17.0003 21.8941 17.0003 18.5697 17.0003C15.0893 17.0003 11.6089 17.0003 8.12845 17.0003C7.88842 17.0003 7.64839 17.0003 7.40836 17.0003C7.22834 17.0003 7.22834 17.0003 7.22834 17.1766C7.22834 17.2001 7.22834 17.2354 7.22834 17.2589C7.22834 20.2095 7.22834 23.1484 7.22834 26.099C7.22834 26.6045 7.22834 27.0982 7.22834 27.6037C7.22834 27.78 7.22834 27.78 7.40836 27.78C8.82453 27.78 10.2407 27.78 11.6569 27.78C13.7931 27.78 15.9294 27.78 18.0656 27.78C18.6177 27.78 19.1577 27.78 19.6978 27.78Z" fill="#1E1E1E"/>
<path d="M18.9535 28.1206C19.0015 28.1911 19.0615 28.1911 19.0975 28.2029C19.9496 28.4967 20.5137 29.2844 20.5137 30.1778C20.5137 30.3188 20.5137 30.3188 20.6577 30.3188C21.3178 30.3188 21.9779 30.3188 22.638 30.3188C22.686 30.3188 22.734 30.3188 22.77 30.3188C22.842 30.3188 22.878 30.3424 22.902 30.4011C23.01 30.7068 23.226 30.8243 23.5501 30.8243C24.7022 30.8126 25.8423 30.8126 26.9945 30.8243C27.3065 30.8243 27.5225 30.7068 27.6306 30.4129C27.6546 30.3424 27.6906 30.3188 27.7746 30.3188C28.0986 30.3188 28.4226 30.3188 28.7347 30.3188C28.8307 30.3188 28.8667 30.3424 28.8787 30.4364C28.8787 30.5069 28.9027 30.5657 28.9267 30.6362C29.0467 30.9301 29.3228 31.13 29.6588 31.13C30.4989 31.13 31.351 31.13 32.1911 31.13C32.4191 31.13 32.6351 31.13 32.8632 31.13C33.2712 31.1417 33.6073 30.8831 33.6673 30.4952C33.7033 30.2953 33.7393 30.3188 33.8833 30.3188C34.1953 30.3188 34.5194 30.3188 34.8314 30.3188C34.9874 30.3188 34.9874 30.3188 34.9874 30.166C34.9754 29.3549 35.5635 28.4027 36.6556 28.1323C37.5917 27.909 38.5878 28.3322 39.0559 29.1786C39.1999 29.4372 39.2839 29.7193 39.3079 30.0132C39.3199 30.166 39.3199 30.166 39.4759 30.1425C39.932 30.0837 40.3761 30.0367 40.8321 29.9897C41.0001 29.9779 41.0001 29.9897 41.0001 29.8134C41.0001 29.4489 41.0001 29.0845 41.0001 28.7201C41.0001 27.4623 41.0001 26.2044 41.0001 24.9348C41.0001 24.5704 40.8201 24.2883 40.5201 24.0884C40.4361 24.0297 40.4001 23.9709 40.4001 23.8768C40.4001 23.3126 40.4001 22.7483 40.4001 22.1958C40.4001 22.043 40.4001 22.0312 40.5681 22.0312C40.6761 22.0312 40.7721 22.0312 40.8801 22.0312C40.9641 22.0312 41.0121 22.0077 41.0001 21.9137C41.0001 21.8079 41.0001 21.7021 41.0001 21.5963C41.0001 21.5257 40.9761 21.5022 40.9041 21.4905C40.8201 21.4787 40.7241 21.5257 40.6641 21.4552C40.6161 21.3964 40.6281 21.3024 40.6161 21.2319C40.5921 21.1025 40.5561 20.985 40.5081 20.8557C40.232 20.1621 39.704 19.7977 38.9359 19.7859C38.5038 19.7859 38.0718 19.7859 37.6397 19.7859C37.5437 19.7859 37.4477 19.7742 37.3517 19.7389C36.3676 19.3862 35.3715 19.0336 34.3874 18.6809C34.2673 18.6339 34.1473 18.6104 34.0153 18.6221C33.7513 18.6221 33.4752 18.6221 33.2112 18.6221C33.0672 18.6221 33.0672 18.6339 33.0672 18.7632C33.0672 19.6331 33.0672 20.4913 33.0672 21.3612C33.0672 21.4905 33.0672 21.608 33.0672 21.7373C33.0672 23.7828 33.0672 25.8282 33.0672 27.8737C33.0672 28.1441 33.0912 28.1206 32.8152 28.1206C28.2786 28.1206 23.7301 28.1206 19.1936 28.1206C19.1216 28.1206 19.0495 28.1206 18.9535 28.1206ZM37.7117 24.2648C37.1477 24.2648 36.5836 24.2648 36.0195 24.2648C35.8635 24.2648 35.8635 24.2648 35.8635 24.1237C35.8635 23.5477 35.8635 22.9717 35.8635 22.4074C35.8635 22.2663 35.8635 22.2663 36.0075 22.2663C37.1357 22.2663 38.2638 22.2663 39.4039 22.2663C39.56 22.2663 39.56 22.2663 39.56 22.4192C39.56 22.9834 39.56 23.5477 39.56 24.1002C39.56 24.2648 39.56 24.2648 39.3799 24.2648C38.8279 24.2648 38.2758 24.2648 37.7117 24.2648Z" fill="#1E1E1E"/>
<path d="M37.1593 28.3906C38.1914 28.3906 39.0195 29.2135 39.0195 30.2245C39.0195 31.2119 38.1914 31.9996 37.1713 31.9996C36.1392 31.9996 35.2991 31.1884 35.2991 30.1775C35.3111 29.19 36.1392 28.3906 37.1593 28.3906ZM37.1713 31.1414C37.7114 31.1414 38.1434 30.73 38.1434 30.201C38.1434 29.672 37.6994 29.237 37.1593 29.237C36.6192 29.237 36.1752 29.6602 36.1752 30.1775C36.1872 30.7182 36.6192 31.1414 37.1713 31.1414Z" fill="#1E1E1E"/>
<path d="M18.3771 28.3906C19.4092 28.3906 20.2373 29.2135 20.2373 30.2245C20.2373 31.2119 19.4092 31.9996 18.3891 31.9996C17.357 31.9996 16.5169 31.1884 16.5169 30.1775C16.5289 29.19 17.357 28.3906 18.3771 28.3906ZM18.3891 31.1414C18.9292 31.1414 19.3612 30.73 19.3612 30.201C19.3612 29.672 18.9171 29.237 18.3771 29.237C17.837 29.237 17.393 29.6602 17.393 30.1775C17.405 30.7182 17.837 31.1414 18.3891 31.1414Z" fill="#1E1E1E"/>
<path d="M12.9288 28.3906C13.961 28.3906 14.7891 29.2135 14.7891 30.2245C14.7891 31.2119 13.961 31.9996 12.9408 31.9996C11.9087 31.9996 11.0686 31.1884 11.0686 30.1775C11.0686 29.19 11.9087 28.3906 12.9288 28.3906ZM12.9288 31.1414C13.4689 31.1414 13.901 30.73 13.901 30.201C13.901 29.672 13.4569 29.237 12.9168 29.237C12.3768 29.237 11.9327 29.6602 11.9327 30.1775C11.9447 30.7182 12.3888 31.1414 12.9288 31.1414Z" fill="#1E1E1E"/>
<path d="M12.4609 28.1094C12.3889 28.0741 12.3409 28.0859 12.2929 28.0859C10.6007 28.0859 8.90852 28.0859 7.21632 28.0859C7.0003 28.0859 7.0003 28.0859 7.0003 28.2975C7.0003 28.897 7.0003 29.4848 7.0003 30.0843C7.0003 30.1313 7.0003 30.1783 7.0003 30.2136C7.0003 30.2606 7.0243 30.2841 7.0723 30.2841C7.12031 30.2841 7.16831 30.2841 7.20432 30.2841C8.33245 30.2841 9.46058 30.2841 10.5767 30.2841C10.6007 30.2841 10.6247 30.2841 10.6487 30.2841C10.7807 30.2841 10.7807 30.2841 10.7807 30.1431C10.8047 29.4377 11.0928 28.8735 11.6688 28.4503C11.8609 28.3092 12.0769 28.2152 12.3049 28.1446C12.3649 28.1564 12.4129 28.1564 12.4609 28.1094Z" fill="#1E1E1E"/>
<path d="M17.7891 28.1328C16.3609 28.1328 14.9447 28.1328 13.5166 28.1328C13.5526 28.1916 13.6126 28.1916 13.6486 28.2151C14.4887 28.509 15.0407 29.2613 15.0647 30.1195C15.0647 30.143 15.0647 30.1665 15.0647 30.19C15.0527 30.2841 15.1007 30.3076 15.1848 30.3076C15.3888 30.3076 15.5808 30.3076 15.7848 30.3076C15.8808 30.3076 15.9768 30.3076 16.0729 30.3076C16.2049 30.3076 16.2169 30.2958 16.2049 30.1783C16.2049 29.9784 16.2289 29.7786 16.3009 29.5787C16.5169 28.9087 16.961 28.4502 17.645 28.2151C17.7051 28.1916 17.7531 28.1798 17.7891 28.1328Z" fill="#1E1E1E"/>
</g>
<defs>
<clipPath id="clip0_385_23">
<rect width="34" height="15" fill="white" transform="matrix(-1 0 0 1 41 17)"/>
</clipPath>
</defs>
</svg>


`,
                                description:
                                    typeof item === "object" && item.name
                                        ? item.name
                                        : "Xe tải chuyên dùng (trừ xe chở tiền)",
                            };
                        case "weightExceeding7500":
                            return {
                                icon: `<svg width="34" height="15" viewBox="0 0 34 15" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M12.6978 10.78C15.6021 10.78 18.5065 10.78 21.4108 10.78C22.575 10.78 23.7391 10.78 24.9032 10.78C24.9392 10.78 24.9873 10.78 25.0233 10.78C25.1433 10.78 25.1553 10.7683 25.1553 10.6507C25.1553 10.2628 25.1553 9.88662 25.1553 9.49868C25.1553 7.61781 25.1553 5.73693 25.1553 3.86781C25.1553 2.65699 25.1553 1.44618 25.1553 0.235361C25.1553 0.188339 25.1553 0.141317 25.1553 0.10605C25.1553 0.023762 25.1193 -0.0115045 25.0473 0.000251029C24.8552 0.000251029 24.6512 0.000251029 24.4592 0.000251029C23.4871 0.000251029 22.503 0.000251029 21.5308 0.000251029C18.2065 0.000251029 14.8941 0.000251029 11.5697 0.000251029C8.08927 0.000251029 4.60886 0.000251029 1.12845 0.000251029C0.888418 0.000251029 0.64839 0.000251029 0.408361 0.000251029C0.22834 0.000251029 0.22834 0.000251023 0.22834 0.176583C0.22834 0.200094 0.22834 0.235361 0.22834 0.258872C0.22834 3.2095 0.22834 6.14837 0.22834 9.099C0.22834 9.60448 0.22834 10.0982 0.22834 10.6037C0.22834 10.78 0.22834 10.78 0.408361 10.78C1.82453 10.78 3.24069 10.78 4.65686 10.78C6.79311 10.78 8.92936 10.78 11.0656 10.78C11.6177 10.78 12.1577 10.78 12.6978 10.78Z" fill="#1E1E1E"/>
<path d="M11.9535 11.1206C12.0015 11.1911 12.0615 11.1911 12.0975 11.2029C12.9496 11.4967 13.5137 12.2844 13.5137 13.1778C13.5137 13.3188 13.5137 13.3188 13.6577 13.3188C14.3178 13.3188 14.9779 13.3188 15.638 13.3188C15.686 13.3188 15.734 13.3188 15.77 13.3188C15.842 13.3188 15.878 13.3424 15.902 13.4011C16.01 13.7068 16.226 13.8243 16.5501 13.8243C17.7022 13.8126 18.8423 13.8126 19.9945 13.8243C20.3065 13.8243 20.5225 13.7068 20.6306 13.4129C20.6546 13.3424 20.6906 13.3188 20.7746 13.3188C21.0986 13.3188 21.4226 13.3188 21.7347 13.3188C21.8307 13.3188 21.8667 13.3424 21.8787 13.4364C21.8787 13.5069 21.9027 13.5657 21.9267 13.6362C22.0467 13.9301 22.3228 14.13 22.6588 14.13C23.4989 14.13 24.351 14.13 25.1911 14.13C25.4191 14.13 25.6351 14.13 25.8632 14.13C26.2712 14.1417 26.6073 13.8831 26.6673 13.4952C26.7033 13.2953 26.7393 13.3188 26.8833 13.3188C27.1953 13.3188 27.5194 13.3188 27.8314 13.3188C27.9874 13.3188 27.9874 13.3188 27.9874 13.166C27.9754 12.3549 28.5635 11.4027 29.6556 11.1323C30.5917 10.909 31.5878 11.3322 32.0559 12.1786C32.1999 12.4372 32.2839 12.7193 32.3079 13.0132C32.3199 13.166 32.3199 13.166 32.4759 13.1425C32.932 13.0837 33.3761 13.0367 33.8321 12.9897C34.0001 12.9779 34.0001 12.9897 34.0001 12.8134C34.0001 12.4489 34.0001 12.0845 34.0001 11.7201C34.0001 10.4623 34.0001 9.20443 34.0001 7.93483C34.0001 7.57041 33.8201 7.28828 33.5201 7.08844C33.4361 7.02966 33.4001 6.97088 33.4001 6.87684C33.4001 6.31258 33.4001 5.74831 33.4001 5.1958C33.4001 5.04298 33.4001 5.03123 33.5681 5.03123C33.6761 5.03123 33.7721 5.03123 33.8801 5.03123C33.9641 5.03123 34.0121 5.00772 34.0001 4.91367C34.0001 4.80787 34.0001 4.70207 34.0001 4.59627C34.0001 4.52574 33.9761 4.50223 33.9041 4.49048C33.8201 4.47872 33.7241 4.52574 33.6641 4.45521C33.6161 4.39643 33.6281 4.30239 33.6161 4.23185C33.5921 4.10254 33.5561 3.98499 33.5081 3.85568C33.232 3.1621 32.704 2.79769 31.9359 2.78593C31.5038 2.78593 31.0718 2.78593 30.6397 2.78593C30.5437 2.78593 30.4477 2.77417 30.3517 2.73891C29.3676 2.38624 28.3715 2.03358 27.3874 1.68091C27.2673 1.63389 27.1473 1.61038 27.0153 1.62214C26.7513 1.62214 26.4752 1.62214 26.2112 1.62214C26.0672 1.62214 26.0672 1.63389 26.0672 1.7632C26.0672 2.63311 26.0672 3.49126 26.0672 4.36116C26.0672 4.49047 26.0672 4.60803 26.0672 4.73734C26.0672 6.78279 26.0672 8.82825 26.0672 10.8737C26.0672 11.1441 26.0912 11.1206 25.8152 11.1206C21.2786 11.1206 16.7301 11.1206 12.1936 11.1206C12.1216 11.1206 12.0495 11.1206 11.9535 11.1206ZM30.7117 7.26477C30.1477 7.26477 29.5836 7.26477 29.0195 7.26477C28.8635 7.26477 28.8635 7.26477 28.8635 7.1237C28.8635 6.54769 28.8635 5.97167 28.8635 5.4074C28.8635 5.26634 28.8635 5.26634 29.0075 5.26634C30.1357 5.26634 31.2638 5.26634 32.4039 5.26634C32.56 5.26634 32.56 5.26634 32.56 5.41916C32.56 5.98342 32.56 6.54769 32.56 7.10019C32.56 7.26477 32.56 7.26477 32.3799 7.26477C31.8279 7.26477 31.2758 7.26477 30.7117 7.26477Z" fill="#1E1E1E"/>
<path d="M30.1593 11.3906C31.1914 11.3906 32.0195 12.2135 32.0195 13.2245C32.0195 14.2119 31.1914 14.9996 30.1713 14.9996C29.1392 14.9996 28.2991 14.1884 28.2991 13.1775C28.3111 12.19 29.1392 11.3906 30.1593 11.3906ZM30.1713 14.1414C30.7114 14.1414 31.1434 13.73 31.1434 13.201C31.1434 12.672 30.6994 12.237 30.1593 12.237C29.6192 12.237 29.1752 12.6602 29.1752 13.1775C29.1872 13.7182 29.6192 14.1414 30.1713 14.1414Z" fill="#1E1E1E"/>
<path d="M11.3771 11.3906C12.4092 11.3906 13.2373 12.2135 13.2373 13.2245C13.2373 14.2119 12.4092 14.9996 11.3891 14.9996C10.357 14.9996 9.51687 14.1884 9.51687 13.1775C9.52887 12.19 10.357 11.3906 11.3771 11.3906ZM11.3891 14.1414C11.9292 14.1414 12.3612 13.73 12.3612 13.201C12.3612 12.672 11.9171 12.237 11.3771 12.237C10.837 12.237 10.393 12.6602 10.393 13.1775C10.405 13.7182 10.837 14.1414 11.3891 14.1414Z" fill="#1E1E1E"/>
<path d="M5.92884 11.3906C6.96097 11.3906 7.78906 12.2135 7.78906 13.2245C7.78906 14.2119 6.96096 14.9996 5.94084 14.9996C4.90872 14.9996 4.06862 14.1884 4.06862 13.1775C4.06862 12.19 4.90872 11.3906 5.92884 11.3906ZM5.92884 14.1414C6.46891 14.1414 6.90096 13.73 6.90096 13.201C6.90096 12.672 6.4569 12.237 5.91684 12.237C5.37678 12.237 4.93273 12.6602 4.93273 13.1775C4.94473 13.7182 5.38878 14.1414 5.92884 14.1414Z" fill="#1E1E1E"/>
<path d="M5.46094 11.1094C5.38893 11.0741 5.34092 11.0859 5.29292 11.0859C3.60072 11.0859 1.90852 11.0859 0.216321 11.0859C0.000295162 11.0859 0.000296593 11.0859 0.000296593 11.2975C0.000296593 11.897 0.000296593 12.4848 0.000296593 13.0843C0.000296593 13.1313 0.000296593 13.1783 0.000296593 13.2136C0.000296593 13.2606 0.0242968 13.2841 0.0723023 13.2841C0.120308 13.2841 0.168314 13.2841 0.204319 13.2841C1.33245 13.2841 2.46058 13.2841 3.57672 13.2841C3.60072 13.2841 3.62472 13.2841 3.64873 13.2841C3.78074 13.2841 3.78074 13.2841 3.78074 13.1431C3.80474 12.4377 4.09278 11.8735 4.66885 11.4503C4.86087 11.3092 5.07689 11.2152 5.30492 11.1446C5.36493 11.1564 5.41293 11.1564 5.46094 11.1094Z" fill="#1E1E1E"/>
<path d="M10.7891 11.1328C9.36089 11.1328 7.94473 11.1328 6.51656 11.1328C6.55256 11.1916 6.61257 11.1916 6.64857 11.2151C7.48867 11.509 8.04074 12.2613 8.06474 13.1195C8.06474 13.143 8.06474 13.1665 8.06474 13.19C8.05274 13.2841 8.10074 13.3076 8.18475 13.3076C8.38878 13.3076 8.5808 13.3076 8.78483 13.3076C8.88084 13.3076 8.97685 13.3076 9.07286 13.3076C9.20488 13.3076 9.21688 13.2958 9.20487 13.1783C9.20487 12.9784 9.22888 12.7786 9.30089 12.5787C9.51691 11.9087 9.96096 11.4502 10.645 11.2151C10.7051 11.1916 10.7531 11.1798 10.7891 11.1328Z" fill="#1E1E1E"/>
</svg>
`,
                                description:
                                    typeof item === "object" && item.name
                                        ? item.name
                                        : "Ô tô tải có khối lượng toàn bộ trên 7.500 kg (Gồm: xe tải thông dụng (trừ xe tải Pickup ca - bin đơn, xe tải Pickup ca - bin kép, xe tải VAN))",
                            };
                        case "specialPurposeVehicles":
                            return {
                                icon: `<svg width="34" height="23" viewBox="0 0 34 23" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M30.843 21.3329C30.2882 21.3329 29.7334 21.3109 29.1785 21.3329C28.9122 21.3329 28.89 21.2451 28.9344 21.0256C29.1341 19.7308 28.4683 18.5457 27.2699 18.1067C25.3613 17.4045 23.2973 18.8529 23.6302 21.0476C23.6524 21.2671 23.6524 21.3329 23.4083 21.3329C22.8313 21.3109 22.8978 21.4207 22.92 20.8281C22.92 20.5867 22.8978 20.4989 22.6315 20.4989C21.5663 20.5209 20.5232 20.4989 19.4579 20.5209C19.3469 20.5209 19.236 20.4989 19.1472 20.6087C18.9253 20.894 18.6367 20.9379 18.2817 20.9379C16.6837 20.9379 15.0858 20.9379 13.4879 20.9379C13.1772 20.9379 12.9109 20.872 12.7112 20.6306C12.6224 20.5209 12.5114 20.5209 12.3783 20.5209C11.0467 20.5209 9.73727 20.5209 8.40568 20.5209C8.22813 20.5209 8.13936 20.5648 8.07278 20.7403C7.93962 21.1354 7.62892 21.289 7.22944 21.289C6.98531 21.289 6.67461 21.3548 6.47487 21.2451C6.27513 21.1134 6.47487 20.8062 6.45268 20.5867C6.43048 19.2919 5.3874 18.1067 4.14458 17.9751C2.41351 17.7556 1.32604 18.9407 1.10411 20.06C1.03753 20.3892 1.03753 20.7184 1.08192 21.0476C1.12631 21.2671 1.03753 21.289 0.837794 21.289C0.393929 21.2671 0.0388381 20.9598 0.0166449 20.4989C-0.0055483 19.8625 -0.0055483 19.2041 0.0166449 18.5457C0.0388381 18.1067 0.371736 17.7995 0.859987 17.7775C1.08192 17.7556 1.1485 17.6898 1.10411 17.4922C1.05973 17.2289 1.1485 17.0753 1.4592 17.1192C1.70333 17.1411 1.94745 17.1192 2.19158 17.1192C2.36913 17.1192 2.4357 17.0753 2.41351 16.8997C2.41351 16.8119 2.41351 16.7241 2.41351 16.6363C2.39132 16.4169 2.48009 16.373 2.67983 16.373C3.50098 16.373 4.32213 16.373 5.14328 16.373C5.27644 16.373 5.4096 16.351 5.4096 16.5705C5.4096 16.79 5.58714 16.7241 5.69811 16.7241C7.22944 16.7241 8.76077 16.7241 10.2921 16.7241C14.2425 16.7241 18.1929 16.7241 22.1433 16.7241C22.4318 16.7241 22.5428 16.6583 22.4984 16.373C22.4762 16.0438 22.4984 15.6926 22.4984 15.3415C22.4984 15.2098 22.4762 15.122 22.3208 15.144C21.9213 15.1879 21.8992 14.9245 21.9213 14.6392C22.0101 12.7737 22.0989 10.9083 22.1655 9.04282C22.2986 6.12393 22.4318 3.20503 22.5428 0.286139C22.5649 -0.0869526 22.7425 0.00083368 22.9644 0.0227802C24.518 0.176406 25.9827 0.593391 27.3365 1.40541C27.9579 1.77851 28.5127 2.21744 28.9788 2.78805C29.0898 2.91973 29.2007 2.98557 29.3561 3.00751C30.155 3.18309 30.9318 3.35866 31.7307 3.53423C32.3078 3.66591 32.6629 4.06095 32.9514 4.54377C33.5728 5.59721 33.6616 6.76038 33.6172 7.94549C33.6172 8.16496 33.4396 8.34053 33.2399 8.45026C33.1067 8.5161 33.0845 8.60389 33.1067 8.75751C33.2621 9.70122 33.4174 10.6669 33.5728 11.6106C33.595 11.6984 33.595 11.8081 33.6616 11.8959C33.9501 12.269 33.9279 12.7079 33.9501 13.1249C33.9945 14.1564 33.9057 15.1659 33.8835 16.1974C33.8835 16.3291 33.8613 16.4388 33.7281 16.5485C33.4618 16.7241 33.4618 17.0094 33.6838 17.2289C33.7503 17.2947 33.7947 17.3825 33.8169 17.4922C33.9279 18.5457 33.8169 19.5991 33.6616 20.6306C33.595 21.0037 33.1067 21.3109 32.5297 21.3329C31.9971 21.3329 31.42 21.3329 30.843 21.3329ZM29.6224 7.06763C29.0454 7.06763 28.4461 7.06763 27.8691 7.06763C27.4918 7.06763 27.3365 7.22125 27.3365 7.59434C27.3365 8.49415 27.3365 9.41591 27.3365 10.3157C27.3365 10.5571 27.4475 10.6669 27.6916 10.7108C29.0676 10.9522 30.4657 11.2155 31.8417 11.4789C32.0193 11.5008 32.108 11.5008 32.0858 11.2814C32.0415 10.0743 31.9971 8.86725 31.9527 7.66019C31.9305 7.22125 31.7529 7.06763 31.3091 7.06763C30.7321 7.06763 30.1772 7.06763 29.6224 7.06763ZM26.4488 8.77946C26.4488 8.29664 26.4488 7.81381 26.4488 7.33099C26.4488 7.11152 26.36 7.04568 26.1602 7.04568C25.6498 7.06763 25.1394 7.04568 24.6289 7.04568C24.1185 7.04568 23.9187 7.2432 23.9409 7.74797C23.9631 9.06476 24.873 10.0524 26.2712 10.3816C26.4931 10.4255 26.4488 10.2938 26.4488 10.184C26.4488 9.72316 26.4488 9.26228 26.4488 8.77946ZM15.8626 17.4922C14.7307 17.4922 13.6211 17.4922 12.4892 17.4922C12.3783 17.4922 12.2007 17.4264 12.2007 17.6459C12.2007 17.7775 12.1119 17.9531 12.2673 17.997C12.4005 18.0629 12.6002 18.0848 12.7334 17.9531C12.9775 17.7556 13.2438 17.7337 13.5545 17.7337C15.1302 17.7337 16.6837 17.7337 18.2595 17.7337C18.548 17.7337 18.8143 17.7556 19.0362 17.9531C19.1472 18.0629 19.3247 18.0629 19.4357 17.997C19.5689 17.9092 19.5023 17.7337 19.4801 17.602C19.4579 17.4045 19.2804 17.4922 19.1916 17.4922C18.0819 17.4922 16.9723 17.4922 15.8626 17.4922ZM8.16155 17.4922C7.82865 17.4922 7.47356 17.4922 7.14067 17.4922C7.05189 17.4922 6.94093 17.4703 6.94093 17.602C6.94093 17.7556 7.0297 17.7556 7.14067 17.7556C7.42918 17.7337 7.6955 17.7995 7.91743 17.997C7.96181 18.0409 8.05059 18.0409 8.09497 18.0409C8.45006 18.0409 8.82735 18.0409 9.18244 18.0409C9.40437 18.0409 9.38218 17.9092 9.38218 17.7556C9.38218 17.6239 9.42657 17.4703 9.18244 17.4703C8.84954 17.4922 8.51664 17.4922 8.16155 17.4922ZM22.8535 17.7556C22.92 17.5361 22.8091 17.4703 22.5871 17.4703C22.3874 17.4703 22.2764 17.4922 22.2986 17.7337C22.3208 17.9092 22.2986 18.0629 22.5649 18.0409C22.7647 18.0409 22.92 18.019 22.8535 17.7556Z" fill="#1E1E1E"/>
<path d="M3.76698 18.3047C2.43539 18.3047 1.37012 19.3801 1.37012 20.6969C1.37012 21.9698 2.43539 23.0013 3.74479 23.0013C5.07638 23.0013 6.16385 21.9478 6.16385 20.631C6.14166 19.3362 5.07638 18.3047 3.76698 18.3047ZM3.74479 21.882C3.0568 21.882 2.47978 21.3333 2.47978 20.653C2.47978 19.9507 3.03461 19.402 3.74479 19.402C4.43278 19.402 5.0098 19.9507 5.0098 20.631C5.032 21.3333 4.45497 21.882 3.74479 21.882Z" fill="#1E1E1E"/>
<path d="M26.2709 18.3047C24.9393 18.3047 23.874 19.3801 23.874 20.6969C23.874 21.9698 24.9393 23.0013 26.2487 23.0013C27.5803 23.0013 28.6678 21.9478 28.6678 20.631C28.6678 19.3362 27.6025 18.3047 26.2709 18.3047ZM26.2709 21.882C25.5829 21.882 25.0059 21.3333 25.0059 20.653C25.0059 19.9507 25.5607 19.402 26.2709 19.402C26.9589 19.402 27.5359 19.9507 27.5359 20.631C27.5359 21.3333 26.9811 21.882 26.2709 21.882Z" fill="#1E1E1E"/>
</svg>

`,
                                description:
                                    typeof item === "object" && item.name
                                        ? item.name
                                        : "Xe chuyên dùng; xe đầu kéo, xe kéo sơ-mi rơ-moóc; xe kéo rơ-moóc)",
                            };
                        default:
                            return null;
                    }
                })
                .filter(Boolean);

            // Use API data directly
            data = {
                name: markerData.name || `${markerData.startKm} - ${markerData.endKm}`,
                type: "routeDetails",
                description: markerData.description || "",
                speedLimits: {
                    lane1: {
                        max: lane1.maxSpeed ? parseInt(lane1.maxSpeed) : markerData.speedLimitLane1Max || 90,
                        min: lane1.minSpeed ? parseInt(lane1.minSpeed) : markerData.speedLimitLane1Min || 50,
                    },
                    lane2: {
                        max: lane2.maxSpeed ? parseInt(lane2.maxSpeed) : markerData.speedLimitLane2Max || 70,
                        min: lane2.minSpeed ? parseInt(lane2.minSpeed) : markerData.speedLimitLane2Min || 50,
                    },
                },
                laneSeparation: markerData.vehicleLaneDivisionn || "Không phân biệt theo loại phương tiện",
                vehicleRestrictions: vehicleRestrictions,
            };
        } else {
            // Use basic data from markerData if no API data
            // Get speed limits from lanes data if available
            const lanes = markerData.lanes || [];
            const lane1 = lanes[0] || {};
            const lane2 = lanes[1] || {};

            data = {
                name: markerData.name || `${markerData.startKm} - ${markerData.endKm}`,
                type: "routeDetails",
                description: markerData.description || "",
                detailDescription: markerData.detailDescription,
                speedLimits: {
                    lane1: {
                        max: lane1.maxSpeed ? parseInt(lane1.maxSpeed) : markerData.speedLimitLane1Max || 90,
                        min: lane1.minSpeed ? parseInt(lane1.minSpeed) : markerData.speedLimitLane1Min || 50,
                    },
                    lane2: {
                        max: lane2.maxSpeed ? parseInt(lane2.maxSpeed) : markerData.speedLimitLane2Max || 70,
                        min: lane2.minSpeed ? parseInt(lane2.minSpeed) : markerData.speedLimitLane2Min || 50,
                    },
                },
                laneSeparation: markerData.vehicleLaneDivisionn || "Không phân biệt theo loại phương tiện",
                vehicleRestrictions: [],
            };
        }
    }

    if (!data) {
        console.error("No mock data found for marker:", markerName);
        return;
    }

    // Set title - use actual marker name if available, otherwise use mock data name
    // Add "Nút giao" prefix for intersections
    let displayName = markerName || data.name;
    if (markerType === "intersection") {
        displayName = formatIntersectionName(displayName);
    }
    modalTitle.textContent = displayName;

    // Generate content based on type
    let contentHTML = "";

    if (data.type === "intersection") {
        contentHTML = generateIntersectionContent(data);
    } else if (data.type === "toll") {
        contentHTML = await generateTollContent(data);
    } else if (data.type === "serviceArea") {
        contentHTML = generateServiceAreaContent(data);
    } else if (data.type === "routeDetails") {
        contentHTML = generateRouteDetailsContent(data);
    }

    modalBody.innerHTML = contentHTML;
    modal.classList.add("active");

    // Attach event listeners for modal dropdowns (only for toll type)
    if (data.type === "toll") {
        attachModalDropdownListeners();
    }

    // Handle directions button
    modalButton.onclick = () => {
        if (markerData.lat && markerData.lng) {
            const url = `https://www.google.com/maps/dir/?api=1&destination=${markerData.lat},${markerData.lng}`;
            window.open(url, "_blank");
        }
    };
}

// Attach event listeners for modal dropdowns
async function attachModalDropdownListeners() {
    const modalSelectStation1 = document.getElementById("modalSelectStation1");
    const modalSelectStation2 = document.getElementById("modalSelectStation2");
    const modalSwapBtn = document.getElementById("modalSwapStations");

    if (modalSelectStation1) {
        modalSelectStation1.addEventListener("change", async (e) => {
            modalSelectedStations.station1 = e.target.value || "";
            // Update modal with new price
            if (currentModalMarkerData) {
                await openMarkerModal(currentModalMarkerData.markerData, currentModalMarkerData.markerType);
            }
        });
    }

    if (modalSelectStation2) {
        modalSelectStation2.addEventListener("change", async (e) => {
            modalSelectedStations.station2 = e.target.value || "";
            // Update modal with new price
            if (currentModalMarkerData) {
                await openMarkerModal(currentModalMarkerData.markerData, currentModalMarkerData.markerType);
            }
        });
    }

    if (modalSwapBtn) {
        modalSwapBtn.addEventListener("click", async () => {
            const station1Value = modalSelectStation1?.value || "";
            const station2Value = modalSelectStation2?.value || "";

            // Swap values
            modalSelectedStations.station1 = station2Value;
            modalSelectedStations.station2 = station1Value;

            if (modalSelectStation1) modalSelectStation1.value = station2Value;
            if (modalSelectStation2) modalSelectStation2.value = station1Value;

            // Update modal with new price
            if (currentModalMarkerData) {
                await openMarkerModal(currentModalMarkerData.markerData, currentModalMarkerData.markerType);
            }
        });
    }
}

function closeMarkerModal() {
    const modal = document.getElementById("markerModal");
    if (modal) {
        modal.classList.remove("active");
    }
}

function generateIntersectionContent(data) {
    let html = `
  <div class="marker-modal__section">
    <span class="marker-modal__label">Vị trí:
    <span class="marker-modal__text">${data.location || data.address || ""}</span>
      </span>
  </div>
`;

    // Show description if available
    if (data.description) {
        html += `
  <div class="marker-modal__section">
    <p class="marker-modal__text">${data.description}</p>
  </div>
  `;
    }

    // Show connections if available
    if (data.connections && data.connections.length > 0) {
        html += `
  <div class="marker-modal__section">
    <span class="marker-modal__label">Kết nối đi các hướng:</span>
    <ul class="marker-modal__list">
  `;
        data.connections.forEach((connection) => {
            html += `<li class="marker-modal__list-item">${connection}</li>`;
        });
        html += `
    </ul>
  </div>
  `;
    }

    // Show related toll booths if available
    if (data.relatedTollBooths && data.relatedTollBooths.length > 0) {
        html += `
  <div class="marker-modal__section">
    <span class="marker-modal__label">Trạm thu phí liên quan:</span>
    <ul class="marker-modal__list">
  `;
        data.relatedTollBooths.forEach((booth) => {
            html += `<li class="marker-modal__list-item">${booth}</li>`;
        });
        html += `
    </ul>
  </div>
  `;
    }

    // Show weigh station if available
    if (data.weighStation) {
        html += `
  <div class="marker-modal__section">
    <span class="marker-modal__label">Trạm cân tải trọng:</span>
    <p class="marker-modal__text">${data.weighStation}</p>
  </div>
  `;
    }

    return html;
}

async function generateTollContent(data) {
    const tollStations = data.tollStations || currentRoute?.tollStations || [];
    const routeName = currentRoute?.title || "";

    // Get current selected stations - use stored values or from existing dropdowns
    let station1Index = modalSelectedStations.station1 || "";
    let station2Index = modalSelectedStations.station2 || "";

    // Try to get values from existing dropdowns (if modal is being updated)
    const existingSelect1 = document.getElementById("modalSelectStation1");
    const existingSelect2 = document.getElementById("modalSelectStation2");
    if (existingSelect1 && existingSelect1.value) station1Index = existingSelect1.value;
    if (existingSelect2 && existingSelect2.value) station2Index = existingSelect2.value;

    // Build options for dropdowns
    const stationOptions = tollStations
        .map((toll, index) => {
            const tollName = toll.name || "";
            const isSelected = String(index) === station1Index;
            return `<option value="${index}" ${isSelected ? "selected" : ""}>${tollName}</option>`;
        })
        .join("");

    const station2Options = tollStations
        .map((toll, index) => {
            const tollName = toll.name || "";
            const isSelected = String(index) === station2Index;
            return `<option value="${index}" ${isSelected ? "selected" : ""}>${tollName}</option>`;
        })
        .join("");

    let html = `
  <div class="marker-modal__section">
    <div class="flex items-center gap-2 mb-3">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6.46045 13.7175C2.48746 7.95788 1.75 7.36676 1.75 5.25C1.75 2.3505 4.1005 0 7 0C9.8995 0 12.25 2.3505 12.25 5.25C12.25 7.36676 11.5125 7.95788 7.53955 13.7175C7.27882 14.0942 6.72115 14.0941 6.46045 13.7175ZM7 7.4375C8.20813 7.4375 9.1875 6.45813 9.1875 5.25C9.1875 4.04187 8.20813 3.0625 7 3.0625C5.79187 3.0625 4.8125 4.04187 4.8125 5.25C4.8125 6.45813 5.79187 7.4375 7 7.4375Z" fill="#E31C2A"/>
      </svg>
      <span class="marker-modal__text font-semibold">${routeName}</span>
    </div>
    
    <div class="flex items-center gap-2 mb-4">
      <select id="modalSelectStation1" class="marker-modal__select" style="flex: 1; padding: 8px; border: 1px solid #e4e4e4; border-radius: 6px;">
        <option value="">Điểm đầu trạm</option>
        ${stationOptions}
      </select>
      <button id="modalSwapStations" class="marker-modal__swap-btn" style="padding: 8px; border: none; background: transparent; cursor: pointer;" title="Đổi vị trí">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 17H4M4 17L8 13M4 17L8 21M4 7H20M20 7L16 3M20 7L16 11" stroke="#1E1E1E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <select id="modalSelectStation2" class="marker-modal__select" style="flex: 1; padding: 8px; border: 1px solid #e4e4e4; border-radius: 6px;">
        <option value="">Điểm cuối trạm</option>
        ${station2Options}
      </select>
    </div>
  </div>
  
  <div class="marker-modal__section">
    <span class="marker-modal__label">Vị trí:</span>
    <span class="marker-modal__text">${data.location || data.address || ""}</span>
  </div>
`;

    // Fetch price details if 2 stations are selected
    let priceDetails = [];
    if (station1Index && station2Index && station1Index !== station2Index) {
        const station1 = tollStations[parseInt(station1Index)];
        const station2 = tollStations[parseInt(station2Index)];

        if (station1 && station2 && station1.id && station2.id) {
            try {
                const response = await fetchTwoTollFee(station1.id, station2.id);
                priceDetails = (response.items || []).map((item) => {
                    let priceValue = item.price;
                    if (!priceValue && (item.firstPrice || item.secondPrice)) {
                        const firstPrice = parseFloat(item.firstPrice?.replace(/[^\d]/g, "") || 0);
                        const secondPrice = parseFloat(item.secondPrice?.replace(/[^\d]/g, "") || 0);
                        priceValue = firstPrice + secondPrice;
                    } else if (typeof priceValue === "string") {
                        priceValue = parseFloat(priceValue.replace(/[^\d]/g, "")) || 0;
                    }

                    const description = item.type?.name || item.description || item.name || "Khác";
                    let formattedPrice = "";
                    if (typeof priceValue === "number") {
                        formattedPrice = `${priceValue.toLocaleString("vi-VN")} ₫`;
                    } else {
                        formattedPrice = "0 ₫";
                    }

                    return {
                        price: formattedPrice,
                        description: description,
                    };
                });
            } catch (error) {
                console.error("Error fetching toll fee:", error);
            }
        }
    }

    // Show price details if available
    if (priceDetails && priceDetails.length > 0) {
        html += `
  <div class="marker-modal__section">
    <span class="marker-modal__label">Bảng giá chi tiết: <span style="font-weight: normal; color: #666;">Mức giá dịch vụ bao gồm 10% VAT</span></span>
    <ul class="marker-modal__price-list">
  `;

        priceDetails.forEach((priceDetail) => {
            html += `
    <li class="marker-modal__price-item">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M8.00016 12.0007C7.1118 12.4156 5.94488 12.6673 4.66683 12.6673C3.95622 12.6673 3.27995 12.5895 2.66683 12.4491C2.27269 12.3588 2.07563 12.3136 1.83949 12.1268C1.70481 12.0202 1.53671 11.8093 1.46291 11.6542C1.3335 11.3823 1.3335 11.1187 1.3335 10.5913V3.40996C1.3335 2.75341 2.02685 2.30247 2.66683 2.44905C3.27995 2.58949 3.95622 2.66732 4.66683 2.66732C5.94488 2.66732 7.1118 2.41556 8.00016 2.00065C8.88852 1.58574 10.0554 1.33398 11.3335 1.33398C12.0441 1.33398 12.7204 1.41182 13.3335 1.55225C13.7276 1.64252 13.9247 1.68766 14.1608 1.87451C14.2955 1.98108 14.4636 2.19202 14.5374 2.34709C14.6668 2.61899 14.6668 2.88265 14.6668 3.40996V10.5913C14.6668 11.2479 13.9735 11.6988 13.3335 11.5522C12.7204 11.4118 12.0441 11.334 11.3335 11.334C10.0554 11.334 8.88852 11.5857 8.00016 12.0007Z" fill="#E31C2A" fill-opacity="0.2"/>
        <path d="M9.66683 7.00065C9.66683 7.92113 8.92064 8.66732 8.00016 8.66732C7.07969 8.66732 6.3335 7.92113 6.3335 7.00065C6.3335 6.08018 7.07969 5.33398 8.00016 5.33398C8.92064 5.33398 9.66683 6.08018 9.66683 7.00065Z" fill="white"/>
        <path d="M8.00016 12.0007C7.1118 12.4156 5.94488 12.6673 4.66683 12.6673C3.95622 12.6673 3.27995 12.5895 2.66683 12.4491C2.27269 12.3588 2.07563 12.3136 1.83949 12.1268C1.70481 12.0202 1.53671 11.8093 1.46291 11.6542C1.3335 11.3823 1.3335 11.1187 1.3335 10.5913V3.40996C1.3335 2.75341 2.02685 2.30247 2.66683 2.44905C3.27995 2.58949 3.95622 2.66732 4.66683 2.66732C5.94488 2.66732 7.1118 2.41556 8.00016 2.00065C8.88852 1.58574 10.0554 1.33398 11.3335 1.33398C12.0441 1.33398 12.7204 1.41182 13.3335 1.55225C13.7276 1.64252 13.9247 1.68766 14.1608 1.87451C14.2955 1.98108 14.4636 2.19202 14.5374 2.34709C14.6668 2.61899 14.6668 2.88265 14.6668 3.40996V10.5913C14.6668 11.2479 13.9735 11.6988 13.3335 11.5522C12.7204 11.4118 12.0441 11.334 11.3335 11.334C10.0554 11.334 8.88852 11.5857 8.00016 12.0007Z" stroke="#E31C2A" stroke-width="1.5"/>
        <path d="M1.3335 13.9993C2.22186 14.4143 3.38878 14.666 4.66683 14.666C5.94488 14.666 7.1118 14.4143 8.00016 13.9993C8.88852 13.5844 10.0554 13.3327 11.3335 13.3327C12.6115 13.3327 13.7785 13.5844 14.6668 13.9993" stroke="#E31C2A" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M9.66683 7.00065C9.66683 7.92113 8.92064 8.66732 8.00016 8.66732C7.07969 8.66732 6.3335 7.92113 6.3335 7.00065C6.3335 6.08018 7.07969 5.33398 8.00016 5.33398C8.92064 5.33398 9.66683 6.08018 9.66683 7.00065Z" stroke="#E31C2A" stroke-width="1.5"/>
        <path d="M3.6665 7.66602L3.6665 7.672" stroke="#E31C2A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M12.3335 6.32812L12.3335 6.33411" stroke="#E31C2A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>

      <div class="marker-modal__price-content">
        <div class="marker-modal__price-amount">${priceDetail.price}</div>
        <div class="marker-modal__price-description">${priceDetail.description}</div>
      </div>
    </li>
  `;
        });

        html += `
    </ul>
  </div>
  `;
    } else {
        // Check if stations are selected to show appropriate message
        if (!station1Index || !station2Index || station1Index === station2Index) {
            html += `
    <div class="marker-modal__section">
      <p class="marker-modal__text" style="color: #666; font-style: italic;">Vui lòng chọn 2 trạm thu phí để xem bảng giá chi tiết</p>
    </div>
    `;
        } else {
            html += `
    <div class="marker-modal__section">
      <p class="marker-modal__text">Chưa có thông tin bảng giá</p>
    </div>
    `;
        }
    }

    return html;
}

function generateServiceAreaContent(data) {
    console.log('dataa', data)
    let html = `
  <div class="marker-modal__section">
    <span class="marker-modal__label">Vị trí:
      
    <span class="marker-modal__text">${data.location || data.address || ""}</span>
      
      </span>
  </div>
`;

    // Show description if available
    html += `
  <div class="marker-modal__section" style="flex-direction: row;">
    <p class="marker-modal__text">${data.detailDescription || 'Không có dữ liệu'}</p>
  </div>
  `;


    return html;
}

function generateRouteDetailsContent(data) {
    let html = `
  <div class="marker-modal__section">
    <span class="marker-modal__text">${data.description}</span>
  </div>
  <div class="marker-modal__section">
    <div class="marker-modal__speed-section">
      <span class="marker-modal__speed-label">Làn 1:</span>
      <div class="marker-modal__speed-signs">
        <div class="marker-modal__speed-sign marker-modal__speed-sign--max">${data.speedLimits.lane1.max}</div>
        <div class="marker-modal__speed-sign marker-modal__speed-sign--min">${data.speedLimits.lane1.min}</div>
      </div>
    </div>
    <div class="marker-modal__speed-section">
      <span class="marker-modal__speed-label">Làn 2:</span>
      <div class="marker-modal__speed-signs">
        <div class="marker-modal__speed-sign marker-modal__speed-sign--max">${data.speedLimits.lane2.max}</div>
        <div class="marker-modal__speed-sign marker-modal__speed-sign--min">${data.speedLimits.lane2.min}</div>
      </div>
    </div>
  </div>
  <div class="marker-modal__section">
    <span class="marker-modal__label">Phân làn xe:</span>
    <p class="marker-modal__text">${data.laneSeparation}</p>
  </div>
  <div class="marker-modal__section">
    <span class="marker-modal__label">Cấm một số loại xe lưu thông trên làn xe số 1:</span>
    <div class="marker-modal__restrictions-grid">
`;

    data.vehicleRestrictions.forEach((restriction) => {
        html += `
    <div class="marker-modal__restriction-item">
      <div class="marker-modal__restriction-icon">${restriction.icon}</div>
      <span class="marker-modal__restriction-text">${restriction.description}</span>
    </div>
  `;
    });

    html += `
    </div>
  </div>
`;

    return html;
}

// ============ MODAL EVENT LISTENERS ============
setTimeout(() => {
    const modalClose = document.getElementById("modalClose");
    const modal = document.getElementById("markerModal");

    if (modalClose) {
        modalClose.addEventListener("click", closeMarkerModal);
    }

    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal || e.target.classList.contains("marker-modal__overlay")) {
                closeMarkerModal();
            }
        });
    }
}, 500);

// Generate preview popup HTML
function generatePreviewPopupHTML(markerData, markerType) {
    const name = markerData.name || markerData.title || "";
    const displayName = markerType === "intersection" ? formatIntersectionName(name) : name;
    const location = markerData.location || markerData.address || "";
    const description = markerData.description || "";

    // Create location text - prioritize location, then description
    let locationText = "";
    if (location) {
        locationText = `Vị trí: ${location}`;
    } else if (description) {
        locationText = description;
    }

    // Use a placeholder image or actual image if available
    const imageUrl = markerData.image?.link?.href || markerData.image || "https://placehold.co/206x140/E0E0E0/666666?text=" + encodeURIComponent(displayName.substring(0, 20));

    // Create unique ID for this popup
    const popupId = `preview-popup-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Store marker data as JSON in button for easy access
    const markerDataJson = JSON.stringify({ markerData, markerType });

    return `
  <div data-popup-id="${popupId}">
    <img src="${imageUrl}" alt="${displayName}" class="preview-popup__image" onerror="this.src='https://placehold.co/206x140/E0E0E0/666666?text=Image'">
    <div class="preview-popup__body">
      <div>
        <h3 class="preview-popup__title">${displayName}</h3>
        <p class="preview-popup__description">${locationText || ""}</p>
      </div>
      <div style="text-align: center;">
        <button class="preview-popup__button" data-marker-type="${markerType}" data-popup-id="${popupId}" data-marker-data='${markerDataJson.replace(/'/g, "&#39;")}'>Chi tiết</button>
      </div>
    </div>
  </div>
`;
}

// Store overlay instance for popup positioning

// Update popup position based on marker position
function updatePopupPosition(marker) {
    if (!map || !marker || !currentPreviewPopup) return;

    const popupContainer = document.getElementById("previewPopup");
    if (!popupContainer) return;

    const position = marker.getPosition();
    const mapDiv = map.getDiv();
    const mapRect = mapDiv.getBoundingClientRect();

    // Remove existing overlay if any
    if (popupOverlay) {
        popupOverlay.setMap(null);
    }

    // Create overlay to get accurate pixel coordinates
    popupOverlay = new google.maps.OverlayView();

    popupOverlay.onAdd = function () {
        // Overlay added to map
    };

    popupOverlay.onRemove = function () {
        // Overlay removed from map
    };

    popupOverlay.draw = function () {
        const projection = this.getProjection();
        if (!projection) return;

        const pixel = projection.fromLatLngToContainerPixel(position);
        if (pixel) {
            // Position popup centered above the marker
            // transform: translate(-50%, -100%) centers horizontally and positions above
            popupContainer.style.left = mapRect.left + pixel.x - 7 + "px";
            popupContainer.style.top = mapRect.top + pixel.y - 30 + "px";
        }
    };

    popupOverlay.setMap(map);
}

// Show preview popup
function showPreviewPopup(marker, markerData, markerType) {
    // Close existing popup if any (this will close old popup when clicking new marker)
    // This must be called first to clean up old listeners and overlay
    closePreviewPopup();

    // Store marker data
    currentPreviewPopup = { marker, markerData, markerType };
    pendingMarkerData = { markerData, markerType };

    // Get popup container and content
    const popupContainer = document.getElementById("previewPopup");
    const popupContent = document.getElementById("previewPopupContent");

    if (!popupContainer || !popupContent) return;

    // Generate popup content
    const content = generatePreviewPopupHTML(markerData, markerType);
    popupContent.innerHTML = content;

    // Show popup
    popupContainer.style.display = "block";
    popupContainer.classList.add("active");

    // Update position
    updatePopupPosition(marker);

    // Add event listeners for map changes (zoom, pan)
    if (mapBoundsListener) {
        google.maps.event.removeListener(mapBoundsListener);
    }

    const updatePositionOnMapChange = () => {
        if (popupOverlay) {
            popupOverlay.draw();
        }
    };

    mapBoundsListener = google.maps.event.addListener(map, "bounds_changed", updatePositionOnMapChange);
    google.maps.event.addListener(map, "zoom_changed", updatePositionOnMapChange);
    google.maps.event.addListener(map, "center_changed", updatePositionOnMapChange);

    // Add event listener for "Chi tiết" button
    setTimeout(() => {
        const popupId = content.match(/data-popup-id="([^"]+)"/)?.[1];
        if (popupId) {
            const detailButton = document.querySelector(`[data-popup-id="${popupId}"].preview-popup__button`);
            if (detailButton) {
                // Remove any existing listeners to avoid duplicates
                const newButton = detailButton.cloneNode(true);
                detailButton.parentNode.replaceChild(newButton, detailButton);

                newButton.addEventListener("click", (e) => {
                    e.stopPropagation();
                    e.preventDefault();

                    // Get marker data from button attribute or from currentPreviewPopup
                    let dataToOpen = null;
                    try {
                        const markerDataAttr = newButton.getAttribute("data-marker-data");
                        if (markerDataAttr) {
                            dataToOpen = JSON.parse(markerDataAttr);
                        }
                    } catch (err) {
                        console.error("Error parsing marker data:", err);
                    }

                    // Fallback to currentPreviewPopup if button data not available
                    if (!dataToOpen && currentPreviewPopup) {
                        dataToOpen = {
                            markerData: currentPreviewPopup.markerData,
                            markerType: currentPreviewPopup.markerType,
                        };
                    }

                    // Close preview popup first
                    closePreviewPopup();

                    // Open detail modal with a small delay to ensure popup is closed
                    setTimeout(() => {
                        if (dataToOpen) {
                            openMarkerModal(dataToOpen.markerData, dataToOpen.markerType);
                        } else if (pendingMarkerData) {
                            openMarkerModal(pendingMarkerData.markerData, pendingMarkerData.markerType);
                            pendingMarkerData = null;
                        }
                    }, 50);
                });
            }
        }
    }, 50);

    // Close popup when clicking outside
    // Use setTimeout to avoid immediate closure from the click that opened the popup
    setTimeout(() => {
        let outsideClickHandler = null;
        let mapClickListener = null;

        // Handler for document clicks
        outsideClickHandler = (e) => {
            const popup = document.getElementById("previewPopup");
            if (!popup || popup.style.display === "none") {
                // Popup already closed, remove listeners
                if (outsideClickHandler) {
                    document.removeEventListener("click", outsideClickHandler);
                    popupClickListeners = popupClickListeners.filter((l) => l.handler !== outsideClickHandler);
                }
                if (mapClickListener) {
                    google.maps.event.removeListener(mapClickListener);
                    popupClickListeners = popupClickListeners.filter((l) => l.handler !== mapClickListener);
                }
                return;
            }

            // Check if click is inside popup
            if (popup.contains(e.target)) {
                return; // Don't close if clicking inside popup
            }

            // Check if click is on a marker - markers will handle their own clicks
            // Markers trigger their click handlers before this, so if a marker was clicked,
            // the popup will already be updated by showPreviewPopup
            // We just need to check if click is on map canvas (not on any UI element)
            const mapDiv = map.getDiv();
            const isClickOnMapCanvas = mapDiv.contains(e.target);

            // Check if click target is a marker icon or marker-related element
            const isMarkerElement = (e.target.tagName === "IMG" && e.target.src && e.target.src.includes("marker")) || e.target.closest('img[src*="marker"]') || e.target.closest(".gm-style-iw") || e.target.classList.contains("gm-style-iw");

            if (isClickOnMapCanvas && !isMarkerElement) {
                // Click is on the map canvas (not on marker), close popup
                closePreviewPopup();
            }
        };

        // Handler for map clicks (when clicking directly on map, not on markers)
        // Note: Marker clicks are handled by marker.addListener("click") which fires before this
        // So if a marker is clicked, showPreviewPopup will be called first and close old popup
        mapClickListener = google.maps.event.addListener(map, "click", (e) => {
            // Close popup when clicking on map (marker clicks are handled separately)
            closePreviewPopup();
        });

        // Store listeners for cleanup
        popupClickListeners.push({ type: "document", handler: outsideClickHandler }, { type: "map", handler: mapClickListener });

        document.addEventListener("click", outsideClickHandler);
    }, 150);
}

// Close preview popup
function closePreviewPopup(keepPendingData = false) {
    const popupContainer = document.getElementById("previewPopup");
    if (popupContainer) {
        popupContainer.style.display = "none";
        popupContainer.classList.remove("active");
    }

    // Remove all map event listeners
    if (mapBoundsListener) {
        google.maps.event.removeListener(mapBoundsListener);
        mapBoundsListener = null;
    }

    // Remove all popup click listeners
    popupClickListeners.forEach((listener) => {
        if (listener.type === "document") {
            document.removeEventListener("click", listener.handler);
        } else if (listener.type === "map") {
            google.maps.event.removeListener(listener.handler);
        }
    });
    popupClickListeners = [];

    // Remove overlay
    if (popupOverlay) {
        popupOverlay.setMap(null);
        popupOverlay = null;
    }

    currentPreviewPopup = null;

    // Only clear pendingMarkerData if not keeping it (e.g., when opening detail modal)
    if (!keepPendingData) {
        pendingMarkerData = null;
    }
}

function createAllMarkers(routeData) {
    if (!routeData || !map) return;

    routeData.intersections.forEach((intersection) => {
        const formattedName = formatIntersectionName(intersection.name);
        const marker = new google.maps.Marker({
            position: { lat: Number(intersection.lat), lng: Number(intersection.lng) },
            map: map,
            title: formattedName,
            icon: {
                url: getIntersectionsIcon(),
                scaledSize: new google.maps.Size(35, 35),
            },
        });

        marker.addListener("click", () => {
            showPreviewPopup(marker, intersection, "intersection");
        });

        markers.push({ marker, type: "intersection" });
    });

    routeData.tollStations.forEach((tollStation) => {
        const marker = new google.maps.Marker({
            position: { lat: Number(tollStation.lat), lng: Number(tollStation.lng) },
            map: map,
            title: tollStation.name,
            icon: {
                url: getTollStationIcon(),
                scaledSize: new google.maps.Size(35, 35),
            },
        });

        marker.addListener("click", () => {
            showPreviewPopup(marker, tollStation, "toll");
        });

        markers.push({ marker, type: "toll" });
    });

    routeData.serviceAreas.forEach((serviceArea) => {
        const marker = new google.maps.Marker({
            position: { lat: Number(serviceArea.lat), lng: Number(serviceArea.lng) },
            map: map,
            title: serviceArea.name,
            icon: {
                url: getServiceAreaIcon(),
                scaledSize: new google.maps.Size(35, 35),
            },
        });

        marker.addListener("click", () => {
            showPreviewPopup(marker, serviceArea, "serviceArea");
        });

        markers.push({ marker, type: "serviceArea" });
    });
}

function clearMarkers() {
    markers.forEach(({ marker }) => marker.setMap(null));
    markers = [];
    // Close preview popup if open
    closePreviewPopup();
    pendingMarkerData = null;
}

function clearRouteSegments() {
    if (routeSegments && routeSegments.length > 0) {
        routeSegments.forEach((polyline) => polyline.setMap(null));
        routeSegments = [];
    }

    if (segmentMarkers && segmentMarkers.length > 0) {
        segmentMarkers.forEach((marker) => marker.setMap(null));
        segmentMarkers = [];
    }

    // Hide tooltip
    hideSegmentTooltip();
}

function closeAllInfoWindows() {
    // Legacy function - close preview popup and modal
    closePreviewPopup();
    closeMarkerModal();
}

// ============ RENDER CARD LIST ============
function iconLocation() {
    return `
<svg class="icon icon-location" viewBox="0 0 11 14">
<path
  d="M4.71045 13.7175C0.737461 7.95788 0 7.36676 0 5.25C0 2.3505 2.3505 0 5.25 0C8.1495 0 10.5 2.3505 10.5 5.25C10.5 7.36676 9.76254 7.95788 5.78955 13.7175C5.52882 14.0942 4.97115 14.0941 4.71045 13.7175ZM5.25 7.4375C6.45813 7.4375 7.4375 6.45813 7.4375 5.25C7.4375 4.04187 6.45813 3.0625 5.25 3.0625C4.04187 3.0625 3.0625 4.04187 3.0625 5.25C3.0625 6.45813 4.04187 7.4375 5.25 7.4375Z"
/>
</svg>
`;
}

function iconLane() {
    return `
<svg class="icon icon-lane" viewBox="0 0 14 11">
<path
  d="M13.125 6.125C13.125 3.93066 11.7775 2.05297 9.8659 1.2682L8.75 3.5V0.4375C8.75 0.321468 8.70391 0.210188 8.62186 0.128141C8.53981 0.0460937 8.42853 0 8.3125 0H5.6875C5.57147 0 5.46019 0.0460937 5.37814 0.128141C5.29609 0.210188 5.25 0.321468 5.25 0.4375V3.5L4.1341 1.2682C2.2225 2.05297 0.875 3.93066 0.875 6.125V7.875H13.125V6.125ZM13.5625 8.75H0.4375C0.321468 8.75 0.210188 8.79609 0.128141 8.87814C0.0460936 8.96019 0 9.07147 0 9.1875L0 10.0625C0 10.1785 0.0460936 10.2898 0.128141 10.3719C0.210188 10.4539 0.321468 10.5 0.4375 10.5H13.5625C13.6785 10.5 13.7898 10.4539 13.8719 10.3719C13.9539 10.2898 14 10.1785 14 10.0625V9.1875C14 9.07147 13.9539 8.96019 13.8719 8.87814C13.7898 8.79609 13.6785 8.75 13.5625 8.75Z"
/>
</svg>
`;
}

function renderRouteList(routes) {
    const list = document.getElementById("routeList");
    if (!list) return;

    // 1. Lấy toàn bộ chuỗi query (phần sau dấu ?)
    const queryString = window.location.search;

    // 2. Khởi tạo đối tượng URLSearchParams
    const urlParams = new URLSearchParams(queryString);

    // 3. Lấy giá trị cụ thể bằng phương thức .get('key')
    const id = urlParams.get("highway-id"); // Kết quả: "123"

    list.innerHTML = routes
        .map((route, index) => {
            let isActive = index === 0;
            if (urlParams.has("highway-id")) {
                isActive = route.highwayId.toString() === id;
            }
            return `
  <div class="td-route__card ${isActive ? "active" : ""}" data-index="${index}">
    <img src="${route.img}" alt="${route.title}" />

    <div class="td-route__info">
      <h4>${route.title}</h4>
      <p class="route-info__row">
        ${iconLocation()} ${route.location}
      </p>
      
      <span class="route-info__row">
        ${iconLane()} ${route.info?.lanes ? `${route.info.lanes} làn xe chạy` : "-"}
      </span>
    </div>
  </div>
`;
        })
        .join("");

    list.querySelectorAll(".td-route__card").forEach((card) => {
        card.addEventListener("click", () => {
            list.querySelectorAll(".td-route__card").forEach((c) => c.classList.remove("active"));
            card.classList.add("active");

            setDataIntersectionSelect(intersectionSelect.options[0].value)
            setDataTollStationSelect(tollStationSelect.options[0].value)
            setDataAreaSelect(serviceAreaSelect.options[0].value)

            const index = card.dataset.index;
            renderDetail(routes[index]);
            displayRoute(routes[index]);
        });
    });
}

// ============ RENDER DETAIL ============
const img = document.querySelector(".td-detail__img");
const title = document.querySelector(".td-detail h3");
const locationEl = document.querySelector(".td-detail__location");
const accInfo = document.getElementById("acc-info");
const accDescription = document.getElementById("acc-description");
const accInter = document.getElementById("acc-intersections");
const accTolls = document.getElementById("acc-tolls");
const accServiceAreas = document.getElementById("acc-service-areas");
const intersectionSelect = document.getElementById("intersectionSelect");
const tollStationSelect = document.getElementById("tollStationSelect");
const serviceAreaSelect = document.getElementById("serviceAreaSelect");

function renderDetail(data) {
    console.log("🚀 ~ renderDetail ~ data:", data);
    if (!data) return;

    currentRoute = data;

    /* ===== TITLE =====*/
    img.src = data.img || "";
    title.textContent = data.title || "-";
    locationEl.innerHTML = `${iconLocation()} ${data.location}`;

    /* ===== ACCORDION CONTENT =====*/
    accInfo.innerHTML = data.info
        ? `
<div style="display: flex; flex-direction: column; gap: 8px; padding: 10px 0;">
  <div class="tttd-content-text"><span class="tttd-boldtext">Thời gian:</span> ${data.info.time}</div>
  <div class="tttd-content-text"><span class="tttd-boldtext">Tiến độ:</span> ${data.info.progress}</div>
  <div class="tttd-content-text"><span class="tttd-boldtext">Quy mô:</span> ${data.info.investment}</div>
  <div class="tttd-content-text"><span class="tttd-boldtext">Đối tác:</span> ${data.info.partner}</div>
  <div class="tttd-content-text"><span class="tttd-boldtext">Lý trình:</span> ${data.info.chainage}</div>
  <div class="tttd-content-text"><span class="tttd-boldtext">Số làn đường:</span> ${data.info.lanes}</div>
  <div class="tttd-content-text"><span class="tttd-boldtext">Điểm đầu:</span> ${data.info.startPoint}</div>
  <div class="tttd-content-text"><span class="tttd-boldtext">Điểm cuối:</span> ${data.info.endPoint}</div>
</div>
`
        : '<div style="padding: 10px 0;">Chưa có thông tin</div>';

    accDescription.innerHTML = `<div style="line-height: 1.6; padding: 10px 0;">${data.description || "Chưa có nội dung giới thiệu"}</div>`;

    accInter.innerHTML = renderLocationHTML(data.intersections, "intersection-item");
    intersectionSelect.innerHTML = renderSelectStation(data.intersections, "Nút giao thông");
    console.log("🚀 ~ renderDetail ~ intersectionSelect:", intersectionSelect);
    intersectionSelectListeners();

    accTolls.innerHTML = renderLocationHTML(data.tollStations, "toll-item");
    tollStationSelect.innerHTML = renderSelectStation(data.tollStations, "Trạm thu phí");
    tollStationSelectListeners();

    accServiceAreas.innerHTML = renderLocationHTML(data.serviceAreas, "service-area-item");
    serviceAreaSelect.innerHTML = renderSelectStation(data.serviceAreas, "Trạm dừng nghỉ");
    serviceAreaSelectListeners();

    function renderLocationHTML(items = [], className) {
        if (!items.length) {
            return `<div style="padding: 10px 0;">Chưa có dữ liệu</div>`;
        }

        return `
  <ul>
    ${items
                .map((item, idx) => {
                    // Add "Nút giao" prefix for intersections
                    const displayName = className.includes("intersection") ? formatIntersectionName(item.name) : item.name;
                    return `
      <li class="location-item ${className}"
        data-index="${idx}"
        style="cursor: pointer;">
        ${displayName}
      </li>
    `;
                })
                .join("")}
  </ul>
`;
    }

    function renderSelectStation(items = [], defaultValue) {
        if (!items.length) {
            return `<option value="0">${defaultValue}</option>`;
        }
        const rawValue = items.map((item) => `${item.name}|${item.lat}|${item.lng}`).join("~");

        // Check if this is for intersections based on defaultValue
        const isIntersection = defaultValue.includes("Nút giao") || defaultValue.includes("giao thông");

        return `
    <option value="${rawValue}">${defaultValue}</option>
    ${items
                .map((item, idx) => {
                    // Add "Nút giao" prefix for intersections
                    const displayName = isIntersection ? formatIntersectionName(item.name) : item.name;
                    return `
    <option class="station-item" value="${item.name}|${item.lat}|${item.lng}">${displayName}</option>
    `;
                })
                .join("")}
    `;
    }

    function zoomToLocation(location, markerType) {
        if (!map || location.lat == null || location.lng == null) return;
        const lat = location.lat;
        const lng = location.lng;
        closeMarkerModal();
        map.setCenter({ lat, lng });
        map.setZoom(15);

        // Format name for intersection when searching for marker
        const searchName = markerType === "intersection" ? formatIntersectionName(name) : name;
        const markerData = markers.find((m) => m.marker.getTitle() === searchName);
        if (markerData) {
            setTimeout(() => {
                const locationData = {
                    name: location.name, // Keep original name for modal lookup
                    lat: lat,
                    lng: lng,
                    location: location.location,
                    detailDescription: location.detailDescription
                };
                openMarkerModal(locationData, markerType || markerData.type);
            }, 300);
        }
    }

    function attachLocationItemListeners() {
        document.querySelectorAll(".intersection-item").forEach((item) => {
            item.addEventListener("click", () => {
                const index = Number(item.dataset.index);
                const location = currentRoute.intersections[index];
                if (location) {
                    zoomToLocation(location.lat, location.lng, location.name, "intersection");
                }
            });
        });

        document.querySelectorAll(".toll-item").forEach((item) => {
            item.addEventListener("click", () => {
                const index = Number(item.dataset.index);
                const location = currentRoute?.tollStations?.[index];
                if (location) {
                    zoomToLocation(location.lat, location.lng, location.name, "toll");
                }
            });
        });

        document.querySelectorAll(".service-area-item").forEach((item) => {
            item.addEventListener("click", () => {
                const index = Number(item.dataset.index);
                const location = currentRoute?.serviceAreas?.[index];
                if (location) {
                    zoomToLocation(location.lat, location.lng, location.name, "serviceArea");
                }
            });
        });
    }

    attachLocationItemListeners();
}

// ============ FILTER FUNCTIONALITY ============
const progressSelect = document.querySelectorAll("select")[1];
const investmentSelect = document.querySelectorAll("select")[2];
const partnerSelect = document.querySelectorAll("select")[3];

let filteredData = [];

function filterRoutes() {
    if (ROUTE_DATA.length === 0) return;

    filteredData = ROUTE_DATA;

    renderRouteCards();
}

function renderRouteCards() {
    const routeList = document.getElementById("routeList");

    if (filteredData.length === 0 && ROUTE_DATA.length > 0 && (progressSelect.value !== "0" || investmentSelect.value !== "0")) {
        routeList.innerHTML = `<div style="padding: 20px; text-align: center; color: #666;">Không tìm thấy tuyến đường phù hợp</div>`;
        return;
    }

    const dataToRender = filteredData.length > 0 ? filteredData : ROUTE_DATA;

    routeList.innerHTML = dataToRender
        .map((route, index) => {
            const originalIndex = ROUTE_DATA.indexOf(route);
            return `
  <div class="td-route__card ${index === 0 ? "active" : ""}" data-index="${originalIndex}">
    <img src="${route.img}" alt="${route.title}" />
    <div class="td-route__info">
      <h4>${route.title}</h4>
      <p>${route.location}</p>
      <div class="info-row">
        <svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M3 17h18v2H3v-2zm0-6h18v2H3v-2zm0-6h18v2H3V5z"/></svg>
        <span>${route.info.lanes} làn xe chạy</span>
      </div>
    </div>
  </div>
`;
        })
        .join("");

    attachCardListeners();

    if (dataToRender.length > 0) {
        renderDetail(dataToRender[0]);
        if (map) {
            displayRoute(dataToRender[0]);
        }
    }
}

function attachCardListeners() {
    const newCards = document.querySelectorAll(".td-route__card");
    newCards.forEach((card) => {
        card.addEventListener("click", () => {
            const routeIndex = parseInt(card.getAttribute("data-index"));
            const routeData = ROUTE_DATA[routeIndex];

            newCards.forEach((c) => c.classList.remove("active"));
            card.classList.add("active");

            setDataIntersectionSelect(intersectionSelect.options[0].value)
            setDataTollStationSelect(tollStationSelect.options[0].value)
            setDataAreaSelect(serviceAreaSelect.options[0].value)

            renderDetail(routeData);
            if (map) {
                displayRoute(routeData);
            }
        });
    });
}

function intersectionSelectListeners() {
    const options = document.getElementById("intersectionSelect");
    options.addEventListener("change", (e) => {
        const selectValue = e.target.value;

        setDataIntersectionSelect(selectValue)
    });
}

function setDataIntersectionSelect(selectValue) {
    if (selectValue === "0" || !selectValue) {
        console.log("No intersection selected");
        return;
    }

    currentRoute.intersections = selectValue.split("~").map((item) => {
        const [name, lat, lng] = item.split("|");
        return {
            name: name || "",
            lat: parseFloat(lat) || null,
            lng: parseFloat(lng) || null,
        };
    });
    displayRoute(currentRoute);
}

function tollStationSelectListeners() {
    const options = document.getElementById("tollStationSelect");
    options.addEventListener("change", (e) => {
        const selectValue = e.target.value;

        setDataTollStationSelect(selectValue)
    });
}

function setDataTollStationSelect(selectValue) {
    console.log(selectValue)
    if (selectValue === "0" || !selectValue) {
        console.log("No toll station selected");
        return;
    }

    currentRoute.tollStations = selectValue.split("~").map((item) => {
        const [name, lat, lng] = item.split("|");
        return {
            name: name || "",
            lat: parseFloat(lat) || null,
            lng: parseFloat(lng) || null,
        };
    });

    displayRoute(currentRoute);
}

function serviceAreaSelectListeners() {
    const options = document.getElementById("serviceAreaSelect");
    options.addEventListener("change", (e) => {
        const selectValue = e.target.value;

        setDataAreaSelect(selectValue)
    });
}

function setDataAreaSelect(selectValue) {
    if (selectValue === "0" || !selectValue) {
        console.log("No service area selected");
        return;
    }

    currentRoute.serviceAreas = selectValue.split("~").map((item) => {
        const [name, lat, lng] = item.split("|");
        return {
            name: name || "",
            lat: parseFloat(lat) || null,
            lng: parseFloat(lng) || null,
        };
    });
    displayRoute(currentRoute);
}

function getTollStationIcon() {
    return (
        "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(`
        <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
<g filter="url(#filter0_d_3179_8705)">
<circle cx="19" cy="19" r="15" fill="#0090CF"/>
<circle cx="19" cy="19" r="14.5" stroke="white"/>
</g>
<path d="M28.7402 15.8243C28.38 15.4641 27.8397 15.4641 27.4794 15.8243L22.7067 20.507V14.2935H24.5077L23.6072 10.6914H11.9005L11 14.2935H12.801V27.8012H17.3036V24.1991L19.0146 22.3981H20.8156L19.2848 23.929C18.9246 24.2892 18.9246 24.8295 19.2848 25.1897C19.645 25.55 20.1853 25.5499 20.5455 25.1897L20.8156 24.9196V27.8012H22.6167V23.1185L28.6501 17.085C29.1004 16.7248 29.1004 16.1845 28.7402 15.8243ZM20.9057 20.5971H14.602V14.2935H20.9056V20.5971H20.9057Z" fill="white"/>
<defs>
<filter id="filter0_d_3179_8705" x="0" y="0" width="38" height="38" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="BackgroundImageFix"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset/>
<feGaussianBlur stdDeviation="2"/>
<feComposite in2="hardAlpha" operator="out"/>
<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_3179_8705"/>
<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_3179_8705" result="shape"/>
</filter>
</defs>
</svg>
`)
    );
}

function getServiceAreaIcon() {
    return (
        "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(`
        <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
<g filter="url(#filter0_d_689_6647)">
<circle cx="19" cy="19" r="15" fill="#FF5D17"/>
<circle cx="19" cy="19" r="14.5" stroke="white"/>
</g>
<path d="M17.5508 11.5938C18.5301 11.5937 19.3384 11.5938 19.9775 11.6807C20.6482 11.7719 21.2405 11.9708 21.7148 12.4502C22.1893 12.93 22.3863 13.5295 22.4766 14.208C22.5625 14.8542 22.5625 15.671 22.5625 16.6611V19.6562H23.3008C23.4769 19.6557 23.6931 19.6546 23.8887 19.707C24.406 19.8458 24.8105 20.2502 24.9492 20.7676C25.0016 20.9631 25.0005 21.1794 25 21.3555V22.2812C25 22.4883 25.1679 22.6562 25.375 22.6562C25.5821 22.6562 25.75 22.4884 25.75 22.2812V17.5645C25.75 17.0708 25.7425 16.9753 25.7178 16.8936C25.693 16.8117 25.6464 16.7279 25.3721 16.3164L24.792 15.4463C24.6712 15.2651 24.4678 15.1562 24.25 15.1562C23.8358 15.1562 23.5 14.8205 23.5 14.4062C23.5 13.992 23.8358 13.6563 24.25 13.6562C24.9693 13.6562 25.641 14.0158 26.04 14.6143L26.6201 15.4844L26.6621 15.5479C26.8708 15.86 27.0559 16.1364 27.1533 16.458C27.2507 16.7797 27.2504 17.1127 27.25 17.4883V22.2812C27.25 23.3168 26.4105 24.1562 25.375 24.1562C24.3395 24.1562 23.5 23.3168 23.5 22.2812V21.4062C23.5 21.2833 23.5003 21.216 23.498 21.167L23.4971 21.1592L23.4893 21.1582C23.4403 21.156 23.373 21.1562 23.25 21.1562H22.5625V24.9062H23.5C23.9142 24.9062 24.25 25.242 24.25 25.6562C24.25 26.0705 23.9142 26.4062 23.5 26.4062H11.5C11.0858 26.4062 10.75 26.0705 10.75 25.6562C10.75 25.242 11.0858 24.9063 11.5 24.9062H12.4375V16.6611C12.4375 15.671 12.4375 14.8542 12.5234 14.208C12.6137 13.5295 12.8106 12.93 13.2852 12.4502C13.7596 11.9706 14.3526 11.7719 15.0234 11.6807C15.6625 11.5938 16.4701 11.5937 17.4492 11.5938H17.5508ZM18.3037 19.0615C17.9754 18.809 17.5045 18.8709 17.252 19.1992L16.2061 20.5586C15.7432 21.1608 16.0972 21.9952 16.7959 22.1436L17.0127 22.1895L16.3418 22.8867C16.055 23.1853 16.0648 23.6603 16.3633 23.9473C16.6619 24.234 17.1359 24.2242 17.4229 23.9258L18.7207 22.5771C19.2816 21.9938 18.9491 21.0668 18.2031 20.9082L17.8818 20.8398L18.4404 20.1133C18.693 19.785 18.632 19.3141 18.3037 19.0615ZM17.501 13.0557C16.4579 13.0557 15.7482 13.0577 15.2168 13.1299C14.7062 13.1993 14.4696 13.3216 14.3086 13.4844C14.1477 13.6471 14.0266 13.8861 13.958 14.4023C13.9007 14.8334 13.8884 15.4648 13.8857 16.2422C13.8848 16.5246 13.8837 16.6666 13.9717 16.7549C14.0596 16.843 14.2014 16.8428 14.4844 16.8428H20.5176C20.8005 16.8428 20.9424 16.843 21.0303 16.7549C21.1182 16.6666 21.1172 16.5246 21.1162 16.2422C21.1135 15.4648 21.1012 14.8334 21.0439 14.4023C20.9753 13.8863 20.8542 13.6471 20.6934 13.4844C20.5324 13.3216 20.2958 13.1993 19.7852 13.1299C19.2537 13.0576 18.5441 13.0557 17.501 13.0557Z" fill="white"/>
<defs>
<filter id="filter0_d_689_6647" x="0" y="0" width="38" height="38" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="BackgroundImageFix"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset/>
<feGaussianBlur stdDeviation="2"/>
<feComposite in2="hardAlpha" operator="out"/>
<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_689_6647"/>
<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_689_6647" result="shape"/>
</filter>
</defs>
</svg>

`)
    );
}

function getIntersectionsIcon() {
    return (
        "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(`
<svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
<g filter="url(#filter0_d_7190_12142)">
<circle cx="19" cy="19" r="15" fill="#9747FF"/>
<circle cx="19" cy="19" r="14.5" stroke="white"/>
</g>
<path d="M17.9834 10.666C18.266 10.666 18.4073 10.6661 18.4951 10.7539C18.5829 10.8417 18.583 10.983 18.583 11.2656V12.541C18.5832 12.8859 18.8631 13.1658 19.208 13.166C19.5531 13.166 19.8328 12.8861 19.833 12.541V11.2656C19.833 10.983 19.8331 10.8417 19.9209 10.7539C20.0087 10.6661 20.15 10.666 20.4326 10.666H20.4951C20.8502 10.666 21.1757 10.6654 21.4404 10.7002C21.7311 10.7384 22.0395 10.8285 22.2959 11.0771C22.5552 11.3287 22.6529 11.6412 22.6992 11.9326C22.7419 12.2014 22.7536 12.5718 22.7646 12.9395C22.804 14.2423 22.957 14.7741 23.2988 15.1162C23.6409 15.4583 24.1731 15.6121 25.4766 15.6514C25.8441 15.6624 26.2137 15.6742 26.4824 15.7168C26.7738 15.763 27.0863 15.8601 27.3379 16.1191C27.5868 16.3757 27.6766 16.6848 27.7148 16.9756C27.7497 17.2404 27.75 17.5657 27.75 17.9209V17.9824C27.75 18.265 27.7499 18.4063 27.6621 18.4941C27.5743 18.582 27.433 18.582 27.1504 18.582H25.875C25.5299 18.582 25.2502 18.862 25.25 19.207C25.25 19.5522 25.5298 19.832 25.875 19.832H27.1504C27.433 19.832 27.5743 19.8321 27.6621 19.9199C27.7499 20.0077 27.75 20.1491 27.75 20.4316V20.4941C27.75 20.8493 27.7497 21.1747 27.7148 21.4395C27.6766 21.7302 27.5867 22.0385 27.3379 22.2949C27.0862 22.5543 26.774 22.652 26.4824 22.6982C26.2137 22.7409 25.8441 22.7526 25.4766 22.7637C24.1731 22.803 23.6409 22.9558 23.2988 23.2979C22.9567 23.6399 22.804 24.1721 22.7646 25.4756C22.7536 25.8431 22.7418 26.2127 22.6992 26.4814C22.6529 26.773 22.5552 27.0852 22.2959 27.3369C22.0394 27.5857 21.7311 27.6756 21.4404 27.7139C21.1757 27.7487 20.8502 27.7491 20.4951 27.749H20.4326C20.15 27.749 20.0087 27.749 19.9209 27.6611C19.8331 27.5733 19.833 27.432 19.833 27.1494V25.874C19.833 25.5289 19.5532 25.249 19.208 25.249C18.863 25.2492 18.583 25.529 18.583 25.874V27.1494C18.583 27.432 18.5829 27.5733 18.4951 27.6611C18.4073 27.749 18.266 27.749 17.9834 27.749H17.9219C17.5667 27.7491 17.2414 27.7487 16.9766 27.7139C16.6858 27.6756 16.3766 27.5858 16.1201 27.3369C15.861 27.0853 15.764 26.7729 15.7178 26.4814C15.6751 26.2127 15.6634 25.8431 15.6523 25.4756C15.613 24.1721 15.4593 23.6399 15.1172 23.2979C14.7751 22.956 14.2432 22.803 12.9404 22.7637C12.5728 22.7526 12.2023 22.7409 11.9336 22.6982C11.6421 22.6519 11.3297 22.5542 11.0781 22.2949C10.8295 22.0385 10.7394 21.7301 10.7012 21.4395C10.6664 21.1747 10.667 20.8493 10.667 20.4941V20.4316C10.667 20.1491 10.6671 20.0077 10.7549 19.9199C10.8427 19.8321 10.984 19.832 11.2666 19.832H12.542C12.887 19.8319 13.167 19.5521 13.167 19.207C13.1668 18.8621 12.8869 18.5822 12.542 18.582H11.2666C10.984 18.582 10.8427 18.582 10.7549 18.4941C10.6671 18.4063 10.667 18.265 10.667 17.9824V17.9209C10.667 17.5657 10.6664 17.2404 10.7012 16.9756C10.7394 16.6848 10.8292 16.3757 11.0781 16.1191C11.3297 15.8599 11.6422 15.7631 11.9336 15.7168C12.2023 15.6741 12.5728 15.6624 12.9404 15.6514C14.2437 15.612 14.7751 15.4583 15.1172 15.1162C15.4593 14.7741 15.613 14.2427 15.6523 12.9395C15.6634 12.5718 15.6751 12.2014 15.7178 11.9326C15.7641 11.6412 15.8609 11.3287 16.1201 11.0771C16.3766 10.8282 16.6858 10.7384 16.9766 10.7002C17.2414 10.6654 17.5667 10.666 17.9219 10.666H17.9834ZM19.208 16.082C17.4824 16.0822 16.0832 17.4814 16.083 19.207C16.083 20.9328 17.4823 22.3319 19.208 22.332C20.9339 22.332 22.333 20.9329 22.333 19.207C22.3328 17.4813 20.9338 16.082 19.208 16.082ZM19.208 17.332C20.2434 17.332 21.0828 18.1717 21.083 19.207C21.083 20.2426 20.2435 21.082 19.208 21.082C18.1726 21.0819 17.333 20.2425 17.333 19.207C17.3332 18.1718 18.1727 17.3322 19.208 17.332Z" fill="white"/>
<defs>
<filter id="filter0_d_7190_12142" x="0" y="0" width="38" height="38" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="BackgroundImageFix"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset/>
<feGaussianBlur stdDeviation="2"/>
<feComposite in2="hardAlpha" operator="out"/>
<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_7190_12142"/>
<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_7190_12142" result="shape"/>
</filter>
</defs>
</svg>


`)
    );
}

function buildInfoWindowContent(station) {
    return `
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
body {
/* Ẩn nút X đóng InfoWindow */
.gm-ui-hover-effect {
display: none !important;
}

/* Bo góc cho InfoWindow để trông hiện đại hơn khi không có nút X */
.gm-style-iw-c {
border-radius: 5px !important;
}
}
</style>
<div style="width: 206px; display: block; overflow: hidden; margin: 0; padding: 0;">
        <img src="${station.image}" alt="${station.name}"
             style="width: 100%; height: 90px; object-fit: cover; display: block;">
        
        <div style="padding: 12px; background: #fff;">
            <h3 style="margin: 0 0 8px 0; font-size: 14px !important; font-weight: 600 !important; color: #1E1E1E !important;font-family: 'Inter', sans-serif !important;">${station.name}</h3>
            <div style="display: flex; align-items: flex-start;">
                <div style="color: red; margin-right: 5px;">
                <svg class="location-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
            </div>
                <span style="font-size: 12px !important; font-weight: 400 !important;; color: #1E1E1E !important; line-height: 1.4;font-family: 'Inter', sans-serif !important;">${station.address}</span>
            </div>
        </div>
    </div>
`;
}

// ============ ACCORDION HANDLERS ============
document.querySelectorAll(".accordion__title").forEach((title) => {
    title.addEventListener("click", () => {
        const parent = title.closest(".td-detail__accordion");
        document.querySelectorAll(".td-detail__accordion").forEach((acc) => {
            if (acc !== parent) acc.classList.remove("active");
        });
        parent.classList.toggle("active");
    });
});

// ============ INITIALIZATION ============
window.__loadGoogleMaps__();

initHighwayUI();
