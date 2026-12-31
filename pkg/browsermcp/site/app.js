(function () {
  var count = 0;
  var counter = document.getElementById("counter");
  var inc = document.getElementById("inc");
  if (inc && counter) {
    inc.addEventListener("click", function () {
      count += 1;
      counter.textContent = String(count);
    });
  }
  var input = document.getElementById("name");
  var echo = document.getElementById("echo");
  if (input && echo) {
    input.addEventListener("input", function () {
      echo.textContent = "Echo: " + input.value;
    });
  }
})();
