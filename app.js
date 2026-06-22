/* ============================================================
   Dashboard Analisis Produk Tokopedia
   Visualisasi Data Produk Tokopedia
   Analisis Produk Marketplace Indonesia
   ============================================================ */

const CSV_FILE = "produk_tokopedia.csv";

let DATA = [];
let chartCategory = null;
let chartRating = null;
let chartPrice = null;
let chartScatter = null;

Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = "#64748B";

const CATEGORY_COLORS = {
  "Kecantikan": "#EC4899",
  "Fashion": "#3B82F6",
  "Elektronik & Aksesoris": "#8B5CF6",
  "Makanan & Minuman": "#F97316",
  "Rumah & Dapur": "#0D9488",
  "Buku & Alat Tulis": "#EAB308",
  "Bayi & Anak": "#22C55E",
  "Olahraga": "#EF4444",
  "Lainnya": "#64748B"
};

/* ===================== UTIL ===================== */

function formatRupiah(value) {
  if (!value || isNaN(value)) return "Rp0";
  if (value >= 1000000000) return `Rp${(value / 1000000000).toFixed(1)}M`;
  if (value >= 1000000) return `Rp${(value / 1000000).toFixed(1)}jt`;
  if (value >= 1000) return `Rp${Math.round(value / 1000)}rb`;
  return `Rp${value}`;
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function parseNumber(value) {
  if (!value) return 0;
  return Number(String(value).replace(/[^\d]/g, "")) || 0;
}

function parseSold(value) {
  if (!value) return 0;

  let text = String(value)
    .toLowerCase()
    .replace("terjual", "")
    .replace("+", "")
    .trim();

  if (!text) return 0;

  if (text.includes("rb")) {
    return (parseFloat(text.replace("rb", "").replace(",", ".")) || 0) * 1000;
  }

  if (text.includes("jt")) {
    return (parseFloat(text.replace("jt", "").replace(",", ".")) || 0) * 1000000;
  }

  return Number(text.replace(/\./g, "").replace(/[^\d]/g, "")) || 0;
}

function parseRating(value) {
  if (!value) return 0;
  return parseFloat(String(value).replace(",", ".")) || 0;
}

function median(values) {
  const clean = values.filter(v => Number(v) > 0);
  if (!clean.length) return 0;

  const sorted = [...clean].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

/* ===================== CATEGORY DETECTION ===================== */

function detectCategory(productName) {
  const text = String(productName || "").toLowerCase();

  const rules = [
    {
      category: "Kecantikan",
      keywords: [
        "sunscreen", "serum", "mascara", "moisturizer", "lip", "liptint",
        "lipstick", "toner", "skincare", "cream", "facial", "wajah",
        "sabun wajah", "masker", "parfum", "eyeliner", "cushion",
        "foundation", "bedak", "shampoo", "hair", "body lotion"
      ]
    },
    {
      category: "Fashion",
      keywords: [
        "kaos", "baju", "kemeja", "celana", "dress", "hijab", "jilbab",
        "rok", "jaket", "hoodie", "sweater", "sepatu", "sandal",
        "tas", "dompet", "topi", "kerudung", "gamis", "blouse",
        "cardigan", "legging", "polo"
      ]
    },
    {
      category: "Elektronik & Aksesoris",
      keywords: [
        "charger", "kabel", "case", "tempered glass", "headset",
        "earphone", "tws", "speaker", "mouse", "keyboard", "powerbank",
        "power bank", "laptop", "hp", "handphone", "iphone", "samsung",
        "xiaomi", "oppo", "realme", "cctv", "webcam", "usb",
        "tripod", "holder", "lampu led"
      ]
    },
    {
      category: "Makanan & Minuman",
      keywords: [
        "dimsum", "kopi", "sambal", "snack", "susu", "teh", "coklat",
        "makanan", "minuman", "mie", "keripik", "beras", "kue",
        "sirup", "jelly", "frozen food", "bumbu", "saus", "abon",
        "madu", "granola"
      ]
    },
    {
      category: "Rumah & Dapur",
      keywords: [
        "botol", "rak", "gelas", "piring", "sendok", "garpu", "panci",
        "wajan", "talenan", "toples", "organizer", "keset", "sprei",
        "bantal", "selimut", "kursi", "meja", "lampu meja", "cermin",
        "tempat sampah", "dispenser", "tumbler"
      ]
    },
    {
      category: "Buku & Alat Tulis",
      keywords: [
        "buku", "novel", "pulpen", "pensil", "notebook", "binder",
        "penghapus", "stabilo", "spidol", "kertas", "map", "penggaris",
        "alat tulis"
      ]
    },
    {
      category: "Bayi & Anak",
      keywords: [
        "bayi", "baby", "stroller", "pampers", "popok", "botol susu",
        "gendongan", "mainan anak", "teether", "mpasi", "telon",
        "selimut bayi", "baju bayi"
      ]
    },
    {
      category: "Olahraga",
      keywords: [
        "olahraga", "jersey", "raket", "futsal", "bola", "dumbbell",
        "yoga", "matras", "gym", "running", "sepeda", "skipping",
        "boxing", "resistance band"
      ]
    }
  ];

  for (const rule of rules) {
    if (rule.keywords.some(keyword => text.includes(keyword))) {
      return rule.category;
    }
  }

  return "Lainnya";
}

/* ===================== CSV PARSER ===================== */

function parseCSV(text) {
  const rows = [];
  let row = [];
  let current = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"' && insideQuotes && nextChar === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      row.push(current.trim());
      current = "";
    } else if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (current || row.length) {
        row.push(current.trim());
        rows.push(row);
        row = [];
        current = "";
      }
    } else {
      current += char;
    }
  }

  if (current || row.length) {
    row.push(current.trim());
    rows.push(row);
  }

  const headers = rows[0].map(h => h.replace(/^"|"$/g, ""));

  return rows.slice(1).map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index] ? row[index].replace(/^"|"$/g, "") : "";
    });
    return obj;
  });
}

