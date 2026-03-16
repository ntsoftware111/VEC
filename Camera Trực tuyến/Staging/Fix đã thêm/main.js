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
const API_LIVECAMERAS_URL = `${API_BASE_URL}/o/c/livecameras/`;
const API_HEADERS = {
  accept: "application/json",
};

// ============ ROUTE DATA (populated from API) ===========
let ROUTE_DATA = [];

// ============ MOCK DATA FALLBACK ===========
const MOCK_DATA_ITEMS = [];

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
    console.error("Error fetching highways data, using mock data:", error);
    return MOCK_DATA_ITEMS;
  }
}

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
    console.error(`Error fetching toll details for highway ${highwayId}:`, error);
    return [];
  }
}

// ============================================================
// MOCK CAMERA DATA - video_url được đọc từ Liferay Fragment Configuration
// Để thay đổi URL video: vào chế độ Edit Page trong Liferay,
// chọn Fragment → tab "General" → nhóm "Camera" → chỉnh sửa
// các trường "Cam 1 Video URL" ... "Cam 6 Video URL"
// ============================================================
let currentHighwayId = null;

const _DEFAULT_CAM_URL = "https://res.cloudinary.com/dvaoj8ssp/video/upload/v1770092554/602445_Cities_City_3840x2160_dzefxw.mp4";

/**
 * Đọc video_url từ Liferay Fragment configuration object.
 * configuration.camVideoUrl1 … camVideoUrl6 được khai báo trong configuration.json.
 * Nếu chưa có giá trị (chạy ngoài Liferay hoặc field bỏ trống), dùng defaultUrl.
 */
function getCamVideoUrl(configKey, defaultUrl) {
  try {
    const val = configuration[configKey];
    return (val && val.trim()) ? val.trim() : defaultUrl;
  } catch (e) {
    return defaultUrl;
  }
}

// 6 biến đường dẫn camera — đọc trực tiếp từ configuration.json
const camVideoUrl1 = getCamVideoUrl("camVideoUrl1", _DEFAULT_CAM_URL);
const camVideoUrl2 = getCamVideoUrl("camVideoUrl2", _DEFAULT_CAM_URL);
const camVideoUrl3 = getCamVideoUrl("camVideoUrl3", _DEFAULT_CAM_URL);
const camVideoUrl4 = getCamVideoUrl("camVideoUrl4", _DEFAULT_CAM_URL);
const camVideoUrl5 = getCamVideoUrl("camVideoUrl5", _DEFAULT_CAM_URL);
const camVideoUrl6 = getCamVideoUrl("camVideoUrl6", _DEFAULT_CAM_URL);

const MOCK_CAMERAS = [
  {
    live_camera_id: "cam_001",
    highway_id: 1,
    name: "Cam 1 - Nút giao Long Thành",
    lat: 10.9021,
    lng: 106.9784,
    video_url: camVideoUrl1
  },
  {
    live_camera_id: "cam_002",
    highway_id: 1,
    name: "Cam 2 - Km 35+500",
    lat: 10.8475,
    lng: 106.8930,
    video_url: camVideoUrl2
  },
  {
    live_camera_id: "cam_003",
    highway_id: 1,
    name: "Cam 3 - Trạm thu phí Dầu Giây",
    lat: 10.9820,
    lng: 107.1530,
    video_url: camVideoUrl3
  },
  {
    live_camera_id: "cam_004",
    highway_id: 1,
    name: "Cam 4 - Nút giao Biên Hòa",
    lat: 10.9650,
    lng: 106.8620,
    video_url: camVideoUrl4
  },
  {
    live_camera_id: "cam_005",
    highway_id: 1,
    name: "Cam 5 - Km 10+200 TP.HCM",
    lat: 10.7890,
    lng: 106.7390,
    video_url: camVideoUrl5
  },
  {
    live_camera_id: "cam_006",
    highway_id: 1,
    name: "Cam 6 - Cầu vượt Linh Xuân",
    lat: 10.8680,
    lng: 106.7780,
    video_url: camVideoUrl6
  }
];

