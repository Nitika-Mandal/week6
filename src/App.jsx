import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [city, setCity] = useState("Kathmandu");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load Kathmandu weather when the app starts
  useEffect(() => {
    getWeather("Kathmandu");
  }, []);

  async function getWeather(cityName) {
    setLoading(true);
    setError("");

    try {
      // Get latitude and longitude of the city
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1`
      );

      const geoData = await geoResponse.json();

      if (!geoData.results) {
        throw new Error("City not found");
      }

      const latitude = geoData.results[0].latitude;
      const longitude = geoData.results[0].longitude;
      const cityResult = geoData.results[0].name;

      // Get weather data
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code`
      );

      const weatherData = await weatherResponse.json();

      setWeather({
        city: cityResult,
        temperature: weatherData.current.temperature_2m,
        humidity: weatherData.current.relative_humidity_2m,
        weatherCode: weatherData.current.weather_code,
      });
    } catch (err) {
      setError(err.message);
      setWeather(null);
    }

    setLoading(false);
  }

  function searchWeather() {
    if (city.trim() === "") {
      setError("Please enter a city name.");
      return;
    }

    getWeather(city);
  }

  function getWeatherCondition(code) {
    if (code === 0) return "☀️ Clear Sky";
    if (code >= 1 && code <= 3) return "⛅ Partly Cloudy";
    if (code >= 45 && code <= 48) return "🌫️ Fog";
    if (code >= 51 && code <= 67) return "🌧️ Rain";
    if (code >= 71 && code <= 77) return "❄️ Snow";
    if (code >= 95 && code <= 99) return "⛈️ Thunderstorm";

    return "🌤️ Unknown";
  }

  return (
    <div className="container">
      <h1>🌤 Weather Information</h1>

      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              searchWeather();
            }
          }}
        />

        <button onClick={searchWeather}>Search</button>
      </div>

      {loading && <h2 className="loading">Loading...</h2>}

      {error && <h2 className="error">{error}</h2>}

      {!loading && weather && (
        <div className="card">
          <h2>{weather.city}</h2>

          <p>
            <strong>🌡 Temperature:</strong> {weather.temperature} °C
          </p>

          <p>
            <strong>🌤 Condition:</strong>{" "}
            {getWeatherCondition(weather.weatherCode)}
          </p>

          <p>
            <strong>💧 Humidity:</strong> {weather.humidity}%
          </p>
        </div>
      )}
    </div>
  );
}

export default App;