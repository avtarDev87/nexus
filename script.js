
// ======================================
// NEXUS 3.1 - AUTOMATIC THEME EDITION
// ======================================

// CLOCK
function updateClock() {
  const now = new Date();

  document.getElementById("clock").textContent =
    now.toLocaleTimeString();

  document.getElementById("date").textContent =
    now.toDateString();
}

updateClock();
setInterval(updateClock, 1000);


// ======================================
// YOUTUBE SEARCH
// ======================================

const youtubeSearch = document.getElementById("youtubeSearch");
const youtubeSearchBtn = document.getElementById("youtubeSearchBtn");

function searchYouTube() {
  const query = youtubeSearch.value.trim();

  if (!query) {
    alert("Type a song name first!");
    return;
  }

  const url =
    "https://www.youtube.com/results?search_query=" +
    encodeURIComponent(query);

  window.open(url, "_blank", "noopener");
}

youtubeSearchBtn.addEventListener("click", searchYouTube);

youtubeSearch.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    searchYouTube();
  }
});


// ======================================
// LOCAL MUSIC PLAYER
// ======================================

const musicFiles = document.getElementById("musicFiles");
const playlistElement = document.getElementById("playlist");
const audioPlayer = document.getElementById("audioPlayer");

const trackTitle = document.getElementById("trackTitle");
const trackArtist = document.getElementById("trackArtist");

const playBtn = document.getElementById("playBtn");
const previousBtn = document.getElementById("previousBtn");
const nextBtn = document.getElementById("nextBtn");

const progress = document.getElementById("progress");
const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");
const volume = document.getElementById("volume");

let songs = [];
let currentSongIndex = -1;

audioPlayer.volume = 0.8;

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return mins + ":" + String(secs).padStart(2, "0");
}

function displayPlaylist() {
  playlistElement.innerHTML = "";

  if (songs.length === 0) {
    playlistElement.innerHTML = `
      <div class="empty-playlist">
        <div class="empty-icon">♫</div>
        <p>Your playlist is empty</p>
        <span>Add music from your PC to get started.</span>
      </div>
    `;
    return;
  }

  songs.forEach(function(song, index) {
    const track = document.createElement("div");
    track.className = "track";

    if (index === currentSongIndex) {
      track.classList.add("active");
    }

    const number = document.createElement("span");
    number.className = "track-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const name = document.createElement("span");
    name.className = "track-name";
    name.textContent = song.name;

    const play = document.createElement("span");
    play.className = "track-play";
    play.textContent =
      index === currentSongIndex && !audioPlayer.paused
        ? "PLAYING"
        : "PLAY";

    track.append(number, name, play);

    track.addEventListener("click", function() {
      playSong(index);
    });

    playlistElement.appendChild(track);
  });
}

musicFiles.addEventListener("change", function() {
  const selectedFiles = Array.from(musicFiles.files);

  selectedFiles.forEach(function(file) {
    if (file.type.startsWith("audio/")) {
      songs.push({
        name: file.name.replace(/\.[^/.]+$/, ""),
        url: URL.createObjectURL(file)
      });
    }
  });

  displayPlaylist();

  if (currentSongIndex === -1 && songs.length > 0) {
    playSong(0);
  }

  musicFiles.value = "";
});

function playSong(index) {
  if (index < 0 || index >= songs.length) return;

  currentSongIndex = index;

  audioPlayer.src = songs[index].url;
  trackTitle.textContent = songs[index].name;
  trackArtist.textContent = "Local music • Your PC";

  audioPlayer.play().catch(function() {
    playBtn.textContent = "▶";
  });

  playBtn.textContent = "Ⅱ";
  displayPlaylist();
}

playBtn.addEventListener("click", function() {
  if (songs.length === 0) {
    alert("First add some songs from your PC!");
    return;
  }

  if (audioPlayer.paused) {
    if (!audioPlayer.src && currentSongIndex >= 0) {
      playSong(currentSongIndex);
    } else {
      audioPlayer.play();
    }
  } else {
    audioPlayer.pause();
  }
});

audioPlayer.addEventListener("play", function() {
  playBtn.textContent = "Ⅱ";
  displayPlaylist();
});

audioPlayer.addEventListener("pause", function() {
  playBtn.textContent = "▶";
  displayPlaylist();
});

previousBtn.addEventListener("click", function() {
  if (songs.length === 0) return;

  let previous = currentSongIndex - 1;

  if (previous < 0) {
    previous = songs.length - 1;
  }

  playSong(previous);
});

nextBtn.addEventListener("click", function() {
  if (songs.length === 0) return;

  let next = currentSongIndex + 1;

  if (next >= songs.length) {
    next = 0;
  }

  playSong(next);
});

audioPlayer.addEventListener("ended", function() {
  if (songs.length > 0) {
    let next = currentSongIndex + 1;

    if (next >= songs.length) {
      next = 0;
    }

    playSong(next);
  }
});

audioPlayer.addEventListener("timeupdate", function() {
  if (!Number.isFinite(audioPlayer.duration)) return;

  progress.value =
    (audioPlayer.currentTime / audioPlayer.duration) * 100;

  currentTime.textContent = formatTime(audioPlayer.currentTime);
  duration.textContent = formatTime(audioPlayer.duration);
});

audioPlayer.addEventListener("loadedmetadata", function() {
  duration.textContent = formatTime(audioPlayer.duration);
  currentTime.textContent = "0:00";
  progress.value = 0;
});

progress.addEventListener("input", function() {
  if (Number.isFinite(audioPlayer.duration)) {
    audioPlayer.currentTime =
      (Number(progress.value) / 100) * audioPlayer.duration;
  }
});

volume.addEventListener("input", function() {
  audioPlayer.volume = Number(volume.value);
});


