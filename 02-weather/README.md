# City Weather

An India-wide place search and five-day forecast using Open-Meteo's [geocoding](https://open-meteo.com/en/docs/geocoding-api) and [forecast](https://open-meteo.com/en/docs) endpoints. Choose between cities with the same name and toggle °C/°F without issuing another request. The offline sample uses bundled, clearly labeled fictional data after the app is opened. No API key is needed for the public non-commercial endpoint.

## Run and verify

1. From the collection root run `python3 -m http.server 8000` and open `http://localhost:8000/02-weather/`.
2. Rajahmundry loads by default; click **Kakinada** to switch. Search any indexed city, district, state or union territory with **All India**, or narrow to **Andhra Pradesh**. State and district results use the location’s mapped point. Try **Use sample data** when the network is unavailable.
3. Run `node --test test.cjs` in this project folder.
4. Interview topic: two dependent HTTP calls, cancellation of outdated requests, normalization, and graceful handling of failures.

## Administrative place data

`india-areas.js` is a compact extract of ADM1 and ADM2 locations from the [GeoNames India dump](https://download.geonames.org/export/dump/IN.zip), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We retained English names, administrative codes, and rounded coordinate points; this dataset can lag boundary or naming changes. The app does not request device location.

## Read the full forecast

The current panel lists feels-like temperature, humidity, wind and next-hour precipitation probability. Scroll through the next 24 hours or expand a day for local sunrise/sunset, UV, rain and wind. The daily humidity range is derived from hourly values. Forecast times are local to the selected location. The CSS uses a light sky-and-amber palette independently of the portfolio theme.

The temperature trend uses the same hourly readings as the cards and does not make another API request. The high and low include the time of the first matching reading; the chart remains paired with text values for accessibility.
