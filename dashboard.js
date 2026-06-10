// ==========================================================================
// Mr. One Recharge App - Dashboard Administration Logic
// ==========================================================================

// Default Seed Data for demonstration
const defaultOrders = [
    { id: "SY-849201", coins: 25500, price: "36.25 SAR", country: "السعودية 🇸🇦", date: "04:32 م - 2026/06/10", status: "مكتمل" },
    { id: "SY-482910", coins: 51000, price: "1000 EGP", country: "مصر 🇪🇬", date: "03:15 م - 2026/06/10", status: "قيد المعالجة" },
    { id: "SY-192837", coins: 10500, price: "14.20 AED", country: "الإمارات 🇦🇪", date: "02:50 م - 2026/06/10", status: "مكتمل" },
    { id: "SY-948102", coins: 245000, price: "30.30 KWD", country: "الكويت 🇰🇼", date: "01:10 م - 2026/06/10", status: "مكتمل" },
    { id: "SY-384729", coins: 20000, price: "29.00 QAR", country: "قطر 🇶🇦", date: "11:45 ص - 2026/06/10", status: "ملغى" },
    { id: "SY-748291", coins: 5250, price: "0.74 BHD", country: "البحرين 🇧🇭", date: "10:30 ص - 2026/06/10", status: "مكتمل" },
    { id: "SY-582910", coins: 16000, desc: "", price: "2.69 OMR", country: "عمان 🇴🇲", date: "09:15 ص - 2026/06/10", status: "قيد المعالجة" }
];

const defaultStats = {
    totalOrders: 152,
    totalRevenue: 7600, // estimated in EGP equivalent
    popularCountry: "السعودية 🇸🇦",
    countryCounts: {
        "السعودية 🇸🇦": 62,
        "مصر 🇪🇬": 45,
        "الإمارات 🇦🇪": 23,
        "الكويت 🇰🇼": 12,
        "قطر 🇶🇦": 6,
        "البحرين 🇧🇭": 3,
        "عمان 🇴🇲": 1
    }
};

const defaultWhatsapp = {
    number: "201069406597",
    template: `مرحباً، أريد شحن عملات Siya

الباقة:
{PACKAGE}

الدولة:
{COUNTRY}

السعر الموضح:
{PRICE}

الرجاء تزويدي بتفاصيل الدفع للشحن الفوري.`
};

// Packages configuration for manager review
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

// Load settings and data
let orders = JSON.parse(localStorage.getItem("siya_orders"));
let stats = JSON.parse(localStorage.getItem("siya_stats"));
let whatsapp = JSON.parse(localStorage.getItem("siya_whatsapp_settings"));

// Initialize with default seeds if empty
if (!orders) {
    orders = defaultOrders;
    localStorage.setItem("siya_orders", JSON.stringify(defaultOrders));
}
if (!stats) {
    stats = defaultStats;
    localStorage.setItem("siya_stats", JSON.stringify(defaultStats));
}
if (!whatsapp) {
    whatsapp = defaultWhatsapp;
    localStorage.setItem("siya_whatsapp_settings", JSON.stringify(defaultWhatsapp));
}

// DOM Elements
const statTotalOrders = document.getElementById("statTotalOrders");
const statRevenue = document.getElementById("statRevenue");
const statPopularPackage = document.getElementById("statPopularPackage");
const statPopularCountry = document.getElementById("statPopularCountry");
const ordersTableBody = document.getElementById("ordersTableBody");
const managerPackageList = document.getElementById("managerPackageList");
const countryChartList = document.getElementById("countryChartList");

// WhatsApp form inputs
const whatsappNumberInput = document.getElementById("whatsappNumberInput");
const whatsappTemplateInput = document.getElementById("whatsappTemplateInput");
const whatsappSettingsForm = document.getElementById("whatsappSettingsForm");
const clearOrdersBtn = document.getElementById("clearOrdersBtn");

// ==========================================================================
// Main Execution
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
    renderStats();
    renderOrders();
    renderCharts();
    renderPackageManager();
    initSettingsForm();
    
    // Clear Orders Handler
    clearOrdersBtn.addEventListener("click", () => {
        if (confirm("هل أنت متأكد من رغبتك في مسح سجل نقرات الشحن؟")) {
            orders = [];
            localStorage.setItem("siya_orders", JSON.stringify([]));
            
            // Reset stats to zero
            stats = {
                totalRevenue: 0,
                totalOrders: 0,
                popularCountry: "لا يوجد 🏳️",
                countryCounts: {}
            };
            localStorage.setItem("siya_stats", JSON.stringify(stats));
            
            renderStats();
            renderOrders();
            renderCharts();
        }
    });
});

// Render stats text
function renderStats() {
    statTotalOrders.textContent = stats.totalOrders;
    statRevenue.textContent = stats.totalRevenue.toLocaleString('en-US');
    statPopularCountry.textContent = stats.popularCountry;
    
    // Estimate popular package based on orders list
    if (orders.length > 0) {
        const counts = {};
        orders.forEach(o => {
            counts[o.coins] = (counts[o.coins] || 0) + 1;
        });
        
        let maxCoins = 25500;
        let maxCount = 0;
        for (const coins in counts) {
            if (counts[coins] > maxCount) {
                maxCount = counts[coins];
                maxCoins = coins;
            }
        }
        statPopularPackage.textContent = `${parseInt(maxCoins).toLocaleString('en-US')} Coins`;
    } else {
        statPopularPackage.textContent = "لا يوجد 💎";
    }
}

