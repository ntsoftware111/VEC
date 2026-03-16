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
const API_TRAFFICSAFETY_URL = `${API_BASE_URL}/o/c/trafficsafety/`;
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
// MOCK DATA FOR INCIDENTS
// ============================================================
const MOCK_INCIDENTS = [
  {
    trafficSafetyId: 1,
    highwayId: 42753,
    title: "Tai nạn giao thông nghiêm trọng",
    shortContent: "Xe tải lật trên cao tốc Tp.HCM - Long Thành - Dầu Giây, làm ùn tắc giao thông kéo dài",
    imgUrl: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800&h=600&fit=crop",
    imgUrls: [
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=800&h=600&fit=crop"
    ],
    videoUrls: [],
    date: "2025-01-09",
    lat: 10.7350,
    lng: 106.7250
  },
  {
    trafficSafetyId: 2,
    highwayId: 42753,
    title: "Va chạm liên hoàn",
    shortContent: "5 xe ô tô va chạm liên hoàn tại km 15, làm tắc đường 2 giờ đồng hồ",
    imgUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop",
    imgUrls: [
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=800&h=600&fit=crop"
    ],
    videoUrls: ["https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"],
    date: "2025-01-09",
    lat: 10.7420,
    lng: 106.7325
  },
  {
    trafficSafetyId: 3,
    highwayId: 43943,
    title: "Cháy xe khách",
    shortContent: "Xe khách 45 chỗ bốc cháy ngùn ngụt, hành khách thoát nạn kịp thời",
    imgUrl: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=800&h=600&fit=crop",
    imgUrls: [
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=800&h=600&fit=crop"
    ],
    videoUrls: ["https://test-streams.mux.dev/tos_ismc/main.m3u8"],
    date: "2025-01-08",
    lat: 10.7490,
    lng: 106.7400
  },
  {
    trafficSafetyId: 4,
    highwayId: 43943,
    title: "Xe container mất lái",
    shortContent: "Xe container mất lái đâm vào dải phân cách, giao thông bị ách tắc",
    imgUrl: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=800&h=600&fit=crop",
    imgUrls: [
      "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=800&h=600&fit=crop"
    ],
    videoUrls: [],
    date: "2025-01-08",
    lat: 10.7560,
    lng: 106.7475
  },
  {
    trafficSafetyId: 5,
    highwayId: 44090,
    title: "Đường trơn trượt sau mưa",
    shortContent: "Nhiều phương tiện trượt bánh, xảy ra va chạm nhẹ",
    imgUrl: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&h=600&fit=crop",
    imgUrls: [
      "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800&h=600&fit=crop"
    ],
    videoUrls: [],
    date: "2025-01-07",
    lat: 10.7630,
    lng: 106.7550
  },
  {
    trafficSafetyId: 6,
    highwayId: 44147,
    title: "Sửa chữa mặt đường khẩn cấp",
    shortContent: "Phát hiện ổ gà lớn, đang tiến hành sửa chữa khẩn cấp",
    imgUrl: "https://images.unsplash.com/photo-1581092162384-8987c1d64718?w=800&h=600&fit=crop",
    imgUrls: [
      "https://images.unsplash.com/photo-1581092162384-8987c1d64718?w=800&h=600&fit=crop"
    ],
    videoUrls: [],
    date: "2025-01-07",
    lat: 10.7280,
    lng: 106.7175
  }
];

// ============================================================
// TRAFFIC SAFETY - Display in detail panel
// ============================================================
let currentHighwayId = null;

async function fetchTrafficSafety(highwayId) {
  try {
    const response = await fetch(API_TRAFFICSAFETY_URL, {
      method: "GET",
      headers: API_HEADERS,
    });
    
    if (!response.ok) {
      console.log("API failed, using mock data");
      if (highwayId) {
        return MOCK_INCIDENTS.filter(incident => incident.highwayId === highwayId);
      }
      return MOCK_INCIDENTS;
    }
    
    const data = await response.json();
    let incidents = data.items || [];
    
    if (highwayId) {
      incidents = incidents.filter(incident => incident.highwayId === highwayId);
    }
    
    if (incidents.length === 0) {
      if (highwayId) {
        return MOCK_INCIDENTS.filter(incident => incident.highwayId === highwayId);
      }
      return MOCK_INCIDENTS;
    }
    
    return incidents;
  } catch (error) {
    console.error("Error fetching traffic safety, using mock data:", error);
    if (highwayId) {
      return MOCK_INCIDENTS.filter(incident => incident.highwayId === highwayId);
    }
    return MOCK_INCIDENTS;
  }
}

async function renderIncidents(highwayId) {
  try {
    const incidents = await fetchTrafficSafety(highwayId);

    const listEl = document.getElementById("incidentList");
    listEl.innerHTML = "";

    if (!incidents || incidents.length === 0) {
      listEl.innerHTML = "<p>Không có sự cố nào</p>";
      return;
    }

    incidents.forEach((incident, index) => {
      const item = document.createElement("div");
      item.className = "incident-item";
      item.textContent = incident.title || `Incident ${index + 1}`;

      item.addEventListener("click", () => {
        displayIncidentDetail(incident);
      });

      listEl.appendChild(item);
    });

    // ✅ AUTO render incident đầu tiên
    displayIncidentDetail(incidents[0]);

  } catch (err) {
    console.error("Render incidents error:", err);
  }
}