async function fetchLiveCameras(highwayId) {
  try {
    const response = await fetch(API_LIVECAMERAS_URL, {
      method: "GET",
      headers: API_HEADERS,
    });
    
    if (!response.ok) {
      return MOCK_CAMERAS;
    }
    
    const data = await response.json();
    
    let cameras = data.items || [];
    if (highwayId) {
      cameras = cameras.filter(camera => camera.highway_id === highwayId);
    }
    
    if (cameras.length === 0) {
      return MOCK_CAMERAS;
    }
    
    return cameras;
  } catch (error) {
    console.error("Error fetching live cameras, using mock data:", error);
    return MOCK_CAMERAS;
  }
}

async function renderCameras(highwayId) {
  const cameraContent = document.querySelector('.td-camera__content');
  if (!cameraContent) return;
  
  currentHighwayId = highwayId;
  
  cameraContent.innerHTML = '<div class="p-4 text-gray-500">Đang tải camera...</div>';
  
  const cameras = await fetchLiveCameras(highwayId);
  
  if (cameras.length === 0) {
    cameraContent.innerHTML = '<div class="p-4 text-gray-500">Không có camera trực tuyến</div>';
    return;
  }
  
  window.currentCameras = cameras;
  
  cameraContent.innerHTML = cameras
    .map(
      (camera) => `
        <div class="camera-box" data-camera-id="${camera.live_camera_id}" data-video-url="${camera.video_url || ''}">
          <div class="camera-label">${camera.name || 'Camera'}</div>
          <video class="camera-video-thumbnail" autoplay muted loop playsinline>
            <source src="${camera.video_url || ''}" type="application/x-mpegURL">
          </video>
          <button class="camera-play-btn">
            <img src="https://res.cloudinary.com/drwairjk5/image/upload/v1767609285/Variant3_e7bc0u.svg" alt="Play" />
          </button>
        </div>
      `
    )
    .join("");

  const cameraBoxes = cameraContent.querySelectorAll(".camera-box");
  cameraBoxes.forEach((box) => {
    box.addEventListener("click", () => {
      const cameraId = box.getAttribute("data-camera-id");
      const videoUrl = box.getAttribute("data-video-url");
      const cameraName = box.querySelector(".camera-label").textContent;
      
      if (videoUrl) {
        openCameraModal(cameraName, videoUrl);
      }
    });
  });
  
  const cameraLocations = cameras.map(cam => ({
    lat: cam.lat,
    lng: cam.lng,
    name: cam.name,
    id: cam.live_camera_id,
    videoUrl: cam.video_url
  }));
  
  if (currentRoute && currentRoute.mapData) {
    currentRoute.mapData.cameraLocations = cameraLocations;
  }
  
  const routeInData = ROUTE_DATA.find(r => r.id === highwayId);
  if (routeInData && routeInData.mapData) {
    routeInData.mapData.cameraLocations = cameraLocations;
  }
  
  if (map && currentRoute) {
    setTimeout(() => {
      clearMarkers();
      displayMarkers(currentRoute);
    }, 100);
  }
}

