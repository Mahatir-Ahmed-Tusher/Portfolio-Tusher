import { useState, useEffect } from 'react';

interface WeatherData {
  temp: number;
  condition: string;
  high: number;
  low: number;
  location: string;
  humidity: number;
  wind: number;
  icon: string;
}

const DEFAULT_WEATHER: WeatherData = {
  temp: 25,
  condition: 'Loading...',
  high: 28,
  low: 20,
  location: 'Locating...',
  humidity: 50,
  wind: 10,
  icon: 'partly-cloudy',
};

// Map OpenWeatherMap codes to our icon types
const mapWeatherIcon = (code: number, isDay: boolean): string => {
  if (code >= 200 && code < 300) return 'rainy'; // Thunderstorm
  if (code >= 300 && code < 500) return 'rainy'; // Drizzle
  if (code >= 500 && code < 600) return 'rainy'; // Rain
  if (code >= 600 && code < 700) return 'cloudy'; // Snow
  if (code >= 700 && code < 800) return 'cloudy'; // Atmosphere
  if (code === 800) return isDay ? 'sunny' : 'moon'; // Clear
  if (code > 800) return 'partly-cloudy'; // Clouds
  return 'partly-cloudy';
};

// SF Symbol-style SVG weather icons
const WeatherIcon = ({ type, size = 36 }: { type: string; size?: number }) => {
  const s = size;
  if (type === 'sunny')
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="4.5" fill="#FFD60A" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
          <line
            key={i}
            x1="12" y1="2.5" x2="12" y2="5"
            stroke="#FFD60A" strokeWidth="2" strokeLinecap="round"
            transform={`rotate(${deg} 12 12)`}
          />
        ))}
      </svg>
    );
  if (type === 'rainy')
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <path d="M6 13a5 5 0 1 1 9.9-1H17a3 3 0 0 1 0 6H7a4 4 0 0 1-1-7.87" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" fill="none" />
        <line x1="9" y1="19" x2="7" y2="22" stroke="#64D2FF" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="13" y1="19" x2="11" y2="22" stroke="#64D2FF" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  if (type === 'cloudy')
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <path d="M5 13a5 5 0 1 1 9.9-1H16a3 3 0 0 1 0 6H7a4 4 0 0 1-2-7.46" stroke="rgba(200,210,230,0.8)" strokeWidth="1.5" fill="rgba(200,210,230,0.12)" />
      </svg>
    );
  if (type === 'moon')
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="rgba(200,220,255,0.9)" strokeWidth="1.6" fill="rgba(160,180,255,0.15)" strokeLinejoin="round" />
      </svg>
    );
  // partly-cloudy default
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="8.5" r="3.5" fill="#FFD60A" opacity="0.95" />
      {[0, 60, 120, 180, 240, 300].map((deg, i) => (
        <line
          key={i}
          x1="9" y1="1.5" x2="9" y2="3.2"
          stroke="#FFD60A" strokeWidth="1.6" strokeLinecap="round"
          transform={`rotate(${deg} 9 8.5)`}
        />
      ))}
      <path
        d="M8 14a4.5 4.5 0 1 1 8.9-.9H18a2.8 2.8 0 0 1 0 5.6H9a3.4 3.4 0 0 1-1-6.35"
        stroke="rgba(255,255,255,0.82)" strokeWidth="1.4" fill="rgba(255,255,255,0.14)"
      />
    </svg>
  );
};

interface WeatherWidgetProps {
  compact?: boolean;
}

