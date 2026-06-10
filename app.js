// ==========================================================================
// Mr. One Recharge App - Homepage Client Logic
// ==========================================================================

// Packages List (Coins Tiers)
const packagesData = [
    { coins: 2250, egpPrice: 50 },
    { coins: 5250, egpPrice: 100 },
    { coins: 10500, egpPrice: 200 },
    { coins: 15000, egpPrice: 300 },
    { coins: 16000, egpPrice: 350 },
    { coins: 20000, egpPrice: 400 },
    { coins: 25500, egpPrice: 500 },
    { coins: 51000, egpPrice: 1000 },
    { coins: 101000, egpPrice: 2000 },
    { coins: 245000, egpPrice: 5000 },
    { coins: 360000, egpPrice: 7500 },
    { coins: 485000, egpPrice: 10000 },
    { coins: 725000, egpPrice: 15000 },
    { coins: 970000, egpPrice: 20000 }
];

// Country Configurations
const countriesConfig = {
    egypt: { name: "مصر", flag: "🇪🇬", currency: "EGP", rate: 1.0, decimals: 0 },
    saudi: { name: "السعودية", flag: "🇸🇦", currency: "SAR", rate: 13.7931, decimals: 2 },
    uae: { name: "الإمارات", flag: "🇦🇪", currency: "AED", rate: 14.0845, decimals: 2 },
    kuwait: { name: "الكويت", flag: "🇰🇼", currency: "KWD", rate: 165.0, decimals: 3 },
    qatar: { name: "قطر", flag: "🇶🇦", currency: "QAR", rate: 13.8, decimals: 2 },
    bahrain: { name: "البحرين", flag: "🇧🇭", currency: "BHD", rate: 135.0, decimals: 3 },
    oman: { name: "عمان", flag: "🇴🇲", currency: "OMR", rate: 130.0, decimals: 3 }
};

// Agency Settings
const WHATSAPP_NUMBER = "201069406597"; // Format with country code, no "+" or "00"

// State Management
let currentCountryKey = "egypt";
let currentPackageIndex = 0;

// DOM Elements
const countrySelector = document.getElementById("countrySelector");
const packageSelect = document.getElementById("packageSelect");
const coinSlider = document.getElementById("coinSlider");
const sliderValue = document.getElementById("sliderValue");
const selectedCountryName = document.getElementById("selectedCountryName");
const packagesGrid = document.getElementById("packagesGrid");

// Result DOM Elements
const resultCoins = document.getElementById("resultCoins");
const resultBonus = document.getElementById("resultBonus");
const resultTotalCoins = document.getElementById("resultTotalCoins");
const resultPrice = document.getElementById("resultPrice");
const calcRechargeBtn = document.getElementById("calcRechargeBtn");

// Mobile Toggle DOM
const mobileToggle = document.getElementById("mobileToggle");
const mainNav = document.getElementById("mainNav");

// ==========================================================================
// Initialization & Population
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
    initCountrySelector();
    initPackageDropdown();
    initMobileNav();
    updateAppView();
    initFAQ();
});

// Mobile Navigation Toggle
function initMobileNav() {
    mobileToggle.addEventListener("click", () => {
        mainNav.classList.toggle("open");
        mobileToggle.classList.toggle("active");
        
        // Animated mobile menu button spans
        const spans = mobileToggle.querySelectorAll("span");
        if (mobileToggle.classList.contains("active")) {
            spans[0].style.transform = "rotate(45deg) translate(6px, 6px)";
            spans[1].style.opacity = "0";
            spans[2].style.transform = "rotate(-45deg) translate(6px, -6px)";
        } else {
            spans[0].style.transform = "none";
            spans[1].style.opacity = "1";
            spans[2].style.transform = "none";
        }
    });

    // Close menu when link is clicked
    const navLinks = document.querySelectorAll(".nav-link");
    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            mainNav.classList.remove("open");
            mobileToggle.classList.remove("active");
            mobileToggle.querySelectorAll("span").forEach(s => s.style.transform = "none");
            mobileToggle.querySelectorAll("span")[1].style.opacity = "1";
            
            // Set active class
            navLinks.forEach(l => l.classList.remove("active"));
            link.classList.add("active");
        });
    });
}

