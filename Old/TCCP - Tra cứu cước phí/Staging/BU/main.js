
// ============ STATION SELECTION ============
const selectRouteEl = document.getElementById("selectRoute");
const selectStation1El = document.getElementById("selectStation1");
const selectStation2El = document.getElementById("selectStation2");
const calculateSegmentPriceBtn = document.getElementById("calculateSegmentPrice");
// ============ GOOGLE MAPS LOADER ============
(function () {
    var currentLanguageId = Liferay.ThemeDisplay.getLanguageId();
    console.log('Ngôn ngữ hiện tại:', currentLanguageId); //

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

// ============ POPULATE STATION DROPDOWNS ============
function populateStationDropdowns(routeIndex, stationFromId, stationToId) {
    const routeData = ROUTE_DATA[routeIndex];
    if (!routeData || !routeData.mapData || !routeData.mapData.tollLocations) return;

    const tollLocations = routeData.mapData.tollLocations;
    const options = tollLocations.map((toll, index) => `<option value="${index}">${toll.name}</option>`).join("");

    selectStation1El.innerHTML = '<option value="">Chọn trạm thu phí 1</option>' + options;
    selectStation2El.innerHTML = '<option value="">Chọn trạm thu phí 2</option>' + options;
    if (stationFromId) {
        const stationFromIndex = tollLocations.findIndex((station) => station.id.toString() === stationFromId.toString());
        console.log("🚀 ~ populateStationDropdowns ~ stationIndex:", stationFromId, stationFromIndex, tollLocations)
        if (stationFromIndex !== -1 && selectStation1El) {
            selectStation1El.value = stationFromIndex;
        }
    }
    if (stationToId) {
        const stationToIndex = tollLocations.findIndex((station) => station.id.toString() === stationToId.toString());
        console.log("🚀 ~ populateStationDropdowns ~ stationIndex:", stationToId, stationToIndex, tollLocations)
        if (stationToIndex !== -1 && selectStation1El) {
            selectStation2El.value = stationToIndex;
        }
    }

    checkAndDrawRoute();
    // Update modal if open - especially important when selecting second station
    updateModalIfOpen();

}

let ROUTE_DATA = [];

// ============ GOOGLE MAPS INTEGRATION ============
let map;
let directionsService;
let directionsRenderer;
let markers = [];
let currentRoute = null;
const selectRoute = document.getElementById("selectRoute");
let currentPreviewPopup = null; // Store current preview popup marker data
let pendingMarkerData = null; // Store marker data for detail modal
let currentModalMarkerData = null; // Store current modal marker data for updates
let mapBoundsListener = null; // Store map bounds changed listener
let popupOverlay = null; // Store overlay instance for popup positioning
let popupClickListeners = []; // Store click listeners for cleanup

const fetchTwoTollFee = async (idToll1, idToll2) => {
    const params = new URLSearchParams();
    params.append("filter", `r_fromStationFK_c_stationInfoId eq '${idToll1}' and r_toStationFK_c_stationInfoId eq '${idToll2}'`);
    return fetch(`/o/c/tollstationinfos/?${params.toString()}`).then((r) => r.json());

};

// fetchTollFee removed - only use fetchTwoTollFee
const fetchTollDetail = async (id) => {
    const [toll] = await Promise.all([fetch(`/o/c/highways/${id}/stationInfoAndHighwayFK?page=1&pageSize=100`).then((r) => r.json())]);
    return toll.items
        .filter((item) => item.type.key === "tollStation")
        .map((item) => ({
            lat: Number(item.lat),
            lng: Number(item.lng),
            name: item.name,
            id: item.id,
            img: item.image?.link.href || "/documents/d/guest/anh-mac-inh-1",
            address: item.address,
            status: "Mở cả ngày",
            location: item.location,
            fees: [],
        }));
};

async function fetchHighways() {
    const [highways] = await Promise.all([fetch("/o/c/highways").then((r) => r.json())]);
    const tollData = highways.items
        .filter((item) => item.status.code === 0)
        .map((item) => {
            return {
                title: item.name,
                id: item.id,
                mapData: {
                    origin: {
                        lat: Number(item.startLat),
                        lng: Number(item.startLng),
                    },
                    destination: {
                        lat: Number(item.endLat),
                        lng: Number(item.endLng),
                    },
                    tollLocations: [],
                },
            };
        });
    selectRoute.innerHTML = tollData.map((item, index) => `<option value="${index}">${item.title}</option>`).join("");

    // Đợi tất cả fetchTollDetail hoàn thành trước khi tiếp tục
    await Promise.all(tollData.map(async (item) => {
        const toll = await fetchTollDetail(item.id);
        item.mapData.tollLocations = toll;
    }));

    ROUTE_DATA = tollData;
selectRoute.title = ROUTE_DATA[0]?.title;
    // 1. Lấy toàn bộ chuỗi query (phần sau dấu ?)
    const queryString = window.location.search;

    // 2. Khởi tạo đối tượng URLSearchParams
    const urlParams = new URLSearchParams(queryString);

    // 3. Lấy giá trị cụ thể bằng phương thức .get('key')
    const id = urlParams.get("highway-id"); // Kết quả: "123"

    const routeIndex = id ? ROUTE_DATA.findIndex((route) => route.id.toString() === id) : -1;

    const selectedIndex = routeIndex !== -1 ? routeIndex : 0;

    // Đặt giá trị route và populate stations sau khi data đã load xong
    selectRoute.value = selectedIndex;
    currentRouteIndex = selectedIndex;
    const stationFromId = urlParams.get("station-from-id");
    const stationToId = urlParams.get("station-to-id");

    populateStationDropdowns(selectedIndex, stationFromId, stationToId);


}
fetchHighways();

let trafficLayer = null;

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
        styles: [
            {
                featureType: "poi",
                stylers: [{ visibility: "off" }],
            },
        ],
    });

    // Enable traffic layer
    trafficLayer = new google.maps.TrafficLayer();
    trafficLayer.setMap(map);

    directionsService = new google.maps.DirectionsService();
    directionsRenderer = new google.maps.DirectionsRenderer({
        map: null, // Don't show route initially
        suppressMarkers: true,
        polylineOptions: {
            strokeColor: "#E31C2A",
            strokeWeight: 5,
            strokeOpacity: 0.8,
        },
    });
}

function displayRouteBetweenStations(station1, station2) {
    if (!map || !station1 || !station2) return;

    clearMarkers();

    // Clear previous route
    if (directionsRenderer) {
        directionsRenderer.setMap(null);
    }

    const request = {
        origin: new google.maps.LatLng(station1.lat, station1.lng),
        destination: new google.maps.LatLng(station2.lat, station2.lng),
        travelMode: google.maps.TravelMode.DRIVING,
        provideRouteAlternatives: false,
    };

    directionsService.route(request, (result, status) => {
        if (status === "OK") {
            directionsRenderer.setMap(map);
            directionsRenderer.setDirections(result);

            // Fit bounds to show the route
            const bounds = new google.maps.LatLngBounds();
            result.routes[0].overview_path.forEach((point) => {
                bounds.extend(point);
            });
            map.fitBounds(bounds);

            // Display only the 2 selected stations
            displaySelectedStations([station1, station2]);
        } else {
            console.error("Directions request failed:", status);
            // Draw straight line as fallback
            drawStraightLineBetweenStations(station1, station2);
        }
    });
}

function drawStraightLineBetweenStations(station1, station2) {
    if (!map || !station1 || !station2) return;

    const pathCoordinates = [
        { lat: station1.lat, lng: station1.lng },
        { lat: station2.lat, lng: station2.lng },
    ];

    const polyline = new google.maps.Polyline({
        path: pathCoordinates,
        geodesic: true,
        strokeColor: "#E31C2A",
        strokeOpacity: 1.0,
        strokeWeight: 4,
        map: map,
    });

    const bounds = new google.maps.LatLngBounds();
    pathCoordinates.forEach((coord) => bounds.extend(coord));
    map.fitBounds(bounds);

    // Display only the 2 selected stations
    displaySelectedStations([station1, station2]);
}

