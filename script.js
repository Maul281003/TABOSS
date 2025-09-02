let keluhanDipilih = [];
let tanamanDipilih = "";
let pasienData = {};

// Navigasi antar halaman
function nextPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");

  // Auto balik ke welcome di final
  if (id === "final") {
    setTimeout(() => {
      nextPage("welcome");
      resetData(); // Reset data setelah selesai
    }, 10000);
  }
}

function goBack(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// Reset data untuk pasien baru
function resetData() {
  keluhanDipilih = [];
  tanamanDipilih = "";
  pasienData = {};
  document.getElementById("nama").value = "";
  document.getElementById("umur").value = "";
  document.querySelectorAll(".option").forEach(o => o.classList.remove("active"));
}

// Input pasien - FIXED ENDPOINT
function submitPasien() {
  let nama = document.getElementById("nama").value.trim();
  let umur = document.getElementById("umur").value.trim();

  if (nama && umur) {
    // Simpan data pasien sementara
    pasienData = { nama, umur };
    
    console.log("Data pasien:", pasienData);
    nextPage("keluhan");
  } else {
    alert("Isi data pasien dulu!");
  }
}

// Pilih keluhan
function toggleKeluhan(el, keluhan) {
  el.classList.toggle("active");
  if (keluhanDipilih.includes(keluhan)) {
    keluhanDipilih = keluhanDipilih.filter(k => k !== keluhan);
  } else {
    keluhanDipilih.push(keluhan);
  }
}

function submitKeluhan() {
  if (keluhanDipilih.length === 0) {
    alert("Pilih minimal 1 keluhan!");
    return;
  }

  let hasil = "Berdasarkan keluhan: " + keluhanDipilih.join(", ") + 
              ", kemungkinan penyakit adalah Flu Ringan.";
  document.getElementById("diagnosisText").innerText = hasil;

  nextPage("diagnosis");

  // Setelah delay 3 detik, otomatis lanjut ke tanaman
  setTimeout(() => {
    nextPage("tanaman");
  }, 3000);
}

// Pilih tanaman
function selectTanaman(el, tanaman) {
  document.querySelectorAll("#tanaman .option").forEach(o => o.classList.remove("active"));
  el.classList.add("active");
  tanamanDipilih = tanaman;

  // Enable tombol pilih tanaman
  document.getElementById("pilihTanamanBtn").disabled = false;
  document.getElementById("pilihTanamanBtn").innerText = `Pilih ${tanaman}`;

  // Update aturan pengolahan
  const aturanMap = {
    'Jahe': 'Iris jahe segar 3-4 ruas, rebus dengan 2 gelas air hingga tersisa 1 gelas. Tambahkan madu secukupnya. Minum 2x sehari selagi hangat.',
    'Kunyit': 'Parut kunyit segar 2 rimpang, rebus dengan 1 gelas air selama 15 menit. Saring dan minum 2x sehari setelah makan.',
    'Temulawak': 'Iris temulawak kering 5-6 potong, seduh dengan air panas 200ml selama 10 menit. Minum 3x sehari sebelum makan.'
  };
  
  document.getElementById("aturanText").innerHTML = 
    `<strong>Pengolahan ${tanaman}:</strong><br>${aturanMap[tanaman]}`;
}

// Submit tanaman dan lanjut ke aturan
function submitTanaman() {
  if (!tanamanDipilih) {
    alert("Pilih tanaman dulu!");
    return;
  }
  nextPage("aturan");
}

// FUNGSI BARU: Kirim semua data ke backend sekaligus
function submitSemuaData() {
  if (!tanamanDipilih) {
    alert("Pilih tanaman herbal dulu!");
    return;
  }

  // Show loading
  document.getElementById("saveLoading").classList.remove("hidden");
  document.getElementById("selesaiBtn").disabled = true;

  // Gabungkan semua data
  const dataLengkap = {
    nama: pasienData.nama,
    umur: parseInt(pasienData.umur),
    suhu: "Normal", // Default atau bisa ditambah input
    tensi: "Normal", // Default atau bisa ditambah input  
    keluhan: keluhanDipilih,
    penyakit: "Flu Ringan", // Dari hasil diagnosis
    tanaman: tanamanDipilih
  };

  console.log("Mengirim data ke backend:", dataLengkap);

  // Kirim ke backend dengan endpoint yang benar
  fetch("http://localhost:5000/save", {
    method: "POST",
    headers: { 
      "Content-Type": "application/json"
    },
    body: JSON.stringify(dataLengkap)
  })
  .then(response => {
    console.log("Status response:", response.status);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  })
  .then(data => {
    console.log("✅ Berhasil disimpan:", data);
    
    // Hide loading, show success
    document.getElementById("saveLoading").classList.add("hidden");
    document.getElementById("saveSuccess").classList.remove("hidden");
    
    // Update summary di final page
    document.getElementById("summaryContent").innerHTML = `
      <p><strong>Nama:</strong> ${pasienData.nama}</p>
      <p><strong>Umur:</strong> ${pasienData.umur} tahun</p>
      <p><strong>Keluhan:</strong> ${keluhanDipilih.join(", ")}</p>
      <p><strong>Diagnosis:</strong> Flu Ringan</p>
      <p><strong>Tanaman:</strong> ${tanamanDipilih}</p>
    `;
    
    // Tunggu 2 detik, lalu ke final page
    setTimeout(() => {
      nextPage("final");
      startCountdown();
    }, 2000);
  })
  .catch(error => {
    console.error("❌ Error:", error);
    
    // Hide loading
    document.getElementById("saveLoading").classList.add("hidden");
    document.getElementById("selesaiBtn").disabled = false;
    
    alert("Gagal menyimpan data: " + error.message);
  });
}

// Countdown timer untuk final page
function startCountdown() {
  let counter = 10;
  const countdownEl = document.getElementById("countdown");
  
  const timer = setInterval(() => {
    counter--;
    countdownEl.textContent = counter;
    
    if (counter <= 0) {
      clearInterval(timer);
      nextPage("welcome");
      resetData();
    }
  }, 1000);
}