const gallery = document.querySelector("[data-gallery]");
const mainLink = gallery.querySelector(".module-photo");
const mainImage = mainLink.querySelector("img");
const unavailable = gallery.querySelector(".module-photo-unavailable");
const choices = gallery.querySelectorAll("[data-photo-index]");

function showImage(available) {
  mainImage.hidden = !available;
  mainLink.hidden = !available;
  unavailable.hidden = available;
}

mainImage.addEventListener("load", () => {
  mainLink.href = mainImage.currentSrc;
  showImage(true);
});
mainImage.addEventListener("error", () => showImage(false));
if (mainImage.complete && !mainImage.naturalWidth) showImage(false);

for (const choice of choices) {
  choice.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (choice.getAttribute("aria-current") === "true" && (!mainImage.complete || mainImage.naturalWidth)) return;
    for (const other of choices) other.removeAttribute("aria-current");
    choice.setAttribute("aria-current", "true");
    mainImage.alt = `${gallery.dataset.alt}, foto ${choice.dataset.photoIndex}`;
    mainImage.src = choice.href;
  });
}