function displaySelectedStations(stations) {
    if (!map || !stations || stations.length === 0) return;

    clearMarkers();

    stations.forEach((toll) => {
        if (!toll || !toll.lat || !toll.lng) return;

        const marker = new google.maps.Marker({
            position: { lat: toll.lat, lng: toll.lng },
            map: map,
            title: toll.name,
            icon: {
                url: "https://res.cloudinary.com/wfnguyen/image/upload/v1768572239/Group_1000002538_hccpy3.png",
                scaledSize: new google.maps.Size(35, 35),
            },
        });

        marker.addListener("click", () => {
            showPreviewPopup(marker, toll, "toll");
        });

        markers.push({ marker, type: "toll" });
    });
}

function clearMarkers() {
    markers.forEach(({ marker }) => marker.setMap(null));
    markers = [];
    // Close preview popup if open
    closePreviewPopup();
    pendingMarkerData = null;
}

function closeAllInfoWindows() {
    // Close preview popup and modal
    closePreviewPopup();
    closeMarkerModal();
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

// ============ MODAL FUNCTIONS ============
async function openMarkerModal(markerData, markerType) {
    closePreviewPopup();
    const modal       = document.getElementById("markerModal");
    const modalTitle  = document.getElementById("modalTitle");
    const modalBody   = document.getElementById("modalBody");
    const modalButton = document.getElementById("modalButton");
    const modalFooter = document.getElementById("modalFooter");

    if (!modal || !modalTitle || !modalBody) return;

    // Store current modal marker data for potential updates
    currentModalMarkerData = { markerData, markerType };

    const markerName = markerData.name || markerData.title || "";
    let data = null;
    modalFooter.style.display = "flex";

    if (markerType === "toll") {
        // Check if markerData has ID to fetch from API
        if (markerData.id) {
            try {
                // Modal chỉ hiển thị giá khi có 2 trạm thu phí được chọn
                let priceDetails = [];
                let displayName = markerData.name || markerName;
                let displayLocation = markerData.location || markerData.address || "";

                // Check if 2 stations are selected for price display
                const station1Index = selectStation1El.value;
                const station2Index = selectStation2El.value;
                const routeData = ROUTE_DATA[currentRouteIndex];
                const tollLocations = routeData?.mapData?.tollLocations || [];

                // If 2 stations are selected, use fetchTwoTollFee
                if (station1Index && station2Index && station1Index !== station2Index) {
                    const station1 = tollLocations[parseInt(station1Index)];
                    const station2 = tollLocations[parseInt(station2Index)];

                    if (station1 && station2) {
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
                    }
                } else {
                    // No price details when less than 2 stations selected
                    priceDetails = [];
                }

                data = {
                    name: displayName,
                    type: "toll",
                    location: displayLocation,
                    priceDetails: priceDetails,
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
                };
            }
        } else {
            // Use basic data from API if no ID
            data = {
                name: markerData.name || markerName,
                type: "toll",
                location: markerData.location || markerData.address || "",
                description: markerData.description || "",
                priceDetails: [],
            };
        }
    }

    if (!data) {
        console.error("No data found for marker:", markerName);
        return;
    }

    modalTitle.textContent = markerName || data.name;

    // Generate content based on type
    let contentHTML = "";

    if (data.type === "toll") {
        contentHTML = generateTollContent(data);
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
            const selectedIndex = e.target.value;
            // Sync with main dropdown
            if (selectStation1El) {
                selectStation1El.value = selectedIndex;
            }
            // Update modal with new price
            if (currentModalMarkerData) {
                await openMarkerModal(currentModalMarkerData.markerData, currentModalMarkerData.markerType);
            }
        });
    }

    if (modalSelectStation2) {
        modalSelectStation2.addEventListener("change", async (e) => {
            const selectedIndex = e.target.value;
            // Sync with main dropdown
            if (selectStation2El) {
                selectStation2El.value = selectedIndex;
            }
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
            if (modalSelectStation1) modalSelectStation1.value = station2Value;
            if (modalSelectStation2) modalSelectStation2.value = station1Value;

            // Sync with main dropdowns
            if (selectStation1El) selectStation1El.value = station2Value;
            if (selectStation2El) selectStation2El.value = station1Value;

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
        // Clear current modal marker data when closing
        currentModalMarkerData = null;
    }
}

function generateTollContent(data) {
    const routeData = ROUTE_DATA[currentRouteIndex];
    const tollLocations = routeData?.mapData?.tollLocations || [];
    const routeName = routeData?.title || "";

    // Get current selected stations
    const station1Index = selectStation1El?.value || "";
    const station2Index = selectStation2El?.value || "";

    // Build options for dropdowns
    const stationOptions = tollLocations.map((toll, index) => `<option value="${index}" ${String(index) === station1Index ? "selected" : ""}>${toll.name}</option>`).join("");

    const station2Options = tollLocations.map((toll, index) => `<option value="${index}" ${String(index) === station2Index ? "selected" : ""}>${toll.name}</option>`).join("");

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
        <span class="marker-modal__text">${data.location || data.address || "Nằm tại Km 0+000 của đường dẫn cao tốc TP.HCM - Long Thành - Dầu Giây"}</span>
      </div>
    `;

    // Show price details if available
    if (data.priceDetails && data.priceDetails.length > 0) {
        html += `
      <div class="marker-modal__section">
        <span class="marker-modal__label">Bảng giá chi tiết: <span style="font-weight: normal; color: #666;">Mức giá dịch vụ bao gồm 10% VAT</span></span>
        <ul class="marker-modal__price-list">
      `;

        data.priceDetails.forEach((priceDetail) => {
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
        const station1Index = selectStation1El?.value;
        const station2Index = selectStation2El?.value;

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

// Generate preview popup HTML
function generatePreviewPopupHTML(markerData, markerType) {
    const name = markerData.name || markerData.title || "";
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
    const imageUrl = markerData.image?.link?.href || markerData.img || "https://placehold.co/206x140/E0E0E0/666666?text=Không%20có%20dữ%20liệu=" + encodeURIComponent(name.substring(0, 20));

    // Create unique ID for this popup
    const popupId = `preview-popup-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Store marker data as JSON in button for easy access
    const markerDataJson = JSON.stringify({ markerData, markerType });

    return `
      <div data-popup-id="${popupId}">
        <img src="${imageUrl}" alt="${name}" class="preview-popup__image" onerror="this.src='https://placehold.co/206x140/E0E0E0/666666?text=Không%20có%20dữ%20liệu'">
        <div class="preview-popup__body">
          <div>
            <h3 class="preview-popup__title">${name}</h3>
            <p class="preview-popup__description">${locationText || ""}</p>
          </div>
          <div style="text-align: center;">
            <button class="preview-popup__button" data-marker-type="${markerType}" data-popup-id="${popupId}" data-marker-data='${markerDataJson.replace(/'/g, "&#39;")}'>Chi tiết</button>
          </div>
        </div>
      </div>
    `;
}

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
            popupContainer.style.left = mapRect.left + pixel.x - 7 + "px";
            popupContainer.style.top = mapRect.top + pixel.y - 30 + "px";
        }
    };

    popupOverlay.setMap(map);
}

// Show preview popup
function showPreviewPopup(marker, markerData, markerType) {
    // Close existing popup if any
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
            const mapDiv = map.getDiv();
            const isClickOnMapCanvas = mapDiv.contains(e.target);

            // Check if click target is a marker icon or marker-related element
            const isMarkerElement = (e.target.tagName === "IMG" && e.target.src && e.target.src.includes("marker")) || e.target.closest('img[src*="marker"]') || e.target.closest(".gm-style-iw") || e.target.classList.contains("gm-style-iw");

            if (isClickOnMapCanvas && !isMarkerElement) {
                // Click is on the map canvas (not on marker), close popup
                closePreviewPopup();
            }
        };

        // Handler for map clicks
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

    // Only clear pendingMarkerData if not keeping it
    if (!keepPendingData) {
        pendingMarkerData = null;
    }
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

// ============ STATE ============
let currentRouteIndex = 0;
let currentTollIndex = 0;