/* ===================== FETCH DATA ===================== */

async function fetchTokopediaData() {
  const response = await fetch(CSV_FILE);

  if (!response.ok) {
    throw new Error("Gagal mengambil file CSV");
  }

  const csvText = await response.text();
  const rawRows = parseCSV(csvText);

  DATA = rawRows
    .map(row => {
      const name = row["Nama Produk"] || "-";
      const sold = parseSold(row["Terjual"]);

      return {
        name,
        store: row["Nama Toko"] || "-",
        city: row["Lokasi Toko"] || "Tidak diketahui",
        sold: Number.isFinite(sold) ? sold : 0,
        reviews: parseNumber(row["Jumlah Ulasan"]),
        rating: parseRating(row["Rating"]),
        price: parseNumber(row["Harga (IDR)"]),
        discount: parseNumber(row["Diskon (%)"]),
        url: row["Produk URL"] || "#",
        category: detectCategory(name)
      };
    })
    .filter(item => item.name !== "-" && item.price > 0);
}

/* ===================== FILTER ===================== */

function initFilter() {
  const categoryFilter = document.getElementById("cat-filter");
  const categories = Object.keys(CATEGORY_COLORS);

  categoryFilter.innerHTML = `<option value="all">Semua Kategori</option>`;

  categories.forEach(category => {
    categoryFilter.innerHTML += `<option value="${category}">${category}</option>`;
  });
}

function getFilteredData() {
  const selectedCategory = document.getElementById("cat-filter").value;

  if (selectedCategory === "all") {
    return [...DATA];
  }

  return DATA.filter(item => item.category === selectedCategory);
}

function sortData(data) {
  const sortValue = document.getElementById("sort-filter").value;
  const sorted = [...data];

  if (sortValue === "rating") sorted.sort((a, b) => b.rating - a.rating);
  if (sortValue === "sales") sorted.sort((a, b) => b.sold - a.sold);
  if (sortValue === "reviews") sorted.sort((a, b) => b.reviews - a.reviews);
  if (sortValue === "price_asc") sorted.sort((a, b) => a.price - b.price);
  if (sortValue === "price_desc") sorted.sort((a, b) => b.price - a.price);
  if (sortValue === "discount") sorted.sort((a, b) => b.discount - a.discount);

  return sorted;
}

/* ===================== KPI ===================== */

