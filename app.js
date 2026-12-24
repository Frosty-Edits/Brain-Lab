// ---------- Pages ----------

// Hide every page, then show the one we want
function showPage(name) {
  document.getElementById("home").style.display = "none";
  document.getElementById("reaction").style.display = "none";
  document.getElementById("stroop").style.display = "none";
  document.getElementById("digits").style.display = "none";
  document.getElementById("words").style.display = "none";
  document.getElementById("results").style.display = "none";
  document.getElementById(name).style.display = "block";

  // stop any running timers if we go back home
  if (name == "home") {
    clearTimeout(reactionTimer);
    clearTimeout(digitTimer);
    clearInterval(wordCountdown);

    reactionState = "idle";
    let rBox = document.getElementById("reaction-box");
    rBox.style.backgroundColor = "#333";
    rBox.innerText = "Click to start";

    document.getElementById("digit-box").innerText = "Press start";
    document.getElementById("digit-start").style.display = "inline-block";
    document.getElementById("digit-input-area").style.display = "none";

    document.getElementById("word-box").innerText = "Press start";
    document.getElementById("word-start").style.display = "inline-block";
    document.getElementById("word-input-area").style.display = "none";
    document.getElementById("word-timer").innerText = "";
  }

  if (name == "results") {
    showResults();
  }
}

// Work out the average of a list of numbers
function average(list) {
  if (list.length == 0) {
    return 0;
  }
  let total = 0;
  for (let i = 0; i < list.length; i++) {
    total = total + list[i];
  }
  return Math.round(total / list.length);
}


// ---------- Reaction time ----------
let reactionState = "idle"; // idle, waiting or go
let reactionTimer;
let reactionStart = 0;
let reactionTimes = [];

function reactionClick() {
  let box = document.getElementById("reaction-box");
  let result = document.getElementById("reaction-result");

  if (reactionState == "idle") {
    // Go red and wait a random time
    reactionState = "waiting";
    box.style.backgroundColor = "crimson";
    box.innerText = "Wait for green...";
    let wait = 1500 + Math.random() * 3000;
    reactionTimer = setTimeout(turnGreen, wait);
  } else if (reactionState == "waiting") {
    // Clicked too early
    clearTimeout(reactionTimer);
    reactionState = "idle";
    box.style.backgroundColor = "#333";
    box.innerText = "Too early! Click to try again";
  } else if (reactionState == "go") {
    // Work out the time
    let time = Date.now() - reactionStart;
    reactionTimes.push(time);
    reactionState = "idle";
    box.style.backgroundColor = "#333";

    if (reactionTimes.length < 5) {
      box.innerText = "Click for try " + (reactionTimes.length + 1);
      result.innerText = "Try " + reactionTimes.length + ": " + time + " ms";
    } else {
      let avg = average(reactionTimes);
      box.innerText = "Done! Click to start again";
      result.innerText = "Your times: " + reactionTimes.join(", ") + " ms. Average: " + avg + " ms";
      saveResult("Reaction time", avg + " ms avg");
      reactionTimes = [];
    }
  }
}

function turnGreen() {
  let box = document.getElementById("reaction-box");
  reactionState = "go";
  box.style.backgroundColor = "seagreen";
  box.innerText = "CLICK!";
  reactionStart = Date.now();
}


// stroop test stuff
let stroopColors = ["red", "blue", "green", "yellow"];
let colorHex = {
  red: "#ff4d4d",
  blue: "#4da6ff",
  green: "#4dff88",
  yellow: "#ffe04d"
};

let stroopRound = 0;
let stroopRight = 0;
let currentWord = "";
let currentColor = "";
let stroopStart = 0;
let sameTimes = [];
let diffTimes = [];

function startStroop() {
  stroopRound = 0;
  stroopRight = 0;
  sameTimes = [];
  diffTimes = [];

  document.getElementById("stroop-result").innerText = "";
  document.getElementById("stroop-btns").style.display = "block";
  document.getElementById("stroop-start").style.display = "none";
  nextStroop();
}

