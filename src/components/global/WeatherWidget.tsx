const WEATHER_DATA_FALLBACK = {
  temp: 32,
  condition: "Mostly Clear",
  high: 34,
  low: 26,
  location: "Dhaka",
  humidity: 60,
  wind: 8,
  alert: "Normal weather",
  icon: "partly-cloudy",
};

// Map WMO codes to our SVG icons and descriptions
const parseWeatherCode = (code: number) => {
  if (code === 0) return { icon: "sunny", text: "Clear sky" };
  if (code === 1 || code === 2) return { icon: "partly-cloudy", text: "Partly cloudy" };
  if (code === 3) return { icon: "cloudy", text: "Overcast" };
  if (code >= 45 && code <= 48) return { icon: "cloudy", text: "Fog" };
  if (code >= 51 && code <= 67) return { icon: "rainy", text: "Rain" };
  if (code >= 71 && code <= 77) return { icon: "rainy", text: "Snow" };
  if (code >= 80 && code <= 82) return { icon: "rainy", text: "Rain showers" };
  if (code >= 95) return { icon: "rainy", text: "Thunderstorm" };
  return { icon: "partly-cloudy", text: "Clear" };
};

// SF Symbol-style SVG weather icons
const WeatherIcon = ({ type, size = 36 }: { type: string; size?: number }) => {
  const s = size;
  if (type === "sunny") return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="4.5" fill="#FFD60A" />
      {[0,45,90,135,180,225,270,315].map((deg, i) => (
        <line key={i} x1="12" y1="2.5" x2="12" y2="5"
          stroke="#FFD60A" strokeWidth="2" strokeLinecap="round"
          transform={`rotate(${deg} 12 12)`} />
      ))}
    </svg>
  );
  if (type === "rainy") return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path d="M6 13a5 5 0 1 1 9.9-1H17a3 3 0 0 1 0 6H7a4 4 0 0 1-1-7.87" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" fill="none"/>
      <line x1="9" y1="19" x2="7" y2="22" stroke="#64D2FF" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="13" y1="19" x2="11" y2="22" stroke="#64D2FF" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
  if (type === "cloudy") return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path d="M5 13a5 5 0 1 1 9.9-1H16a3 3 0 0 1 0 6H7a4 4 0 0 1-2-7.46" stroke="rgba(200,210,230,0.8)" strokeWidth="1.5" fill="rgba(200,210,230,0.12)"/>
    </svg>
  );
  // Moon icon (for night / partly-cloudy-night)
  if (type === "moon") return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="rgba(200,220,255,0.9)" strokeWidth="1.6" fill="rgba(160,180,255,0.15)" strokeLinejoin="round"/>
    </svg>
  );
  // partly-cloudy default
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="8.5" r="3.5" fill="#FFD60A" opacity="0.95"/>
      {[0,60,120,180,240,300].map((deg, i) => (
        <line key={i} x1="9" y1="1.5" x2="9" y2="3.2"
          stroke="#FFD60A" strokeWidth="1.6" strokeLinecap="round"
          transform={`rotate(${deg} 9 8.5)`} />
      ))}
      <path d="M8 14a4.5 4.5 0 1 1 8.9-.9H18a2.8 2.8 0 0 1 0 5.6H9a3.4 3.4 0 0 1-1-6.35"
        stroke="rgba(255,255,255,0.82)" strokeWidth="1.4" fill="rgba(255,255,255,0.14)"/>
    </svg>
  );
};

import { useState, useEffect } from 'react';
import { LiquidGlassCard } from '../../../components/uilayouts/liquid-glass';

interface WeatherWidgetProps {
  compact?: boolean;
}

