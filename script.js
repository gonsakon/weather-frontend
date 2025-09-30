// API URL
const API_URL = "https://weather-backend.zeabur.app/api/weather/kaohsiung";

// 根據天氣狀況返回對應的 emoji
function getWeatherIcon(weather) {
  if (weather.includes("晴")) return "☀️";
  if (weather.includes("多雲")) return "⛅";
  if (weather.includes("陰")) return "☁️";
  if (weather.includes("雨")) return "🌧️";
  if (weather.includes("雷")) return "⛈️";
  return "🌤️";
}

// 格式化日期時間
function formatDateTime(dateTimeStr) {
  const date = new Date(dateTimeStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();

  return `${month}/${day} ${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}`;
}

// 判斷時段
function getTimePeriod(startTime) {
  const hour = new Date(startTime).getHours();
  if (hour >= 6 && hour < 12) return "早上";
  if (hour >= 12 && hour < 18) return "下午";
  if (hour >= 18 && hour < 24) return "晚上";
  return "凌晨";
}

// 創建天氣卡片
function createWeatherCard(forecast) {
  const card = document.createElement("div");
  card.className = "weather-card";

  const timePeriod = getTimePeriod(forecast.startTime);
  const weatherIcon = getWeatherIcon(forecast.weather);

  card.innerHTML = `
        <div class="time-period">${timePeriod}</div>
        <div class="time-range">
            ${formatDateTime(forecast.startTime)} - ${formatDateTime(
    forecast.endTime
  )}
        </div>
        
        <div class="weather-main">
            <div class="weather-icon">${weatherIcon}</div>
            <div class="weather-description">${forecast.weather}</div>
            <div class="temperature">
                <span class="max">${forecast.maxTemp}</span>
                <span class="separator">/</span>
                <span class="min">${forecast.minTemp}</span>
            </div>
        </div>
        
        <div class="weather-details">
            <div class="detail-row">
                <span class="detail-label">
                    <span class="icon">💧</span>
                    降雨機率
                </span>
                <span class="detail-value">${forecast.rain}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">
                    <span class="icon">🌡️</span>
                    舒適度
                </span>
                <span class="detail-value">${forecast.comfort}</span>
            </div>
            
            ${
              forecast.windSpeed
                ? `
            <div class="detail-row">
                <span class="detail-label">
                    <span class="icon">💨</span>
                    風速
                </span>
                <span class="detail-value">${forecast.windSpeed}</span>
            </div>
            `
                : ""
            }
        </div>
    `;

  return card;
}

// 顯示載入狀態
function showLoading() {
  document.getElementById("loading").style.display = "block";
  document.getElementById("error").style.display = "none";
  document.getElementById("weatherContainer").style.display = "none";
}

// 顯示錯誤訊息
function showError() {
  document.getElementById("loading").style.display = "none";
  document.getElementById("error").style.display = "block";
  document.getElementById("weatherContainer").style.display = "none";
}

// 顯示天氣資料
function showWeather(data) {
  document.getElementById("loading").style.display = "none";
  document.getElementById("error").style.display = "none";
  document.getElementById("weatherContainer").style.display = "grid";

  // 更新標題時間
  document.getElementById("updateTime").textContent = data.updateTime;

  // 清空並重新建立天氣卡片
  const container = document.getElementById("weatherContainer");
  container.innerHTML = "";

  data.forecasts.forEach((forecast) => {
    const card = createWeatherCard(forecast);
    container.appendChild(card);
  });
}

// 取得天氣資料
async function fetchWeather() {
  showLoading();

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("API 請求失敗");
    }

    const result = await response.json();

    if (result.success && result.data) {
      showWeather(result.data);
    } else {
      showError();
    }
  } catch (error) {
    console.error("取得天氣資料時發生錯誤:", error);
    showError();
  }
}

// 頁面載入時自動取得天氣資料
document.addEventListener("DOMContentLoaded", fetchWeather);

// 每 10 分鐘自動更新一次
setInterval(fetchWeather, 10 * 60 * 1000);
