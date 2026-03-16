<#-- Member Units Slider ADT -->

<#if entries?has_content>
    <!-- Slick Slider CSS -->
    <link rel="stylesheet" type="text/css" href="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.8.1/slick.min.css"/>
    <link rel="stylesheet" type="text/css" href="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.8.1/slick-theme.min.css"/>
    
    <style>
			
			.vec-card-link {
        display: block;
        text-decoration: none;
        color: inherit;
      }

      .vec-card-link:hover {
        text-decoration: none;
        color: inherit;
       }

        .vec-member-units {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Arial', 'Helvetica', sans-serif;
        }

        .vec-member-units *,
        .vec-member-units *::before,
        .vec-member-units *::after {
            box-sizing: inherit;
        }

        .vec-member-units {
            position: relative;
            width: 100%;
            min-height: 500px;
            background: transparent;
            padding: 60px 20px 100px;
            align-content: center;
        }

        .vec-highway-background {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            height: 45%;
            background: transparent;
            overflow: hidden;
            pointer-events: none;
        }

        .vec-highway-road {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            height: 100%;
            background: transparent;
        }

        .vec-content {
            position: relative;
            z-index: 10;
            max-width: 1400px;
            margin: 0 auto;
        }

        .vec-title {
            font-size: 2.5rem;
            font-weight: bold;
            color: #1a1a1a;
            margin: 0 0 50px 0;
            padding: 0;
            letter-spacing: 2px;
            text-align: center;
        }

        .vec-slider-wrapper {
            position: relative;
            padding: 0 60px;
        }

        .vec-slider {
            margin: 0 -15px;
        }

        .vec-slide {
            padding: 0 8px;
        }

        .vec-slide .vec-card {
            background: #ffffff;
            border-radius: 6px;
            padding: 0;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
            height: 130px;
        }

        .vec-card:hover {
            box-shadow: 0 5px 10px rgba(0, 0, 0, 0.4);
        }

        .vec-card-stripe {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            height: 20px;
        }

        .vec-card-blue-stripe {
            position: absolute;
            clip-path: polygon(0 13%, 80% 13%, 100% 100%, 0% 100%);
            bottom: -2px;
            z-index: 2;
            left: 0;
            width: 40%;
            height: 20px;
            background-color: #0090CF;
        }
        
        .vec-card-red-stripe {
            background-color: #E31C2A;
            width: 100%;
            height: 5px;
            position: absolute;
            bottom: 0;
            z-index: 1;
        }

        .vec-card-content {
            display: flex;
            align-items: center;
            padding: 15px;
            gap: 15px;
        }

        .vec-logo-section {
            box-sizing: border-box;
            flex-shrink: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 27%;
        }

        .vec-logo-container {
            position: relative;
					width: 64px;
					height: 55px;
        }

        .vec-logo {
            width: 64px;
            height: 55px;
            background: linear-gradient(135deg, #0066cc, #0088ff);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 12px rgba(0, 102, 204, 0.3);
            position: relative;
            overflow: hidden;
        }

        .vec-logo img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: 50%;
        }

        .vec-logo-icon {
            width: 50px;
            height: 50px;
            position: relative;
        }

        .vec-logo-icon-highway {
            position: absolute;
            top: 8px;
            left: 50%;
            transform: translateX(-50%);
            width: 0;
            height: 0;
            border-left: 12px solid transparent;
            border-right: 12px solid transparent;
            border-bottom: 28px solid #ffffff;
        }

        .vec-logo-icon-base {
            position: absolute;
            bottom: 8px;
            left: 50%;
            transform: translateX(-50%);
            width: 24px;
            height: 14px;
            background: #ffffff;
            border-radius: 2px;
        }

        .vec-category-badge {
            font-family: 'Inter', sans-serif;
            color: #E31C2A;
            font-size: 10px;
            font-weight: bold;
            text-align: center;
            letter-spacing: 0.5px;
            text-transform: uppercase;
            margin-top: 5px;
        }

        .vec-iso-badge {
            font-family: 'Inter', sans-serif;
            color: #0090CF;
            font-size: 8px;
            font-weight: bold;
            text-align: center;
        }

        .vec-text-section {
            flex: 1;
            display: flex;
            text-align: center;
            align-items: center;
            width: 73%;
        }

        .vec-company-name {
            font-family: 'Inter', sans-serif;
            font-size: 14px;
            font-weight: bold;
            color: #1a1a1a;
            line-height: 1.5;
            text-transform: uppercase;
            margin: 0;
            padding: 0;
        }

        /* SLICK ARROW OVERRIDES - More Specific Selectors */
        .vec-member-units .slick-prev,
        .vec-member-units .slick-next {
            width: 50px !important;
            height: 50px !important;
            z-index: 1000 !important;
            display: block !important;
            opacity: 1 !important;
            background-color: transparent !important;
        }
        
        .vec-member-units .slick-prev:before,
        .vec-member-units .slick-next:before {
            content: '' !important;
            opacity: 0 !important;
            display: none !important;
        }
        
        .vec-member-units .slick-prev {
            left: -60px !important;
        }
        
        .vec-member-units .slick-prev,
        .vec-member-units .slick-prev:hover,
        .vec-member-units .slick-prev:focus {
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='50' viewBox='0 0 24 24' fill='none' stroke='%234a90a4' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='15 18 9 12 15 6'%3E%3C/polyline%3E%3C/svg%3E") !important;
            background-repeat: no-repeat !important;
            background-position: center !important;
            background-size: contain !important;
        }
        
        .vec-member-units .slick-next {
            right: -60px !important;
        }
        
        .vec-member-units .slick-next,
        .vec-member-units .slick-next:hover,
        .vec-member-units .slick-next:focus {
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='50' viewBox='0 0 24 24' fill='none' stroke='%234a90a4' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='9 18 15 12 9 6'%3E%3C/polyline%3E%3C/svg%3E") !important;
            background-repeat: no-repeat !important;
            background-position: center !important;
            background-size: contain !important;
        }
        
        .vec-member-units .slick-prev:hover,
        .vec-member-units .slick-prev:focus {
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='50' viewBox='0 0 24 24' fill='none' stroke='%232c5f6f' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='15 18 9 12 15 6'%3E%3C/polyline%3E%3C/svg%3E") !important;
        }
        
        .vec-member-units .slick-next:hover,
        .vec-member-units .slick-next:focus {
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='50' viewBox='0 0 24 24' fill='none' stroke='%232c5f6f' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='9 18 15 12 9 6'%3E%3C/polyline%3E%3C/svg%3E") !important;
        }
        
        .vec-member-units .slick-disabled {
            opacity: 0.3 !important;
            cursor: not-allowed !important;
        }

        /* Responsive Breakpoints */
        @media (max-width: 1200px) {
            .vec-title {
                font-size: 2rem;
            }

            .vec-card {
                min-height: 180px;
            }

            .vec-logo-container {
                width: 64px;
                height: 55px;
            }

            .vec-company-name {
                font-size: 14px;
            }
        }

        @media (max-width: 992px) {
            .vec-member-units {
                padding: 50px 15px 90px;
            }

            .vec-title {
                font-size: 1.8rem;
                margin-bottom: 40px;
            }

            .vec-slider-wrapper {
                padding: 0 50px;
            }

            .vec-card {
                min-height: 170px;
            }

            .vec-card-content {
                padding: 20px 18px 18px;
                gap: 18px;
            }

            .vec-logo-container {
                width: 64px;
                height: 55px;
            }

            .vec-company-name {
                font-size: 13px;
            }
        }

        @media (max-width: 768px) {
            .vec-member-units {
                min-height: auto;
                padding: 40px 15px 80px;
            }

            .vec-title {
                font-size: 1.5rem;
                margin-bottom: 35px;
                letter-spacing: 1px;
            }

            .vec-slider-wrapper {
                padding: 0 45px;
            }

            .vec-card {
                min-height: 160px;
            }

            .vec-card-content {
                padding: 18px 15px 15px;
                gap: 15px;
            }

            .vec-logo-container {
                width: 64px;
                height: 55px;
            }

            .vec-logo-icon {
                width: 45px;
                height: 45px;
            }

            .vec-logo-icon-highway {
                border-left: 11px solid transparent;
                border-right: 11px solid transparent;
                border-bottom: 26px solid #ffffff;
            }

            .vec-logo-icon-base {
                width: 22px;
                height: 13px;
            }

            .vec-category-badge {
                font-size: 10px;
                padding: 4px 12px;
                min-width: 80px;
            }

            .vec-iso-badge {
                font-size: 9px;
                padding: 3px 10px;
                min-width: 80px;
            }

            .vec-company-name {
                font-size: 12px;
            }

            .vec-member-units .slick-arrow {
                width: 45px !important;
                height: 45px !important;
            }
        }

        @media (max-width: 576px) {
            .vec-member-units {
                padding: 35px 0px 50px;
            }

            .vec-title {
                font-size: 18px !important;
                margin-bottom: 30px;
                padding: 0 15px;
            }

            .vec-slider-wrapper {
                padding: 0 0 0 20px;
                overflow: visible;
            }

            .vec-slider {
                margin: 0;
                overflow: visible;
            }

            .vec-slider .slick-list {
                overflow: visible;
            }

            .vec-slide {
                padding: 0 31px 0 0;
            }

            .vec-slide .vec-card {
                height: auto;
                min-height: 120px;
                margin: 0;
                width: 100%;
            }

            .vec-card-content {
                padding: 15px;
                gap: 15px;
                flex-direction: row;
            }

            .vec-logo-section {
                width: 30%;
                flex-direction: column;
                justify-content: center;
            }

            .vec-logo-container {
                width: 64px;
                height: 55px;
                margin-bottom: 5px;
            }

            .vec-logo-icon {
                width: 38px;
                height: 38px;
            }

            .vec-logo-icon-highway {
                border-left: 9px solid transparent;
                border-right: 9px solid transparent;
                border-bottom: 22px solid #ffffff;
                top: 6px;
            }

            .vec-logo-icon-base {
                width: 18px;
                height: 11px;
                bottom: 6px;
            }

            .vec-category-badge {
                font-size: 8px;
                padding: 0;
                min-width: auto;
                margin-top: 3px;
                line-height: 1.2;
            }

            .vec-iso-badge {
                font-size: 7px;
                padding: 0;
                min-width: auto;
                margin-top: 2px;
                line-height: 1.2;
            }

            .vec-text-section {
                width: 70%;
                justify-content: center;
                padding-left: 10px;
            }

            .vec-company-name {
                font-size: 14px;
                line-height: 1.3;
                text-align: left;
            }

            /* Hide arrows on mobile */
            .vec-member-units .slick-prev,
            .vec-member-units .slick-next {
                display: none !important;
            }

            /* Adjust dots position */
            .vec-member-units .slick-dots {
                bottom: -35px;
            }
					.slick-list{padding:0 20% 0 0 !important;}
        }

        @media (max-width: 400px) {
            .vec-title {
                font-size: 18px !important;
            }

            .vec-card {
                min-height: 140px;
            }

            .vec-card-content {
                padding: 12px 10px 10px;
                gap: 10px;
            }

            .vec-logo-container {
                width: 64px;
                height: 55px;
            }

            .vec-company-name {
                font-size: 14px;
            }

            .vec-member-units .slick-arrow {
                width: 35px !important;
                height: 35px !important;
            }
					.slick-list{padding:0 10% 0 0 !important;}
					  
					  

        }
        .lnk-partner:hover {
            color: #0b5fff;
            text-decoration: none;
        }
    </style>

    <div class="vec-member-units">
        <div class="vec-content">
            <h1 class="vec-title">
                <!-- <h1 class="vec-title">CÁC ĐƠN VỊ THÀNH VIÊN</h1> -->
                <a class="lnk-partner" href="/en/web/naq" target="_blank" style="text-decoration: none;">
                    CÁC ĐƠN VỊ THÀNH VIÊN
                </a>
            </h1>
          
            <div class="vec-slider-wrapper">
                <div class="vec-slider">
                    <#list entries as entry>
                        <#assign assetRenderer = entry.getAssetRenderer() />
                        <#assign article = assetRenderer.getArticle() />
                        <#assign xml = saxReaderUtil.read(article.getContent()) />
                        
                        <#-- Fetch values safely -->
                        <#assign companyName = xml.valueOf("//dynamic-element[@field-reference='companyName']/dynamic-content/text()") />
                        <#assign category = xml.valueOf("//dynamic-element[@field-reference='category']/dynamic-content/text()") />
                        <#assign isoText = xml.valueOf("//dynamic-element[@field-reference='isoText']/dynamic-content/text()") />
                        <#assign logoJson = xml.valueOf("//dynamic-element[@field-reference='logo']/dynamic-content/text()") />
												<#assign linkText = xml.valueOf("//dynamic-element[@field-reference='linkText']/dynamic-content/text()") />

                        
                        <#-- Parse image JSON -->
                        <#assign logoUrl = "" />
                        <#if logoJson?has_content>
                            <#attempt>
                                <#assign logoObj = jsonFactoryUtil.createJSONObject(logoJson) />
                                <#assign logoUrl = logoObj.getString("url") />
                            <#recover>
                                <#-- Silently fail if JSON parsing fails -->
                            </#attempt>
                        </#if>