function openCameraModal(cameraName, videoUrl) {
  let modal = document.getElementById("cameraModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "cameraModal";
    modal.className = "hidden fixed inset-0 z-100 overflow-y-auto";
    modal.innerHTML = `
      <div class="fixed inset-0 bg-black bg-opacity-85 transition-opacity" onclick="closeCameraModal()"></div>
      <div class="flex min-h-full items-center justify-center p-4">
        <div class="relative bg-white rounded-lg shadow-2xl max-w-[1000px] w-full overflow-hidden" style="padding: 20px;">
          <button onclick="closeCameraModal()" class="absolute top-2 right-2 z-10 bg-red-500 hover:bg-red-600 transition-colors rounded-full flex items-center justify-center" style="width: 25px; height: 25px; border: none; cursor: pointer;">
            <span style="color: white; font-size: 14px; font-weight: 700; line-height: 1;">×</span>
          </button>
          <div>
            <div class="relative bg-black rounded-lg overflow-hidden" style="aspect-ratio: 16/9; margin-bottom: 0;">
              <video id="cameraVideo" class="w-full h-full" controls autoplay style="border: 0;">
                <source src="" type="application/x-mpegURL">
                Trình duyệt của bạn không hỗ trợ video.
              </video>
            </div>
            <h3 class="text-gray-900 text-lg font-semibold" id="cameraModalTitle" style="margin: 20px 0 0 0; padding: 0; color: #333; font-size: 18px; font-weight: 600;"></h3>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }
  
  document.getElementById("cameraModalTitle").textContent = cameraName;
  const video = document.getElementById("cameraVideo");
  const source = video.querySelector("source");
  source.src = videoUrl;
  video.load();
  
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

window.closeCameraModal = function() {
  const modal = document.getElementById("cameraModal");
  if (modal) {
    const video = document.getElementById("cameraVideo");
    video.pause();
    video.querySelector("source").src = "";
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }
}

window.openCameraFromMap = function(cameraName, videoUrl) {
  openCameraModal(cameraName, videoUrl);
}

// ============ DATA MAPPING FUNCTION ===========
function mapApiDataToRouteData(apiItems) {
  return apiItems.map((item) => {
    const locationParts = (item.location || "").split(" - ");
    const startName = locationParts[0] || "";
    const endName = locationParts[locationParts.length - 1] || "";

    const imgUrl = item.image && item.image.link && item.image.link.href ? `${API_BASE_URL}${item.image.link.href}` : "https://placehold.co/400x165";

    const startLat = parseFloat(item.startLat) || 0;
    const startLng = parseFloat(item.startLng) || 0;
    const endLat = parseFloat(item.endLat) || 0;
    const endLng = parseFloat(item.endLng) || 0;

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
      id: item.id,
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
        cameraLocations: [],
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
        displayRoute(route);
      }
    });
  });
}

// ============ INITIALIZE APP WITH API DATA ===========
async function initializeApp() {
  const dateFilter = document.getElementById("dateFilter");
  if (dateFilter) {
    const today = new Date().toISOString().split("T")[0];
    dateFilter.value = today;
  }

  const apiItems = await fetchHighwaysData();
  ROUTE_DATA = mapApiDataToRouteData(apiItems);
  filteredRouteData = [...ROUTE_DATA];

  if (ROUTE_DATA.length > 0) {
    populateRouteSelect(ROUTE_DATA);
    renderRouteCards(ROUTE_DATA);
    renderDetail(ROUTE_DATA[0]);
    setupFilterListeners();

    for (let index = 0; index < ROUTE_DATA.length; index++) {
      const route = ROUTE_DATA[index];
      if (route.id) {
        const tollLocations = await fetchTollDetail(route.id);
        ROUTE_DATA[index].mapData.tollLocations = tollLocations;
      }
    }
    
    if (map) {
      displayRoute(ROUTE_DATA[0]);
    }
  }
}

// ============ FILTER FUNCTIONALITY ============
let filteredRouteData = [];

function populateRouteSelect(routes) {
  const routeSelect = document.getElementById("routeSelect");
  if (!routeSelect) return;

  routeSelect.innerHTML = '<option value="">Tất cả tuyến đường</option>';

  routes.forEach((route, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = route.title;
    routeSelect.appendChild(option);
  });
}

function filterRoutes() {
  const routeSelect = document.getElementById("routeSelect");
  const dateFilter = document.getElementById("dateFilter");

  const selectedRoute = routeSelect?.value || "";
  const selectedDate = dateFilter?.value || "";

  if (selectedRoute !== "") {
    const index = parseInt(selectedRoute, 10);
    if (index >= 0 && index < ROUTE_DATA.length) {
      const route = ROUTE_DATA[index];
      filteredRouteData = [route];
      renderRouteCards(filteredRouteData);
      selectRouteCard(0);
      renderDetail(route);
      displayRoute(route);
      return;
    }
  }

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

  if (filteredRouteData.length > 0) {
    renderRouteCards(filteredRouteData);
    selectRouteCard(0);
    renderDetail(filteredRouteData[0]);
    displayRoute(filteredRouteData[0]);
  } else {
    const routeList = document.getElementById("routeList");
    if (routeList) {
      routeList.innerHTML = '<div class="p-4 text-gray-500">Không tìm thấy tuyến đường phù hợp</div>';
    }
  }
}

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

function setupFilterListeners() {
  const routeSelect = document.getElementById("routeSelect");
  const dateFilter = document.getElementById("dateFilter");

  let searchTimeout;

  if (routeSelect) {
    routeSelect.addEventListener("change", () => {
      filterRoutes();
    });
  }

  if (dateFilter) {
    dateFilter.addEventListener("change", () => {
      filterRoutes();
    });
  }
}

// ============ GOOGLE MAPS INTEGRATION ============
let map;
let directionsService;
let directionsRenderer;
let trafficLayer;
let markers = [];
let currentRoute = null;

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

  trafficLayer = new google.maps.TrafficLayer();
  trafficLayer.setMap(map);

  directionsService = new google.maps.DirectionsService();
  directionsRenderer = new google.maps.DirectionsRenderer({
    map: map,
    suppressMarkers: true,
    polylineOptions: {
      // strokeColor: "#E31C2A",
      // strokeWeight: 5,
      // strokeOpacity: 0.8,
      strokeColor: "#460ffb",
      strokeWeight: 5,
      strokeOpacity: 0.8,
    },
  });
  
  if (ROUTE_DATA.length > 0) {
    displayRoute(ROUTE_DATA[0]);
  }
}

function toggleTrafficLayer(show) {
  if (trafficLayer) {
    trafficLayer.setMap(show ? map : null);
  }
}

function displayRoute(routeData) {
  if (!routeData || !routeData.mapData || !map) return;

  currentRoute = routeData;

  const { origin, destination, waypoints } = routeData.mapData;

  const googleWaypoints = waypoints
    ? waypoints.map((wp) => ({
        location: new google.maps.LatLng(wp.lat, wp.lng),
        stopover: true,
      }))
    : [];

  const request = {
    origin: new google.maps.LatLng(origin.lat, origin.lng),
    destination: new google.maps.LatLng(destination.lat, destination.lng),
    waypoints: googleWaypoints,
    travelMode: google.maps.TravelMode.DRIVING,
    optimizeWaypoints: false,
  };

  directionsService.route(request, (result, status) => {
    if (status === "OK") {
      directionsRenderer.setDirections(result);

      setTimeout(() => {
        clearMarkers();
        displayMarkers(routeData);
      }, 300);
    } else {
      console.error("Directions request failed:", status);
      drawStraightLine(routeData);
    }
  });
}

function drawStraightLine(routeData) {
  const { origin, destination, waypoints } = routeData.mapData;

  const pathCoordinates = [origin, ...(waypoints || []), destination];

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

  displayMarkers(routeData);
}

function isOptionChecked(optionId) {
  if (typeof dataOptions === "undefined") return true;
  const option = dataOptions.find((opt) => opt.id === optionId);
  return option ? option.checked : true;
}

function displayMarkers(routeData) {
  if (!routeData || !routeData.mapData) return;
  
  if (!map) {
    setTimeout(() => displayMarkers(routeData), 500);
    return;
  }

  const {
    intersectionLocations,
    tollLocations,
    restLocations,
    cameraLocations,
  } = routeData.mapData;

  const showIntersections = isOptionChecked("intersection");
  const showTolls = isOptionChecked("toll");
  const showRests = isOptionChecked("stop");
  const showConstruction = isOptionChecked("construction");
  const showIncidents = isOptionChecked("incident");
  const showCameras = isOptionChecked("camera");

  // ===== INTERSECTIONS =====
  if (intersectionLocations?.length) {
    intersectionLocations.forEach((intersection) => {
      const marker = new google.maps.Marker({
        position: { lat: intersection.lat, lng: intersection.lng },
        map,
        title: intersection.name,
        visible: showIntersections,
        icon: {
          url: "http://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
          scaledSize: new google.maps.Size(35, 35),
        },
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `<strong>🔀 ${intersection.name}</strong>`,
      });

      marker.addListener("click", () => {
        closeAllInfoWindows();
        infoWindow.open(map, marker);
      });

      markers.push({ marker, infoWindow, type: "intersection" });
    });
  }

  // ===== TOLLS =====
  if (tollLocations?.length) {
    tollLocations.forEach((toll) => {
      const marker = new google.maps.Marker({
        position: { lat: toll.lat, lng: toll.lng },
        map,
        title: toll.name,
        visible: showTolls,
        icon: {
          url: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
          scaledSize: new google.maps.Size(35, 35),
        },
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `<strong>🚦 ${toll.name}</strong>`,
      });

      marker.addListener("click", () => {
        closeAllInfoWindows();
        infoWindow.open(map, marker);
      });

      markers.push({ marker, infoWindow, type: "toll" });
    });
  }

  // ===== REST STATIONS =====
  if (restLocations?.length) {
    restLocations.forEach((rest) => {
      const marker = new google.maps.Marker({
        position: { lat: rest.lat, lng: rest.lng },
        map,
        title: rest.name,
        visible: showRests,
        icon: {
          url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
          scaledSize: new google.maps.Size(35, 35),
        },
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `<strong>☕ ${rest.name}</strong>`,
      });

      marker.addListener("click", () => {
        closeAllInfoWindows();
        infoWindow.open(map, marker);
      });

      markers.push({ marker, infoWindow, type: "rest" });
    });
  }

  // ===== CAMERAS  =====
  if (cameraLocations?.length) {
    cameraLocations.forEach((camera) => {
      const marker = new google.maps.Marker({
        position: { lat: camera.lat, lng: camera.lng },
        map: map,
        title: camera.name,
        visible: showCameras,
        icon: {
          url: "https://res.cloudinary.com/drwairjk5/image/upload/v1767820122/Group_1000002467_wkbbsl.svg",
          scaledSize: new google.maps.Size(40, 40),
        },
        zIndex: 1000,
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="min-width:160px">
            <strong>📹 ${camera.name}</strong><br/>
            ${
              camera.videoUrl
                ? `<button onclick="openCameraFromMap('${camera.name}', '${camera.videoUrl}')"
                    style="margin-top:6px;padding:6px 10px;background:#2563eb;color:white;border:none;border-radius:4px;cursor:pointer">
                    Xem trực tiếp
                  </button>`
                : `<small>Không có video</small>`
            }
          </div>
        `,
      });

      marker.addListener("click", () => {
        closeAllInfoWindows();
        infoWindow.open(map, marker);
      });

      markers.push({ marker, infoWindow, type: "camera" });
    });
  }
  
  if (cameraLocations?.length && showCameras) {
    const bounds = new google.maps.LatLngBounds();
    markers.forEach(({ marker }) => {
      if (marker.getVisible()) {
        bounds.extend(marker.getPosition());
      }
    });
    if (routeData.mapData.origin) {
      bounds.extend(routeData.mapData.origin);
    }
    if (routeData.mapData.destination) {
      bounds.extend(routeData.mapData.destination);
    }
    map.fitBounds(bounds);
  }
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

