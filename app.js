// ---------- Pages ----------

// Hide every page, then show the one we want
function showPage(name) {
  document.getElementById("home").style.display = "none";
  document.getElementById("reaction").style.display = "none";
  document.getElementById(name).style.display = "block";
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