// ============ CALCULATE SEGMENT PRICE ============
async function calculateSegmentPrice() {
    const station1Index = selectStation1El.value;
    const station2Index = selectStation2El.value;

    if (!station1Index || !station2Index) {
        alert("Vui lòng chọn đầy đủ 2 trạm thu phí");
        return;
    }

    if (station1Index === station2Index) {
        alert("Vui lòng chọn 2 trạm thu phí khác nhau");
        return;
    }

    const routeData = ROUTE_DATA[currentRouteIndex];
    const tollLocations = routeData.mapData.tollLocations;
    const station1 = tollLocations[parseInt(station1Index)];
    const station2 = tollLocations[parseInt(station2Index)];

    // Determine start and end stations based on their order in the route
    let startIndex = parseInt(station1Index);
    let endIndex = parseInt(station2Index);

    if (startIndex > endIndex) {
        [startIndex, endIndex] = [endIndex, startIndex];
    }

    // Fetch fees using fetchTwoTollFee between station1 and station2
    const response = await fetchTwoTollFee(station1.id, station2.id);
    const segmentFees = response.items || [];

    // Map response items to format expected by UI
    const priceMap = new Map();
    segmentFees.forEach((item) => {
        // Use price field, or calculate from firstPrice + secondPrice if price is not available
        let priceValue = item.price;
        if (!priceValue && (item.firstPrice || item.secondPrice)) {
            const firstPrice = parseFloat(item.firstPrice?.replace(/[^\d]/g, "") || 0);
            const secondPrice = parseFloat(item.secondPrice?.replace(/[^\d]/g, "") || 0);
            priceValue = firstPrice + secondPrice;
        } else if (typeof priceValue === "string") {
            priceValue = parseFloat(priceValue.replace(/[^\d]/g, "")) || 0;
        }

        // Use type.name as description, fallback to description or name
        const key = item.type?.name || item.description || item.name || "Khác";

        if (priceMap.has(key)) {
            const currentData = priceMap.get(key);
            priceMap.set(key, {
                price: currentData.price + priceValue,
                description: key,
            });
        } else {
            priceMap.set(key, {
                price: priceValue || 0,
                description: key,
            });
        }
    });

    // Draw route between stations
    displayRouteBetweenStations(station1, station2);

    // Render segment price detail
    renderSegmentDetail(station1, station2, Array.from(priceMap.values()));
}

function renderSegmentDetail(station1, station2, fees) {
    detailImg.src = station1.img || "https://placehold.co/400x165?text=Không%20có%20dữ%20liệu";
    detailTitle.textContent = `${station1.name} → ${station2.name}`;
    detailLocation.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" class="mr-[5px]" xmlns="http://www.w3.org/2000/svg">
          <path d="M6.46045 13.7175C2.48746 7.95788 1.75 7.36676 1.75 5.25C1.75 2.3505 4.1005 0 7 0C9.8995 0 12.25 2.3505 12.25 5.25C12.25 7.36676 11.5125 7.95788 7.53955 13.7175C7.27882 14.0942 6.72115 14.0941 6.46045 13.7175ZM7 7.4375C8.20813 7.4375 9.1875 6.45813 9.1875 5.25C9.1875 4.04187 8.20813 3.0625 7 3.0625C5.79187 3.0625 4.8125 4.04187 4.8125 5.25C4.8125 6.45813 5.79187 7.4375 7 7.4375Z" fill="#E31C2A"/>
        </svg>
        Đoạn đường từ ${station1.name} đến ${station2.name}
      `;
    detailStatus.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M6.27051 0C9.73379 0 12.541 2.80722 12.541 6.27051C12.541 9.73379 9.73379 12.541 6.27051 12.541C2.80722 12.541 0 9.73379 0 6.27051C3.5437e-07 2.80722 2.80722 3.54359e-07 6.27051 0ZM6.27051 3.35352C5.94834 3.35352 5.6875 3.61533 5.6875 3.9375V6.27051C5.6875 6.42522 5.749 6.57322 5.8584 6.68262L7.02441 7.84961C7.25222 8.07742 7.6218 8.07742 7.84961 7.84961C8.07742 7.6218 8.07742 7.25222 7.84961 7.02441L6.85352 6.0293V3.9375C6.85352 3.61533 6.59267 3.35352 6.27051 3.35352Z" fill="#E31C2A"/>
        </svg>
        Tổng cước phí đoạn đường
      `;

    if (fees.length === 0) {
        detailContent.innerHTML = '<p class="text-gray-500 text-center py-4">Không có dữ liệu cước phí cho đoạn đường này</p>';
        return;
    }

    detailContent.innerHTML = fees
        .map(
            (fee) => `
        <div class="toll-price-item">
          <div class="flex items-center gap-1 mb-1">
            <div class="toll-price-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7.99967 12.0007C7.11131 12.4156 5.94439 12.6673 4.66634 12.6673C3.95573 12.6673 3.27947 12.5895 2.66634 12.4491C2.27221 12.3588 2.07514 12.3136 1.839 12.1268C1.70432 12.0202 1.53623 11.8093 1.46242 11.6542C1.33301 11.3823 1.33301 11.1187 1.33301 10.5913V3.40996C1.33301 2.75341 2.02636 2.30247 2.66634 2.44905C3.27947 2.58949 3.95573 2.66732 4.66634 2.66732C5.94439 2.66732 7.11131 2.41556 7.99967 2.00065C8.88803 1.58574 10.055 1.33398 11.333 1.33398C12.0436 1.33398 12.7199 1.41182 13.333 1.55225C13.7271 1.64252 13.9242 1.68766 14.1604 1.87451C14.295 1.98108 14.4631 2.19202 14.5369 2.34709C14.6663 2.61899 14.6663 2.88265 14.6663 3.40996V10.5913C14.6663 11.2479 13.973 11.6988 13.333 11.5522C12.7199 11.4118 12.0436 11.334 11.333 11.334C10.055 11.334 8.88803 11.5857 7.99967 12.0007Z" fill="#E31C2A" fill-opacity="0.2"/>
              <path d="M9.66634 7.00065C9.66634 7.92113 8.92015 8.66732 7.99967 8.66732C7.0792 8.66732 6.33301 7.92113 6.33301 7.00065C6.33301 6.08018 7.0792 5.33398 7.99967 5.33398C8.92015 5.33398 9.66634 6.08018 9.66634 7.00065Z" fill="white"/>
              <path d="M7.99967 12.0007C7.11131 12.4156 5.94439 12.6673 4.66634 12.6673C3.95573 12.6673 3.27947 12.5895 2.66634 12.4491C2.27221 12.3588 2.07514 12.3136 1.839 12.1268C1.70432 12.0202 1.53623 11.8093 1.46242 11.6542C1.33301 11.3823 1.33301 11.1187 1.33301 10.5913V3.40996C1.33301 2.75341 2.02636 2.30247 2.66634 2.44905C3.27947 2.58949 3.95573 2.66732 4.66634 2.66732C5.94439 2.66732 7.11131 2.41556 7.99967 2.00065C8.88803 1.58574 10.055 1.33398 11.333 1.33398C12.0436 1.33398 12.7199 1.41182 13.333 1.55225C13.7271 1.64252 13.9242 1.68766 14.1604 1.87451C14.295 1.98108 14.4631 2.19202 14.5369 2.34709C14.6663 2.61899 14.6663 2.88265 14.6663 3.40996V10.5913C14.6663 11.2479 13.973 11.6988 13.333 11.5522C12.7199 11.4118 12.0436 11.334 11.333 11.334C10.055 11.334 8.88803 11.5857 7.99967 12.0007Z" stroke="#E31C2A" stroke-width="1.5"/>
              <path d="M1.33301 13.9993C2.22137 14.4143 3.38829 14.666 4.66634 14.666C5.94439 14.666 7.11132 14.4143 7.99967 13.9993C8.88803 13.5844 10.055 13.3327 11.333 13.3327C12.6111 13.3327 13.778 13.5844 14.6663 13.9993" stroke="#E31C2A" stroke-width="1.5" stroke-linecap="round"/>
              <path d="M9.66634 7.00065C9.66634 7.92113 8.92015 8.66732 7.99967 8.66732C7.0792 8.66732 6.33301 7.92113 6.33301 7.00065C6.33301 6.08018 7.0792 5.33398 7.99967 5.33398C8.92015 5.33398 9.66634 6.08018 9.66634 7.00065Z" stroke="#E31C2A" stroke-width="1.5"/>
              <path d="M3.66699 7.66602L3.66699 7.672" stroke="#E31C2A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12.333 6.32812L12.333 6.33411" stroke="#E31C2A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>

          </div>
            <p class="toll-price-value">${typeof fee.price === "number" ? fee.price.toLocaleString("vi-VN") : fee.price} đ</p>
          </div>
            <p class="toll-price-desc">${fee.description || "Khác"}</p>

        </div>

      `
        )
        .join("");
}