<div class="vec-slide">
    <#if linkText?has_content>
        <a href="${linkText}" 
   class="vec-card-link" 
   target="_blank" 
   rel="noopener noreferrer">
    </#if>

    <div class="vec-card">
        <div class="vec-card-content">
            <div class="vec-logo-section">
                <div class="vec-logo-container">
                    <div class="vec-logo">
                        <#if logoUrl?has_content>
                            <img src="${logoUrl}" alt="${companyName}" />
                        <#else>
                            <div class="vec-logo-icon">
                                <div class="vec-logo-icon-highway"></div>
                                <div class="vec-logo-icon-base"></div>
                            </div>
                        </#if>
                    </div>
                </div>

                <#if category?has_content>
                    <div class="vec-category-badge">${category}</div>
                </#if>

                <#if isoText?has_content>
                    <div class="vec-iso-badge">${isoText}</div>
                </#if>
            </div>

            <div class="vec-text-section">
                <#if companyName?has_content>
                    <p class="vec-company-name">${companyName}</p>
                </#if>
            </div>
        </div>

        <div class="vec-card-stripe">
            <div class="vec-card-blue-stripe"></div>
            <div class="vec-card-red-stripe"></div>
        </div>
    </div>

    <#if linkText?has_content>
        </a>
    </#if>