function updateKPI(data) {
  const total = data.length;

  const avgRating = total
    ? data.reduce((sum, item) => {
        const rating = Number(item.rating);
        return sum + (Number.isFinite(rating) ? rating : 0);
      }, 0) / total
    : 0;

  const medianPrice = median(data.map(item => item.price));

  const totalSold = data.reduce((sum, item) => {
    const sold = Number(item.sold);
    return sum + (Number.isFinite(sold) ? sold : 0);
  }, 0);

  document.getElementById("kpi-total").textContent = formatNumber(total);
  document.getElementById("kpi-rating").textContent = avgRating.toFixed(2);
  document.getElementById("kpi-price").textContent = formatRupiah(medianPrice);
  document.getElementById("kpi-sales").textContent = formatNumber(totalSold);

  document.getElementById("filter-info").textContent =
    `${formatNumber(total)} dari ${formatNumber(DATA.length)} produk`;
}

/* ===================== GROUPING ===================== */

function groupByCategory(data) {
  const result = {};

  data.forEach(item => {
    if (!result[item.category]) {
      result[item.category] = {
        category: item.category,
        total: 0,
        ratingSum: 0,
        ratingCount: 0
      };
    }

    result[item.category].total++;

    const rating = Number(item.rating);
    if (Number.isFinite(rating) && rating > 0) {
      result[item.category].ratingSum += rating;
      result[item.category].ratingCount++;
    }
  });

  return Object.values(result).map(item => ({
    category: item.category,
    total: item.total,
    avgRating: item.ratingCount ? item.ratingSum / item.ratingCount : 0
  }));
}

/* ===================== CHARTS ===================== */

function buildCategoryChart(data) {
  const grouped = groupByCategory(data).sort((a, b) => b.total - a.total);

  if (chartCategory) chartCategory.destroy();

  chartCategory = new Chart(document.getElementById("chart-category"), {
    type: "bar",
    data: {
      labels: grouped.map(item => item.category),
      datasets: [{
        label: "Jumlah Produk",
        data: grouped.map(item => item.total),
        backgroundColor: grouped.map(item => CATEGORY_COLORS[item.category] + "33"),
        borderColor: grouped.map(item => CATEGORY_COLORS[item.category]),
        borderWidth: 2,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          grid: { color: "#F1F5F9" },
          ticks: { font: { size: 10 } }
        },
        y: { grid: { color: "#F1F5F9" } }
      }
    }
  });

  const top = grouped[0];

  document.getElementById("insight-category").textContent =
    top
      ? `Kategori ${top.category} memiliki jumlah produk terbanyak, yaitu ${formatNumber(top.total)} produk.`
      : "Data kategori belum tersedia.";
}

function buildRatingChart(data) {
  const grouped = groupByCategory(data)
    .filter(item => item.avgRating > 0)
    .sort((a, b) => b.avgRating - a.avgRating);

  if (chartRating) chartRating.destroy();

  chartRating = new Chart(document.getElementById("chart-rating"), {
    type: "bar",
    data: {
      labels: grouped.map(item => item.category),
      datasets: [{
        label: "Rata-rata Rating",
        data: grouped.map(item => item.avgRating.toFixed(2)),
        backgroundColor: grouped.map(item => CATEGORY_COLORS[item.category] + "33"),
        borderColor: grouped.map(item => CATEGORY_COLORS[item.category]),
        borderWidth: 2,
        borderRadius: 8
      }]
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          min: 0,
          max: 5,
          grid: { color: "#F1F5F9" }
        },
        y: { grid: { color: "#F1F5F9" } }
      }
    }
  });

  const top = grouped[0];

  document.getElementById("insight-rating").textContent =
    top
      ? `Kategori ${top.category} memiliki rata-rata rating tertinggi, yaitu ${top.avgRating.toFixed(2)} dari skala 5.`
      : "Data rating belum tersedia.";
}

