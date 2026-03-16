<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script src="https://cdn.tailwindcss.com"></script>
    <title>Thông tin giao thông</title>
  </head>
  <body>
    <div class="fragment_94">
      <div class="td-tab vec-fade-in">
        <!-- Header -->
        <div class="td-header">
          <div class="td-heading vec-fade-in vec-delay-500">
            <h2>Hình ảnh video trực tuyến</h2>
          </div>
          <div class="td-heading__filters vec-fade-in vec-delay-500">

            <select id="routeSelect" aria-placeholder="Tuyến đường" style="width: 260px">
              <option value="">Tất cả tuyến đường</option>
            </select>

            <input type="date" id="dateFilter" placeholder="Thời gian" value="2025-12-31" />
          </div>
        </div>

        <div class="td-route__wrapper vec-fade-in vec-delay-500">
            <button id="prevBtn" class="nav-btn prev hidden">
                <svg width="16" height="9" viewBox="0 0 16 9" fill="none" xmlns="http://www.w3.org/2000/svg" style="transform: rotate(180deg);">
                    <path d="M11.004 2.74219V1.125C11.004 0.386719 11.918 0 12.4454 0.527344L15.4688 3.58594C15.8204 3.90234 15.8204 4.42969 15.4688 4.74609L12.4454 7.80469C11.918 8.33203 11.004 7.94531 11.004 7.20703V5.55469H0.421925C0.175831 5.55469 4.95911e-05 5.37891 4.95911e-05 5.13281V3.16406C4.95911e-05 2.95312 0.175831 2.74219 0.421925 2.74219H11.004Z" fill="#1E1E1E"/>
                </svg>
            </button>
          <div class="td-route__list" id="routeList">
            <div class="p-4 text-gray-500">Đang tải dữ liệu...</div>
          </div>
            <button id="nextBtn" class="nav-btn next">
                <svg width="16" height="9" viewBox="0 0 16 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M11.004 2.74219V1.125C11.004 0.386719 11.918 0 12.4454 0.527344L15.4688 3.58594C15.8204 3.90234 15.8204 4.42969 15.4688 4.74609L12.4454 7.80469C11.918 8.33203 11.004 7.94531 11.004 7.20703V5.55469H0.421925C0.175831 5.55469 4.95911e-05 5.37891 4.95911e-05 5.13281V3.16406C4.95911e-05 2.95312 0.175831 2.74219 0.421925 2.74219H11.004Z" fill="#1E1E1E"/>
                </svg>
            </button>
        </div>

        <div class="td-content__table vec-fade-in">
          <!-- Map -->
          <div class="td-map relative min-h-[400px] h-full">
            <div id="settingsPanel" class="settings-panel absolute top-4 right-4 w-[231px] bg-white rounded-2xl shadow-xl overflow-hidden z-50 p-[16px]">
              <!-- Header -->
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M11 14C12.6569 14 14 12.6569 14 11C14 9.34315 12.6569 8 11 8C9.34315 8 8 9.34315 8 11C8 12.6569 9.34315 14 11 14Z" stroke="#1E1E1E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    <path
                      d="M17.7273 13.7273C17.6063 14.0015 17.5702 14.3056 17.6236 14.6005C17.6771 14.8954 17.8177 15.1676 18.0273 15.3818L18.0818 15.4364C18.2509 15.6052 18.385 15.8057 18.4765 16.0265C18.568 16.2472 18.6151 16.4838 18.6151 16.7227C18.6151 16.9617 18.568 17.1983 18.4765 17.419C18.385 17.6397 18.2509 17.8402 18.0818 18.0091C17.913 18.1781 17.7124 18.3122 17.4917 18.4037C17.271 18.4952 17.0344 18.5423 16.7955 18.5423C16.5565 18.5423 16.3199 18.4952 16.0992 18.4037C15.8785 18.3122 15.678 18.1781 15.5091 18.0091L15.4545 17.9545C15.2403 17.745 14.9682 17.6044 14.6733 17.5509C14.3784 17.4974 14.0742 17.5335 13.8 17.6545C13.5311 17.7698 13.3018 17.9611 13.1403 18.205C12.9788 18.4489 12.8921 18.7347 12.8909 19.0273V19.1818C12.8909 19.664 12.6994 20.1265 12.3584 20.4675C12.0174 20.8084 11.5549 21 11.0727 21C10.5905 21 10.1281 20.8084 9.78708 20.4675C9.4461 20.1265 9.25455 19.664 9.25455 19.1818V19.1C9.24751 18.7991 9.15011 18.5073 8.97501 18.2625C8.79991 18.0176 8.55521 17.8312 8.27273 17.7273C7.99853 17.6063 7.69437 17.5702 7.39947 17.6236C7.10456 17.6771 6.83244 17.8177 6.61818 18.0273L6.56364 18.0818C6.39478 18.2509 6.19425 18.385 5.97353 18.4765C5.7528 18.568 5.51621 18.6151 5.27727 18.6151C5.03834 18.6151 4.80174 18.568 4.58102 18.4765C4.36029 18.385 4.15977 18.2509 3.99091 18.0818C3.82186 17.913 3.68775 17.7124 3.59626 17.4917C3.50476 17.271 3.45766 17.0344 3.45766 16.7955C3.45766 16.5565 3.50476 16.3199 3.59626 16.0992C3.68775 15.8785 3.82186 15.678 3.99091 15.5091L4.04545 15.4545C4.25503 15.2403 4.39562 14.9682 4.4491 14.6733C4.50257 14.3784 4.46647 14.0742 4.34545 13.8C4.23022 13.5311 4.03887 13.3018 3.79497 13.1403C3.55107 12.9788 3.26526 12.8921 2.97273 12.8909H2.81818C2.33597 12.8909 1.87351 12.6994 1.53253 12.3584C1.19156 12.0174 1 11.5549 1 11.0727C1 10.5905 1.19156 10.1281 1.53253 9.78708C1.87351 9.4461 2.33597 9.25455 2.81818 9.25455H2.9C3.2009 9.24751 3.49273 9.15011 3.73754 8.97501C3.98236 8.79991 4.16883 8.55521 4.27273 8.27273C4.39374 7.99853 4.42984 7.69437 4.37637 7.39947C4.3229 7.10456 4.18231 6.83244 3.97273 6.61818L3.91818 6.56364C3.74913 6.39478 3.61503 6.19425 3.52353 5.97353C3.43203 5.7528 3.38493 5.51621 3.38493 5.27727C3.38493 5.03834 3.43203 4.80174 3.52353 4.58102C3.61503 4.36029 3.74913 4.15977 3.91818 3.99091C4.08704 3.82186 4.28757 3.68775 4.50829 3.59626C4.72901 3.50476 4.96561 3.45766 5.20455 3.45766C5.44348 3.45766 5.68008 3.50476 5.9008 3.59626C6.12152 3.68775 6.32205 3.82186 6.49091 3.99091L6.54545 4.04545C6.75971 4.25503 7.03183 4.39562 7.32674 4.4491C7.62164 4.50257 7.9258 4.46647 8.2 4.34545H8.27273C8.54161 4.23022 8.77093 4.03887 8.93245 3.79497C9.09397 3.55107 9.18065 3.26526 9.18182 2.97273V2.81818C9.18182 2.33597 9.37338 1.87351 9.71435 1.53253C10.0553 1.19156 10.5178 1 11 1C11.4822 1 11.9447 1.19156 12.2856 1.53253C12.6266 1.87351 12.8182 2.33597 12.8182 2.81818V2.9C12.8193 3.19253 12.906 3.47834 13.0676 3.72224C13.2291 3.96614 13.4584 4.15749 13.7273 4.27273C14.0015 4.39374 14.3056 4.42984 14.6005 4.37637C14.8954 4.3229 15.1676 4.18231 15.3818 3.97273L15.4364 3.91818C15.6052 3.74913 15.8057 3.61503 16.0265 3.52353C16.2472 3.43203 16.4838 3.38493 16.7227 3.38493C16.9617 3.38493 17.1983 3.43203 17.419 3.52353C17.6397 3.61503 17.8402 3.74913 18.0091 3.91818C18.1781 4.08704 18.3122 4.28757 18.4037 4.50829C18.4952 4.72901 18.5423 4.96561 18.5423 5.20455C18.5423 5.44348 18.4952 5.68008 18.4037 5.9008C18.3122 6.12152 18.1781 6.32205 18.0091 6.49091L17.9545 6.54545C17.745 6.75971 17.6044 7.03183 17.5509 7.32674C17.4974 7.62164 17.5335 7.9258 17.6545 8.2V8.27273C17.7698 8.54161 17.9611 8.77093 18.205 8.93245C18.4489 9.09397 18.7347 9.18065 19.0273 9.18182H19.1818C19.664 9.18182 20.1265 9.37338 20.4675 9.71435C20.8084 10.0553 21 10.5178 21 11C21 11.4822 20.8084 11.9447 20.4675 12.2856C20.1265 12.6266 19.664 12.8182 19.1818 12.8182H19.1C18.8075 12.8193 18.5217 12.906 18.2778 13.0676C18.0339 13.2291 17.8425 13.4584 17.7273 13.7273Z"
                      stroke="#1E1E1E"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  <h2 class="text-lg font-semibold text-gray-800">Tùy chỉnh</h2>
                </div>
                <button id="closeBtn" class="w-8 h-8 flex items-center justify-center hover:rounded-lg transition-colors">
                  <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </button>
              </div>

              <!-- Content -->
              <div class="mt-2 mb-2">
                <!-- Map Layers Section -->
                <div class="mb-[27.5px]">
                  <h3 class="text-sm mb-2">Lớp bản đồ</h3>
                  <div class="flex gap-3">
                    <!-- Street Map -->
                    <div class="map-layer-card active rounded-xl text-center" data-layer="street">
                      <div class="w-full h-16 rounded-lg mb-1 overflow-hidden border-2">
                        <img
                          style="height: 60px; width: 60px"
                          src="https://www.google.com/maps/vt/pb=!1m5!1m4!1i10!2i1624!3i901!4i128!2m2!1e0!3i761999999!3m7!2svi!3s!5e1105!12m1!1e47!12m1!1e3!4e0!5m1!1e0!23i1368782!23i1368785!23i4861626!23i10211310!23i1381938!23i4897086!23i47054629!23i72798886!23i47029525!23i72272233!23i72272234!23i72272236!23i10212117!23i72458815!23i10211069!23i94243289!23i94255677!23i72860224!23i10211515!23i94260020!23i94275710!23i72549439"
                        />
                      </div>
                      <span class="text-xs">Phố</span>
                    </div>

                    <!-- Satellite Map -->
                    <div class="map-layer-card rounded-xl text-center" data-layer="satellite">
                      <div class="w-full h-16 rounded-lg mb-1 overflow-hidden border-2">
                        <img
                          src="https://www.google.com/maps/vt/pb=!1m5!1m4!1i10!2i1624!3i901!4i128!2m2!1e1!3i1004!3m9!2svi!3s!5e1105!12m1!1e4!12m1!1e47!12m1!1e3!4e0!5m1!1e0!23i1368782!23i1368785!23i4861626!23i10211310!23i1381938!23i4897086!23i47054629!23i72798886!23i47029525!23i72272233!23i72272234!23i72272236!23i10212117!23i72458815!23i10211069!23i94243289!23i94255677!23i72860224!23i10211515!23i94260020!23i94275710!23i72549439"
                        />
                      </div>
                      <span class="text-xs">Vệ tinh</span>
                    </div>
                  </div>
                </div>

                <!-- Display Options Section -->
                <div>
                  <h3 class="text-sm mb-2">Hiển thị</h3>
                  <div id="optionsContainer" class="">
                  </div>
                </div>
              </div>
            </div>

            <!-- Toggle Button -->
            <button id="openBtn" class="hidden absolute top-4 right-4 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors z-50">
              <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                ></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
            </button>
            <div id="google-map"></div>
          </div>

          <!-- Detail -->
          <div class="td-detail vec-fade-in-right vec-mobile:fade-in-up vec-delay-500">
            <img class="td-detail__img" src="https://placehold.co/400x165" />

            <h3></h3>
            <p class="td-detail__location"></p>

            <div class="td-detail__divider"></div>
            <div class="flex justify-between items-center">
              <p class="text-sm font-medium font-semibold px-2">Camera trực tuyến</p>
              <button id="addCameraBtn" onclick="openAddCameraModal()" title="Thêm camera" style="width:26px;height:26px;border-radius:6px;background:#0090CF;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;margin-right:8px;flex-shrink:0;">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M7 1V13M1 7H13" stroke="white" stroke-width="2" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
            <div class="td-detail__divider"></div>
            <div class="td-camera__content overflow-y-auto max-h-[400px]"></div>
          </div>
        </div>
      </div>
    </div>
    <!-- News Detail Modal -->
    <div id="newsModal" class="hidden fixed inset-0 z-100 overflow-y-auto">
      <div class="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onclick="closeNewsModal()"></div>
      <div class="flex min-h-full items-center justify-center p-4">
        <div class="relative bg-white rounded-2xl shadow-2xl max-w-[1278px] w-full max-h-[90vh] overflow-hidden">
          <div class="overflow-y-auto max-h-[90vh]" id="newsModalContent" style="padding: 25px 20px">
          </div>
        </div>
      </div>
    </div>
    <!-- Add Camera Modal -->
    <div id="addCameraModal" class="hidden fixed inset-0 z-[200] overflow-y-auto">
      <div class="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onclick="closeAddCameraModal()"></div>
      <div class="flex min-h-full items-center justify-center p-4">
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden" style="z-index:201;">
          <!-- Modal Header -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:18px 20px 14px 20px;border-bottom:1px solid #e4e4e4;">
            <div style="display:flex;align-items:center;gap:10px;">
              <div style="width:32px;height:32px;background:#e8f6fd;border-radius:8px;display:flex;align-items:center;justify-content:center;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0090CF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                </svg>
              </div>
              <h2 style="margin:0;font-size:16px;font-weight:700;color:#1e1e1e;">Thêm Camera Trực Tuyến</h2>
            </div>
            <button onclick="closeAddCameraModal()" style="width:30px;height:30px;border:none;background:#f5f5f5;border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <!-- Modal Body -->
          <div style="padding:20px;max-height:70vh;overflow-y:auto;" id="addCameraModalBody">
            <!-- Existing cameras will be shown here by JS -->
          </div>
          <!-- Modal Footer -->
          <div style="padding:14px 20px;border-top:1px solid #e4e4e4;display:flex;justify-content:flex-end;gap:10px;background:#fafafa;">
            <button onclick="closeAddCameraModal()" style="padding:8px 18px;border:1px solid #e4e4e4;border-radius:8px;background:#fff;cursor:pointer;font-size:14px;color:#666;">Hủy</button>
            <button onclick="saveAddedCameras()" style="padding:8px 18px;border:none;border-radius:8px;background:#0090CF;color:#fff;cursor:pointer;font-size:14px;font-weight:600;">Lưu Camera</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Liferay Fragment Configuration: Camera Video URLs -->
    <!-- Các thẻ này được ẩn, dùng để truyền giá trị video_url vào Fragment Configuration -->
    <div style="display:none" aria-hidden="true">
      <span id="frag-cam-url-1"
            data-lfr-editable-id="cam_video_url_1"
            data-lfr-editable-type="text"
      >https://res.cloudinary.com/dvaoj8ssp/video/upload/v1770092554/602445_Cities_City_3840x2160_dzefxw.mp4</span>

      <span id="frag-cam-url-2"
            data-lfr-editable-id="cam_video_url_2"
            data-lfr-editable-type="text"
      >https://res.cloudinary.com/dvaoj8ssp/video/upload/v1770092554/602445_Cities_City_3840x2160_dzefxw.mp4</span>

      <span id="frag-cam-url-3"
            data-lfr-editable-id="cam_video_url_3"
            data-lfr-editable-type="text"
      >https://res.cloudinary.com/dvaoj8ssp/video/upload/v1770092554/602445_Cities_City_3840x2160_dzefxw.mp4</span>

      <span id="frag-cam-url-4"
            data-lfr-editable-id="cam_video_url_4"
            data-lfr-editable-type="text"
      >https://res.cloudinary.com/dvaoj8ssp/video/upload/v1770092554/602445_Cities_City_3840x2160_dzefxw.mp4</span>

      <span id="frag-cam-url-5"
            data-lfr-editable-id="cam_video_url_5"
            data-lfr-editable-type="text"
      >https://res.cloudinary.com/dvaoj8ssp/video/upload/v1770092554/602445_Cities_City_3840x2160_dzefxw.mp4</span>

      <span id="frag-cam-url-6"
            data-lfr-editable-id="cam_video_url_6"
            data-lfr-editable-type="text"
      >https://res.cloudinary.com/dvaoj8ssp/video/upload/v1770092554/602445_Cities_City_3840x2160_dzefxw.mp4</span>
    </div>
  </body>
</html>