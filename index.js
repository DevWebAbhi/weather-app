#!/usr/bin/env node
const https = require('https');

function getJSON(url, insecure = false) {
  return new Promise((resolve, reject) => {
    const options = new URL(url);
    if (insecure) {
      options.agent = new https.Agent({ rejectUnauthorized: false });
    }

    https
      .get(options, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const json = JSON.parse(data);
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(json);
            } else {
              const err = new Error(`HTTP ${res.statusCode}`);
              err.response = json;
              reject(err);
            }
          } catch (err) {
            reject(err);
          }
        });
      })
      .on('error', (err) => reject(err));
  });
}

async function fetchWithFallback(url) {
  try {
    return await getJSON(url, false);
  } catch (err) {
    // Retry once with insecure TLS if certificate verification fails in some environments
    if (err && err.message && err.message.includes('unable to verify the first certificate')) {
      console.warn('Warning: certificate verification failed — retrying without verification (insecure).');
      return await getJSON(url, true);
    }
    throw err;
  }
}

const weatherCodeMap = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snow fall',
  73: 'Moderate snow fall',
  75: 'Heavy snow fall',
  77: 'Snow grains',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  85: 'Slight snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail'
};

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error('Usage: node index.js "City Name"');
    process.exit(1);
  }

  const city = args.join(' ');

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      city
    )}&count=1&language=en&format=json`;

  const geo = await fetchWithFallback(geoUrl);
    if (!geo.results || geo.results.length === 0) {
      console.error(`City not found: ${city}`);
      process.exit(2);
    }

    const loc = geo.results[0];
    const lat = loc.latitude;
    const lon = loc.longitude;

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`;
  const weather = await fetchWithFallback(weatherUrl);

    if (!weather.current_weather) {
      console.error('Weather data unavailable for:', city);
      process.exit(3);
    }

    const temp = weather.current_weather.temperature;
    const code = weather.current_weather.weathercode;
    const desc = weatherCodeMap[code] || 'Unknown';

    console.log(`Weather in ${loc.name}: ${Math.round(temp)}°C, ${desc}`);
  } catch (err) {
    // If the error has a message, show it cleanly
    console.error('Error:', err && err.message ? err.message : String(err));
    process.exit(4);
  }
}

main();
