// ==========================
// Elements
// ==========================
const sections = document.querySelectorAll(".section");
const navItems = document.querySelectorAll(".sidebar li[data-section]");
const pageTitle = document.getElementById("pageTitle");

const propertiesTable = document.querySelector("#propertiesTable tbody");
const propertyForm = document.getElementById("propertyForm");

const stats = {
    totalApartments: document.getElementById("totalApartments"),
    totalHouses: document.getElementById("totalHouses"),
    totalVillas: document.getElementById("totalVillas")
};

// ==========================
// Dummy DB (LocalStorage)
// ==========================
let properties = JSON.parse(localStorage.getItem("properties")) || [];

// ==========================
// Navigation
// ==========================
navItems.forEach(item => {
    item.addEventListener("click", () => {
        const target = item.dataset.section;
        sections.forEach(sec => sec.classList.remove("active"));
        document.getElementById(target).classList.add("active");
        navItems.forEach(n => n.classList.remove("active"));
        item.classList.add("active");
        pageTitle.textContent = item.textContent;
        if (target === "sectionAdd") initMap(); // Initialize map only in Add Property
    });
});

// ==========================
// Map + Circle + Marker
// ==========================
let map, circle, marker, dragHandle;
let selectedLat = 30.0626, selectedLng = 31.2497; // Default Cairo
const radius = 700; // نصف القطر بالمتر

function initMap() {
    if (map) map.remove();

    map = L.map('map', { center: [selectedLat, selectedLng], zoom: 15, scrollWheelZoom: true });

    // Base Layers
    const baseLayers = {
        "Normal": L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map),
        "Dark": L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { subdomains: 'abcd', maxZoom: 19 }),
        "Satellite": L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 })
    };
    L.control.layers(baseLayers, null, { collapsed: false, position: 'topright' }).addTo(map);

    // ==========================
    // Circle + Marker
    // ==========================
    circle = L.circle([selectedLat, selectedLng], {
        color: '#0f4c75',
        fillColor: '#0f4c75',
        fillOpacity: 0.15,
        radius: radius
    }).addTo(map);

    // Marker في مركز الدائرة
    marker = L.marker(circle.getLatLng(), { draggable: false }).addTo(map);

    // ==========================
    // Drag Handle (لتحريك الدائرة كاملة)
    // ==========================
    dragHandle = L.marker(circle.getLatLng(), { draggable: true, opacity: 0 }).addTo(map);
    dragHandle.on('drag', e => {
        const pos = e.target.getLatLng();
        circle.setLatLng(pos);
        marker.setLatLng(pos); // Marker يتحرك مع الدائرة
    });

    // ==========================
    // Map Click moves Circle + Marker
    // ==========================
    map.on('click', e => {
        const pos = e.latlng;
        circle.setLatLng(pos);
        marker.setLatLng(pos);
        dragHandle.setLatLng(pos);
    });

    // ==========================
    // Geocoder (بحث)
    // ==========================
    if (L.Control.Geocoder) {
        L.Control.geocoder({
            defaultMarkGeocode: false,
            placeholder: "ابحث عن المنطقة..."
        })
            .on('markgeocode', function (e) {
                const latlng = e.geocode.center;
                circle.setLatLng(latlng);
                marker.setLatLng(latlng);
                dragHandle.setLatLng(latlng);
                map.setView(latlng, 16);
            })
            .addTo(map);
    }

    map.fitBounds(circle.getBounds(), { padding: [50, 50] });
}


// ==========================
// Add Property
// ==========================
propertyForm.addEventListener("submit", e => {
    e.preventDefault();

    const newProp = {
        type: document.getElementById("type").value,
        category: document.getElementById("category").value,
        area: document.getElementById("area").value,
        district: document.getElementById("district").value,
        street: document.getElementById("street").value,
        price: Number(document.getElementById("price").value),
        lat: selectedLat,
        lng: selectedLng,
        images: [...document.getElementById("images").files].map(f => URL.createObjectURL(f)),
        videos: [...document.getElementById("videos").files].map(f => URL.createObjectURL(f))
    };

    properties.push(newProp);
    saveAndRender();
    propertyForm.reset();
    initMap();
    alert("تم إضافة العقار بنجاح!");
});

// ==========================
// Render Table
// ==========================
function renderTable() {
    propertiesTable.innerHTML = "";
    properties.forEach((prop, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${prop.type}</td>
            <td>${prop.category}</td>
            <td>${prop.area}</td>
            <td>${prop.district}</td>
            <td>${prop.street}</td>
            <td>${prop.price.toLocaleString()}</td>
            <td><button class="editBtn">تعديل</button></td>
            <td><button class="deleteBtn">حذف</button></td>
        `;
        tr.querySelector(".editBtn").addEventListener("click", () => editProperty(index));
        tr.querySelector(".deleteBtn").addEventListener("click", () => {
            if (confirm("هل أنت متأكد من حذف العقار؟")) {
                properties.splice(index, 1);
                saveAndRender();
            }
        });
        propertiesTable.appendChild(tr);
    });
    renderStats();
}

// ==========================
// Save & Render
// ==========================
function saveAndRender() {
    localStorage.setItem("properties", JSON.stringify(properties));
    renderTable();
}

// ==========================
// Stats
// ==========================
function renderStats() {
    stats.totalApartments.textContent = properties.filter(p => p.category === "شقق").length;
    stats.totalHouses.textContent = properties.filter(p => p.category === "بيوت").length;
    stats.totalVillas.textContent = properties.filter(p => p.category === "فيلات").length;
}

// ==========================
// Edit Property
// ==========================
function editProperty(index) {
    const prop = properties[index];
    document.getElementById("type").value = prop.type;
    document.getElementById("category").value = prop.category;
    document.getElementById("area").value = prop.area;
    document.getElementById("district").value = prop.district;
    document.getElementById("street").value = prop.street;
    document.getElementById("price").value = prop.price;
    properties.splice(index, 1);
    saveAndRender();
}

// ==========================
// Logout
// ==========================
document.getElementById("logoutBtn").addEventListener("click", () => {
    if (confirm("هل تريد تسجيل الخروج؟")) {
        localStorage.removeItem("adminAuth");
        window.location.href = "login.html";
    }
});

// ==========================
// Initialize
// ==========================
document.addEventListener("DOMContentLoaded", () => {
    renderTable();
});