// Country Buttons Selector
function initCountrySelector() {
    const buttons = countrySelector.querySelectorAll(".country-btn");
    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            buttons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            currentCountryKey = btn.getAttribute("data-country");
            updateAppView();
        });
    });
}

// Populate dropdown based on coin list
function initPackageDropdown() {
    packageSelect.innerHTML = "";
    packagesData.forEach((pkg, index) => {
        const option = document.createElement("option");
        option.value = index;
        option.textContent = `${pkg.coins.toLocaleString('ar-EG')} Coin (باقة الأساس)`;
        packageSelect.appendChild(option);
    });

    packageSelect.addEventListener("change", (e) => {
        currentPackageIndex = parseInt(e.target.value);
        coinSlider.value = currentPackageIndex;
        updateCalculatorResults();
    });

    // Sync slider with dropdown
    coinSlider.addEventListener("input", (e) => {
        currentPackageIndex = parseInt(e.target.value);
        packageSelect.value = currentPackageIndex;
        updateCalculatorResults();
    });
}

// FAQ Accordion Trigger
function initFAQ() {
    const faqItems = document.querySelectorAll(".faq-item");
    faqItems.forEach(item => {
        const question = item.querySelector(".faq-question");
        question.addEventListener("click", () => {
            const isActive = item.classList.contains("active");
            // Close all
            faqItems.forEach(i => i.classList.remove("active"));
            // Open clicked if was not active
            if (!isActive) {
                item.classList.add("active");
            }
        });
    });
}

// ==========================================================================
// Calculator and Layout Sync Functions
// ==========================================================================

// Helper to format currency values cleanly
function formatPrice(egpPrice, countryConfig) {
    const converted = egpPrice / countryConfig.rate;
    // Round to country-specific decimals
    let rounded = converted.toFixed(countryConfig.decimals);
    
    // Convert numbers to Arabic localized string if preferred, or keep english numbers for fintech feel
    // Standard gaming sites keep English digits as they look cleaner with currency shorthand
    return `${parseFloat(rounded).toLocaleString('en-US', { minimumFractionDigits: countryConfig.decimals })} ${countryConfig.currency}`;
}

// Update the full view (calculator + packages grid)
function updateAppView() {
    const config = countriesConfig[currentCountryKey];
    
    // 1. Update Section Title
    selectedCountryName.textContent = config.name + " " + config.flag;
    
    // 2. Update Calculator Results
    updateCalculatorResults();
    
    // 3. Render Packages Grid
    renderPackagesGrid();
}

// Update calculator totals
function updateCalculatorResults() {
    const config = countriesConfig[currentCountryKey];
    const selectedPkg = packagesData[currentPackageIndex];
    
    const baseCoins = selectedPkg.coins;
    const bonusCoins = Math.round(baseCoins * 0.05); // 5% Bonus
    const totalCoins = baseCoins + bonusCoins;
    const formattedPrice = formatPrice(selectedPkg.egpPrice, config);
    
    // Update texts
    sliderValue.textContent = `${baseCoins.toLocaleString('en-US')} Coin`;
    resultCoins.textContent = `${baseCoins.toLocaleString('en-US')} Coin`;
    resultBonus.textContent = `+${bonusCoins.toLocaleString('en-US')} Coin`;
    resultTotalCoins.textContent = `${totalCoins.toLocaleString('en-US')} Coin`;
    resultPrice.textContent = formattedPrice;
}

