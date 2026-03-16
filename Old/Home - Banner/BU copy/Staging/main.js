(function () {
  const imageLangGlobe = document.getElementById("imageLangGlobe");
  const vecLangToggle = document.getElementById("vecLangToggle");
  let xLinkHerf = "";
  if (imageLangGlobe) {
    xLinkHerf = imageLangGlobe.getAttribute("xlink:href");
  }
  // --------------------------------------------------------------------
  if (xLinkHerf.includes("vn.png")) {
    imageLangGlobe.setAttribute("data-lang", "vi");
    vecLangToggle.setAttribute("data-lang", "vi");
  } else if (xLinkHerf.includes("us.png")) {
    imageLangGlobe.setAttribute("data-lang", "us");
    vecLangToggle.setAttribute("data-lang", "us");
  } else if (xLinkHerf.includes("cn.png")) {
    imageLangGlobe.setAttribute("data-lang", "cn");
    vecLangToggle.setAttribute("data-lang", "cn");
  } else if (xLinkHerf.includes("jp.png")) {
    imageLangGlobe.setAttribute("data-lang", "jp");
    vecLangToggle.setAttribute("data-lang", "jp");
  }
  // --------------------------------------------------------------------
  let currentLang = vecLangToggle.getAttribute("data-lang");
  localStorage.setItem("lang", currentLang);

  const slides = document.querySelectorAll(".slide");
  const titleEl = document.getElementById("title");
  const descEl = document.getElementById("description");
  const prevBtn = document.querySelector(".nav.prev");
  const nextBtn = document.querySelector(".nav.next");
  const searchBtn = document.querySelector(".search-btn");
  const suggestionsBox = document.getElementById("suggestions");
  let dataTab = "routes";
  let domain = window.location.origin;
  let currentIndex = 0;
  let autoSlideInterval;

  // Data Thông tin tuyến đường  cao tốc, tình trạng giao thông, hình ảnh video
  const dataTuyenDuong = [
    { id: 42753, name: "Cao tốc Hồ Chí Minh - Long Thành - Dầu Giây" },
    { id: 43943, name: "Cao tốc Nội Bài - Lào Cai" },
    { id: 44090, name: "Cao tốc Đà Nẵng - Quảng Ngãi" },
    { id: 44147, name: "Cao tốc Cầu Giẽ - Ninh Bình" },
    { id: 74573, name: "Cao tốc Bến Lức - Long Thành" },
  ];

  // Data tra cứu cước phí
  let dataStation = [
    { id: 578726, name: "Trạm Long Phước", highway_id: 42753 },
    { id: 578728, name: "Trạm 319 - HLD", highway_id: 42753 },
    { id: 578730, name: "Trạm QL51", highway_id: 42753 },
    { id: 578732, name: "Trạm Dầu Giây - Phan Thiết", highway_id: 42753 },
    { id: 578734, name: "Trạm Dầu Giây", highway_id: 42753 },
    { id: 578736, name: "Trạm dừng nghỉ", highway_id: 42753 },
    { id: 580027, name: "Nút giao An Phú", highway_id: 42753 },
    { id: 580029, name: "Nút giao Vành đai II", highway_id: 42753 },
    { id: 580031, name: "Nút giao Đỗ Xuân Hợp", highway_id: 42753 },
    { id: 580033, name: "Nút giao Quốc lộ 51", highway_id: 42753 },
    { id: 580035, name: "Nút giao Dầu Giây", highway_id: 42753 },
    { id: 635929, name: "Nút giao VĐ 3 - HLD (C)", highway_id: 42753 },
    { id: 636186, name: "Nút giao VĐ 3 - HLD (O)", highway_id: 42753 },
    { id: 169480, name: "Nút giao Lập Thạch - Vĩnh Phúc", highway_id: 43943 },
    { id: 169483, name: "Nút giao Phù Ninh ", highway_id: 43943 },
    { id: 169485, name: "Nút giao Sai Nga", highway_id: 43943 },
    { id: 169487, name: "Nút giao TP.Yên Bái", highway_id: 43943 },
    { id: 169489, name: "Nút giao Mậu A", highway_id: 43943 },
    { id: 169491, name: "Nút giao Tam Đảo - Vĩnh Yên", highway_id: 43943 },
    { id: 169493, name: "Nút giao Hầm chui QL 2", highway_id: 43943 },
    { id: 169495, name: "Nút giao Bình Xuyên", highway_id: 43943 },
    { id: 169497, name: "Nút giao Văn Bàn", highway_id: 43943 },
    { id: 169499, name: "Nút giao Xuân Giao", highway_id: 43943 },
    { id: 169501, name: "Nút giao IC18", highway_id: 43943 },
    { id: 174124, name: "Trạm thu phí Km6+000", highway_id: 43943 },
    { id: 174126, name: "Trạm thu phí IC3", highway_id: 43943 },
    { id: 174128, name: "Trạm thu phí IC4", highway_id: 43943 },
    { id: 174130, name: "Trạm thu phí IC6", highway_id: 43943 },
    { id: 174134, name: "Trạm thu phí IC17", highway_id: 43943 },
    { id: 174136, name: "Trạm thu phí IC13", highway_id: 43943 },
    { id: 174138, name: "Trạm thu phí IC10", highway_id: 43943 },
    { id: 174140, name: "Trạm thu phí IC12", highway_id: 43943 },
    { id: 174142, name: "Trạm thu phí IC14", highway_id: 43943 },
    { id: 174144, name: "Trạm Thu phí IC8", highway_id: 43943 },
    { id: 174146, name: "Trạm thu phí IC7", highway_id: 43943 },
    { id: 575693, name: "Trạm dừng nghỉ Km22+900", highway_id: 43943 },
    { id: 575695, name: "Trạm dừng nghỉ Km 57+500", highway_id: 43943 },
    { id: 575697, name: "Trạm dừng nghỉ Km 117+500", highway_id: 43943 },
    { id: 575699, name: "Trạm dừng nghỉ Km 171+500", highway_id: 43943 },
    { id: 575701, name: "Trạm dừng nghỉ Km 236+900", highway_id: 43943 },
    { id: 590329, name: "Trạm thu phí IC11", highway_id: 43943 },
    { id: 635263, name: "Trạm thu phí IC9", highway_id: 43943 },
    { id: 635340, name: "Trạm thu phí IC16", highway_id: 43943 },
    { id: 635362, name: "Trạm thu phí Km237", highway_id: 43943 },
    { id: 636160, name: "Phố Lu", highway_id: 43943 },
    { id: 571397, name: "Trạm Túy Loan - Km4", highway_id: 44090 },
    { id: 571400, name: "Trạm Phong Thử - Km 13 ", highway_id: 44090 },
    { id: 571402, name: "Trạm Hà Lam - Km 41", highway_id: 44090 },
    { id: 571404, name: "Trạm Tam Kỳ - Km64", highway_id: 44090 },
    { id: 571406, name: "Trạm Chu Lai - Km 83", highway_id: 44090 },
    { id: 571408, name: "Trạm Bắc Quảng Ngãi - Km 124", highway_id: 44090 },
    { id: 571410, name: "Trạm Quảng Ngãi - Km 130", highway_id: 44090 },
    { id: 635498, name: "Trạm thu phí Dung Quất", highway_id: 44090 },
    { id: 572765, name: "Trạm thu phí Liêm Tuyền", highway_id: 44147 },
    { id: 572767, name: "Trạm thu phí Cao Bồ", highway_id: 44147 },
    { id: 572769, name: "Trạm thu phí Vực Vòng", highway_id: 44147 },
    { id: 572888, name: "Nút giao Đại Xuyên", highway_id: 44147 },
    { id: 572890, name: "Nút giao Vực Vòng", highway_id: 44147 },
    { id: 572904, name: "Nút giao Liêm Tuyền", highway_id: 44147 },
    { id: 572907, name: "Nút giao Cao Bồ", highway_id: 44147 },
    { id: 573035, name: "Trạm dừng nghỉ KM 227", highway_id: 44147 },
    { id: 629662, name: "Trạm thu phí Đại Xuyên", highway_id: 44147 },
    { id: 635996, name: "Trạm thu phí Pháp Vân", highway_id: 44147 },
    { id: 635998, name: "Trạm Thu phí Thường Tín", highway_id: 44147 },
    { id: 636000, name: "Trạm thu phí Vạn Điểm", highway_id: 44147 },
    { id: 636002, name: "Trạm thu phí Cầu Giẽ Hà Nam", highway_id: 44147 },
  ];
  var station = [
    "Trạm Long Phước",
    "Trạm 319 - HLD",
    "Trạm QL51",
    "Trạm Dầu Giây - Phan Thiết",
    "Trạm Dầu Giây",
    "Trạm dừng nghỉ",
    "Nút giao An Phú",
    "Nút giao Vành đai II",
    "Nút giao Đỗ Xuân Hợp",
    "Nút giao Quốc lộ 51",
    "Nút giao Dầu Giây",
    "Nút giao VĐ 3 - HLD (C)",
    "Nút giao VĐ 3 - HLD (O)",
    "Nút giao Lập Thạch - Vĩnh Phúc",
    "Nút giao Phù Ninh ",
    "Nút giao Sai Nga",
    "Nút giao TP.Yên Bái",
    "Nút giao Mậu A",
    "Nút giao Tam Đảo - Vĩnh Yên",
    "Nút giao Hầm chui QL 2",
    "Nút giao Bình Xuyên",
    "Nút giao Văn Bàn",
    "Nút giao Xuân Giao",
    "Nút giao IC18",
    "Trạm thu phí Km6+000",
    "Trạm thu phí IC3",
    "Trạm thu phí IC4",
    "Trạm thu phí IC6",
    "Trạm thu phí IC17",
    "Trạm thu phí IC13",
    "Trạm thu phí IC10",
    "Trạm thu phí IC12",
    "Trạm thu phí IC14",
    "Trạm Thu phí IC8",
    "Trạm thu phí IC7",
    "Trạm dừng nghỉ Km22+900",
    "Trạm dừng nghỉ Km 57+500",
    "Trạm dừng nghỉ Km 117+500",
    "Trạm dừng nghỉ Km 171+500",
    "Trạm dừng nghỉ Km 236+900",
    "Trạm thu phí IC11",
    "Trạm thu phí IC9",
    "Trạm thu phí IC16",
    "Trạm thu phí Km237",
    "Phố Lu",
    "Trạm Túy Loan - Km4",
    "Trạm Phong Thử - Km 13 ",
    "Trạm Hà Lam - Km 41",
    "Trạm Tam Kỳ - Km64",
    "Trạm Chu Lai - Km 83",
    "Trạm Bắc Quảng Ngãi - Km 124",
    "Trạm Quảng Ngãi - Km 130",
    "Trạm thu phí Dung Quất",
    "Trạm thu phí Liêm Tuyền",
    "Trạm thu phí Cao Bồ",
    "Trạm thu phí Vực Vòng",
    "Nút giao Đại Xuyên",
    "Nút giao Vực Vòng",
    "Nút giao Liêm Tuyền",
    "Nút giao Cao Bồ",
    "Trạm dừng nghỉ KM 227",
    "Trạm thu phí Đại Xuyên",
    "Trạm thu phí Pháp Vân",
    "Trạm Thu phí Thường Tín",
    "Trạm thu phí Vạn Điểm",
    "Trạm thu phí Cầu Giẽ Hà Nam",
  ];
  const infoItems = document.querySelectorAll(".vec-info-item");
  function setCookie(name, value, days = 365) {
    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${name}=${value}; path=/; max-age=${maxAge}`;
  }
  /* INIT SLIDES */
  slides.forEach((slide, index) => {
    slide.style.backgroundImage = `url(${slide.dataset.image})`;
    if (index === 0) slide.classList.add("active");
  });
  /* PAUSE ON HOVER */
  const heroSlider = document.querySelector(".hero-slider");
  heroSlider.addEventListener("mouseenter", () => {
    clearInterval(autoSlideInterval);
  });
  heroSlider.addEventListener("mouseleave", startAutoSlide);
  /* NEXT SLIDE */
  nextBtn.addEventListener("click", () => {
    clearInterval(autoSlideInterval); // stop auto to avoid jump
    currentIndex = (currentIndex + 1) % slides.length;
    updateSlide(currentIndex);
    startAutoSlide(); // restart auto slide
  });
  /* PREVIOUS SLIDE */
  prevBtn.addEventListener("click", () => {
    clearInterval(autoSlideInterval);
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateSlide(currentIndex);
    startAutoSlide();
  });
  infoItems.forEach((item, index) => {
    item.addEventListener("click", () => {
      clearInterval(autoSlideInterval);
      currentIndex = index;
      updateSlide(currentIndex);
      startAutoSlide();
    });

    item.style.cursor = "pointer";
  });
  /* INIT */
  updateSlide(currentIndex);
  startAutoSlide();

  // ---------------------------------------------------------------------------------------------

  // 1. Chọn ô input và tất cả các tab
  // ---------------------------------------------------------------
  const searchInput = document.getElementById("search");
  const suggestionBox = document.getElementById("suggestions");
  const tabs = document.querySelectorAll(".vec-tab");
  // 2. Lặp qua từng tab để gắn sự kiện click
  tabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      suggestionsBox.hidden = true;
      searchInput.value = "";
      // Bước A: Xử lý chuyển đổi class active
      const currentActive = document.querySelector(".vec-tab.active");
      if (currentActive) {
        currentActive.classList.remove("active");
      }
      this.classList.add("active");
      const searchText = this.getAttribute("data-search");
      searchInput.placeholder = searchText;
      dataTab = this.getAttribute("data-tab");
    });
  });
  searchInput.addEventListener("input", function (e) {
    // const input = document.getElementById("search").value.trim().toLowerCase();
    e.preventDefault();
    const input = e.target.value.trim().toLowerCase();

    switch (dataTab) {
      case "routes":
        routes_search(input, suggestionsBox, searchInput);
        break;
      case "costs":
        get_data_input(this.value);
        break;
      case "traffic":
        traffic_search(input, suggestionsBox, searchInput);
        break;
      case "camera":
        camera_search(input, suggestionsBox, searchInput);
        break;
      default:
        routes_search(input, suggestionsBox, searchInput);
    }
  });
  function get_data_input(value) {
    const parts = value.split(",").map((p) => p.trim());
    // 1. Nếu đã có 2 phần tử hoàn chỉnh (đã có dấu phẩy ngăn cách 2 trạm)
    // và người dùng cố gõ thêm dấu phẩy hoặc chữ ở phần thứ 3, ta chặn hiển thị gợi ý.
    if (parts.length > 2) {
      suggestionBox.style.display = "none";
      return;
    }
    const currentQuery = parts[parts.length - 1];
    if (currentQuery.length > 0) {
      const matches = station.filter((s) =>
        s.toLowerCase().includes(currentQuery.toLowerCase()),
      );

      renderSuggestions(matches);
    } else {
      suggestionBox.style.display = "none";
    }
  }
  function renderSuggestions(matches) {
    suggestionsBox.hidden = false;
    if (matches.length === 0) {
      suggestionBox.style.display = "none";
      return;
    }

    suggestionBox.innerHTML = matches
      .map(
        (
          item,
        ) => `<div class="suggestion-item" onclick="selectRoute('${item}')">
            <span class="icon-pin">📍</span>
            <span>${item}</span>
        </div>`,
      )
      .join("");

    suggestionBox.style.display = "block";
  }
  window.selectRoute = function (name) {
    let parts = searchInput.value.split(",").map((p) => p.trim());
    // Xóa phần đang nhập dở
    parts.pop();
    // Thêm tên trạm đã chọn
    parts.push(name);

    // 2. Kiểm tra nếu là trạm thứ nhất thì thêm dấu phẩy để nhập tiếp trạm 2
    // Nếu đã là trạm thứ hai thì dừng lại, không thêm dấu phẩy cuối.
    if (parts.length === 1) {
      searchInput.value = parts.join(", ") + ", ";
    } else {
      searchInput.value = parts.slice(0, 2).join(", "); // Chỉ lấy tối đa 2 trạm
    }

    suggestionBox.style.display = "none";
    searchInput.focus();
  };
  document.addEventListener("click", (e) => {
    if (!searchInput.contains(e.target)) suggestionBox.style.display = "none";
  });
  // ------------------------------------------------------------------------------
  // Tìm kiếm
  searchBtn.addEventListener("click", function () {
    const input = searchInput.value;
    // Nếu ô nhập liệu trống, bạn có thể cân nhắc việc có chạy search hay không
    switch (dataTab) {
      case "routes":
        routes_search(input, suggestionsBox, searchInput);
        break;
      case "costs":
        let arrayInput = convert_text_array(input);
        costs_search(arrayInput, suggestionsBox, searchInput);
        break;
      case "traffic":
        traffic_search(input, suggestionsBox, searchInput);
        break;
      case "camera":
        camera_search(input, suggestionsBox, searchInput);
        break;
      default:
        routes_search(input, suggestionsBox, searchInput);
    }

    // convert text to array
    const url = $(this).attr("data-url");
    // Kiểm tra url có tồn tại và không rỗng
    if (url && url.length > 0) {
      window.open(url, "_blank");
    }
  });
  function updateSlide(index) {
    slides.forEach((slide) => slide.classList.remove("active"));
    const activeSlide = slides[index];
    activeSlide.classList.add("active");
    titleEl.textContent = activeSlide.dataset.title;
    descEl.textContent = activeSlide.dataset.description;
    updateInfoIndicator(index);
  }
  async function get_data_api_not_timeout(url) {
    // Sử dụng proxy công cộng để vượt rào CORS
    const proxyUrl = "https://api.allorigins.win/get?url=";
    const apiUrl = encodeURIComponent(url);
    let data = [];
    try {
      const response = await fetch(`${proxyUrl}${apiUrl}`);
      if (!response.ok) throw new Error("Không thể kết nối qua Proxy");
      const wrapper = await response.json();
      const res = JSON.parse(wrapper.contents);
      return res;
    } catch (error) {
      console.error("Lỗi khi fetch:", error);
    }
  }
  function startAutoSlide() {
    autoSlideInterval = setInterval(() => {
      currentIndex = (currentIndex + 1) % slides.length;
      updateSlide(currentIndex);
    }, 5000);
  }
  function updateInfoIndicator(index) {
    if (!infoItems.length) return;

    infoItems.forEach((item) => item.classList.remove("active"));

    if (infoItems[index]) {
      infoItems[index].classList.add("active");
    }
  }
  function routes_search(input, suggestionsBox, searchInput) {
    let dataUrl = "/web/guest/trangchu/thongtintructuyen/thongtintuyenduong";
    let highway = "?highway-id=";
    suggestionsBox.innerHTML = ""; // Xóa gợi ý cũ
    if (input.length > 0) {
      suggestionsBox.hidden = false;
      document.getElementById("suggestions").style.display = "block";
      // Lọc dữ liệu
      const filteredData = dataTuyenDuong.filter((item) =>
        item.name.toLowerCase().includes(input),
      );
      if (filteredData.length > 0) {
        // Hiển thị gợi ý
        searchBtn.disabled = false; // Đã sửa ở đây
        filteredData.forEach((item) => {
          const div = document.createElement("div");
          div.className = "suggestion-item";
          div.style.cursor = "pointer";
          div.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M7.38338 15.6772C2.84281 9.09472 2 8.41916 2 6C2 2.68628 4.68628 0 8 0C11.3137 0 14 2.68628 14 6C14 8.41916 13.1572 9.09472 8.61662 15.6772C8.31866 16.1076 7.68131 16.1076 7.38338 15.6772ZM8 8.5C9.38072 8.5 10.5 7.38072 10.5 6C10.5 4.61928 9.38072 3.5 8 3.5C6.61928 3.5 5.5 4.61928 5.5 6C5.5 7.38072 6.61928 8.5 8 8.5Z" fill="#E31C2A"/>
            </svg>
            <span style="font-size:13px;font-weight:500;color:#000;" >${item.name}</span>
          `;
          // Xử lý khi người dùng click vào một gợi ý
          div.onclick = function () {
            searchInput.value = item.name;
            searchBtn.setAttribute(
              "data-url",
              domain + dataUrl + highway + item.id,
            );
            suggestionsBox.innerHTML = "";
            this.hidden = true;
          };
          suggestionsBox.appendChild(div);
        });
      } else {
          searchBtn.disabled = false; // Đã sửa ở đây
          searchBtn.removeAttribute("data-url");
      }
    } else {
      suggestionsBox.setAttribute("hidden", true);
      suggestionsBox.hidden = true;
    }
  }
  async function costs_single_search(input, suggestionsBox, searchInput) {
    let dataUrl = "/web/guest/trangchu/thongtintructuyen/cuocphituyenduong";
    let highway = "?highway-id=";
    let station = "&station-id=";
    suggestionsBox.innerHTML = ""; // Xóa gợi ý cũ
    if (input.length > 0) {
      suggestionsBox.hidden = false;
      // Lọc dữ liệu
      let res = await get_data_api_not_timeout(
        domain + "/o/c/stationinfos?pageSize=500",
      );
      let dataStationinfo = null;
      if (res.items) {
        dataStationinfo = get_data_costs_search(res.items);
      } else {
        dataStationinfo = dataStation;
      }
      // const filteredData = dataStation.filter((item) =>
      const filteredData = dataStationinfo.filter((item) =>
        item.name.toLowerCase().includes(input),
      );
      // Hiển thị gợi ý
      filteredData.forEach((item) => {
        const div = document.createElement("div");
        // div.textContent = item.name;
        div.className = "suggestion-item";
        div.style.cursor = "pointer";
        div.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M7.38338 15.6772C2.84281 9.09472 2 8.41916 2 6C2 2.68628 4.68628 0 8 0C11.3137 0 14 2.68628 14 6C14 8.41916 13.1572 9.09472 8.61662 15.6772C8.31866 16.1076 7.68131 16.1076 7.38338 15.6772ZM8 8.5C9.38072 8.5 10.5 7.38072 10.5 6C10.5 4.61928 9.38072 3.5 8 3.5C6.61928 3.5 5.5 4.61928 5.5 6C5.5 7.38072 6.61928 8.5 8 8.5Z" fill="#E31C2A"/>
            </svg>
            <span style="font-size:13px;font-weight:500;color:#000;" >${item.name}</span>`;
        // Xử lý khi người dùng click vào một gợi ý
        div.onclick = function () {
          searchInput.value = item.name;
          searchBtn.setAttribute(
            "data-url",
            domain + dataUrl + highway + item.highway_id + station + item.id,
          );
          suggestionsBox.innerHTML = "";
          this.hidden = true;
        };
        suggestionsBox.appendChild(div);
      });
    } else {
      suggestionsBox.setAttribute("hidden", true);
      suggestionsBox.hidden = true;
    }
  }
  async function costs_search(input, suggestionsBox, searchInput) {
    // Data tra cứu cước phí
    let dataStation = [
      { id: 578726, name: "Trạm Long Phước", highway_id: 42753 },
      { id: 578728, name: "Trạm 319 - HLD", highway_id: 42753 },
      { id: 578730, name: "Trạm QL51", highway_id: 42753 },
      { id: 578732, name: "Trạm Dầu Giây - Phan Thiết", highway_id: 42753 },
      { id: 578734, name: "Trạm Dầu Giây", highway_id: 42753 },
      { id: 578736, name: "Trạm dừng nghỉ", highway_id: 42753 },
      { id: 580027, name: "Nút giao An Phú", highway_id: 42753 },
      { id: 580029, name: "Nút giao Vành đai II", highway_id: 42753 },
      { id: 580031, name: "Nút giao Đỗ Xuân Hợp", highway_id: 42753 },
      { id: 580033, name: "Nút giao Quốc lộ 51", highway_id: 42753 },
      { id: 580035, name: "Nút giao Dầu Giây", highway_id: 42753 },
      { id: 635929, name: "Nút giao VĐ 3 - HLD (C)", highway_id: 42753 },
      { id: 636186, name: "Nút giao VĐ 3 - HLD (O)", highway_id: 42753 },
      { id: 169480, name: "Nút giao Lập Thạch - Vĩnh Phúc", highway_id: 43943 },
      { id: 169483, name: "Nút giao Phù Ninh ", highway_id: 43943 },
      { id: 169485, name: "Nút giao Sai Nga", highway_id: 43943 },
      { id: 169487, name: "Nút giao TP.Yên Bái", highway_id: 43943 },
      { id: 169489, name: "Nút giao Mậu A", highway_id: 43943 },
      { id: 169491, name: "Nút giao Tam Đảo - Vĩnh Yên", highway_id: 43943 },
      { id: 169493, name: "Nút giao Hầm chui QL 2", highway_id: 43943 },
      { id: 169495, name: "Nút giao Bình Xuyên", highway_id: 43943 },
      { id: 169497, name: "Nút giao Văn Bàn", highway_id: 43943 },
      { id: 169499, name: "Nút giao Xuân Giao", highway_id: 43943 },
      { id: 169501, name: "Nút giao IC18", highway_id: 43943 },
      { id: 174124, name: "Trạm thu phí Km6+000", highway_id: 43943 },
      { id: 174126, name: "Trạm thu phí IC3", highway_id: 43943 },
      { id: 174128, name: "Trạm thu phí IC4", highway_id: 43943 },
      { id: 174130, name: "Trạm thu phí IC6", highway_id: 43943 },
      { id: 174134, name: "Trạm thu phí IC17", highway_id: 43943 },
      { id: 174136, name: "Trạm thu phí IC13", highway_id: 43943 },
      { id: 174138, name: "Trạm thu phí IC10", highway_id: 43943 },
      { id: 174140, name: "Trạm thu phí IC12", highway_id: 43943 },
      { id: 174142, name: "Trạm thu phí IC14", highway_id: 43943 },
      { id: 174144, name: "Trạm Thu phí IC8", highway_id: 43943 },
      { id: 174146, name: "Trạm thu phí IC7", highway_id: 43943 },
      { id: 575693, name: "Trạm dừng nghỉ Km22+900", highway_id: 43943 },
      { id: 575695, name: "Trạm dừng nghỉ Km 57+500", highway_id: 43943 },
      { id: 575697, name: "Trạm dừng nghỉ Km 117+500", highway_id: 43943 },
      { id: 575699, name: "Trạm dừng nghỉ Km 171+500", highway_id: 43943 },
      { id: 575701, name: "Trạm dừng nghỉ Km 236+900", highway_id: 43943 },
      { id: 590329, name: "Trạm thu phí IC11", highway_id: 43943 },
      { id: 635263, name: "Trạm thu phí IC9", highway_id: 43943 },
      { id: 635340, name: "Trạm thu phí IC16", highway_id: 43943 },
      { id: 635362, name: "Trạm thu phí Km237", highway_id: 43943 },
      { id: 636160, name: "Phố Lu", highway_id: 43943 },
      { id: 571397, name: "Trạm Túy Loan - Km4", highway_id: 44090 },
      { id: 571400, name: "Trạm Phong Thử - Km 13 ", highway_id: 44090 },
      { id: 571402, name: "Trạm Hà Lam - Km 41", highway_id: 44090 },
      { id: 571404, name: "Trạm Tam Kỳ - Km64", highway_id: 44090 },
      { id: 571406, name: "Trạm Chu Lai - Km 83", highway_id: 44090 },
      { id: 571408, name: "Trạm Bắc Quảng Ngãi - Km 124", highway_id: 44090 },
      { id: 571410, name: "Trạm Quảng Ngãi - Km 130", highway_id: 44090 },
      { id: 635498, name: "Trạm thu phí Dung Quất", highway_id: 44090 },
      { id: 572765, name: "Trạm thu phí Liêm Tuyền", highway_id: 44147 },
      { id: 572767, name: "Trạm thu phí Cao Bồ", highway_id: 44147 },
      { id: 572769, name: "Trạm thu phí Vực Vòng", highway_id: 44147 },
      { id: 572888, name: "Nút giao Đại Xuyên", highway_id: 44147 },
      { id: 572890, name: "Nút giao Vực Vòng", highway_id: 44147 },
      { id: 572904, name: "Nút giao Liêm Tuyền", highway_id: 44147 },
      { id: 572907, name: "Nút giao Cao Bồ", highway_id: 44147 },
      { id: 573035, name: "Trạm dừng nghỉ KM 227", highway_id: 44147 },
      { id: 629662, name: "Trạm thu phí Đại Xuyên", highway_id: 44147 },
      { id: 635996, name: "Trạm thu phí Pháp Vân", highway_id: 44147 },
      { id: 635998, name: "Trạm Thu phí Thường Tín", highway_id: 44147 },
      { id: 636000, name: "Trạm thu phí Vạn Điểm", highway_id: 44147 },
      { id: 636002, name: "Trạm thu phí Cầu Giẽ Hà Nam", highway_id: 44147 },
    ];
    suggestionsBox.innerHTML = ""; // Xóa gợi ý cũ
    if (input.length > 0) {
      suggestionsBox.hidden = false;
      // Lọc dữ liệu
      // let res = await get_data_api_not_timeout(domain + "/o/c/stationinfos?pageSize=500");
      // let dataStationinfo = null;
      // if (res.items || dataStation) {
      //   dataStationinfo = get_data_costs_search(res.items);
      // } else {
      //   dataStationinfo = dataStation;
      // }
      let dataStationinfo = dataStation;
      let data_url = get_data_url(dataStationinfo, input);
      searchBtn.setAttribute("data-url", data_url);

      const filteredData = dataStationinfo.filter((item) =>
        item.name.toLowerCase().includes(dataStationinfo, input),
      );

      // Hiển thị gợi ý
      filteredData.forEach((item) => {
        const div = document.createElement("div");
        div.className = "suggestion-item";
        div.style.cursor = "pointer";
        div.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M7.38338 15.6772C2.84281 9.09472 2 8.41916 2 6C2 2.68628 4.68628 0 8 0C11.3137 0 14 2.68628 14 6C14 8.41916 13.1572 9.09472 8.61662 15.6772C8.31866 16.1076 7.68131 16.1076 7.38338 15.6772ZM8 8.5C9.38072 8.5 10.5 7.38072 10.5 6C10.5 4.61928 9.38072 3.5 8 3.5C6.61928 3.5 5.5 4.61928 5.5 6C5.5 7.38072 6.61928 8.5 8 8.5Z" fill="#E31C2A"/>
            </svg>          
            <span style="font-size:13px;font-weight:500;color:#000;" >${item.name}</span>
          `;
        // Xử lý khi người dùng click vào một gợi ý
        div.onclick = function () {
          searchInput.value = item.name;
          searchBtn.setAttribute("data-url", data_url);
          suggestionsBox.innerHTML = "";
          this.hidden = true;
        };
        suggestionsBox.appendChild(div);
      });
    } else {
      suggestionsBox.setAttribute("hidden", true);
      suggestionsBox.hidden = true;
    }
  }
  function traffic_search(input, suggestionsBox, searchInput) {
    let dataUrl = "/web/guest/trangchu/thongtintructuyen/giaothongtrentuyen";
    let highway = "?highway-id=";
    suggestionsBox.innerHTML = ""; // Xóa gợi ý cũ
    if (input.length > 0) {
      suggestionsBox.hidden = false;
      // Lọc dữ liệu
      const filteredData = dataTuyenDuong.filter((item) =>
        item.name.toLowerCase().includes(input),
      );
      // Hiển thị gợi ý
      filteredData.forEach((item) => {
        const div = document.createElement("div");
        // div.textContent = item.name;
        div.className = "suggestion-item";
        div.style.cursor = "pointer";
        div.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M7.38338 15.6772C2.84281 9.09472 2 8.41916 2 6C2 2.68628 4.68628 0 8 0C11.3137 0 14 2.68628 14 6C14 8.41916 13.1572 9.09472 8.61662 15.6772C8.31866 16.1076 7.68131 16.1076 7.38338 15.6772ZM8 8.5C9.38072 8.5 10.5 7.38072 10.5 6C10.5 4.61928 9.38072 3.5 8 3.5C6.61928 3.5 5.5 4.61928 5.5 6C5.5 7.38072 6.61928 8.5 8 8.5Z" fill="#E31C2A"/>
            </svg>
            <span style="font-size:13px;font-weight:500;color:#000;" >${item.name}</span>
          `;
        // Xử lý khi người dùng click vào một gợi ý
        div.onclick = function () {
          searchInput.value = item.name;
          // searchBtn.setAttribute('data-url', domain + item.url);
          searchBtn.setAttribute(
            "data-url",
            domain + dataUrl + highway + item.id,
          );
          suggestionsBox.innerHTML = "";
          this.hidden = true;
        };
        suggestionsBox.appendChild(div);
      });
    } else {
      suggestionsBox.setAttribute("hidden", true);
      suggestionsBox.hidden = true;
    }
  }
  function camera_search(input, suggestionsBox, searchInput) {
    let dataUrl = "/web/guest/trangchu/thongtintructuyen/hinhanhvideotructuyen";
    let highway = "?highway-id=";
    suggestionsBox.innerHTML = ""; // Xóa gợi ý cũ
    if (input.length > 0) {
      suggestionsBox.hidden = false;
      // Lọc dữ liệu
      const filteredData = dataTuyenDuong.filter((item) =>
        item.name.toLowerCase().includes(input),
      );
      // Hiển thị gợi ý
      filteredData.forEach((item) => {
        const div = document.createElement("div");
        // div.textContent = item.name;
        div.className = "suggestion-item";
        div.style.cursor = "pointer";
        div.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M7.38338 15.6772C2.84281 9.09472 2 8.41916 2 6C2 2.68628 4.68628 0 8 0C11.3137 0 14 2.68628 14 6C14 8.41916 13.1572 9.09472 8.61662 15.6772C8.31866 16.1076 7.68131 16.1076 7.38338 15.6772ZM8 8.5C9.38072 8.5 10.5 7.38072 10.5 6C10.5 4.61928 9.38072 3.5 8 3.5C6.61928 3.5 5.5 4.61928 5.5 6C5.5 7.38072 6.61928 8.5 8 8.5Z" fill="#E31C2A"/>
            </svg>
            <span style="font-size:13px;font-weight:500;color:#000;" >${item.name}</span>
          `;
        // Xử lý khi người dùng click vào một gợi ý
        div.onclick = function () {
          searchInput.value = item.name;
          searchBtn.setAttribute(
            "data-url",
            domain + dataUrl + highway + item.id,
          );
          suggestionsBox.innerHTML = "";
          this.hidden = true;
        };
        suggestionsBox.appendChild(div);
      });
    } else {
      suggestionsBox.setAttribute("hidden", true);
      suggestionsBox.hidden = true;
    }
  }
  function get_data_costs_search(params) {
    let data = [];
    params.forEach((item) => {
      data.push({
        id: item.id,
        name: item.name,
        highway_id: item.r_stationInfoAndHighwayFK_c_highwayId,
      });
    });
    return data;
  }
  function convert_text_array(str) {
    // let string = "Trạm Long Phương, Trạm 319 - HLD";
    let array = str.split(", ");
    return array;
  }
  function get_data_url(data, input) {
    let dataUrl =
      "/web/guest/trangchu/thongtintructuyen/cuocphituyenduong?highway-id=";
    let station_from = "&station-from-id=";
    let station_to = "&station-to-id=";
    let id = "";
    let highway_id = null;
    let station_from_id = "";
    let station_to_id = "";
    let url = "";
    let dem = 0;
    if (!Array.isArray(input) || !Array.isArray(data)) {
      return;
    }
    input.forEach((value) => {
      data.forEach((v) => {
        if (value.toLowerCase().trim() === v.name.toLowerCase().trim()) {
          highway_id = v.highway_id;
          if (dem == 0) {
            station_from_id = v.id;
          } else {
            station_to_id = v.id;
          }
          dem += 1;
        }
      });
    });
    url =
      dataUrl +
      highway_id +
      station_from +
      station_from_id +
      station_to +
      station_to_id;
    return url;
  }
  // ---------------------------------------------------------------------------
})();