function nextStroop() {
  let w = stroopColors[Math.floor(Math.random() * 4)];
  let c = stroopColors[Math.floor(Math.random() * 4)];

  // make matching happen a bit more so we get both
  if (Math.random() < 0.35) {
    c = w;
  }

  currentWord = w;
  currentColor = c;
  // console.log(w, c);

  let box = document.getElementById("stroop-word");
  box.innerText = w.toUpperCase();
  box.style.color = colorHex[c];
  stroopStart = Date.now();
}

function pickColor(choice) {
  let t = Date.now() - stroopStart;

  if (choice == currentColor) {
    stroopRight = stroopRight + 1;
    if (currentWord == currentColor) {
      sameTimes.push(t);
    } else {
      diffTimes.push(t);
    }
  }

  stroopRound = stroopRound + 1;

  if (stroopRound < 10) {
    document.getElementById("stroop-result").innerText = "Round " + stroopRound + " / 10";
    nextStroop();
  } else {
    let box = document.getElementById("stroop-word");
    box.innerText = "Done!";
    box.style.color = "#eee";
    document.getElementById("stroop-btns").style.display = "none";
    document.getElementById("stroop-start").style.display = "inline-block";
    document.getElementById("stroop-start").innerText = "Try again";

    let sameAvg = average(sameTimes);
    let diffAvg = average(diffTimes);
    document.getElementById("stroop-result").innerText = "Score: " + stroopRight + "/10 | matching avg: " + sameAvg + " ms | mismatch avg: " + diffAvg + " ms";
    saveResult("Stroop test", stroopRight + "/10 (same: " + sameAvg + "ms, diff: " + diffAvg + "ms)");
  }
}


// digit span memory test
let digitLevel = 3;
let currentDigits = "";
let digitTimer;
let bestDigits = 0;

function startDigits() {
  digitLevel = 3;
  bestDigits = 0;
  document.getElementById("digit-result").innerText = "";
  document.getElementById("digit-start").style.display = "none";
  nextDigitRound();
}

function nextDigitRound() {
  clearTimeout(digitTimer);
  document.getElementById("digit-input-area").style.display = "none";
  document.getElementById("digit-input").value = "";

  // make random string of numbers
  currentDigits = "";
  for (let i = 0; i < digitLevel; i++) {
    let n = Math.floor(Math.random() * 10);
    currentDigits = currentDigits + n;
  }
  // console.log("digits:", currentDigits);

  let box = document.getElementById("digit-box");
  box.innerText = currentDigits;

  // give a bit more time when its longer
  let showTime = 1200 + digitLevel * 350;
  digitTimer = setTimeout(hideDigits, showTime);
}

function hideDigits() {
  let box = document.getElementById("digit-box");
  box.innerText = "???";
  document.getElementById("digit-input-area").style.display = "block";
  document.getElementById("digit-input").focus();
}

function checkDigits() {
  let guess = document.getElementById("digit-input").value.trim();
  if (guess == "") {
    return;
  }

  let res = document.getElementById("digit-result");
  let box = document.getElementById("digit-box");

  if (guess == currentDigits) {
    bestDigits = digitLevel;
    digitLevel = digitLevel + 1;
    res.innerText = "Correct! Next up: " + digitLevel + " digits";
    box.innerText = "Nice!";
    document.getElementById("digit-input-area").style.display = "none";
    digitTimer = setTimeout(nextDigitRound, 1000);
  } else {
    document.getElementById("digit-input-area").style.display = "none";
    box.innerText = "Game over";
    if (bestDigits == 0) {
      res.innerText = "Wrong, it was " + currentDigits + ". Try again!";
    } else {
      res.innerText = "Wrong, it was " + currentDigits + ". Best span: " + bestDigits + " digits";
    }
    saveResult("Digit span", bestDigits + " digits");
    document.getElementById("digit-start").style.display = "inline-block";
    document.getElementById("digit-start").innerText = "Try again";
  }
}


// word recall test
let wordBank = [
  "apple", "river", "chair", "cloud", "guitar", "pencil",
  "window", "tiger", "mirror", "jacket", "planet", "bridge",
  "coffee", "island", "candle", "rocket", "forest", "pillow",
  "camera", "garden", "silver", "bottle", "castle", "shadow"
];

let shownWords = [];
let wordCountdown;
let wordTimeLeft = 15;