export default function WeatherWidget({ compact }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData>(DEFAULT_WEATHER);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Get user's location and fetch real-time weather
    const fetchWeather = async (lat: number, lon: number) => {
      try {
        // Using Open-Meteo API (free, no API key needed)
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
        );
        const data = await res.json();
        const current = data.current;
        const daily = data.daily;

        // Get location name via reverse geocoding
        let locationName = 'Current Location';
        try {
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`
          );
          const geoData = await geoRes.json();
          locationName = geoData.address?.city || geoData.address?.town || geoData.address?.village || geoData.address?.county || 'Current Location';
        } catch {
          // Fallback to coordinates-based name
        }

        const hour = new Date().getHours();
        const isDay = hour >= 6 && hour < 18;
        const wmoCode = current.weather_code;

        // Map WMO weather codes to conditions
        const conditionMap: Record<number, string> = {
          0: 'Clear Sky',
          1: 'Mainly Clear',
          2: 'Partly Cloudy',
          3: 'Overcast',
          45: 'Foggy',
          48: 'Rime Fog',
          51: 'Light Drizzle',
          53: 'Drizzle',
          55: 'Heavy Drizzle',
          61: 'Light Rain',
          63: 'Rain',
          65: 'Heavy Rain',
          71: 'Light Snow',
          73: 'Snow',
          75: 'Heavy Snow',
          80: 'Rain Showers',
          81: 'Rain Showers',
          82: 'Heavy Showers',
          95: 'Thunderstorm',
          96: 'Hail Storm',
          99: 'Heavy Hail',
        };

        const iconMap = (code: number): string => {
          if (code === 0) return isDay ? 'sunny' : 'moon';
          if (code <= 2) return 'partly-cloudy';
          if (code === 3) return 'cloudy';
          if (code >= 45 && code <= 48) return 'cloudy';
          if (code >= 51 && code <= 67) return 'rainy';
          if (code >= 71 && code <= 77) return 'cloudy';
          if (code >= 80 && code <= 82) return 'rainy';
          if (code >= 95) return 'rainy';
          return 'partly-cloudy';
        };

        setWeather({
          temp: Math.round(current.temperature_2m),
          condition: conditionMap[wmoCode] || 'Clear',
          high: Math.round(daily.temperature_2m_max[0]),
          low: Math.round(daily.temperature_2m_min[0]),
          location: locationName,
          humidity: Math.round(current.relative_humidity_2m),
          wind: Math.round(current.wind_speed_10m),
          icon: iconMap(wmoCode),
        });
        setLoaded(true);
      } catch (err) {
        console.warn('Weather fetch failed:', err);
        setWeather((prev) => ({ ...prev, condition: 'Unavailable', location: 'Offline' }));
        setLoaded(true);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
        () => {
          // Fallback: Dhaka coordinates
          fetchWeather(23.8103, 90.4125);
        },
        { timeout: 5000 }
      );
    } else {
      fetchWeather(23.8103, 90.4125);
    }

    // Refresh every 10 minutes
    const interval = setInterval(() => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
          () => fetchWeather(23.8103, 90.4125),
          { timeout: 5000 }
        );
      }
    }, 600000);

    return () => clearInterval(interval);
  }, []);

  const GLASS: React.CSSProperties = {
    background: 'linear-gradient(145deg, rgba(22,28,42,0.84) 0%, rgba(16,22,36,0.92) 100%)',
    backdropFilter: 'blur(64px) saturate(200%)',
    WebkitBackdropFilter: 'blur(64px) saturate(200%)',
    border: '0.5px solid rgba(255,255,255,0.12)',
    boxShadow: '0 4px 32px rgba(0,0,0,0.42), inset 0 0.5px 0 rgba(255,255,255,0.16)',
    fontFamily: 'var(--font-system)',
  };

  if (compact) {
    return (
      <div
        style={{
          ...GLASS,
          borderRadius: 16,
          padding: '14px 16px 12px',
          userSelect: 'none',
          width: '100%',
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.72)', marginBottom: 4 }}>
          {weather.location}
        </div>
        <div
          style={{
            fontSize: 48,
            fontWeight: 200,
            color: 'white',
            lineHeight: 1,
            letterSpacing: '-2px',
            fontVariantNumeric: 'tabular-nums',
            marginBottom: 6,
          }}
        >
          {weather.temp}°
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            paddingTop: 8,
            borderTop: '0.5px solid rgba(255,255,255,0.09)',
          }}
        >
          <WeatherIcon type={weather.icon} size={14} />
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.01em' }}>
            {weather.condition}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ ...GLASS, borderRadius: 18, padding: '16px 18px', userSelect: 'none', width: 200 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', marginBottom: 4, fontWeight: 500 }}>
            {weather.location}
          </div>
          <div style={{ fontSize: 42, fontWeight: 200, color: 'white', lineHeight: 1, letterSpacing: '-1.5px' }}>
            {weather.temp}°
          </div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 5 }}>
            {weather.condition}
          </div>
        </div>
        <WeatherIcon type={weather.icon} size={48} />
      </div>

      <div style={{ display: 'flex', gap: 14, marginTop: 12, paddingTop: 10, borderTop: '0.5px solid rgba(255,255,255,0.09)' }}>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>H:{weather.high}° L:{weather.low}°</span>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>💧 {weather.humidity}%</span>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)' }}>💨 {weather.wind}km/h</span>
      </div>
    </div>
  );
}