// ============ HELPER FUNCTION: MERGE PRICES ============
function mergePrices(feesArray) {
    const priceMap = new Map();

    feesArray.forEach((fee) => {
        const description = fee.description || "Khác";
        const feePriceStr = typeof fee.price === "string" ? fee.price : String(fee.price || 0);
        const feePrice = parseFloat(feePriceStr.replace(/[^\d]/g, "")) || 0;

        if (priceMap.has(description)) {
            const currentData = priceMap.get(description);
            priceMap.set(description, {
                price: currentData.price + feePrice,
                description: description,
            });
        } else {
            priceMap.set(description, {
                price: feePrice,
                description: description,
            });
        }
    });

    return Array.from(priceMap.values());
}

// ============ RENDER TOLL DETAIL ============
const detailImg = document.querySelector(".td-detail__img");
const detailTitle = document.querySelector(".td-detail__title");
const detailLocation = document.querySelector(".td-detail__location");
const detailStatus = document.querySelector(".td-detail__status");
const detailContent = document.querySelector(".td-detail__content");

async function renderTollDetail(toll) {
    // Check if 1 or 2 stations are selected
    const station1Index = selectStation1El.value;
    const station2Index = selectStation2El.value;
    const routeData = ROUTE_DATA[currentRouteIndex];
    const tollLocations = routeData?.mapData?.tollLocations || [];

    let fees = [];
    let displayTitle = toll.name;
    let displayLocation = toll.location || toll.address || toll.name;
    let displayStatus = toll.status || "Mở cả ngày";

    // Only show data when 2 stations are selected
    if (station1Index && station2Index && station1Index !== station2Index) {
        const station1 = tollLocations[parseInt(station1Index)];
        const station2 = tollLocations[parseInt(station2Index)];

        if (station1 && station2) {
            // Fetch fees using fetchTwoTollFee
            const response = await fetchTwoTollFee(station1.id, station2.id);
            fees = (response.items || []).map((item) => {
                // Use price field, or calculate from firstPrice + secondPrice if price is not available
                let priceValue = item.price;
                if (!priceValue && (item.firstPrice || item.secondPrice)) {
                    const firstPrice = parseFloat(item.firstPrice?.replace(/[^\d]/g, "") || 0);
                    const secondPrice = parseFloat(item.secondPrice?.replace(/[^\d]/g, "") || 0);
                    priceValue = firstPrice + secondPrice;
                } else if (typeof priceValue === "string") {
                    priceValue = parseFloat(priceValue.replace(/[^\d]/g, "")) || 0;
                }

                // Use type.name as description, fallback to description or name
                const description = item.type?.name || item.description || item.name || "Khác";

                return {
                    price: priceValue || 0,
                    description: description,
                };
            });

            displayTitle = `${station1.name} → ${station2.name}`;
            displayLocation = `${station1.location} - ${station2.location}`;
            displayStatus = "Mở cả ngày";
        }
    } else {
        // No data when less than 2 stations selected
        fees = [];
    }

    detailImg.src = toll.img || "https://placehold.co/400x165?text=Không%20có%20dữ%20liệu";
    detailTitle.textContent = displayTitle;
    detailLocation.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" class="mr-[5px]" xmlns="http://www.w3.org/2000/svg">
          <path d="M6.46045 13.7175C2.48746 7.95788 1.75 7.36676 1.75 5.25C1.75 2.3505 4.1005 0 7 0C9.8995 0 12.25 2.3505 12.25 5.25C12.25 7.36676 11.5125 7.95788 7.53955 13.7175C7.27882 14.0942 6.72115 14.0941 6.46045 13.7175ZM7 7.4375C8.20813 7.4375 9.1875 6.45813 9.1875 5.25C9.1875 4.04187 8.20813 3.0625 7 3.0625C5.79187 3.0625 4.8125 4.04187 4.8125 5.25C4.8125 6.45813 5.79187 7.4375 7 7.4375Z" fill="#E31C2A"/>
        </svg>
        ${displayLocation}
      `;
    detailStatus.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M6.27051 0C9.73379 0 12.541 2.80722 12.541 6.27051C12.541 9.73379 9.73379 12.541 6.27051 12.541C2.80722 12.541 0 9.73379 0 6.27051C3.5437e-07 2.80722 2.80722 3.54359e-07 6.27051 0ZM6.27051 3.35352C5.94834 3.35352 5.6875 3.61533 5.6875 3.9375V6.27051C5.6875 6.42522 5.749 6.57322 5.8584 6.68262L7.02441 7.84961C7.25222 8.07742 7.6218 8.07742 7.84961 7.84961C8.07742 7.6218 8.07742 7.25222 7.84961 7.02441L6.85352 6.0293V3.9375C6.85352 3.61533 6.59267 3.35352 6.27051 3.35352Z" fill="#E31C2A"/>
        </svg>
        ${displayStatus}
      `;

    if (fees.length === 0) {
        detailContent.innerHTML = '<p class="text-gray-500 text-center py-4">Không có dữ liệu cước phí</p>';
        return;
    }
    console.log("🚀 ~ renderTollDetail ~ fees:", fees)

    detailContent.innerHTML = fees
        .map(
            (fee) => `
        <div class="toll-price-item">
          <div class="flex items-center gap-1 mb-1">
            <div class="toll-price-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7.99967 12.0007C7.11131 12.4156 5.94439 12.6673 4.66634 12.6673C3.95573 12.6673 3.27947 12.5895 2.66634 12.4491C2.27221 12.3588 2.07514 12.3136 1.839 12.1268C1.70432 12.0202 1.53623 11.8093 1.46242 11.6542C1.33301 11.3823 1.33301 11.1187 1.33301 10.5913V3.40996C1.33301 2.75341 2.02636 2.30247 2.66634 2.44905C3.27947 2.58949 3.95573 2.66732 4.66634 2.66732C5.94439 2.66732 7.11131 2.41556 7.99967 2.00065C8.88803 1.58574 10.055 1.33398 11.333 1.33398C12.0436 1.33398 12.7199 1.41182 13.333 1.55225C13.7271 1.64252 13.9242 1.68766 14.1604 1.87451C14.295 1.98108 14.4631 2.19202 14.5369 2.34709C14.6663 2.61899 14.6663 2.88265 14.6663 3.40996V10.5913C14.6663 11.2479 13.973 11.6988 13.333 11.5522C12.7199 11.4118 12.0436 11.334 11.333 11.334C10.055 11.334 8.88803 11.5857 7.99967 12.0007Z" fill="#E31C2A" fill-opacity="0.2"/>
              <path d="M9.66634 7.00065C9.66634 7.92113 8.92015 8.66732 7.99967 8.66732C7.0792 8.66732 6.33301 7.92113 6.33301 7.00065C6.33301 6.08018 7.0792 5.33398 7.99967 5.33398C8.92015 5.33398 9.66634 6.08018 9.66634 7.00065Z" fill="white"/>
              <path d="M7.99967 12.0007C7.11131 12.4156 5.94439 12.6673 4.66634 12.6673C3.95573 12.6673 3.27947 12.5895 2.66634 12.4491C2.27221 12.3588 2.07514 12.3136 1.839 12.1268C1.70432 12.0202 1.53623 11.8093 1.46242 11.6542C1.33301 11.3823 1.33301 11.1187 1.33301 10.5913V3.40996C1.33301 2.75341 2.02636 2.30247 2.66634 2.44905C3.27947 2.58949 3.95573 2.66732 4.66634 2.66732C5.94439 2.66732 7.11131 2.41556 7.99967 2.00065C8.88803 1.58574 10.055 1.33398 11.333 1.33398C12.0436 1.33398 12.7199 1.41182 13.333 1.55225C13.7271 1.64252 13.9242 1.68766 14.1604 1.87451C14.295 1.98108 14.4631 2.19202 14.5369 2.34709C14.6663 2.61899 14.6663 2.88265 14.6663 3.40996V10.5913C14.6663 11.2479 13.973 11.6988 13.333 11.5522C12.7199 11.4118 12.0436 11.334 11.333 11.334C10.055 11.334 8.88803 11.5857 7.99967 12.0007Z" stroke="#E31C2A" stroke-width="1.5"/>
              <path d="M1.33301 13.9993C2.22137 14.4143 3.38829 14.666 4.66634 14.666C5.94439 14.666 7.11132 14.4143 7.99967 13.9993C8.88803 13.5844 10.055 13.3327 11.333 13.3327C12.6111 13.3327 13.778 13.5844 14.6663 13.9993" stroke="#E31C2A" stroke-width="1.5" stroke-linecap="round"/>
              <path d="M9.66634 7.00065C9.66634 7.92113 8.92015 8.66732 7.99967 8.66732C7.0792 8.66732 6.33301 7.92113 6.33301 7.00065C6.33301 6.08018 7.0792 5.33398 7.99967 5.33398C8.92015 5.33398 9.66634 6.08018 9.66634 7.00065Z" stroke="#E31C2A" stroke-width="1.5"/>
              <path d="M3.66699 7.66602L3.66699 7.672" stroke="#E31C2A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12.333 6.32812L12.333 6.33411" stroke="#E31C2A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>

          </div>
            <p class="toll-price-value">${typeof fee.price === "number" ? fee.price.toLocaleString("vi-VN") : fee.price} đ</p>
          </div>
            <p class="toll-price-desc">${fee.description || "Khác"}</p>

        </div>

      `
        )
        .join("");
}

