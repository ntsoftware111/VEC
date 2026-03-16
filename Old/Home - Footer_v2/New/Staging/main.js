
  const btnScrollTop = document.getElementById("btn-scroll-toll");
  const btnMenu = document.getElementById("btn-menu");
  const subMenu = document.getElementById("list-item");
  const liveModal = document.getElementById("liveModal");
  const liveBackdrop = document.getElementById("liveBackdrop");
  const closeLiveModal = document.getElementById("closeLiveModal");
  const iframeLive = document.getElementById("iframeLive");
  const isMobile = window.innerWidth <= 1023;

  let iconLive;
  let isShowMenu = false;

  btnScrollTop.addEventListener("click", () => {
    window.scrollTo({ top: 0 });
  });

  btnMenu.addEventListener("click", () => {
    if (isShowMenu) {
      subMenu.innerHTML = "";
      btnMenu.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 7H21" stroke="white" stroke-width="1.5" stroke-linecap="round" />
          <path d="M3 12H21" stroke="white" stroke-width="1.5" stroke-linecap="round" />
          <path d="M3 17H21" stroke="white" stroke-width="1.5" stroke-linecap="round" />
        </svg>
      `;
    } else {
      subMenu.innerHTML = listSubMenu
        .map((item, index) => {
          const totalItems = listSubMenu.length; // Total number of items
          const angle = (index / (totalItems - 1)) * 120 + 270; // Angle from 8 o'clock (240 degrees) to 12 o'clock (360 degrees)

          // Responsive radius và offset dựa trên kích thước màn hình
          const buttonSize = isMobile ? 44 : 58; // Kích thước button theo breakpoint
          const radius = isMobile ? 70 : 90; // Radius nhỏ hơn trên mobile
          const xOffset = -35; // Offset X điều chỉnh cho mobile
          const yOffset = isMobile ? -9 : -12; // Offset Y điều chỉnh cho mobile

          // Calculate x and y position based on the circular path
          const xPosition = radius * Math.cos((angle * Math.PI) / 180) + xOffset; // X position based on angle
          const yPosition = radius * Math.sin((angle * Math.PI) / 180) + yOffset; // Y position based on angle

          // Adjust the right and bottom properties to center the sub-menu and position items
          const positionStyle = `right: ${50 + xPosition}%; bottom: ${50 - yPosition}%`;

          return `
  <div class="absolute group z-10 hover:z-[999]" style="${positionStyle}">
    ${
      item.url
        ? `<a href="${item.url}" class="sub-menu__item block">
            <img src="${item.img}" alt="">
          </a>`
        : `<img
            id="iconLive"
            class="sub-menu__item cursor-pointer"
            src="${item.img}"
            alt=""
          >`
    }

    <!-- LABEL -->
    <div
      class="
        pointer-events-none
        absolute
        right-full
        mr-2
        top-1/2
        -translate-y-1/2
        bg-white
        text-black
        text-[16px]
        px-2
        py-1
        rounded
        shadow-md
        whitespace-nowrap
        opacity-0
        group-hover:opacity-100
        transition
        duration-150
      "
    >
      ${item.title}
    </div>
  </div>
`;

      })
        .join("");
      btnMenu.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M17 7L7 17M7 7L17 17" stroke="white" stroke-width="2" stroke-linecap="round" />
      </svg>
      `;
      iconLive = document.getElementById("iconLive");
      if (iconLive) {
        iconLive.addEventListener("click", () => {
          openLive();
        });
      }
    }
    isShowMenu = !isShowMenu;
  });

  const listSubMenu = [
    { img: "https://res.cloudinary.com/wfnguyen/image/upload/v1767882406/Live_zx5bqe.png" , title: "LIVESTREAM" },
    { img: "https://res.cloudinary.com/wfnguyen/image/upload/v1767882407/Tra_c%E1%BB%A9u_tuy%E1%BA%BFn_%C4%91%C6%B0%E1%BB%9Dng_htdn1u.png", url: "/web/guest/landing-page", title: "DỊCH VỤ VEC" },
    { img: "https://res.cloudinary.com/wfnguyen/image/upload/v1767882407/Tra_c%E1%BB%A9u_tuy%E1%BA%BFn_%C4%91%C6%B0%E1%BB%9Dng-1_j4xf9v.png", url: "/web/guest/trangchu/thongtintructuyen/thongtintuyenduong", title: "TRA CỨU TUYẾN ĐƯỜNG" },
    { img: "https://res.cloudinary.com/wfnguyen/image/upload/v1767882406/Tra_c%E1%BB%A9u_c%C6%B0%E1%BB%9Bc_ph%C3%AD_zfuaxi.png", url: "/web/guest/trangchu/thongtintructuyen/cuocphituyenduong", title: "TRA CỨU CƯỚC PHÍ" },
  ];

  // Open modal
  function openLive() {
    liveModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    iframeLive.src = "https://www.youtube.com/embed/3OOEf-gtFZg";
  }

  // Close modal
  function closeModal() {
    liveModal.classList.add("hidden");
    document.body.style.overflow = "";
    iframeLive.src = "";
  }

  closeLiveModal.addEventListener("click", () => {
    closeModal();
  });

  window.addEventListener("scroll", function () {
    var scrollTop = window.scrollY;
    if (scrollTop >= 10) {
      btnScrollTop.classList.remove("hidden-btn-scroll-toll");
      btnMenu.classList.remove(`bottom-[${isMobile ? 60 : 72}px]`);
      btnMenu.classList.add(`bottom-[${isMobile ? 110 : 138}px]`);
    } else {
      btnScrollTop.classList.add("hidden-btn-scroll-toll");
      btnMenu.classList.remove(`bottom-[${isMobile ? 110 : 138}px]`);
      btnMenu.classList.add(`bottom-[${isMobile ? 60 : 72}px]`);
    }
  });

  (() => {
    const tinyTalkShadowHost = document.querySelector("#tiny-talk-shadow-host");
    if (!tinyTalkShadowHost || !tinyTalkShadowHost.shadowRoot) {
      return;
    }
    const shadowRoot = tinyTalkShadowHost.shadowRoot;
    const style = document.createElement("style");
    style.textContent = `
        .tiny-talk-launcher {
            width:58px !important;
            height:58px !important;
					  transform: translateX(3px);
            margin-left:10px !important;
        }
				 .tiny-talk-launcher:hover {
      z-index: 999 !important;
    }

    /* TOOLTIP */
    .tiny-talk-launcher::after {
      content: "Chatbot";
      position: absolute;
      right: 100%;
      margin-right: 8px;
      top: 50%;
      transform: translateY(-50%);
      background: #ffffff;
      color: #000000;
      font-size: 16px;
      padding: 4px 8px;
      border-radius: 6px;
      white-space: nowrap;
      box-shadow: 0 4px 10px rgba(0,0,0,0.15);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.15s ease;
    }

    /* Hover thì hiện tooltip */
    .tiny-talk-launcher:hover::after {
      opacity: 1;
    }
    `;
    shadowRoot.appendChild(style);
  })();