export default function WeatherWidget({ compact }: WeatherWidgetProps) {
  const [weatherData, setWeatherData] = useState(WEATHER_DATA_FALLBACK);

  useEffect(() => {
    const fetchWeather = async (lat: number, lon: number, locationName: string) => {
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`);
        const data = await res.json();
        if (data && data.current) {
          const parsed = parseWeatherCode(data.current.weather_code);
          setWeatherData({
            temp: Math.round(data.current.temperature_2m),
            condition: parsed.text,
            high: Math.round(data.daily.temperature_2m_max[0]),
            low: Math.round(data.daily.temperature_2m_min[0]),
            location: locationName,
            humidity: data.current.relative_humidity_2m,
            wind: Math.round(data.current.wind_speed_10m),
            alert: "Normal weather",
            icon: parsed.icon,
          });
        }
      } catch (err) {
        console.error("Failed to fetch weather", err);
      }
    };

    const getCityName = async (lat: number, lon: number) => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`);
        const data = await res.json();
        if (data && data.address) {
          return data.address.city || data.address.town || data.address.county || data.address.state || "Unknown Location";
        }
        return "Unknown Location";
      } catch (err) {
        return "Unknown Location";
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          const city = await getCityName(lat, lon);
          fetchWeather(lat, lon, city);
        },
        (error) => {
          // Fallback to Dhaka
          fetchWeather(23.8103, 90.4125, "Dhaka");
        },
        { timeout: 5000 }
      );
    } else {
      fetchWeather(23.8103, 90.4125, "Dhaka");
    }
  }, []);

  if (compact) {
    return (
      <LiquidGlassCard
        draggable={false}
        blurIntensity="xl"
        borderRadius="20px"
        style={{
          padding: "12px 14px",
          userSelect: "none",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxSizing: "border-box",
        }}
      >
        {/* Top row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%", gap: 4 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", marginBottom: 2, fontWeight: 500, lineHeight: 1.1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {weatherData.location}
            </div>
            <div style={{ fontSize: 32, fontWeight: 200, color: "white", lineHeight: 1, letterSpacing: "-1px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "clip" }}>
              {weatherData.temp}°
            </div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.65)", marginTop: 2, lineHeight: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {weatherData.condition}
            </div>
          </div>
          <div style={{ flexShrink: 0 }}>
            <WeatherIcon type={weatherData.icon} size={28} />
          </div>
        </div>

        {/* Bottom info */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", width: "100%", gap: 4 }}>
          <div style={{ color: "rgba(255,255,255,0.50)", fontSize: 10, display: "flex", flexDirection: "column", gap: 1, lineHeight: 1.1, flexShrink: 0 }}>
            <span style={{ whiteSpace: "nowrap" }}>H:{weatherData.high}°</span>
            <span style={{ whiteSpace: "nowrap" }}>L:{weatherData.low}°</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 3, flex: 1, minWidth: 0, justifyContent: "flex-end" }}>
            <div style={{ flexShrink: 0 }}><WeatherIcon type="sun" size={12} /></div>
            <span style={{ fontSize: 9, color: "rgba(255,255,255,0.50)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{weatherData.alert}</span>
          </div>
        </div>
      </LiquidGlassCard>
    );
  }

  return (
    <LiquidGlassCard
      draggable={false}
      blurIntensity="xl"
      borderRadius="18px"
      style={{ padding: "16px 18px", userSelect: "none", width: 200, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}
    >
      {/* Top row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", marginBottom: 4, fontWeight: 500 }}>
            {weatherData.location}
          </div>
          <div style={{ fontSize: 42, fontWeight: 200, color: "white", lineHeight: 1, letterSpacing: "-1.5px" }}>
            {weatherData.temp}°
          </div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", marginTop: 5 }}>
            {weatherData.condition}
          </div>
        </div>
        <WeatherIcon type={weatherData.icon} size={48} />
      </div>

      <div>
        {/* Stats */}
        <div style={{ display: "flex", gap: 14, marginTop: 12, paddingTop: 10, borderTop: "0.5px solid rgba(255,255,255,0.09)" }}>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.55)" }}>H:{weatherData.high}° L:{weatherData.low}°</span>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.55)" }}>💧 {weatherData.humidity}%</span>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.55)" }}>💨 {weatherData.wind}</span>
        </div>

        {/* Alert */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          marginTop: 10,
          paddingTop: 8,
          borderTop: "0.5px solid rgba(255,255,255,0.07)",
        }}>
          <WeatherIcon type="moon" size={16} />
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.50)" }}>{weatherData.alert}</span>
        </div>
      </div>
    </LiquidGlassCard>
  );
}