function displayIncidentDetail(incident) {
  const detailEl = document.getElementById("td-detail");
  if (!detailEl || !incident) return;

  // ===== MEDIA DATA =====
  const images = incident.images || [];
  const videos = incident.videos || [];

  let mainMediaHtml = "";
  let thumbsHtml = "";

  if (images.length > 0) {
    mainMediaHtml = `
      <img id="mainMedia"
           src="${images[0]}"
           class="w-full h-auto rounded"
           alt="incident image">
    `;

    thumbsHtml = images
      .map(
        (img) => `
        <img src="${img}"
             class="thumb-img"
             onclick="changeMainMedia('${img}', 'image')">
      `
      )
      .join("");
  } else if (videos.length > 0) {
    mainMediaHtml = `
      <video id="mainMedia"
             src="${videos[0]}"
             controls
             class="w-full rounded"></video>
    `;
  }

  const mediaGridHtml = `
    <div class="media-wrapper">
      <div class="main-media mb-3">
        ${mainMediaHtml}
      </div>

      ${thumbsHtml
        ? `<div class="media-thumbs flex gap-2">${thumbsHtml}</div>`
        : ""}
    </div>
  `;

  // ===== DETAIL HTML =====
  detailEl.innerHTML = `
    <div class="incident-detail-view">

      <!-- TEXT CONTENT -->
      <div class="incident-info mb-4">
        <h3 class="text-lg font-semibold mb-2">
          ${incident.title || "Sự cố giao thông"}
        </h3>

        <div class="text-sm text-gray-500 mb-2">
          ${incident.date || ""}
        </div>

        <p class="text-sm leading-relaxed">
          ${incident.shortContent || incident.description || ""}
        </p>
      </div>

      <!-- MEDIA CONTENT -->
      ${mediaGridHtml}

    </div>
  `;
}

function changeMainMedia(src, type) {
  const container = document.querySelector(".main-media");
  if (!container) return;

  if (type === "image") {
    container.innerHTML = `
      <img src="${src}" class="w-full h-auto rounded">
    `;
  } else {
    container.innerHTML = `
      <video src="${src}" controls class="w-full rounded"></video>
    `;
  }
}

// Back to route detail
window.backToRouteDetail = function() {
  if (currentRoute) {
    renderDetail(currentRoute);
  }
}

// Handle map marker click
window.openIncidentFromMap = function(incidentTitle, incidentContent, incidentImg) {
  const incident = window.currentIncidents?.find(inc => inc.title === incidentTitle) || {
    title: incidentTitle,
    shortContent: incidentContent,
    imgUrl: incidentImg,
    imgUrls: [incidentImg],
    videoUrls: [],
    date: new Date().toISOString().split('T')[0]
  };
  
  displayIncidentDetail(incident);
  
  const detailPanel = document.querySelector('.td-detail');
  if (detailPanel && window.innerWidth <= 1024) {
    detailPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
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
        incidentLocations: [],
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
async function fetchLiveCameras() {
  console.warn("fetchLiveCameras(): using mock data");

  return [
    {
      id: 1,
      name: "Camera 1",
      lat: 10.7769,
      lng: 106.7009,
      streamUrl: ""
    }
  ];
}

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
        
        const incidents = await fetchTrafficSafety(route.id);
        const incidentLocations = incidents
          .filter(inc => inc.lat && inc.lng)
          .map(inc => ({
            lat: parseFloat(inc.lat),
            lng: parseFloat(inc.lng),
            title: inc.title,
            id: inc.trafficSafetyId,
            shortContent: inc.shortContent,
            imgUrl: inc.imgUrl
          }));
        ROUTE_DATA[index].mapData.incidentLocations = incidentLocations;
        
        const cameras = await fetchLiveCameras(route.id);
        const cameraLocations = cameras.map(cam => ({
          lat: cam.lat,
          lng: cam.lng,
          name: cam.name,
          id: cam.live_camera_id,
          videoUrl: cam.video_url
        }));
        ROUTE_DATA[index].mapData.cameraLocations = cameraLocations;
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
  //Hiển thị màu của tuyến đường - có thể tùy chỉnh strokeColor, strokeWeight, strokeOpacity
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
    incidentLocations,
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

  // ===== INCIDENTS =====
  if (incidentLocations?.length) {
    incidentLocations.forEach((incident) => {
      const marker = new google.maps.Marker({
        position: { lat: incident.lat, lng: incident.lng },
        map: map,
        title: incident.title,
        visible: showIncidents,
        icon: {
          url: "https://res.cloudinary.com/drwairjk5/image/upload/v1767917182/Group_1000002475_yrkql5.svg",
          scaledSize: new google.maps.Size(40, 40),
        },
        zIndex: 1000,
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="min-width:200px">
            <strong>⚠️ ${incident.title}</strong><br/>
            <small style="color:#666">${incident.shortContent || ''}</small><br/>
            ${
              incident.imgUrl
                ? `<button onclick="openIncidentFromMap('${incident.title}', '${incident.shortContent || ''}', '${incident.imgUrl}')"
                    style="margin-top:8px;padding:6px 12px;background:#dc2626;color:white;border:none;border-radius:4px;cursor:pointer">
                    Xem chi tiết
                  </button>`
                : ''
            }
          </div>
        `,
      });

      marker.addListener("click", () => {
        closeAllInfoWindows();
        infoWindow.open(map, marker);
      });

      markers.push({ marker, infoWindow, type: "incident" });
    });
  }

  // ===== CAMERAS =====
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
        zIndex: 999,
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="min-width:160px">
            <strong>🔹 ${camera.name}</strong><br/>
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
  
  if (incidentLocations?.length && showIncidents) {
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
    renderIncidents(data.id);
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
    checked: true,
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