// Variables globales
let weatherData = null;
let config = null;

// Fonction pour charger la configuration
async function loadConfig() {
    try {
        const response = await fetch('conf.json');
        if (!response.ok) {
            throw new Error('Impossible de charger la configuration');
        }
        config = await response.json();
        console.log('Configuration chargée:', config);
        return config;
    } catch (error) {
        console.error('Erreur lors du chargement de la configuration:', error);
        displayError('Erreur de configuration');
        return null;
    }
}

// Fonction pour récupérer les données météo
async function fetchWeatherData() {
    if (!config) {
        console.error('Configuration non chargée');
        return;
    }

    // Vérifier le cache (valide 10 minutes)
    const cached = localStorage.getItem("weatherData");
    const cachedTime = localStorage.getItem("weatherTime");

    if (cached && cachedTime && (Date.now() - cachedTime < 10 * 60 * 1000)) {
        console.log("Données chargées depuis le cache");
        displayWeather(JSON.parse(cached));
        return;
    }

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${config.city},${config.country}&appid=${config.apiKey}&units=metric&lang=fr`;
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Erreur HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        weatherData = data;

        // 🔥 Sauvegarder dans le cache
        localStorage.setItem("weatherData", JSON.stringify(data));
        localStorage.setItem("weatherTime", Date.now());
        
        displayWeather(data);
        
        console.log('Données météo récupérées:', data);
    } catch (error) {

        if (error.message.includes("429")) {
            displayError("Trop de requêtes — l’API vous limite temporairement. Réessayez plus tard.");
            return;
        }

        console.error('Erreur lors de la récupération des données:', error);
        displayError('Erreur de récupération des données météo');
    }
}


// Fonction pour afficher la météo
function displayWeather(data) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    const timeStr = now.toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });

    const weatherIcon = getWeatherIcon(data.weather[0].main);
    
    const html = `
        <div class="header">
            <div class="city-name">${data.name}</div>
            <div class="date-time">${dateStr} - ${timeStr}</div>
        </div>
        
        <div class="weather-main">
            <div class="weather-icon">${weatherIcon}</div>
            <div class="temperature">${Math.round(data.main.temp)}°C</div>
            <div class="description">${data.weather[0].description}</div>
        </div>
        
        <div class="weather-details">
            <div class="detail-item">
                <div class="detail-label">Ressenti</div>
                <div class="detail-value">${Math.round(data.main.feels_like)}°C</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Humidité</div>
                <div class="detail-value">${data.main.humidity}%</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Vent</div>
                <div class="detail-value">${Math.round(data.wind.speed * 3.6)} km/h</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Pression</div>
                <div class="detail-value">${data.main.pressure} hPa</div>
            </div>
        </div>
        
        <div class="last-update">
            Dernière mise à jour : ${timeStr}
        </div>
    `;
    
    document.getElementById('app').innerHTML = html;
}

// Fonction pour obtenir l'icône météo
function getWeatherIcon(condition) {
    const icons = {
        'Clear': '☀️',
        'Clouds': '☁️',
        'Rain': '🌧️',
        'Drizzle': '🌦️',
        'Thunderstorm': '⛈️',
        'Snow': '❄️',
        'Mist': '🌫️',
        'Fog': '🌫️',
        'Haze': '🌫️'
    };
    return icons[condition] || '🌤️';
}

// Fonction pour afficher une erreur
function displayError(message = 'Erreur lors du chargement des données météo') {
    document.getElementById('app').innerHTML = `
        <div class="error">
            ❌ ${message}<br>
            Vérifiez la configuration de la ville.
        </div>
    `;
}

// Fonction d'initialisation
async function init() {
    // Charger la configuration
    await loadConfig();
    
    if (config) {
        // Récupérer les données météo
        await fetchWeatherData();
        
        // Rafraîchissement automatique toutes les heures (3600000 ms = 1 heure)
        setInterval(fetchWeatherData, 3600000);
        
        console.log('Application météo initialisée. Rafraîchissement automatique toutes les heures.');
    }
}

// Démarrer l'application au chargement de la page
init();