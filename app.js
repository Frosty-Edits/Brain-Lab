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