function toggleConstruction(show) {
  markers.forEach(({ marker, type }) => {
    if (type === "construction") {
      marker.setVisible(show);
    }
  });
}

function toggleIncidents(show) {
  markers.forEach(({ marker, type }) => {
    if (type === "incident") {
      marker.setVisible(show);
    }
  });
}

function toggleRoute(show) {
  if (directionsRenderer) {
    directionsRenderer.setMap(show ? map : null);
  }
}

function toggleCameras(show) {
  markers.forEach(({ marker, type }) => {
    if (type === "camera") {
      marker.setVisible(show);
    }
  });
}

// ============ RENDER DETAIL ============
const img = document.querySelector(".td-detail__img");
const title = document.querySelector(".td-detail h3");
const locationEl = document.querySelector(".td-detail__location");

function renderDetail(data) {
  img.src = data.img;
  title.textContent = data.title;
  locationEl.textContent = "📍 " + data.location;
  
  if (data.id) {
    renderCameras(data.id);
  }
}

// ============ EVENT HANDLERS ============
(async () => {
  await initializeApp();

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
    checked: true,
    icon: `<svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
  </svg>`,
  },
];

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

const settingsPanel = document.getElementById("settingsPanel");
const closeBtn = document.getElementById("closeBtn");
const openBtn = document.getElementById("openBtn");
settingsPanel.classList.add("hidden");
openBtn.classList.remove("hidden");

