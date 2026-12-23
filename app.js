console.log("Brain Lab loaded");
console.log("Brain Lab loaded");

// Show one section, hide all the others
function showSection(id) {
  const sections = document.querySelectorAll("main section");
  sections.forEach(function (section) {
    section.hidden = true;
  });
  document.getElementById(id).hidden = false;
}

// When a button with data-test is clicked, open that section
const testButtons = document.querySelectorAll("[data-test]");
testButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    showSection(button.dataset.test);
  });
});

// ---------- Reaction time test ----------
const box = document.getElementById("reaction-box");
const result = document.getElementById("reaction-result");

let state = "idle";
let timer;
let startTime;

box.addEventListener("click", function () {
  if (state === "idle") {
    // Start: turn red and wait a random time
    state = "waiting";
    box.className = "waiting";
    box.textContent = "Wait for green...";
    result.textContent = "";

    const wait = 1500 + Math.random() * 3000; // 1.5 to 4.5 seconds
    timer = setTimeout(function () {
      state = "go";
      box.className = "go";
      box.textContent = "CLICK!";
      startTime = performance.now();
    }, wait);

  } else if (state === "waiting") {
    // Clicked too early
    clearTimeout(timer);
    state = "idle";
    box.className = "";
    box.textContent = "Too early! Click to try again";

  } else if (state === "go") {
    // Work out the reaction time
    const ms = Math.round(performance.now() - startTime);
    state = "idle";
    box.className = "";
    box.textContent = "Click to try again";
    result.textContent = "Your reaction time: " + ms + " ms";
  }
});
