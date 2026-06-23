// DATE
const currentDate = document.querySelector(".top-bar span");
const formatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "full" });
currentDate.textContent = formatter.format(new Date());

// TIME
const currentTime = document.querySelector(".current-time");

function updateTime() {
  currentTime.textContent = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  });
}
updateTime();
setInterval(updateTime, 1000);

// GREETING
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}
document.querySelector(".right h2").textContent = getGreeting();

// WEATHER CODE → LABEL
function getConditionLabel(code) {
  if (code === 0) return "Clear";
  if (code <= 2) return "Partly Cloudy";
  if (code === 3) return "Cloudy";
  if (code <= 49) return "Foggy";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Rainy";
  if (code <= 99) return "Stormy";
  return "Unknown";
}

// FILL WEEKLY FORECAST
function fillWeeklyForecast(daily) {
  const dayCards = document.querySelectorAll(".day-card");
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  dayCards.forEach((card, index) => {
    const dateStr = daily.time[index];
    // Fix: dateStr is "2025-06-24", new Date() treats it as UTC midnight
    // so add T12:00 to avoid off-by-one day from timezone shift
    const date = new Date(dateStr + "T12:00");
    const dayLabel = index === 0 ? "Today" : dayNames[date.getDay()];
    const temp = Math.round(daily.temperature_2m_max[index]);
    const condition = getConditionLabel(daily.weather_code[index]);

    card.querySelector("p").textContent = dayLabel;
    card.querySelector("h4").textContent = temp + "°";
    card.querySelector("span").textContent = condition;
  });
}

// FILL HOURLY FORECAST
function fillHourlyForecast(hourly) {
  const hourCards = document.querySelectorAll(".hour-card");
  const currentHour = new Date().getHours();

  hourCards.forEach((card, index) => {
    const hourIndex = currentHour + 1 + index;

    const timeStr = hourly.time[hourIndex]; // e.g. "2025-06-24T15:00"
    const date = new Date(timeStr);
    const label = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      hour12: true,
    });

    const temp = Math.round(hourly.temperature_2m[hourIndex]);
    // Fix: correct field name is "weather_code", not "weather_code_80"
    const condition = getConditionLabel(hourly.weather_code[hourIndex] ?? 0);

    card.querySelector("p").textContent = label;
    card.querySelector("h4").textContent = temp + "°";
    card.querySelector("span").textContent = condition;
  });
}

// MAIN: FETCH WEATHER
navigator.geolocation.getCurrentPosition(async (position) => {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;

  // Fix: removed "weather_code_80" — correct hourly field is "weather_code"
  const url = `https://api.open-meteo.com/v1/forecast`
    + `?latitude=${lat}&longitude=${lon}`
    + `&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code`
    + `&hourly=temperature_2m,weather_code`
    + `&daily=temperature_2m_max,weather_code`
    + `&timezone=auto`;

  const response = await fetch(url);
  const data = await response.json();

  const current = data.current;

  // LEFT SIDE
  const temp = Math.round(current.temperature_2m);
  const windSpeed = current.wind_speed_10m;
  const humidity = current.relative_humidity_2m;
  const feelsLike = Math.round(current.apparent_temperature);
  const condition = getConditionLabel(current.weather_code);

  document.querySelector(".temp").textContent = temp + "°";
  document.querySelector(".details").innerHTML =
    `<p>Wind = ${windSpeed} km/h</p><p> Humidity = ${humidity}%</p>`;
  document.querySelector(".condition").textContent = condition;

  // RIGHT SIDE
  document.querySelector(".mini-weather h3").textContent = temp + "°";
  document.querySelector(".mini-weather p").textContent = `Feels like ${feelsLike}°`;
  document.querySelector(".mini-weather span").textContent = condition;

  // FORECASTS
  fillWeeklyForecast(data.daily);
  fillHourlyForecast(data.hourly);

}, (error) => {
  console.error("Location error:", error.message);
  document.querySelector(".temp").textContent = "N/A";
  document.querySelector(".condition").textContent = "Enable location";
});