// ============ SELECT ROUTE EVENT ============
selectRouteEl.addEventListener("change", (e) => {
    currentRouteIndex = parseInt(e.target.value);
    currentTollIndex = 0;
selectRouteEl.title = ROUTE_DATA[currentRouteIndex]?.title;
    // Populate station dropdowns for selected route
    populateStationDropdowns(currentRouteIndex);

    // Reset station selections
    selectStation1El.value = "";
    selectStation2El.value = "";

    // Clear map
    clearMarkers();
    if (directionsRenderer) {
        directionsRenderer.setMap(null);
    }
});

// ============ UPDATE PRICE DETAIL ============
async function updatePriceDetail() {
    const station1Index = selectStation1El.value;
    const station2Index = selectStation2El.value;
    const routeData = ROUTE_DATA[currentRouteIndex];

    if (!routeData || !routeData.mapData || !routeData.mapData.tollLocations) {
        // Clear price detail if no route data
        if (detailContent) {
            detailContent.innerHTML = '<p class="text-gray-500 text-center py-4">Vui lòng chọn tuyến đường</p>';
        }
        return;
    }

    const tollLocations = routeData.mapData.tollLocations;
    let fees = [];
    let displayTitle = "";
    let displayLocation = "";
    let displayStatus = "";

    // If 2 stations are selected, fetch price using fetchTwoTollFee
    if (station1Index && station2Index && station1Index !== station2Index) {
        const station1 = tollLocations[parseInt(station1Index)];
        const station2 = tollLocations[parseInt(station2Index)];

        if (station1 && station2) {
            try {
                // Fetch fees using fetchTwoTollFee API
                const response = await fetchTwoTollFee(station1.id, station2.id);
                // Map response items to format expected by UI
                fees = (response.items || []).map((item) => {
                    // Use price field, or calculate from firstPrice + secondPrice if price is not available
                    let priceValue = item.price;
                    if (!priceValue && (item.firstPrice || item.secondPrice)) {
                        const firstPrice = parseFloat(item.firstPrice?.replace(/[^\d]/g, "") || 0);
                        const secondPrice = parseFloat(item.secondPrice?.replace(/[^\d]/g, "") || 0);
                        priceValue = firstPrice + secondPrice;
                    } else if (typeof priceValue === "string") {
                        priceValue = parseFloat(priceValue.replace(/[^\d]/g, "")) || 0;
                    }

                    // Use type.name as description, fallback to description or name
                    const description = item.type?.name || item.description || item.name || "Khác";

                    return {
                        price: priceValue || 0,
                        description: description,
                    };
                });

                displayTitle = `${station1.name} + ${station2.name}`;
                displayLocation = `${station1.location} - ${station2.location}`;
                displayStatus = "Mở cả ngày";
            } catch (error) {
                console.error("Error fetching toll fees:", error);
                if (detailContent) {
                    detailContent.innerHTML = '<p class="text-gray-500 text-center py-4">Không có dữ liệu cước phí</p>';
                }
                return;
            }
        }
    } else {
        // No data when less than 2 stations selected
        fees = [];
        if (detailContent) {
            detailContent.innerHTML = '<p class="text-gray-500 text-center py-4">Vui lòng chọn 2 trạm thu phí để xem bảng giá</p>';
        }
        return;
    }

    // Update detail panel
    if (detailImg && displayTitle) {
        const selectedIndex = station1Index || station2Index;
        const station = tollLocations[parseInt(selectedIndex)];
        if (station) {
            detailImg.src = station.img || "https://placehold.co/400x165?text=Không%20có%20dữ%20liệu";
        }
    }

    if (detailTitle) {
        detailTitle.textContent = displayTitle;
    }

    if (detailLocation) {
        detailLocation.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" class="mr-[5px]" xmlns="http://www.w3.org/2000/svg">
          <path d="M6.46045 13.7175C2.48746 7.95788 1.75 7.36676 1.75 5.25C1.75 2.3505 4.1005 0 7 0C9.8995 0 12.25 2.3505 12.25 5.25C12.25 7.36676 11.5125 7.95788 7.53955 13.7175C7.27882 14.0942 6.72115 14.0941 6.46045 13.7175ZM7 7.4375C8.20813 7.4375 9.1875 6.45813 9.1875 5.25C9.1875 4.04187 8.20813 3.0625 7 3.0625C5.79187 3.0625 4.8125 4.04187 4.8125 5.25C4.8125 6.45813 5.79187 7.4375 7 7.4375Z" fill="#E31C2A"/>
        </svg>
        ${displayLocation}
      `;
    }

    if (detailStatus) {
        detailStatus.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M6.27051 0C9.73379 0 12.541 2.80722 12.541 6.27051C12.541 9.73379 9.73379 12.541 6.27051 12.541C2.80722 12.541 0 9.73379 0 6.27051C3.5437e-07 2.80722 2.80722 3.54359e-07 6.27051 0ZM6.27051 3.35352C5.94834 3.35352 5.6875 3.61533 5.6875 3.9375V6.27051C5.6875 6.42522 5.749 6.57322 5.8584 6.68262L7.02441 7.84961C7.25222 8.07742 7.6218 8.07742 7.84961 7.84961C8.07742 7.6218 8.07742 7.25222 7.84961 7.02441L6.85352 6.0293V3.9375C6.85352 3.61533 6.59267 3.35352 6.27051 3.35352Z" fill="#E31C2A"/>
        </svg>
        ${displayStatus}
      `;
    }

    // Update price list
    if (detailContent) {
        if (fees.length === 0) {
            detailContent.innerHTML = '<p class="text-gray-500 text-center py-4">Không có dữ liệu cước phí</p>';
            return;
        }

        detailContent.innerHTML = fees
            .map(
                (fee) => `
          <div class="toll-price-item">
            <div class="flex items-center gap-1 mb-1">
              <div class="toll-price-icon">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7.99967 12.0007C7.11131 12.4156 5.94439 12.6673 4.66634 12.6673C3.95573 12.6673 3.27947 12.5895 2.66634 12.4491C2.27221 12.3588 2.07514 12.3136 1.839 12.1268C1.70432 12.0202 1.53623 11.8093 1.46242 11.6542C1.33301 11.3823 1.33301 11.1187 1.33301 10.5913V3.40996C1.33301 2.75341 2.02636 2.30247 2.66634 2.44905C3.27947 2.58949 3.95573 2.66732 4.66634 2.66732C5.94439 2.66732 7.11131 2.41556 7.99967 2.00065C8.88803 1.58574 10.055 1.33398 11.333 1.33398C12.0436 1.33398 12.7199 1.41182 13.333 1.55225C13.7271 1.64252 13.9242 1.68766 14.1604 1.87451C14.295 1.98108 14.4631 2.19202 14.5369 2.34709C14.6663 2.61899 14.6663 2.88265 14.6663 3.40996V10.5913C14.6663 11.2479 13.973 11.6988 13.333 11.5522C12.7199 11.4118 12.0436 11.334 11.333 11.334C10.055 11.334 8.88803 11.5857 7.99967 12.0007Z" fill="#E31C2A" fill-opacity="0.2"/>
                <path d="M9.66634 7.00065C9.66634 7.92113 8.92015 8.66732 7.99967 8.66732C7.0792 8.66732 6.33301 7.92113 6.33301 7.00065C6.33301 6.08018 7.0792 5.33398 7.99967 5.33398C8.92015 5.33398 9.66634 6.08018 9.66634 7.00065Z" fill="white"/>
                <path d="M7.99967 12.0007C7.11131 12.4156 5.94439 12.6673 4.66634 12.6673C3.95573 12.6673 3.27947 12.5895 2.66634 12.4491C2.27221 12.3588 2.07514 12.3136 1.839 12.1268C1.70432 12.0202 1.53623 11.8093 1.46242 11.6542C1.33301 11.3823 1.33301 11.1187 1.33301 10.5913V3.40996C1.33301 2.75341 2.02636 2.30247 2.66634 2.44905C3.27947 2.58949 3.95573 2.66732 4.66634 2.66732C5.94439 2.66732 7.11131 2.41556 7.99967 2.00065C8.88803 1.58574 10.055 1.33398 11.333 1.33398C12.0436 1.33398 12.7199 1.41182 13.333 1.55225C13.7271 1.64252 13.9242 1.68766 14.1604 1.87451C14.295 1.98108 14.4631 2.19202 14.5369 2.34709C14.6663 2.61899 14.6663 2.88265 14.6663 3.40996V10.5913C14.6663 11.2479 13.973 11.6988 13.333 11.5522C12.7199 11.4118 12.0436 11.334 11.333 11.334C10.055 11.334 8.88803 11.5857 7.99967 12.0007Z" stroke="#E31C2A" stroke-width="1.5"/>
                <path d="M1.33301 13.9993C2.22137 14.4143 3.38829 14.666 4.66634 14.666C5.94439 14.666 7.11132 14.4143 7.99967 13.9993C8.88803 13.5844 10.055 13.3327 11.333 13.3327C12.6111 13.3327 13.778 13.5844 14.6663 13.9993" stroke="#E31C2A" stroke-width="1.5" stroke-linecap="round"/>
                <path d="M9.66634 7.00065C9.66634 7.92113 8.92015 8.66732 7.99967 8.66732C7.0792 8.66732 6.33301 7.92113 6.33301 7.00065C6.33301 6.08018 7.0792 5.33398 7.99967 5.33398C8.92015 5.33398 9.66634 6.08018 9.66634 7.00065Z" stroke="#E31C2A" stroke-width="1.5"/>
                <path d="M3.66699 7.66602L3.66699 7.672" stroke="#E31C2A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M12.333 6.32812L12.333 6.33411" stroke="#E31C2A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>

            </div>
              <p class="toll-price-value">${typeof fee.price === "number" ? fee.price.toLocaleString("vi-VN") : fee.price} đ</p>
            </div>
              <p class="toll-price-desc">${fee.description || "Khác"}</p>

          </div>

        `
            )
            .join("");
    }
}

