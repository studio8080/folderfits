const buttons = document.querySelectorAll(".modes button");
for (const button of buttons) {
  button.addEventListener("click", () => {
    for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
    for (const icon of document.querySelectorAll(".mock img")) {
      icon.src = "/set-styles/" + button.dataset.style + "/" + icon.src.split("/").at(-1);
    }
  });
}