function buildPriceChart(data) {
  const segments = {
    "Budget < Rp50rb": data.filter(item => item.price < 50000).length,
    "Ekonomis Rp50–150rb": data.filter(item => item.price >= 50000 && item.price <= 150000).length,
    "Premium > Rp150rb": data.filter(item => item.price > 150000).length
  };

  if (chartPrice) chartPrice.destroy();

  chartPrice = new Chart(document.getElementById("chart-price-dist"), {
    type: "doughnut",
    data: {
      labels: Object.keys(segments),
      datasets: [{
        data: Object.values(segments),
        backgroundColor: ["#EFF6FF", "#F0FDFA", "#FFF0E6"],
        borderColor: ["#3B82F6", "#0D9488", "#F97316"],
        borderWidth: 2,
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "65%",
      plugins: {
        legend: {
          position: "bottom",
          labels: { boxWidth: 12, boxHeight: 12 }
        }
      }
    }
  });

  const topSegment = Object.entries(segments).sort((a, b) => b[1] - a[1])[0];

  document.getElementById("insight-price").textContent =
    `${topSegment[0]} menjadi segmen harga paling dominan dengan ${formatNumber(topSegment[1])} produk.`;
}

function buildScatterChart(data) {
  const scatterData = data
    .filter(item => item.price > 0 && item.rating > 0)
    .slice(0, 1500);

  if (chartScatter) chartScatter.destroy();

  chartScatter = new Chart(document.getElementById("chart-scatter"), {
    type: "scatter",
    data: {
      datasets: Object.keys(CATEGORY_COLORS).map(category => {
        const categoryData = scatterData.filter(item => item.category === category);

        return {
          label: category,
          data: categoryData.map(item => ({
            x: item.price,
            y: item.rating,
            sold: item.sold,
            name: item.name
          })),
          backgroundColor: CATEGORY_COLORS[category] + "99",
          pointRadius: categoryData.map(item =>
            Math.min(10, Math.max(3, Math.sqrt(Number(item.sold) || 1) / 150))
          ),
          pointHoverRadius: 8
        };
      })
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { boxWidth: 10, boxHeight: 10 }
        },
        tooltip: {
          callbacks: {
            label: context => {
              const raw = context.raw;
              return [
                ` ${raw.name.substring(0, 45)}...`,
                ` Harga: ${formatRupiah(raw.x)}`,
                ` Rating: ${raw.y}`,
                ` Terjual: ${formatNumber(raw.sold)}`
              ];
            }
          }
        }
      },
      scales: {
        x: {
          title: { display: true, text: "Harga Produk" },
          ticks: {
            callback: value => formatRupiah(value)
          },
          grid: { color: "#F1F5F9" }
        },
        y: {
          min: 3.5,
          max: 5.1,
          title: { display: true, text: "Rating" },
          grid: { color: "#F1F5F9" }
        }
      }
    }
  });

  document.getElementById("insight-scatter").textContent =
    "Scatter plot menunjukkan hubungan harga dan rating produk. Warna titik dibedakan berdasarkan kategori hasil klasifikasi nama produk, sedangkan ukuran titik menggambarkan volume penjualan.";
}

function updateCharts(data) {
  buildCategoryChart(data);
  buildRatingChart(data);
  buildPriceChart(data);
  buildScatterChart(data);
}

/* ===================== TABLE ===================== */

function updateTable(data) {
  const tbody = document.getElementById("product-table-body");
  const sorted = sortData(data).slice(0, 10);

  if (!sorted.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="loading-cell">Data tidak ditemukan.</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = sorted.map(item => `
    <tr>
      <td>
        <a class="product-link" href="${item.url}" target="_blank" rel="noopener">
          ${item.name}
        </a>
        <div class="table-subtext">${item.store}</div>
      </td>

      <td>
        <span
          class="category-badge"
          style="background:${CATEGORY_COLORS[item.category]}22; color:${CATEGORY_COLORS[item.category]};">
          ${item.category}
        </span>
      </td>

      <td class="mono">${formatRupiah(item.price)}</td>

      <td>
        <span class="rating-badge">⭐ ${item.rating.toFixed(1)}</span>
      </td>

      <td class="mono">${formatNumber(item.sold)}</td>

      <td>${item.city}</td>
    </tr>
  `).join("");
}

/* ===================== DASHBOARD ===================== */

function updateDashboard() {
  const filteredData = getFilteredData();

  updateKPI(filteredData);
  updateCharts(filteredData);
  updateTable(filteredData);
}

/* ===================== INIT ===================== */

async function init() {
  try {
    document.getElementById("filter-info").textContent = "Mengambil data...";

    await fetchTokopediaData();

    initFilter();
    updateDashboard();

    document.getElementById("cat-filter").addEventListener("change", updateDashboard);
    document.getElementById("sort-filter").addEventListener("change", updateDashboard);

  } catch (error) {
    console.error(error);

    document.getElementById("filter-info").textContent = "Gagal memuat data";

    document.getElementById("product-table-body").innerHTML = `
      <tr>
        <td colspan="6" class="loading-cell">
          Gagal membaca produk_tokopedia.csv. Pastikan file CSV ada di folder yang sama dan dijalankan melalui Live Server.
        </td>
      </tr>
    `;
  }
}

document.addEventListener("DOMContentLoaded", init);