// ============ STATION SELECTION EVENTS ============
function checkAndDrawRoute() {
    const station1Index = selectStation1El.value;
    const station2Index = selectStation2El.value;

    const routeData = ROUTE_DATA[currentRouteIndex];
    if (!routeData || !routeData.mapData || !routeData.mapData.tollLocations) return;

    const tollLocations = routeData.mapData.tollLocations;
    const selectedStations = [];

    // Add station 1 if selected
    if (station1Index) {
        const station1 = tollLocations[parseInt(station1Index)];
        if (station1) selectedStations.push(station1);
    }

    // Add station 2 if selected
    if (station2Index) {
        const station2 = tollLocations[parseInt(station2Index)];
        if (station2) selectedStations.push(station2);
    }

    // Clear previous route
    if (directionsRenderer) {
        directionsRenderer.setMap(null);
    }

    // If both stations selected, draw route
    if (station1Index && station2Index && station1Index !== station2Index) {
        const station1 = tollLocations[parseInt(station1Index)];
        const station2 = tollLocations[parseInt(station2Index)];
        if (station1 && station2) {
            displayRouteBetweenStations(station1, station2);
            // Update price detail when both stations are selected
            updatePriceDetail();
            return;
        }
    }

    // If only one or no station selected, just show markers
    if (selectedStations.length > 0) {
        displaySelectedStations(selectedStations);
        // Update price detail when station(s) are selected
        updatePriceDetail();
    } else {
        clearMarkers();
        // Clear price detail when no station selected
        if (detailContent) {
            detailContent.innerHTML = '<p class="text-gray-500 text-center py-4">Vui lòng chọn trạm thu phí</p>';
        }
    }
}

// Function to update modal if it's open and showing toll station
async function updateModalIfOpen() {
    const modal = document.getElementById("markerModal");
    if (modal && modal.classList.contains("active") && currentModalMarkerData) {
        // Check if modal is showing a toll station
        if (currentModalMarkerData.markerType === "toll") {
            // Reopen modal with updated data (will fetch new price if 2 stations selected)
            await openMarkerModal(currentModalMarkerData.markerData, currentModalMarkerData.markerType);
        }
    }
}

selectStation1El.addEventListener("change", () => {
    checkAndDrawRoute();
    // Update modal if open
    updateModalIfOpen();
});

selectStation2El.addEventListener("change", () => {
    checkAndDrawRoute();
    // Update modal if open - especially important when selecting second station
    updateModalIfOpen();
});

// ============ CALCULATE SEGMENT PRICE EVENT ============
if (calculateSegmentPriceBtn) {
    calculateSegmentPriceBtn.addEventListener("click", calculateSegmentPrice);
}

// ============ INITIAL LOAD ============
if (window.__loadGoogleMaps__) {
    window.__loadGoogleMaps__();
}

// Initial render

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
        checked: false,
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
          </label>
        </div>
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

// ============ COMPARE MODAL ============

// Helper function to get toll locations for a route index
function getTollLocationsForRoute(routeIndex) {
    const route = ROUTE_DATA[routeIndex];
    if (!route || !route.mapData || !route.mapData.tollLocations) return [];
    return route.mapData.tollLocations.map((toll, index) => ({
        id: index,
        name: toll.name,
        fees: toll.fees,
    }));
}

// State - Only allow 2 routes with 2 stations each
let routeSelectors = [
    { id: 1, route: "", toll1: "", toll2: "" }, // Route 1: start and end station
    { id: 2, route: "", toll1: "", toll2: "" }, // Route 2: start and end station
];
let nextSelectorId = 3;
let isCompared = false;

// DOM elements
const compareModal = document.getElementById("compareModal");
const openCompareModalBtn = document.getElementById("openCompareModal");
const closeCompareModalBtn = document.getElementById("closeCompareModal");
const compareBackdrop = document.getElementById("compareBackdrop");
const routeSelectorsContainer = document.getElementById("routeSelectorsContainer");
const emptyState = document.getElementById("emptyState");
const compareResults = document.getElementById("compareResults");
const compareButton = document.getElementById("compareButton");
const resetButton = document.getElementById("resetButton");

