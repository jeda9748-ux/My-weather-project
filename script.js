const API_KEY = "9c4e048310c3b1952d874a9dd3a1108b";
let isCelsius = true;

const cityMap = {
  "서울": "Seoul",
  "부산": "Busan",
  "대구": "Daegu",
  "인천": "Incheon",
  "광주": "Gwangju",
  "대전": "Daejeon",
  "울산": "Ulsan",
  "수원": "Suwon",
  "제주": "Jeju",
  "춘천": "Chuncheon",
  "청주": "Cheongju",
  "전주": "Jeonju",
  "강릉": "Gangneung",
  "목포": "Mokpo",
  "여수": "Yeosu"
};

async function getWeather(cityInput) {
  if (!cityInput) throw new Error("도시 이름을 입력하세요.");
  let city = cityMap[cityInput] || cityInput;
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=kr`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("도시를 찾을 수 없습니다.");
  const data = await response.json();
  displayWeather(data);
  saveRecentSearch(cityInput);
  getForecast(city);
}

function displayWeather(data) {
  document.getElementById("weatherResult").classList.remove("hidden");
  document.getElementById("cityName").textContent = data.name;
  document.getElementById("temperature").textContent = `🌡 온도: ${data.main.temp}℃`;
  document.getElementById("description").textContent = `⛅ 상태: ${data.weather[0].description}`;
  document.getElementById("humidity").textContent = `💧 습도: ${data.main.humidity}%`;
  document.getElementById("wind").textContent = `💨 풍속: ${data.wind.speed}m/s`;
  const iconCode = data.weather[0].icon;
  document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

async function getForecast(city) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric&lang=kr`;
  const response = await fetch(url);
  const data = await response.json();
  const forecastContainer = document.getElementById("forecast");
  forecastContainer.innerHTML = "";
  for (let i = 0; i < data.list.length; i += 8) {
    const item = data.list[i];
    const div = document.createElement("div");
    div.classList.add("forecast-item");
    const date = new Date(item.dt_txt).toLocaleDateString("ko-KR");
    div.innerHTML = `
      <h4>${date}</h4>
      <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png">
      <p>${item.main.temp}℃</p>
      <p>${item.weather[0].description}</p>
    `;
    forecastContainer.appendChild(div);
  }
}

function handleError(error) {
  alert(error.message);
}

function saveRecentSearch(city) {
  let list = JSON.parse(localStorage.getItem("recent")) || [];
  list = list.filter(item => item !== city);
  list.unshift(city);
  if (list.length > 5) list.pop();
  localStorage.setItem("recent", JSON.stringify(list));
  displayRecentSearch();
}

function displayRecentSearch() {
  const list = JSON.parse(localStorage.getItem("recent")) || [];
  const box = document.getElementById("recentList");
  box.innerHTML = "";
  list.forEach(city => {
    const btn = document.createElement("button");
    btn.textContent = city;
    btn.onclick = () => getWeather(city).catch(handleError);
    box.appendChild(btn);
  });
}

document.getElementById("unitToggle").addEventListener("click", () => {
  const tempEl = document.getElementById("temperature");
  let value = parseFloat(tempEl.textContent.replace(/[^0-9.\-]/g, ""));
  if (isCelsius) {
    const f = (value * 9/5 + 32).toFixed(1);
    tempEl.textContent = `🌡 온도: ${f}℉`;
    isCelsius = false;
  } else {
    const c = ((value - 32) * 5/9).toFixed(1);
    tempEl.textContent = `🌡 온도: ${c}℃`;
    isCelsius = true;
  }
});

document.getElementById("searchBtn").addEventListener("click", () => {
  const city = document.getElementById("cityInput").value.trim();
  getWeather(city).catch(handleError);
});

document.getElementById("cityInput").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    const city = e.target.value.trim();
    getWeather(city).catch(handleError);
  }
});

displayRecentSearch();
