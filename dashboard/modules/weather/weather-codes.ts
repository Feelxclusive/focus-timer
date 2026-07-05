/** WMO Weather Codes von Open-Meteo → deutsche Labels + Emoji */
const CODES: Record<number, { label: string; icon: string }> = {
  0: { label: 'Klar', icon: '☀️' },
  1: { label: 'Überwiegend klar', icon: '🌤️' },
  2: { label: 'Teils bewölkt', icon: '⛅' },
  3: { label: 'Bedeckt', icon: '☁️' },
  45: { label: 'Nebel', icon: '🌫️' },
  48: { label: 'Reifnebel', icon: '🌫️' },
  51: { label: 'Leichter Niesel', icon: '🌦️' },
  53: { label: 'Niesel', icon: '🌦️' },
  55: { label: 'Starker Niesel', icon: '🌧️' },
  61: { label: 'Leichter Regen', icon: '🌦️' },
  63: { label: 'Regen', icon: '🌧️' },
  65: { label: 'Starker Regen', icon: '🌧️' },
  66: { label: 'Gefrierender Regen', icon: '🌧️' },
  67: { label: 'Starker gefrierender Regen', icon: '🌧️' },
  71: { label: 'Leichter Schneefall', icon: '🌨️' },
  73: { label: 'Schneefall', icon: '🌨️' },
  75: { label: 'Starker Schneefall', icon: '❄️' },
  77: { label: 'Schneegriesel', icon: '❄️' },
  80: { label: 'Leichte Schauer', icon: '🌦️' },
  81: { label: 'Schauer', icon: '🌧️' },
  82: { label: 'Starke Schauer', icon: '⛈️' },
  85: { label: 'Schneeschauer', icon: '🌨️' },
  86: { label: 'Starke Schneeschauer', icon: '🌨️' },
  95: { label: 'Gewitter', icon: '⛈️' },
  96: { label: 'Gewitter mit Hagel', icon: '⛈️' },
  99: { label: 'Schweres Gewitter mit Hagel', icon: '⛈️' },
};

export function describeWeatherCode(code: number): { label: string; icon: string } {
  return CODES[code] ?? { label: `Code ${code}`, icon: '🌡️' };
}