</div>

                    </#list>
                </div>
            </div>
        </div>
    </div>

    <!-- Load jQuery first -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js"></script>
    <!-- Then load Slick -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.8.1/slick.min.js"></script>
    
    <script>
        (function() {
            var attempts = 0;
            var maxAttempts = 50;
            
            function initSlider() {
                attempts++;
                
                // Check if jQuery and Slick are available
                if (typeof jQuery === 'undefined') {
                    console.log('Waiting for jQuery... attempt ' + attempts);
                    if (attempts < maxAttempts) {
                        setTimeout(initSlider, 100);
                    }
                    return;
                }
                
                if (typeof jQuery.fn.slick === 'undefined') {
                    console.log('Waiting for Slick... attempt ' + attempts);
                    if (attempts < maxAttempts) {
                        setTimeout(initSlider, 100);
                    }
                    return;
                }
                
                var $ = jQuery;
                var $slider = $('.vec-slider');
                
                console.log('Initializing slider...');
                console.log('Slider element found:', $slider.length);
                console.log('Number of slides:', $slider.find('.vec-slide').length);
                
                // Destroy if already initialized
                if ($slider.hasClass('slick-initialized')) {
                    console.log('Destroying existing slider...');
                    $slider.slick('unslick');
                }
                
                // Initialize
                try {
                    $slider.slick({
                        dots: false,
                        arrows: true,
                        infinite: true,
                        speed: 500,
                        slidesToShow: 4,
                        slidesToScroll: 1,
                        autoplay: true,
                        autoplaySpeed: 3000,
                        pauseOnHover: true,
                        pauseOnFocus: true,
                        responsive: [
                            {
                                breakpoint: 1200,
                                settings: {
                                    slidesToShow: 3,
                                    slidesToScroll: 1,
                                    arrows: true
                                }
                            },
                            {
                                breakpoint: 992,
                                settings: {
                                    slidesToShow: 2,
                                    slidesToScroll: 1,
                                    arrows: true
                                }
                            },
                            {
                                breakpoint: 768,
                                settings: {
                                    slidesToShow: 2,
                                    slidesToScroll: 1,
                                    arrows: true
                                }
                            },
                            {
                                breakpoint: 576,
                                settings: {
                                    slidesToShow: 1,
                                    slidesToScroll: 1,
                                    arrows: true
                                }
                            }
                        ]
                    });
                    
                    console.log('✓ Slider initialized successfully!');
                    console.log('Arrows enabled:', $slider.slick('slickGetOption', 'arrows'));
                    console.log('Autoplay enabled:', $slider.slick('slickGetOption', 'autoplay'));
                    
                    // Debug arrow elements
                    setTimeout(function() {
                        var $prevArrow = $('.vec-member-units .slick-prev');
                        var $nextArrow = $('.vec-member-units .slick-next');
                        console.log('Previous arrow found:', $prevArrow.length);
                        console.log('Next arrow found:', $nextArrow.length);
                        if ($prevArrow.length) {
                            console.log('Previous arrow styles:', {
                                display: $prevArrow.css('display'),
                                opacity: $prevArrow.css('opacity'),
                                left: $prevArrow.css('left'),
                                width: $prevArrow.css('width'),
                                height: $prevArrow.css('height'),
                                backgroundImage: $prevArrow.css('background-image')
                            });
                        }
                        if ($nextArrow.length) {
                            console.log('Next arrow styles:', {
                                display: $nextArrow.css('display'),
                                opacity: $nextArrow.css('opacity'),
                                right: $nextArrow.css('right'),
                                width: $nextArrow.css('width'),
                                height: $nextArrow.css('height'),
                                backgroundImage: $nextArrow.css('background-image')
                            });
                        }
                    }, 500);
                    
                } catch (error) {
                    console.error('Error initializing slider:', error);
                }
            }
            
            // Start initialization
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', initSlider);
            } else {
                initSlider();
            }
        })();
    </script>
<#else>
    <div class="alert alert-info">
        No member units found. Please add content to display.
    </div>
</#if>