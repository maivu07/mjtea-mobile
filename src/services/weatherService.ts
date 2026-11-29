export interface Weather {
  city: string;
  temperature: number;
  description: string;
  condition: string;
}

export interface Suggestion {
  text: string;
  productId: string;
}

const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

export async function getWeather(latitude: number, longitude: number): Promise<Weather> {
  const apiKey = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;
  if (!apiKey) throw new Error('Missing OpenWeatherMap API key');

  const url = `${API_URL}?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Weather request failed: ${response.status}`);

  const data = await response.json();
  return {
    city: data.name,
    temperature: Math.round(data.main.temp),
    description: data.weather[0].description,
    condition: data.weather[0].main,
  };
}

export function suggestDrink(weather: Weather | null): Suggestion {
  if (!weather) {
    return { text: 'Try our best seller, the Brown Sugar Boba.', productId: 'brown-sugar-boba' };
  }
  const rainy = ['Rain', 'Drizzle', 'Snow', 'Thunderstorm'].includes(weather.condition);
  if (weather.temperature < 10 || rainy) {
    return { text: 'It is cold outside. Warm up with a hot Brown Sugar Latte.', productId: 'brown-sugar-latte' };
  }
  if (weather.temperature > 20) {
    return { text: 'Nice and warm today. Cool down with a Peach Oolong Tea.', productId: 'peach-oolong' };
  }
  return { text: 'A good day for a Matcha Latte.', productId: 'matcha-latte' };
}