// Render dynamic pricing cards in grid
function renderPackagesGrid() {
    const config = countriesConfig[currentCountryKey];
    packagesGrid.innerHTML = "";
    
    packagesData.forEach((pkg, index) => {
        const baseCoins = pkg.coins;
        const bonusCoins = Math.round(baseCoins * 0.05);
        const totalCoins = baseCoins + bonusCoins;
        const priceText = formatPrice(pkg.egpPrice, config);
        
        const card = document.createElement("div");
        card.className = `package-card glass-card ${index === 6 || index === 8 ? 'popular' : ''}`;
        
        let popularBadgeHTML = "";
        if (index === 6 || index === 8) {
            popularBadgeHTML = `<div class="popular-badge">شائع 🔥</div>`;
        }
        
        card.innerHTML = `
            ${popularBadgeHTML}
            <div class="package-icon">
                <i class="fa-solid fa-gem"></i>
            </div>
            <h3 class="package-coins-title">${baseCoins.toLocaleString('en-US')} Coins</h3>
            <p class="package-desc">بونص إضافي (+${bonusCoins.toLocaleString('en-US')} مجاناً)</p>
            <div class="package-divider"></div>
            <div class="package-price-area">
                <span class="package-price">${priceText}</span>
                <span class="package-currency">شحن فوري ومعتمد</span>
            </div>
            <button class="btn btn-purple btn-block btn-sm" onclick="triggerCheckout(${baseCoins}, '${priceText}')">
                <i class="fa-brands fa-whatsapp"></i> اشحن الآن
            </button>
        `;
        packagesGrid.appendChild(card);
    });
}

// ==========================================================================
// WhatsApp Order System Integration
// ==========================================================================

// Handler for Checkout Clicks
function triggerCheckout(coinsAmount, priceStr) {
    const config = countriesConfig[currentCountryKey];
    
    // Log the transaction locally for simulated admin dashboard
    saveSimulatedOrder(coinsAmount, priceStr, config.name + " " + config.flag);
    
    // Load dynamic whatsapp configuration settings
    const whatsappSettings = JSON.parse(localStorage.getItem("siya_whatsapp_settings")) || {
        number: "201069406597",
        template: "مرحباً، أريد شحن عملات Siya\n\nالباقة:\n{PACKAGE}\n\nالدولة:\n{COUNTRY}\n\nالسعر الموضح:\n{PRICE}\n\nالرجاء تزويدي بتفاصيل الدفع للشحن الفوري."
    };
    
    // Format message text
    let message = whatsappSettings.template;
    message = message.replace("{PACKAGE}", `${coinsAmount.toLocaleString('en-US')} Coins (+5% بونص إضافي)`);
    message = message.replace("{COUNTRY}", `${config.name} ${config.flag}`);
    message = message.replace("{PRICE}", priceStr);

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappSettings.number}?text=${encodedMessage}`;
    
    // Open in new window
    window.open(whatsappUrl, "_blank");
}

// Add event listener to the calculator recharge button
calcRechargeBtn.addEventListener("click", () => {
    const selectedPkg = packagesData[currentPackageIndex];
    const config = countriesConfig[currentCountryKey];
    const priceText = formatPrice(selectedPkg.egpPrice, config);
    triggerCheckout(selectedPkg.coins, priceText);
});

// Log click to simulate database orders
function saveSimulatedOrder(coins, price, country) {
    let orders = JSON.parse(localStorage.getItem("siya_orders")) || [];
    const newOrder = {
        id: "SY-" + Math.floor(100000 + Math.random() * 900000),
        coins: coins,
        price: price,
        country: country,
        date: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + " - " + new Date().toLocaleDateString('ar-EG'),
        status: "قيد المعالجة"
    };
    
    orders.unshift(newOrder);
    // Limit to 50 items
    if (orders.length > 50) orders.pop();
    
    localStorage.setItem("siya_orders", JSON.stringify(orders));
    
    // Increment recharge counters
    let stats = JSON.parse(localStorage.getItem("siya_stats")) || {
        totalRevenue: 0,
        totalOrders: 0,
        popularCountry: "مصر 🇪🇬",
        countryCounts: {}
    };
    
    stats.totalOrders += 1;
    
    // Estimate price in EGP for calculations
    const selectedPkg = packagesData.find(p => p.coins === coins);
    if (selectedPkg) {
        stats.totalRevenue += selectedPkg.egpPrice;
    }
    
    // Track popular country
    stats.countryCounts[country] = (stats.countryCounts[country] || 0) + 1;
    let maxCount = 0;
    let bestCountry = "مصر 🇪🇬";
    for (const c in stats.countryCounts) {
        if (stats.countryCounts[c] > maxCount) {
            maxCount = stats.countryCounts[c];
            bestCountry = c;
        }
    }
    stats.popularCountry = bestCountry;
    
    localStorage.setItem("siya_stats", JSON.stringify(stats));
}
