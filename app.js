// Service Worker'ı kaydet
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(function(registration) {
        console.log('Service Worker başarıyla kaydedildi:', registration);
    }).catch(function(error) {
        console.log('Service Worker kaydı başarısız:', error);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const b12Reminder = {
        card: document.getElementById('b12-reminder'),
        text: document.querySelector('#b12-reminder .reminder-text'),
        button: document.querySelector('#b12-reminder .take-button'),
    };
    const dVitaminReminder = {
        card: document.getElementById('d-vitamin-reminder'),
        text: document.querySelector('#d-vitamin-reminder .reminder-text'),
        button: document.querySelector('#d-vitamin-reminder .take-button'),
    };
    const permissionButton = document.getElementById('notification-permission');
    const resetButton = document.getElementById('reset-vitamins');
    const testNotificationButton = document.getElementById('test-notification');


    // Bildirim izni isteme butonu
    permissionButton.addEventListener('click', () => {
        console.log('Bildirim izni isteniyor...');
        console.log('Mevcut izin durumu:', Notification.permission);
        
        Notification.requestPermission().then(permission => {
            console.log('İzin yanıtı:', permission);
            if (permission === 'granted') {
                alert('Bildirimlere izin verildi!');
                permissionButton.style.display = 'none';
                
                // Test bildirimi gönder
                try {
                    new Notification('Vitamin Hatırlatıcı', {
                        body: 'Bildirimler başarıyla açıldı! 💊',
                        requireInteraction: true
                    });
                } catch (e) {
                    console.error('Bildirim gönderilemedi:', e);
                }
                
                initialize(); // İzin verildikten sonra başlat
            } else {
                alert('Bildirimler olmadan hatırlatma yapamayız :(');
            }
        }).catch(err => {
            console.error('İzin hatası:', err);
            alert('Bildirim izni hatası: ' + err.message);
        });
    });

    function showNotification(vitaminName, bodyText) {
        if (Notification.permission === 'granted') {
            navigator.serviceWorker.ready.then(registration => {
                registration.showNotification(vitaminName, {
                    body: bodyText,
                    icon: 'images/icon-192.png', // Bir ikon dosyası ekleyebilirsin
                    vibrate: [200, 100, 200], // Titreşim deseni
                });
            });
        }
    }

    function handleTakeVitamin(event) {
        const vitamin = event.target.dataset.vitamin;
        const now = new Date().getTime();

        if (vitamin === 'b12') {
            localStorage.setItem('lastB12', now);
        } else if (vitamin === 'd') {
            localStorage.setItem('lastD', now);
        }

        checkReminders(); // Ekranı güncelle
    }

    b12Reminder.button.addEventListener('click', handleTakeVitamin);
    dVitaminReminder.button.addEventListener('click', handleTakeVitamin);

    // Sayaçları sıfırlama butonu
    resetButton.addEventListener('click', () => {
        localStorage.removeItem('lastB12');
        localStorage.removeItem('lastD');
        alert('B12 ve D vitamini sayaçları sıfırlandı!');
        location.reload();
    });

    // Test bildirimi butonu
    testNotificationButton.addEventListener('click', () => {
        console.log('Test bildirimi butonu tıklandı');
        console.log('Notification API mevcut mu?', 'Notification' in window);
        console.log('İzin durumu:', Notification.permission);
        
        if (!('Notification' in window)) {
            alert('Bu tarayıcı bildirimleri desteklemiyor!');
            return;
        }
        
        if (Notification.permission === 'granted') {
            console.log('Bildirim gönderiliyor...');
            try {
                // Basit bir bildirim gönder (mobil uyumlu)
                const notification = new Notification('Test Bildirimi 🔔', {
                    body: 'Bu bir deneme bildirimidir! 💊',
                    tag: 'test-notification',
                    requireInteraction: false,
                    silent: false
                });
                
                notification.onclick = function() {
                    console.log('Bildirime tıklandı');
                    window.focus();
                    this.close();
                };
                
                notification.onerror = function(e) {
                    console.error('Bildirim hatası:', e);
                };
                
                console.log('Bildirim oluşturuldu:', notification);
            } catch (error) {
                console.error('Bildirim hatası:', error);
                alert('Bildirim gönderilemedi: ' + error.message);
            }
        } else if (Notification.permission === 'denied') {
            alert('Bildirim izni reddedilmiş. Tarayıcı ayarlarından izin vermelisiniz.');
        } else {
            // İzin verilmemişse izin iste
            console.log('İzin isteniyor...');
            Notification.requestPermission().then(permission => {
                console.log('İzin yanıtı:', permission);
                if (permission === 'granted') {
                    // İzin verildiyse hemen bildirim gönder
                    const notification = new Notification('Test Bildirimi 🔔', {
                        body: 'Harika! Bildirimler çalışıyor! 💊'
                    });
                    permissionButton.style.display = 'none';
                } else {
                    alert('Bildirim izni reddedildi.');
                }
            }).catch(err => {
                console.error('İzin hatası:', err);
                alert('İzin hatası: ' + err.message);
            });
        }
    });

    function checkReminders() {
        const now = new Date().getTime();
        const oneDay = 24 * 60 * 60 * 1000;

        // B12 Kontrolü (2 günde bir)
        const lastB12 = localStorage.getItem('lastB12');
        if (!lastB12 || (now - parseInt(lastB12) > 2 * oneDay)) {
            b12Reminder.text.textContent = "B12 vitaminini içme zamanı!";
            b12Reminder.button.style.display = 'block';
            showNotification('Vitamin Zamanı!', 'Bugün B12 vitaminini içmeyi unutma!');
        } else {
            const nextB12 = new Date(parseInt(lastB12) + 2 * oneDay);
            b12Reminder.text.textContent = `B12 için sonraki tarih: ${nextB12.toLocaleDateString()}`;
            b12Reminder.button.style.display = 'none';
        }

        // D Vitamini Kontrolü (5 günde bir)
        const lastD = localStorage.getItem('lastD');
        if (!lastD || (now - parseInt(lastD) > 5 * oneDay)) {
            dVitaminReminder.text.textContent = "D vitaminini içme zamanı!";
            dVitaminReminder.button.style.display = 'block';
            showNotification('Vitamin Zamanı!', 'Bugün D vitaminini içmeyi unutma!');
        } else {
            const nextD = new Date(parseInt(lastD) + 5 * oneDay);
            dVitaminReminder.text.textContent = `D Vitamini için sonraki tarih: ${nextD.toLocaleDateString()}`;
            dVitaminReminder.button.style.display = 'none';
        }
    }

    function initialize() {
        // Sayfa yüklendiğinde kontrolleri başlat
        if (Notification.permission === 'granted') {
            permissionButton.style.display = 'none';
            checkReminders();
        } else {
            permissionButton.style.display = 'block';
        }
    }

    initialize();
});

// Örnek: Vitamin içildiğinde tarihi güncellemek için konsoldan çağırabilirsiniz.
// localStorage.setItem('lastB12', new Date().getTime());
// localStorage.setItem('lastD', new Date().getTime());
// Verileri sıfırlamak için:
// localStorage.clear();