function startWords() {
  clearInterval(wordCountdown);
  shownWords = [];

  // pick 8 random words without repeats
  while (shownWords.length < 8) {
    let idx = Math.floor(Math.random() * wordBank.length);
    let w = wordBank[idx];
    if (shownWords.indexOf(w) == -1) {
      shownWords.push(w);
    }
  }
  // console.log(shownWords);

  document.getElementById("word-result").innerText = "";
  document.getElementById("word-input").value = "";
  document.getElementById("word-input-area").style.display = "none";
  document.getElementById("word-start").style.display = "none";

  let box = document.getElementById("word-box");
  box.innerText = shownWords.join("   ");

  wordTimeLeft = 15;
  document.getElementById("word-timer").innerText = "Time left: " + wordTimeLeft + "s";
  wordCountdown = setInterval(tickWords, 1000);
}

function tickWords() {
  wordTimeLeft = wordTimeLeft - 1;
  if (wordTimeLeft > 0) {
    document.getElementById("word-timer").innerText = "Time left: " + wordTimeLeft + "s";
  } else {
    clearInterval(wordCountdown);
    document.getElementById("word-timer").innerText = "";
    document.getElementById("word-box").innerText = "Type the words you remember!";
    document.getElementById("word-input-area").style.display = "block";
    document.getElementById("word-input").focus();
  }
}

function checkWords() {
  let raw = document.getElementById("word-input").value.toLowerCase();
  let cleaned = raw.replaceAll(",", " ").replaceAll("\n", " ");
  let parts = cleaned.split(" ");

  let got = [];
  for (let i = 0; i < parts.length; i++) {
    let p = parts[i].trim();
    if (p != "" && shownWords.indexOf(p) != -1 && got.indexOf(p) == -1) {
      got.push(p);
    }
  }

  document.getElementById("word-input-area").style.display = "none";
  document.getElementById("word-box").innerText = got.length + " / 8 remembered";
  document.getElementById("word-result").innerText = "The words were: " + shownWords.join(", ");
  saveResult("Word recall", got.length + "/8 words");
  document.getElementById("word-start").style.display = "inline-block";
  document.getElementById("word-start").innerText = "Try again";
}


// saving results with localStorage
function getSavedResults() {
  let raw = localStorage.getItem("brainlab_results");
  if (!raw) {
    return [];
  }
  return JSON.parse(raw);
}

function saveResult(testName, scoreText) {
  let list = getSavedResults();
  let now = new Date();
  let item = {
    test: testName,
    score: scoreText,
    date: now.toLocaleDateString() + " " + now.toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"})
  };
  list.push(item);
  localStorage.setItem("brainlab_results", JSON.stringify(list));
  // console.log("saved:", item);
}

function showResults() {
  let box = document.getElementById("results-list");
  let list = getSavedResults();

  if (list.length == 0) {
    box.innerHTML = "<p>No results saved yet. Go try a test!</p>";
    return;
  }

  // show newest on top
  let html = "";
  for (let i = list.length - 1; i >= 0; i--) {
    let r = list[i];
    html = html + "<div class='result-item'>";
    html = html + "<strong>" + r.test + "</strong> - " + r.score;
    html = html + "<div class='result-date'>" + r.date + "</div>";
    html = html + "</div>";
  }
  box.innerHTML = html;
}

function clearResults() {
  localStorage.removeItem("brainlab_results");
  showResults();
}

// let enter key submit digit span
document.getElementById("digit-input").addEventListener("keydown", function(e) {
  if (e.key == "Enter") {
    checkDigits();
  }
});

// export results as csv file (looked up how blob downloads work)
function exportCSV() {
  let list = getSavedResults();
  if (list.length == 0) {
    alert("No results to download yet!");
    return;
  }

  let csv = "Test,Score,Date\n";
  for (let i = 0; i < list.length; i++) {
    let r = list[i];
    csv = csv + '"' + r.test + '","' + r.score + '","' + r.date + '"\n';
  }

  let blob = new Blob([csv], { type: "text/csv" });
  let url = URL.createObjectURL(blob);
  let a = document.createElement("a");
  a.href = url;
  a.download = "brainlab-results.csv";
  a.click();
  URL.revokeObjectURL(url);
}