// ======================================
// TASK MANAGER
// ======================================

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

let tasks = [];

try {
  tasks = JSON.parse(localStorage.getItem("nexusTasks")) || [];
} catch (error) {
  tasks = [];
}

function saveTasks() {
  localStorage.setItem("nexusTasks", JSON.stringify(tasks));
}

function displayTasks() {
  taskList.innerHTML = "";

  tasks.forEach(function(task, index) {
    const li = document.createElement("li");

    if (task.done) {
      li.classList.add("done");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;

    checkbox.addEventListener("change", function() {
      tasks[index].done = checkbox.checked;
      saveTasks();
      displayTasks();
    });

    const text = document.createElement("span");
    text.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-task";
    deleteBtn.textContent = "×";
    deleteBtn.title = "Delete task";

    deleteBtn.addEventListener("click", function() {
      tasks.splice(index, 1);
      saveTasks();
      displayTasks();
    });

    li.append(checkbox, text, deleteBtn);
    taskList.appendChild(li);
  });
}

function addTask() {
  const text = taskInput.value.trim();

  if (!text) return;

  tasks.push({
    text: text,
    done: false
  });

  saveTasks();
  displayTasks();

  taskInput.value = "";
  taskInput.focus();
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    addTask();
  }
});

displayTasks();


// ======================================
// FOCUS TIMER
// ======================================

const timerDisplay = document.getElementById("timerDisplay");
const timerMode = document.getElementById("timerMode");
const startTimerBtn = document.getElementById("startTimerBtn");
const resetTimerBtn = document.getElementById("resetTimerBtn");

let timeLeft = 25 * 60;
let timerInterval = null;

function showTimer() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  timerDisplay.textContent =
    String(minutes).padStart(2, "0") + ":" +
    String(seconds).padStart(2, "0");
}

startTimerBtn.addEventListener("click", function() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    startTimerBtn.textContent = "Resume";
    return;
  }

  if (timeLeft <= 0) {
    timeLeft = 25 * 60;
    showTimer();
  }

  startTimerBtn.textContent = "Pause";

  timerInterval = setInterval(function() {
    timeLeft--;
    showTimer();

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;

      startTimerBtn.textContent = "Start";
      timerMode.textContent = "Focus session complete!";
      alert("Focus session complete! Time for a short break.");
    }
  }, 1000);
});

resetTimerBtn.addEventListener("click", function() {
  clearInterval(timerInterval);
  timerInterval = null;

  timeLeft = 25 * 60;
  startTimerBtn.textContent = "Start";
  timerMode.textContent = "Focus session";

  showTimer();
});

showTimer();


// ======================================
// WEATHER
// ======================================

const cityInput = document.getElementById("cityInput");
const weatherBtn = document.getElementById("weatherBtn");
const weatherResult = document.getElementById("weatherResult");

function weatherDescription(code) {
  if (code === 0) return ["☀️", "Clear sky"];
  if (code <= 2) return ["🌤️", "Partly cloudy"];
  if (code === 3) return ["☁️", "Cloudy"];
  if (code <= 48) return ["🌫️", "Foggy"];
  if (code <= 67) return ["🌧️", "Rain"];
  if (code <= 77) return ["❄️", "Snow"];
  if (code <= 82) return ["🌦️", "Rain showers"];
  if (code <= 86) return ["🌨️", "Snow showers"];
  if (code <= 99) return ["⛈️", "Thunderstorm"];
  return ["🌡️", "Weather information"];
}

async function getWeather() {
  const city = cityInput.value.trim();

  if (!city) {
    alert("Enter a city name first!");
    return;
  }

  weatherResult.textContent = "Loading weather...";

  try {
    const geoResponse = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(city) + "&count=1&language=en&format=json"
    );

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      weatherResult.textContent = "City not found. Try another name.";
      return;
    }

    const place = geoData.results[0];

    const weatherResponse = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=" +
      place.latitude +
      "&longitude=" +
      place.longitude +
      "&current=temperature_2m,weather_code"
    );

    const weatherData = await weatherResponse.json();

    const temperature = Math.round(
      weatherData.current.temperature_2m
    );

    const description = weatherDescription(
      weatherData.current.weather_code
    );

    weatherResult.innerHTML = "";

    const icon = document.createElement("span");
    icon.className = "weather-icon";
    icon.textContent = description[0];

    const info = document.createElement("div");

    const temp = document.createElement("strong");
    temp.textContent = temperature + "°C";

    const details = document.createElement("p");
    details.textContent =
      description[1] + " • " + place.name;

    info.append(temp, details);
    weatherResult.append(icon, info);

  } catch (error) {
    weatherResult.textContent =
      "Could not load weather. Check your internet connection.";
  }
}

weatherBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    getWeather();
  }
});


// ======================================
// AUTOMATIC THEME CHANGER
// ======================================

const themes = ["purple", "blue", "red", "green"];

const themeButtons = document.querySelectorAll(".theme-choice");

let currentThemeIndex = 0;

function setTheme(theme) {
  document.body.dataset.theme = theme;

  localStorage.setItem("nexusTheme", theme);

  currentThemeIndex = themes.indexOf(theme);

  if (currentThemeIndex === -1) {
    currentThemeIndex = 0;
  }
}

// Load your saved theme first
const savedTheme = localStorage.getItem("nexusTheme") || "purple";

setTheme(savedTheme);

// Manual theme buttons still work.
// Choosing one resets the automatic cycle.
themeButtons.forEach(function(button) {
  button.addEventListener("click", function() {
    setTheme(button.dataset.theme);
  });
});

// Automatically change theme every 5 seconds
setInterval(function() {
  currentThemeIndex = (currentThemeIndex + 1) % themes.length;

  setTheme(themes[currentThemeIndex]);
}, 5000);
