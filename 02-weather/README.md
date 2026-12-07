# City Weather

A city search and five-day forecast using Open-Meteo's [geocoding](https://open-meteo.com/en/docs/geocoding-api) and [forecast](https://open-meteo.com/en/docs) endpoints. Choose between cities with the same name and toggle °C/°F without issuing another request. The offline sample uses bundled, clearly labeled fictional data after the app is opened. No API key is needed for the public non-commercial endpoint.

## Run and verify

1. From the collection root run `python3 -m http.server 8000` and open `http://localhost:8000/02-weather/`.
2. Search for a city. Try **Use sample data** when the network is unavailable.
3. Run `node --test test.cjs` in this project folder.
4. Interview topic: two dependent HTTP calls, cancellation of outdated requests, normalization, and graceful handling of failures.