renderOptions();

closeBtn.addEventListener("click", () => {
  settingsPanel.classList.add("hidden");
  openBtn.classList.remove("hidden");
});

openBtn.addEventListener("click", () => {
  settingsPanel.classList.remove("hidden");
  openBtn.classList.add("hidden");
});

const mapLayerCards = document.querySelectorAll(".map-layer-card");
mapLayerCards.forEach((card) => {
  card.addEventListener("click", () => {
    mapLayerCards.forEach((c) => {
      c.classList.remove("active");
    });
    card.classList.add("active");

    const layer = card.dataset.layer;
    if (map) {
      if (layer === "street") {
        map.setMapTypeId(google.maps.MapTypeId.ROADMAP);
      } else if (layer === "satellite") {
        map.setMapTypeId(google.maps.MapTypeId.HYBRID);
      }
    }
  });
});

const optionsContainer = document.getElementById("optionsContainer");
optionsContainer.addEventListener("change", (e) => {
  if (e.target.type === "checkbox") {
    const label = e.target.closest("label");
    const optionId = label.dataset.optionId;
    const icon = label.querySelector(".w-8.h-8");
    const span = label.querySelector("span");

    const option = dataOptions.find((opt) => opt.id === optionId);
    if (option) {
      option.checked = e.target.checked;
    }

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
        toggleConstruction(isChecked);
        break;
      case "incident":
        toggleIncidents(isChecked);
        break;
      case "camera":
        toggleCameras(isChecked);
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
// ============ ADD CAMERA MODAL ============

/**
 * Build label for input field
 */
function _camFieldLabel(text, required) {
  return `<label style="display:block;font-size:12px;font-weight:600;color:#555;margin-bottom:4px;">${text}${required ? ' <span style="color:#e31c2a">*</span>' : ''}</label>`;
}

/**
 * Build one camera form row (collapsible card)
 */
function buildCameraFormRow(cam, index, isNew) {
  const badge = isNew
    ? `<span style="font-size:10px;background:#e8f6fd;color:#0090CF;padding:2px 8px;border-radius:10px;font-weight:600;">Mới</span>`
    : `<span style="font-size:10px;background:#f0fdf4;color:#16a34a;padding:2px 8px;border-radius:10px;font-weight:600;">Hiện có</span>`;

  return `
  <div class="cam-form-card" data-cam-index="${index}" style="border:1px solid #e4e4e4;border-radius:10px;margin-bottom:12px;overflow:hidden;">
    <!-- Card header / toggle -->
    <div onclick="toggleCamCard(this)" style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#fafafa;cursor:pointer;user-select:none;">
      <div style="display:flex;align-items:center;gap:8px;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0090CF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
        <span style="font-size:14px;font-weight:600;color:#1e1e1e;" class="cam-card-title">${cam.name || ('Camera ' + (index + 1))}</span>
        ${badge}
      </div>
      <svg class="cam-card-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="2.5" stroke-linecap="round" style="transition:transform 0.2s;${isNew ? '' : 'transform:rotate(-90deg)'}"><path d="M6 9l6 6 6-6"/></svg>
    </div>
    <!-- Card body -->
    <div class="cam-card-body" style="padding:${isNew ? '14px' : '0'} 14px;max-height:${isNew ? '600px' : '0'};overflow:hidden;transition:max-height 0.3s ease,padding 0.3s ease;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
        <div>
          ${_camFieldLabel('Tên camera', true)}
          <input type="text" name="cam_name" value="${cam.name || ''}" placeholder="Ví dụ: Cam 7 - Km 45" style="width:100%;padding:7px 10px;border:1px solid #e4e4e4;border-radius:6px;font-size:13px;color:#1e1e1e;outline:none;" oninput="updateCamCardTitle(this)"/>
        </div>
        <div>
          ${_camFieldLabel('ID Camera')}
          <input type="text" name="cam_id" value="${cam.live_camera_id || ''}" placeholder="Ví dụ: cam_007" style="width:100%;padding:7px 10px;border:1px solid #e4e4e4;border-radius:6px;font-size:13px;color:#1e1e1e;outline:none;"/>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
        <div>
          ${_camFieldLabel('Vĩ độ (Lat)', true)}
          <input type="number" step="any" name="cam_lat" value="${cam.lat || ''}" placeholder="Ví dụ: 10.9021" style="width:100%;padding:7px 10px;border:1px solid #e4e4e4;border-radius:6px;font-size:13px;color:#1e1e1e;outline:none;"/>
        </div>
        <div>
          ${_camFieldLabel('Kinh độ (Lng)', true)}
          <input type="number" step="any" name="cam_lng" value="${cam.lng || ''}" placeholder="Ví dụ: 106.9784" style="width:100%;padding:7px 10px;border:1px solid #e4e4e4;border-radius:6px;font-size:13px;color:#1e1e1e;outline:none;"/>
        </div>
      </div>
      <div style="margin-bottom:${isNew ? '10px' : '0'};">
        ${_camFieldLabel('URL Video', true)}
        <input type="url" name="cam_video_url" value="${cam.video_url || ''}" placeholder="https://..." style="width:100%;padding:7px 10px;border:1px solid #e4e4e4;border-radius:6px;font-size:13px;color:#1e1e1e;outline:none;word-break:break-all;"/>
      </div>
      ${isNew ? `<div style="text-align:right;"><button type="button" onclick="removeCamCard(this)" style="padding:5px 12px;border:1px solid #fca5a5;background:#fff5f5;border-radius:6px;color:#e31c2a;font-size:12px;cursor:pointer;">Xóa</button></div>` : ''}
    </div>
  </div>`;
}

function toggleCamCard(header) {
  const body = header.nextElementSibling;
  const chevron = header.querySelector('.cam-card-chevron');
  const isOpen = body.style.maxHeight !== '0px' && body.style.maxHeight !== '0';
  if (isOpen) {
    body.style.maxHeight = '0';
    body.style.padding = '0 14px';
    chevron.style.transform = 'rotate(-90deg)';
  } else {
    body.style.maxHeight = '600px';
    body.style.padding = '14px';
    chevron.style.transform = 'rotate(0deg)';
  }
}

function updateCamCardTitle(input) {
  const card = input.closest('.cam-form-card');
  const title = card.querySelector('.cam-card-title');
  if (title) title.textContent = input.value || 'Camera mới';
}

function removeCamCard(btn) {
  btn.closest('.cam-form-card').remove();
}

window.openAddCameraModal = function() {
  const modal = document.getElementById('addCameraModal');
  const body = document.getElementById('addCameraModalBody');
  if (!modal || !body) return;

  // Current cameras (from window.currentCameras or MOCK_CAMERAS)
  const existing = (window.currentCameras && window.currentCameras.length) ? window.currentCameras : MOCK_CAMERAS;

  let html = `<p style="font-size:13px;color:#666;margin:0 0 14px 0;">Chỉnh sửa camera hiện có hoặc thêm mới bên dưới.</p>`;

  // Existing camera cards (collapsed by default)
  existing.forEach((cam, i) => {
    html += buildCameraFormRow(cam, i, false);
  });

  // Divider
  html += `<div id="newCamsContainer"></div>
  <button type="button" onclick="addNewCamCard()" style="width:100%;padding:9px;border:1.5px dashed #0090CF;border-radius:8px;background:#f0f9ff;color:#0090CF;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">
    <svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 1V13M1 7H13" stroke="#0090CF" stroke-width="2" stroke-linecap="round"/></svg>
    Thêm camera mới
  </button>`;

  body.innerHTML = html;
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
};

window.addNewCamCard = function() {
  const container = document.getElementById('newCamsContainer');
  if (!container) return;
  const index = Date.now(); // unique index
  const emptyCam = { name: '', live_camera_id: '', lat: '', lng: '', video_url: '' };
  const div = document.createElement('div');
  div.innerHTML = buildCameraFormRow(emptyCam, index, true);
  container.appendChild(div.firstElementChild);
};

window.closeAddCameraModal = function() {
  const modal = document.getElementById('addCameraModal');
  if (modal) modal.classList.add('hidden');
  document.body.style.overflow = '';
};

window.saveAddedCameras = function() {
  const body = document.getElementById('addCameraModalBody');
  if (!body) return;

  const cards = body.querySelectorAll('.cam-form-card');
  const updatedCameras = [];
  let hasError = false;

  cards.forEach((card) => {
    const name = card.querySelector('[name="cam_name"]').value.trim();
    const id = card.querySelector('[name="cam_id"]').value.trim();
    const lat = parseFloat(card.querySelector('[name="cam_lat"]').value);
    const lng = parseFloat(card.querySelector('[name="cam_lng"]').value);
    const videoUrl = card.querySelector('[name="cam_video_url"]').value.trim();

    if (!name || isNaN(lat) || isNaN(lng) || !videoUrl) {
      // Highlight missing fields
      card.querySelector('[name="cam_name"]').style.borderColor = !name ? '#e31c2a' : '#e4e4e4';
      card.querySelector('[name="cam_lat"]').style.borderColor = isNaN(lat) ? '#e31c2a' : '#e4e4e4';
      card.querySelector('[name="cam_lng"]').style.borderColor = isNaN(lng) ? '#e31c2a' : '#e4e4e4';
      card.querySelector('[name="cam_video_url"]').style.borderColor = !videoUrl ? '#e31c2a' : '#e4e4e4';
      hasError = true;
      return;
    }

    updatedCameras.push({
      live_camera_id: id || ('cam_' + Date.now()),
      highway_id: 1,
      name,
      lat,
      lng,
      video_url: videoUrl
    });
  });

  if (hasError) {
    alert('Vui lòng điền đầy đủ các trường bắt buộc (*).');
    return;
  }

  // Update global cameras and re-render
  window.currentCameras = updatedCameras;
  MOCK_CAMERAS.splice(0, MOCK_CAMERAS.length, ...updatedCameras);

  // Re-render camera list in detail panel
  const cameraContent = document.querySelector('.td-camera__content');
  if (cameraContent) {
    cameraContent.innerHTML = updatedCameras.map(camera => `
      <div class="camera-box" data-camera-id="${camera.live_camera_id}" data-video-url="${camera.video_url || ''}">
        <div class="camera-label">${camera.name || 'Camera'}</div>
        <video class="camera-video-thumbnail" autoplay muted loop playsinline>
          <source src="${camera.video_url || ''}" type="application/x-mpegURL">
        </video>
        <button class="camera-play-btn">
          <img src="https://res.cloudinary.com/drwairjk5/image/upload/v1767609285/Variant3_e7bc0u.svg" alt="Play" />
        </button>
      </div>`).join('');

    cameraContent.querySelectorAll('.camera-box').forEach(box => {
      box.addEventListener('click', () => {
        const videoUrl = box.getAttribute('data-video-url');
        const cameraName = box.querySelector('.camera-label').textContent;
        if (videoUrl) openCameraModal(cameraName, videoUrl);
      });
    });
  }

  // Update map markers
  if (map && currentRoute) {
    const cameraLocations = updatedCameras.map(cam => ({
      lat: cam.lat, lng: cam.lng, name: cam.name, id: cam.live_camera_id, videoUrl: cam.video_url
    }));
    if (currentRoute.mapData) currentRoute.mapData.cameraLocations = cameraLocations;
    clearMarkers();
    displayMarkers(currentRoute);
  }

  closeAddCameraModal();
};