// Render route selectors - Only 2 routes, each with 2 stations
function renderRouteSelectors() {
    let html = "";

    routeSelectors.forEach((selector, index) => {
        const tollOptions = selector.route !== "" ? getTollLocationsForRoute(parseInt(selector.route)) : [];

        html += `
          <div class="route-selector-group">
            <label class="text-sm font-semibold mb-2 block">Tuyến đường ${index + 1}</label>
            <select class="compare-select route-select" data-id="${selector.id}">
              <option value="">Chọn tuyến đường</option>
              ${ROUTE_DATA.map(
            (route, routeIdx) => `
                <option value="${routeIdx}" ${selector.route === String(routeIdx) ? "selected" : ""}>${route.title}</option>
              `
        ).join("")}
            </select>
            <div class="flex items-center gap-2 mt-2">
              <select class="compare-select toll-select" data-id="${selector.id}" data-station="1" ${selector.route === "" ? "disabled" : ""}>
                <option value="">Điểm đầu trạm</option>
                ${tollOptions
            .map(
                (toll) => `
                  <option value="${toll.id}" ${selector.toll1 === String(toll.id) ? "selected" : ""}>${toll.name}</option>
                `
            )
            .join("")}
              </select>
              <button class="swap-stations-btn" data-id="${selector.id}" ${selector.route === "" ? "disabled" : ""} title="Đổi vị trí">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 17H4M4 17L8 13M4 17L8 21M4 7H20M20 7L16 3M20 7L16 11" stroke="#1E1E1E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
              <select class="compare-select toll-select" data-id="${selector.id}" data-station="2" ${selector.route === "" ? "disabled" : ""}>
                <option value="">Điểm cuối trạm</option>
                ${tollOptions
            .map(
                (toll) => `
                  <option value="${toll.id}" ${selector.toll2 === String(toll.id) ? "selected" : ""}>${toll.name}</option>
                `
            )
            .join("")}
              </select>
            </div>
          </div>
        `;

        // Add VS badge between routes (not after the last one)
        if (index < routeSelectors.length - 1) {
            html += `<div class="vs-badge flex items-center justify-center bg-red-500 text-white rounded-full w-12 h-12 font-bold">VS</div>`;
        }
    });

    routeSelectorsContainer.innerHTML = html;
    attachSelectorEvents();
}

// Attach events to selectors
function attachSelectorEvents() {
    // Route select change
    document.querySelectorAll(".route-select").forEach((select) => {
        select.addEventListener("change", (e) => {
            const id = parseInt(e.target.dataset.id);
            const route = e.target.value;

            const selector = routeSelectors.find((s) => s.id === id);
            if (selector) {
                selector.route = route;
                selector.toll1 = ""; // Reset stations when route changes
                selector.toll2 = "";
            }

            renderRouteSelectors();
        });
    });

    // Toll select change
    document.querySelectorAll(".toll-select").forEach((select) => {
        select.addEventListener("change", (e) => {
            const id = parseInt(e.target.dataset.id);
            const station = e.target.dataset.station; // "1" or "2"
            const toll = e.target.value;

            const selector = routeSelectors.find((s) => s.id === id);
            if (selector) {
                if (station === "1") {
                    selector.toll1 = toll;
                } else if (station === "2") {
                    selector.toll2 = toll;
                }
            }
        });
    });

    // Swap stations button
    document.querySelectorAll(".swap-stations-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            const id = parseInt(e.target.closest(".swap-stations-btn").dataset.id);
            const selector = routeSelectors.find((s) => s.id === id);
            if (selector) {
                // Swap toll1 and toll2
                const temp = selector.toll1;
                selector.toll1 = selector.toll2;
                selector.toll2 = temp;
                renderRouteSelectors();
            }
        });
    });
}

// Compare fees - Only when 2 routes with 2 stations each (4 total stations) are selected
function compareFees() {
    const validSelectors = routeSelectors.filter((s) => s.route && s.toll1 && s.toll2);

    if (validSelectors.length < 2) {
        alert("Vui lòng chọn đủ 2 tuyến đường và 4 trạm thu phí (2 trạm mỗi tuyến) để so sánh");
        return;
    }

    isCompared = true;
    emptyState.classList.add("hidden");
    compareResults.classList.remove("hidden");
    // compareButton.classList.add("hidden");
    resetButton.classList.remove("hidden");

    renderCompareResults(validSelectors);
}