// Render dynamic recent orders table
function renderOrders() {
    ordersTableBody.innerHTML = "";
    
    if (orders.length === 0) {
        ordersTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2rem;">
                    <i class="fa-solid fa-folder-open" style="font-size: 2rem; display: block; margin-bottom: 0.5rem;"></i>
                    لا توجد أي طلبات شحن مسجلة حالياً. قم بالنقر على زر الشحن في الصفحة الرئيسية للمحاكاة.
                </td>
            </tr>
        `;
        return;
    }
    
    orders.forEach((order, index) => {
        const tr = document.createElement("tr");
        
        // Status class mappings
        let statusClass = "status-pending";
        if (order.status === "مكتمل") statusClass = "status-completed";
        if (order.status === "ملغى") statusClass = "status-cancelled";
        
        // Actions buttons based on status
        let actionsHTML = "";
        if (order.status === "قيد المعالجة") {
            actionsHTML = `
                <button class="action-btn action-btn-success" onclick="updateOrderStatus(${index}, 'مكتمل')" title="تحديد كمكتمل">
                    <i class="fa-solid fa-circle-check"></i> اكتمال
                </button>
                <button class="action-btn" style="background: rgba(239, 68, 68, 0.15); border: 1px solid rgb(239, 68, 68); color: rgb(239, 68, 68); margin-right: 4px;" onclick="updateOrderStatus(${index}, 'ملغى')" title="إلغاء الطلب">
                    <i class="fa-solid fa-circle-xmark"></i> إلغاء
                </button>
            `;
        } else {
            actionsHTML = `<span style="color: var(--text-muted); font-size: 0.8rem;">لا يوجد إجراء</span>`;
        }
        
        tr.innerHTML = `
            <td class="order-id">#${order.id}</td>
            <td class="order-coins">${order.coins.toLocaleString('en-US')} Coins</td>
            <td>${order.country}</td>
            <td class="order-price">${order.price}</td>
            <td style="font-size: 0.8rem; color: var(--text-muted);">${order.date}</td>
            <td><span class="status-badge ${statusClass}">${order.status}</span></td>
            <td>${actionsHTML}</td>
        `;
        
        ordersTableBody.appendChild(tr);
    });
}

// Update status of order in localstorage
window.updateOrderStatus = function(index, newStatus) {
    orders[index].status = newStatus;
    localStorage.setItem("siya_orders", JSON.stringify(orders));
    renderOrders();
    renderStats();
};

// Render country distribution progress bars
function renderCharts() {
    countryChartList.innerHTML = "";
    
    const countryCounts = stats.countryCounts;
    const total = Object.values(countryCounts).reduce((a, b) => a + b, 0);
    
    if (total === 0) {
        countryChartList.innerHTML = `<p style="font-size: 0.85rem; color: var(--text-muted); text-align: center; padding: 1rem;">لا توجد بيانات كافية للرسم البياني.</p>`;
        return;
    }
    
    // Sort countries by order counts
    const sortedCountries = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]);
    
    sortedCountries.forEach(([country, count], idx) => {
        const percent = Math.round((count / total) * 100);
        const barColorClass = idx % 2 === 0 ? "bg-fill-purple" : "bg-fill-gold";
        
        const row = document.createElement("div");
        row.className = "chart-row";
        row.innerHTML = `
            <div class="chart-row-label">
                <span>${country}</span>
                <span class="text-gold" style="font-family: var(--font-en); font-weight:700;">${count} طلب (${percent}%)</span>
            </div>
            <div class="chart-bar-wrapper">
                <div class="chart-bar-fill ${barColorClass}" style="width: ${percent}%"></div>
            </div>
        `;
        countryChartList.appendChild(row);
    });
}

// Render read-only package manager tiers
function renderPackageManager() {
    managerPackageList.innerHTML = "";
    packagesData.forEach(pkg => {
        const item = document.createElement("div");
        item.className = "mgr-package-item";
        item.innerHTML = `
            <div class="mgr-pkg-coins">
                <i class="fa-solid fa-gem"></i>
                <span>${pkg.coins.toLocaleString('en-US')} Coins</span>
            </div>
            <div class="mgr-pkg-price">
                <span>${pkg.egpPrice.toLocaleString('en-US')} EGP</span>
            </div>
        `;
        managerPackageList.appendChild(item);
    });
}

// Load WhatsApp settings into form and set save handlers
function initSettingsForm() {
    whatsappNumberInput.value = whatsapp.number;
    whatsappTemplateInput.value = whatsapp.template;
    
    whatsappSettingsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        let rawNum = whatsappNumberInput.value.trim();
        // Remove leading plus or zeros if user mistakenly typed them
        rawNum = rawNum.replace(/^\+|^00/, "");
        
        // If it starts with 0 (Egyptian local format like 010...), prepend Egypt country code 2
        if (rawNum.startsWith("01")) {
            rawNum = "2" + rawNum;
        }
        
        whatsapp.number = rawNum;
        whatsapp.template = whatsappTemplateInput.value;
        
        localStorage.setItem("siya_whatsapp_settings", JSON.stringify(whatsapp));
        alert("تم حفظ إعدادات الواتساب بنجاح! سيقوم الموقع الآن باستخدام الرقم والنموذج الجديد فوراً.");
    });
}
