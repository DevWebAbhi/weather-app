# Weather CLI

Simple Node.js CLI that fetches the current weather for a city using Open-Meteo's free APIs (no API key required).

Usage

```bash
node index.js "London"
```

Example output

```
Weather in London: 15°C, Clear sky
```

Notes

- Uses Open-Meteo Geocoding API to resolve city -> latitude/longitude
- Uses Open-Meteo Forecast API to fetch current weather (current_weather=true)
- No external npm dependencies; uses Node's built-in `https` module. Node 14+ should work, though a newer Node is recommended.

Exit codes

- 0: success
- 1: missing argument / usage
- 2: city not found
- 3: weather data unavailable
- 4: network or other error
# weather-app