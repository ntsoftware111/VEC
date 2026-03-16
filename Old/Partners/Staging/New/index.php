<#-- Slick Slider CSS -->
<link rel="stylesheet" type="text/css" href="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.8.1/slick.min.css"/>
<link rel="stylesheet" type="text/css" href="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.8.1/slick-theme.min.css"/>

<style>


    .partner-slider-container {
        background: linear-gradient(to bottom, #b8dce8, #d4e9f0);
        padding: 40px 0;
        position: relative;
    }
	.vec-title{
			color: #1E1E1E;
		text-align: center;
		text-transform: uppercase;
		font-size: 28px;
			font-weight: 700
	}
    .slick-list {
        height: 150px;
        align-content: center;
    }

    .partner-slider-wrapper {
        max-width: 1400px;
        height: 150px;
        margin: 0 auto;
        padding: 0 60px;
        position: relative;
    }
    
    .partner-slider {
        margin: 0 auto;
    }
    
    .partner-slide {
        padding: 0 8px;
        outline: none;
    }
    
	.portlet {
		margin: 0;
	}
	
    .partner-card {
        box-sizing: border-box;
        background: white;
        border-radius: 8px;
        padding: 15px 20px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        display: flex !important;
        align-items: center;
        justify-content: center;
        height: 120px;
        transition: transform 0.3s ease, box-shadow 0.3s ease;
			width: 100%;
    }
    
    .partner-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }
    
    .partner-card img {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
    }
    
    /* Custom Arrow Styles */
    .partner-slider-wrapper .slick-prev,
    .partner-slider-wrapper .slick-next {
        width: 50px !important;
        height: 50px !important;
        z-index: 1000 !important;
        display: block !important;
        opacity: 1 !important;
        background-color: transparent !important;
    }
    
    .partner-slider-wrapper .slick-prev:before,
    .partner-slider-wrapper .slick-next:before {
        display: none !important;
        content: '' !important;
    }
    
    /* Custom SVG Arrow Icons */
    .partner-slider-wrapper .slick-prev {
        left: -60px !important;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='50' viewBox='0 0 24 24' fill='none' stroke='%234a90a4' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='14 17 9 12 14 7'%3E%3C/polyline%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: center;
        background-size: contain;
    }
    
    .partner-slider-wrapper .slick-next {
        right: -60px !important;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='50' viewBox='0 0 24 24' fill='none' stroke='%234a90a4' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='10 17 15 12 10 7'%3E%3C/polyline%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: center;
        background-size: contain;
    }
    
    .partner-slider-wrapper .slick-prev:hover {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='50' viewBox='0 0 24 24' fill='none' stroke='%232c5f6f' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='14 17 9 12 14 7'%3E%3C/polyline%3E%3C/svg%3E");
    }
    
    .partner-slider-wrapper .slick-next:hover {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='50' viewBox='0 0 24 24' fill='none' stroke='%232c5f6f' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='10 17 15 12 10 7'%3E%3C/polyline%3E%3C/svg%3E");
    }
    
    .partner-slider-wrapper .slick-disabled {
        opacity: 0.3;
        cursor: not-allowed;
    }
    
    .partner-slider-wrapper .slick-disabled:hover {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='50' viewBox='0 0 24 24' fill='none' stroke='%234a90a4' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='15 18 9 12 15 6'%3E%3C/polyline%3E%3C/svg%3E");
    }
    
    .slick-dots {
        bottom: -35px;
    }
    
    .slick-dots li button:before {
        font-size: 10px;
        color: #4a90a4;
    }
    
    .slick-dots li.slick-active button:before {
        color: #4a90a4;
    }

    @media screen and (max-width: 1024px) {
        .partner-card {
            max-height: 110px;
        }
    }
    @media screen and (max-width: 768px) {
        .partner-card {
            max-height: 100px;
        }
        .partner-slider-wrapper {
            padding: 0 20px;
        }
    }
	@media screen and (max-width: 576px) {
    .partner-slider-wrapper {
        padding: 0 20px !important;
    }
    
    .partner-slide {
        padding: 0 5px !important;
    }
		
		.partner-slider-container .vec-title {
			margin-bottom: 0;
			font-size: 18px;
		}
		
		.partner-slider-wrapper .slick-list {
			padding: 0 !important;
		}
}
    @media screen and (max-width: 480px) {
        .partner-card {
            max-height: 88px;
            padding: 5px 10px;
        }
    }

    a:hover {
        color: #1E1E1E;
        text-decoration: none;        
    }
    
</style>

<#-- Check if entries exist -->
<#if entries?has_content>
    <div class="partner-slider-container">
        <h1 class="vec-title mb-3">
            <a class="lnk-partner" href="/en/web/naq">CÁC ĐỐI TÁC CỦA VEC</a>
        </h1>
        <div class="partner-slider-wrapper">
            <div class="partner-slider">
                <#list entries as entry>
                    <#-- Get Web Content Article -->
                    <#assign assetRenderer = entry.getAssetRenderer() />
                    <#assign article = assetRenderer.getArticle() />
                    
                    <#-- Get XML content -->
                    <#assign xmlContent = article.getContent() />
                    <#assign document = saxReaderUtil.read(xmlContent) />
                    
                    <#-- Get image field by field-reference -->
                    <#assign imageNode = document.selectSingleNode(
                        "//dynamic-element[@field-reference='image']/dynamic-content"
                    ) />
                    
                    <#if imageNode?? && imageNode.getText()?has_content>
                        <#assign imageJson = imageNode.getText()?eval />
                        <div class="partner-slide">
                            <div class="partner-card">
                                <img
                                    src="${imageJson.url}"
                                    alt="${imageJson.alt!''}"
                                    <#if imageJson.width??>width="${imageJson.width}"</#if>
                                    <#if imageJson.height??>height="${imageJson.height}"</#if>
                                    loading="lazy"
                                />
                            </div>
                        </div>
                    </#if>
                </#list>
            </div>
        </div>
    </div>
    
    <#-- jQuery (required for Slick) - Check if already loaded -->
    <script>
        if (typeof jQuery === 'undefined') {
            document.write('<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js"><\/script>');
        }
    </script>
    
    <#-- Slick Slider JS -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.8.1/slick.min.js"></script>
    
    <script>
        (function () {
    var attempts = 0;
    var maxAttempts = 50;

    function initPartnerSlider() {
        attempts++;

        if (typeof jQuery === 'undefined' || typeof jQuery.fn.slick === 'undefined') {
            if (attempts < maxAttempts) {
                setTimeout(initPartnerSlider, 100);
            }
            return;
        }

        var $ = jQuery;
        var $slider = $('.partner-slider');

        if (!$slider.length) return;

        if ($slider.hasClass('slick-initialized')) {
            $slider.slick('unslick');
        }

        $slider.slick({
            infinite: true,
            slidesToShow: 4,
            slidesToScroll: 1,
            autoplay: true,
            autoplaySpeed: 5000,
            arrows: true,
            dots: false,
            pauseOnHover: true,
            pauseOnFocus: true,
            responsive: [
                {
                    breakpoint: 1200,
                    settings: {
                        slidesToShow: 4
                    }
                },
                {
                    breakpoint: 992,
                    settings: {
                        slidesToShow: 3
                    }
                },
                {
                    breakpoint: 768,
                    settings: {
                        slidesToShow: 2
                    }
                },
                {
                    breakpoint: 576,
                    settings: {
                        slidesToShow: 2
                    }
                }
            ]
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPartnerSlider);
    } else {
        initPartnerSlider();
    }
})();
    </script>
<#else>
    <div class="alert alert-info">
        No partner logos available to display.
    </div>
</#if>