// Render compare results - Call 2 API fetchTwoTollFee in parallel using Promise.all
async function renderCompareResults(selectors) {
    // Prepare API calls for both routes
    let html = `<div class="grid gap-6" style="grid-template-columns: repeat(${selectors.length}, 1fr);">`;

    const apiCalls = selectors.map((selector) => {
        const routeIndex = parseInt(selector.route);
        const routeInfo = ROUTE_DATA[routeIndex];

        // Find toll stations by ID
        const tollLocations = routeInfo.mapData.tollLocations || [];
        const station1 = tollLocations.find((t, index) => String(index) === selector.toll1);
        const station2 = tollLocations.find((t, index) => String(index) === selector.toll2);

        if (!station1 || !station2) {
            return Promise.resolve({ routeInfo, station1, station2, fees: [] });
        }

        // Return promise for fetchTwoTollFee
        return fetchTwoTollFee(station1.id, station2.id).then((response) => {
            const fees = (response.items || []).map((item) => {
                // Use price field, or calculate from firstPrice + secondPrice if price is not available
                let priceValue = item.price;
                if (!priceValue && (item.firstPrice || item.secondPrice)) {
                    const firstPrice = parseFloat(item.firstPrice?.replace(/[^\d]/g, "") || 0);
                    const secondPrice = parseFloat(item.secondPrice?.replace(/[^\d]/g, "") || 0);
                    priceValue = firstPrice + secondPrice;
                } else if (typeof priceValue === "string") {
                    priceValue = parseFloat(priceValue.replace(/[^\d]/g, "")) || 0;
                }

                // Use type.name as description, fallback to description or name
                const description = item.type?.name || item.description || item.name || "Khác";

                return {
                    price: priceValue || 0,
                    description: description,
                };
            });

            return { routeInfo, station1, station2, fees };
        });
    });

    // Call both APIs in parallel
    const results = await Promise.all(apiCalls);

    // Render HTML with results

    results.forEach((result, index) => {
        const { routeInfo, station1, station2, fees } = result;

        if (!station1 || !station2) {
            return;
        }

        html += `
          <div class="price-card pr-4">
            <div class="mb-4">
              <p class="text-sm text-gray-500 mb-1">Bảng giá cước phí: <span class="text-[#0090CF] font-semibold">${routeInfo.title}</span></p>
              <p class="flex items-center gap-2 text-[#E31C2A] font-semibold text-sm">
                <svg width="17" height="15" viewBox="0 0 17 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6.80078 0C7.78009 -2.50833e-05 8.5884 2.91409e-05 9.22754 0.0869141C9.89821 0.178141 10.4905 0.377013 10.9648 0.856445C11.4393 1.33622 11.6363 1.93578 11.7266 2.61426C11.8125 3.26049 11.8125 4.07722 11.8125 5.06738V8.0625H12.5508C12.7269 8.06196 12.9431 8.06088 13.1387 8.11328C13.656 8.25203 14.0605 8.65646 14.1992 9.17383C14.2516 9.36937 14.2505 9.58562 14.25 9.76172V10.6875C14.25 10.8946 14.4179 11.0625 14.625 11.0625C14.8321 11.0625 15 10.8946 15 10.6875V5.9707C15 5.47709 14.9925 5.38155 14.9678 5.2998C14.943 5.21796 14.8964 5.13417 14.6221 4.72266L14.042 3.85254C13.9212 3.67134 13.7178 3.5625 13.5 3.5625C13.0858 3.56249 12.75 3.22671 12.75 2.8125C12.75 2.39829 13.0858 2.06251 13.5 2.0625C14.2193 2.0625 14.891 2.42201 15.29 3.02051L15.8701 3.89062L15.9121 3.9541C16.1208 4.26629 16.3059 4.54269 16.4033 4.86426C16.5007 5.18594 16.5004 5.51896 16.5 5.89453V10.6875C16.5 11.723 15.6605 12.5625 14.625 12.5625C13.5895 12.5625 12.75 11.723 12.75 10.6875V9.8125C12.75 9.68952 12.7503 9.62223 12.748 9.57324L12.7471 9.56543L12.7393 9.56445C12.6903 9.56222 12.623 9.5625 12.5 9.5625H11.8125V13.3125H12.75C13.1642 13.3125 13.5 13.6483 13.5 14.0625C13.5 14.4767 13.1642 14.8125 12.75 14.8125H0.75C0.335795 14.8125 0 14.4767 0 14.0625C5.15387e-07 13.6483 0.335795 13.3125 0.75 13.3125H1.6875V5.06738C1.68748 4.07724 1.68752 3.26048 1.77344 2.61426C1.86365 1.93578 2.06065 1.33622 2.53516 0.856445C3.00961 0.376887 3.60256 0.178113 4.27344 0.0869141C4.91251 9.06219e-05 5.72014 -2.49903e-05 6.69922 0H6.80078ZM7.55371 7.46777C7.22539 7.21529 6.75447 7.27716 6.50195 7.60547L5.45605 8.96484C4.99322 9.56703 5.34723 10.4014 6.0459 10.5498L6.2627 10.5957L5.5918 11.293C5.30496 11.5916 5.31478 12.0665 5.61328 12.3535C5.91187 12.6402 6.38588 12.6304 6.67285 12.332L7.9707 10.9834C8.53161 10.4 8.19913 9.47307 7.45312 9.31445L7.13184 9.24609L7.69043 8.51953C7.94297 8.19121 7.88204 7.72031 7.55371 7.46777ZM6.75098 1.46191C5.70788 1.46191 4.99821 1.46392 4.4668 1.53613C3.95617 1.60555 3.71956 1.72787 3.55859 1.89062C3.39768 2.05338 3.27665 2.2924 3.20801 2.80859C3.1507 3.23963 3.13844 3.87104 3.13574 4.64844C3.13476 4.93089 3.13375 5.0729 3.22168 5.16113C3.30957 5.2493 3.45142 5.24902 3.73438 5.24902H9.76758C10.0505 5.24902 10.1924 5.2493 10.2803 5.16113C10.3682 5.0729 10.3672 4.93088 10.3662 4.64844C10.3635 3.87105 10.3512 3.23963 10.2939 2.80859C10.2253 2.29253 10.1042 2.05338 9.94336 1.89062C9.7824 1.72787 9.54576 1.60555 9.03516 1.53613C8.50375 1.46389 7.79413 1.46191 6.75098 1.46191Z" fill="#E31C2A"/>
                </svg>
                ${station1.name} → ${station2.name}
              </p>
            </div>

            <div class="space-y-0">
              ${fees
            .map(
                (fee) => `
                <div class="price-item">
                  <div class="price-icon">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M7.99967 12.0007C7.11131 12.4156 5.94439 12.6673 4.66634 12.6673C3.95573 12.6673 3.27947 12.5895 2.66634 12.4491C2.27221 12.3588 2.07514 12.3136 1.839 12.1268C1.70432 12.0202 1.53623 11.8093 1.46242 11.6542C1.33301 11.3823 1.33301 11.1187 1.33301 10.5913V3.40996C1.33301 2.75341 2.02636 2.30247 2.66634 2.44905C3.27947 2.58949 3.95573 2.66732 4.66634 2.66732C5.94439 2.66732 7.11131 2.41556 7.99967 2.00065C8.88803 1.58574 10.055 1.33398 11.333 1.33398C12.0436 1.33398 12.7199 1.41182 13.333 1.55225C13.7271 1.64252 13.9242 1.68766 14.1604 1.87451C14.295 1.98108 14.4631 2.19202 14.5369 2.34709C14.6663 2.61899 14.6663 2.88265 14.6663 3.40996V10.5913C14.6663 11.2479 13.973 11.6988 13.333 11.5522C12.7199 11.4118 12.0436 11.334 11.333 11.334C10.055 11.334 8.88803 11.5857 7.99967 12.0007Z" fill="#E31C2A" fill-opacity="0.2"/>
                      <path d="M9.66634 7.00065C9.66634 7.92113 8.92015 8.66732 7.99967 8.66732C7.0792 8.66732 6.33301 7.92113 6.33301 7.00065C6.33301 6.08018 7.0792 5.33398 7.99967 5.33398C8.92015 5.33398 9.66634 6.08018 9.66634 7.00065Z" fill="white"/>
                      <path d="M7.99967 12.0007C7.11131 12.4156 5.94439 12.6673 4.66634 12.6673C3.95573 12.6673 3.27947 12.5895 2.66634 12.4491C2.27221 12.3588 2.07514 12.3136 1.839 12.1268C1.70432 12.0202 1.53623 11.8093 1.46242 11.6542C1.33301 11.3823 1.33301 11.1187 1.33301 10.5913V3.40996C1.33301 2.75341 2.02636 2.30247 2.66634 2.44905C3.27947 2.58949 3.95573 2.66732 4.66634 2.66732C5.94439 2.66732 7.11131 2.41556 7.99967 2.00065C8.88803 1.58574 10.055 1.33398 11.333 1.33398C12.0436 1.33398 12.7199 1.41182 13.333 1.55225C13.7271 1.64252 13.9242 1.68766 14.1604 1.87451C14.295 1.98108 14.4631 2.19202 14.5369 2.34709C14.6663 2.61899 14.6663 2.88265 14.6663 3.40996V10.5913C14.6663 11.2479 13.973 11.6988 13.333 11.5522C12.7199 11.4118 12.0436 11.334 11.333 11.334C10.055 11.334 8.88803 11.5857 7.99967 12.0007Z" stroke="#E31C2A" stroke-width="1.5"/>
                      <path d="M1.33301 13.9993C2.22137 14.4143 3.38829 14.666 4.66634 14.666C5.94439 14.666 7.11132 14.4143 7.99967 13.9993C8.88803 13.5844 10.055 13.3327 11.333 13.3327C12.6111 13.3327 13.778 13.5844 14.6663 13.9993" stroke="#E31C2A" stroke-width="1.5" stroke-linecap="round"/>
                      <path d="M9.66634 7.00065C9.66634 7.92113 8.92015 8.66732 7.99967 8.66732C7.0792 8.66732 6.33301 7.92113 6.33301 7.00065C6.33301 6.08018 7.0792 5.33398 7.99967 5.33398C8.92015 5.33398 9.66634 6.08018 9.66634 7.00065Z" stroke="#E31C2A" stroke-width="1.5"/>
                      <path d="M3.66699 7.66602L3.66699 7.672" stroke="#E31C2A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      <path d="M12.333 6.32812L12.333 6.33411" stroke="#E31C2A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </div>
                  <div>
                    <p class="price-value">${fee.price ? fee.price.toLocaleString("vi-VN") : 0} đ</p>
                    <p class="price-desc">${fee.description}</p>
                  </div>
                </div>
              `
            )
            .join("")}
            </div>
          </div>
        `;

        // Add VS between results
        if (index < selectors.length - 1) {
            html = html.replace(
                `pr-4">`,
                `pr-4 relative">
            <div class="absolute -right-8 top-1/2 transform -translate-y-1/2 vs-badge bg-white px-1 flex items-center justify-center">VS</div>
          `
            );
        }
    });

    html += "</div>";
    compareResults.innerHTML = html;
}

// Reset compare
function resetCompare() {
    isCompared = false;
    routeSelectors = [
        { id: 1, route: "", toll1: "", toll2: "" },
        { id: 2, route: "", toll1: "", toll2: "" },
    ];
    nextSelectorId = 3;

    emptyState.classList.remove("hidden");
    compareResults.classList.add("hidden");
    compareButton.classList.remove("hidden");
    resetButton.classList.add("hidden");

    renderRouteSelectors();
}

// Open modal
function openModal() {
    compareModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    renderRouteSelectors();
}

// Close modal
function closeModal() {
    compareModal.classList.add("hidden");
    document.body.style.overflow = "";
    resetCompare();
}

// Event listeners
openCompareModalBtn.addEventListener("click", openModal);
closeCompareModalBtn.addEventListener("click", closeModal);
compareBackdrop.addEventListener("click", closeModal);
compareButton.addEventListener("click", compareFees);
resetButton.addEventListener("click", resetCompare);

// Close on Escape key
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !compareModal.classList.contains("hidden")) {
        closeModal();
    }
});

