import { tool } from "ai";
import { z } from "zod";
/**
 * TODO: Implement the weather data tool
 *
 * This tool should:
 * 1. Accept parameters for location, forecast days, and weather variables
 * 2. Use the Open-Meteo API to fetch weather forecast data
 * 3. Return structured weather data that the LLM can use to answer questions
 *
 * Open-Meteo API docs: https://open-meteo.com/en/docs
 * Base URL: https://api.open-meteo.com/v1/forecast
 *
 * Example API call:
 *   https://api.open-meteo.com/v1/forecast?latitude=35.6762&longitude=139.6503&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3
 *
 * Steps to implement:
 *   a. Define the tool parameters schema using Zod:
 *      - latitude (number, required): Latitude of the location
 *      - longitude (number, required): Longitude of the location
 *      - forecast_days (number, optional, default 3): Number of days to forecast (1-7)
 *      - daily (array of strings, optional): Weather variables to include
 *        Useful variables: temperature_2m_max, temperature_2m_min,
 *        precipitation_sum, windspeed_10m_max, weathercode
 *
 *   b. Make a fetch request to the Open-Meteo API with the parameters
 *
 *   c. Parse the JSON response and return it
 *
 *   d. Handle errors:
 *      - API errors (non-200 status)
 *      - Network failures
 *      - Invalid response format
 *
 * Hints:
 *   - The LLM will provide latitude/longitude — you can trust it to geocode city names
 *   - Open-Meteo is free and requires no API key
 *   - Keep the return format simple — the LLM will format it for the user
 */

export const weatherTool = tool({
  description:
    "Get weather forecast data for a location. Use this when the user asks about weather, temperature, rain, wind, or forecasts for any location.",
  
    // a. Define the tool parameters schema using Zod
  parameters: z.object({
    latitude: z.number().min(-90).max(90).describe("Latitude of the location"),
    longitude: z
      .number()
      .min(-180)
      .max(180)
      .describe("Longitude of the location"),
    forecast_days: z
      .number()
      .min(1)
      .max(7)
      .default(3)
      .describe("Number of days to forecast"),
    daily: z
      .array(
        z.enum([
          "temperature_2m_max",
          "temperature_2m_min",
          "precipitation_sum",
          "windspeed_10m_max",
          "weathercode",
        ]),
      )
      .optional()
      .describe("Daily weather variables to include"),
  }),

  execute: async ({ latitude, longitude, forecast_days, daily }) => {
    console.log("WEATHER TOOL CALLED", {
      latitude,
      longitude,
      forecast_days,
      daily,
    });
    try {
      const dailyParams = daily?.length
        ? daily.join(",")
        : "temperature_2m_max,temperature_2m_min,precipitation_sum";

      const url = new URL("https://api.open-meteo.com/v1/forecast");
      url.searchParams.set("latitude", latitude.toString());
      url.searchParams.set("longitude", longitude.toString());
      url.searchParams.set("daily", dailyParams);
      url.searchParams.set("forecast_days", forecast_days.toString());
      url.searchParams.set("timezone", "auto");

      const response = await fetch(url.toString());

      if (!response.ok) {
        return {
          error: `Open-Meteo API error: ${response.status} ${response.statusText}`,
        };
      }

      const data = await response.json();

      if (!data || !data.daily) {
        return {
          error: "Invalid response format from Open-Meteo API",
        };
      }

      return {
        latitude,
        longitude,
        forecast_days,
        daily: data.daily,
      };
    } catch (error) {
      return {
        error:
          error instanceof Error
            ? error.message
            : "Unknown error occurred while fetching weather data",
      };
    }
  },
});
