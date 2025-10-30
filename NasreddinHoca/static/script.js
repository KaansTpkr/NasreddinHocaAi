const sendBtn = document.getElementById("send-btn");
const userInput = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const musicVolumeSlider = document.getElementById("musicVolume");
const volumeValue = document.getElementById("volumeValue");

sendBtn.addEventListener("click", sendMessage);
userInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
});

function addMessage(text, sender) {
    const msg = document.createElement("div");
    msg.classList.add("message", sender);
    msg.textContent = text;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}


// --- MOD DEĞİŞTİRME BUTONLARI ---
const mod1 = document.getElementById("mod1");
const mod2 = document.getElementById("mod2");


// Aktif modu takip etmek için
let activeMode = 1;

mod1.addEventListener("click", () => changeMode(1));
mod2.addEventListener("click", () => changeMode(2));


const hocaImg = document.getElementById("hoca-img");

function updateHocaImage(mode) {
    if(mode === 1){
        hocaImg.src = "/static/images/normal_hoca.png";
    } else if(mode === 2){
        hocaImg.src = "/static/images/kuran_hoca.png";
    }
}

// Mod değiştirme Butonları
async function changeMode(mode) {
    try {
        const response = await fetch("/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: `/mod ${mode}` })
        });

        const data = await response.json();
        addMessage(data.reply, "bot");

        // Aktif butonu güncelle
        activeMode = mode;
        // Arka planı değiştir
        document.body.classList.remove("mode-normal", "mode-kuran");
        if (mode === 1) {
            document.body.classList.add("mode-normal");
        } else if (mode === 2) {
            document.body.classList.add("mode-kuran");
        }
        mod1.classList.toggle("active", mode === 1);
        mod2.classList.toggle("active", mode === 2);
        playMusicForMode(mode);
        updateHocaImage(mode);

    } catch (error) {
        addMessage("⚠️ Mod değiştirilemedi!", "bot");
        console.error(error);
    }
    
}

// 🎶 MÜZİK KONTROLÜ
const normalMusic = document.getElementById("normalMusic");
const kuranMusic = document.getElementById("kuranMusic");

// Başlangıç ses seviyesi
normalMusic.volume = musicVolumeSlider.value;
kuranMusic.volume = musicVolumeSlider.value;

musicVolumeSlider.addEventListener("input", () => {
    normalMusic.volume = musicVolumeSlider.value;
    kuranMusic.volume = musicVolumeSlider.value;
    volumeValue.textContent = Math.round(musicVolumeSlider.value * 100) + "%";
});

// Müzikleri durdurup yeni moda göre oynat
function playMusicForMode(mode) {
    // Hepsini durdur
    if (!isMusicOn) return; // Eğer müzik kapalıysa hiçbir şey yapma
    normalMusic.pause();
    kuranMusic.pause();
    normalMusic.currentTime = 0;
    kuranMusic.currentTime = 0;

    if (mode === 1) {
        normalMusic.play();
    } else if (mode === 2) {
        kuranMusic.play();
    }
}


// 🎧 MÜZİK KONTROL BUTONU
const toggleMusicBtn = document.getElementById("toggleMusic");
let isMusicOn = true; // Varsayılan: açık

toggleMusicBtn.addEventListener("click", () => {
    isMusicOn = !isMusicOn; // Durumu tersine çevir

    if (isMusicOn) {
        toggleMusicBtn.textContent = "🔊 Müzik Kapat";
        playMusicForMode(activeMode); // Mevcut modun müziğini yeniden çal
    } else {
        toggleMusicBtn.textContent = "🔇 Müzik Aç";
        normalMusic.pause();
        kuranMusic.pause();
    }
});

async function sendMessage() {
    const text = userInput.value.trim();
    if (text === "") return;

    addMessage(text, "user");
    userInput.value = "";

    // Flask backend’e mesaj gönderiyoruz
    try {
        const response = await fetch("/ask", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: text })
        });

        const data = await response.json();
        addMessage(data.reply, "bot");
    } catch (error) {
        addMessage("⚠️ Sunucuya bağlanılamadı!", "bot");
        console.error(error);
    }
}