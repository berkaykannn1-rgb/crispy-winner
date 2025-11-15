document.addEventListener('DOMContentLoaded', () => {
    // --- Bildirim İzni ve Test Bildirimi ---
    const notificationButton = document.getElementById('izinVerButton');
    if (notificationButton) {
        notificationButton.addEventListener('click', () => {
            // Tarayıcının bildirimleri destekleyip desteklemediğini kontrol et
            if (!("Notification" in window)) {
                alert("Bu tarayıcı bildirimleri desteklemiyor.");
            } else if (Notification.permission === "granted") {
                // İzin zaten verilmişse test bildirimi gönder
                new Notification('Vitamin Hatırlatıcı', {
                    body: 'Bildirimler zaten açık! 💊'
                });
            } else if (Notification.permission !== "denied") {
                // İzin istenmemişse veya reddedilmemişse izin iste
                Notification.requestPermission().then(permission => {
                    if (permission === "granted") {
                        new Notification('Vitamin Hatırlatıcı', {
                            body: 'Harika! Bildirimlerin artık açık.'
                        });
                    }
                });
            }
        });
    }

    // --- Vitamin Takip Günlerini Sıfırlama ---
    const resetButton = document.getElementById('sifirlaButton');
    if (resetButton) {
        resetButton.addEventListener('click', () => {
            // localStorage'daki veriyi temizle (anahtarı kendi kullandığınızla değiştirin)
            localStorage.removeItem('vitaminTakipGunleri');
            alert('Vitamin takip günleriniz başarıyla sıfırlandı!');
            // İsteğe bağlı: Sayfayı yeniden yükleyerek görseli güncelle
            location.reload();
        });
    }
});