import { createTool }         from '@mastra/core/tools'
import { WeatherInputSchema } from '../../types'
import axios                  from 'axios'

export const weatherTool = createTool({
  id:          'get_weather',
  description: `Get current weather conditions for any city worldwide.
                Use this for ANY question about weather, temperature,
                rain, humidity, forecast, or conditions in any location.`,
  inputSchema: WeatherInputSchema,   // Zod schema from /types/index.ts

  execute: async ({ city }) => {

    // Step 1: Geocode city → lat/lng
    const geoRes = await axios.get(
      'https://geocoding-api.open-meteo.com/v1/search',
      { params: { name: city, count: 1, language: 'en', format: 'json' } }
    )
    const loc = geoRes.data.results?.[0]
    if (!loc) throw new Error(`City not found: ${city}`)

    // Step 2: Fetch current weather
    const wRes = await axios.get(
      'https://api.open-meteo.com/v1/forecast',
      { params: {
          latitude:         loc.latitude,
          longitude:        loc.longitude,
          current:          'temperature_2m,relative_humidity_2m,' +
                            'weather_code,wind_speed_10m',
          temperature_unit: 'fahrenheit'
      }}
    )
    const cur = wRes.data.current

    const conditions: Record<number, string> = {
      0:'Clear sky',      1:'Mainly clear',    2:'Partly cloudy',
      3:'Overcast',       45:'Foggy',           48:'Depositing fog',
      51:'Drizzle',       61:'Rainy',           63:'Heavy rain',
      71:'Snowy',         80:'Rain showers',    95:'Thunderstorm'
    }

    return {
      city:        loc.name,
      country:     loc.country,
      temperature: cur.temperature_2m,
      unit:        'fahrenheit',
      condition:   conditions[cur.weather_code] ?? 'Mixed conditions',
      humidity:    cur.relative_humidity_2m,
      windSpeed:   cur.wind_speed_10m
    }
  }
})
