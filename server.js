const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Omogućujemo CORS kako bi klijent (frontend) mogao nesmetano slati zahtjeve
app.use(cors());

// Jednostavan cache u memoriji
let cachedData = null;
let lastFetchTime = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minuta u milisekundama

// Ruta koja vraća tečajeve u JSON obliku
app.get('/api/rates', async (req, res) => {
    const currentTime = Date.now();

    // Ako imamo svježe podatke u cacheu, vrati ih odmah
    if (cachedData && (currentTime - lastFetchTime < CACHE_DURATION)) {
        console.log("Poslužujem podatke iz cachea...");
        return res.json(cachedData);
    }

    // U suprotnom, dohvati nove podatke s javnog API-ja
    try {
        console.log("Dohvaćam svježe podatke s javnog API-ja...");
        const response = await axios.get('https://open.er-api.com/v6/latest/EUR');
        
        // Spremamo samo ono što nam treba
        cachedData = {
            base: response.data.base_code,
            date: response.data.time_last_update_utc,
            rates: response.data.rates
        };
        lastFetchTime = currentTime;

        res.json(cachedData);
    } catch (error) {
        console.error("Greška pri dohvaćanju tečajeva:", error.message);
        res.status(500).json({ error: "Nemoguće dohvatiti tečajne liste." });
    }
});

app.listen(PORT, () => {
    console.log(`REST servis pokrenut na http://localhost:${PORT}`);
});