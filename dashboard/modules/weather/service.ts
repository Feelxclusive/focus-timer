import { describeWeatherCode } from './weather-codes';

/**
 * Open-Meteo — kein API-Key nötig.
 * Standort: Mulmshorn / Rotenburg (Wümme), überschreibbar via .env.local.
 */
const LAT = process.env.WEATHER_LAT ?? '53.14';
const LON = process.env.WEATHER_LON ?? '9.33';

export type WeatherData = {
  location: string;
  current: {
    temperature: number;
    apparentTemperature: number;
    label: string;
    icon: string;
    windKmh: number;
    humidity: number;
  };
  daily: Array<{
    date: string;
    weekday: string;
    min: number;
    max: number;
    precipitationChance: number;
    label: string;
    icon: string;
  }>;
};

export async function fetchWeather(): Promise<WeatherData> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', LAT);
  url.searchParams.set('longitude', LON);
  url.searchParams.set(
    'current',
    'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m'
  );
  url.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
  );
  url.searchParams.set('forecast_days', '4'); // heute + 3 Tage
  url.searchParams.set('timezone', 'Europe/Berlin');

  const res = await fetch(url, { signal: AbortSignal.timeout(8000), cache: 'no-store' });
  if (!res.ok) throw new Error(`Open-Meteo antwortete mit HTTP ${res.status}`);
  const body = await res.json();

  const cur = body.current;
  const curDesc = describeWeatherCode(cur.weather_code);

  const daily: WeatherData['daily'] = body.daily.time.map((date: string, i: number) => {
    const desc = describeWeatherCode(body.daily.weather_code[i]);
    return {
      date,
      weekday: new Date(`${date}T12:00:00`).toLocaleDateString('de-DE', { weekday: 'short' }),
      min: Math.round(body.daily.temperature_2m_min[i]),
      max: Math.round(body.daily.temperature_2m_max[i]),
      precipitationChance: body.daily.precipitation_probability_max?.[i] ?? 0,
      label: desc.label,
      icon: desc.icon,
    };
  });

  return {
    location: process.env.WEATHER_LOCATION_NAME ?? 'Mulmshorn, Rotenburg (Wümme)',
    current: {
      temperature: Math.round(cur.temperature_2m),
      apparentTemperature: Math.round(cur.apparent_temperature),
      label: curDesc.label,
      icon: curDesc.icon,
      windKmh: Math.round(cur.wind_speed_10m),
      humidity: cur.relative_humidity_2m,
    },
    daily,
  };
}
