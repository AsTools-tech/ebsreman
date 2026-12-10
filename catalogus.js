const search = document.querySelector("#modulezoeker");
const typeFilter = document.querySelector("#modulefilter");
const count = document.querySelector("#aantal-modules");
const empty = document.querySelector("#geen-modules");
const columns = document.querySelector("#catalog-columns");
const clear = document.querySelector("#wis-filters");
const storageKey = "ebs-remain-catalogus";

function normalize(value) {
  return value.normalize("NFD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}

const modules = Array.from(document.querySelectorAll("[data-module]"), (element) => ({
  element,
  searchText: normalize(element.dataset.module),
  references: element.dataset.references.split("|").map(normalize).filter(Boolean),
}));

function updateResults() {
  const fullQuery = normalize(search.value);
  const words = search.value.replace(/(?<=\d)[\s.\-]+(?=\d)/g, "").trim().split(/\s+/).map(normalize).filter(Boolean);
  let visible = 0;

  for (const { element, searchText, references } of modules) {
    const matchesText = references.some((ref) => ref.includes(fullQuery)) || words.every((word) => (
      /^\d+$/.test(word) ? references.some((ref) => ref.includes(word)) : searchText.includes(word)
    ));
    const matchesType = !typeFilter.value || typeFilter.value === element.dataset.category;
    element.hidden = !(matchesText && matchesType);
    if (!element.hidden) visible += 1;
  }

  count.textContent = visible === 1 ? "1 module gevonden" : `${visible} modules gevonden`;
  empty.hidden = visible !== 0;
  columns.hidden = visible === 0;
  clear.hidden = !search.value && !typeFilter.value;
}

function restoreFilters() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (typeof saved?.query === "string") search.value = saved.query;
    if (Array.from(typeFilter.options).some((option) => option.value === saved?.type)) {
      typeFilter.value = saved.type;
    }
  } catch {
    // De catalogus werkt ook wanneer sessieopslag uitstaat.
  }
}

function applyFilters() {
  updateResults();
  try {
    sessionStorage.setItem(storageKey, JSON.stringify({ query: search.value, type: typeFilter.value }));
  } catch {
    // Zoeken blijft beschikbaar zonder sessieopslag.
  }
}

function revealLinkedModule() {
  const id = location.hash.slice(1);
  const match = modules.find(({ element }) => element.id === id);
  if (!match) return;
  if (match.element.hidden) {
    search.value = "";
    typeFilter.value = "";
    applyFilters();
  }
  match.element.scrollIntoView();
}

search.closest(".catalog-controls").hidden = false;
search.addEventListener("input", applyFilters);
typeFilter.addEventListener("change", applyFilters);
clear.addEventListener("click", () => {
  search.value = "";
  typeFilter.value = "";
  applyFilters();
  search.focus();
});
window.addEventListener("hashchange", revealLinkedModule);
restoreFilters();
const preferredType = new URLSearchParams(location.search).get("type");
if (preferredType && Array.from(typeFilter.options).some((option) => option.value === preferredType)) {
  search.value = "";
  typeFilter.value = preferredType;
  applyFilters();
} else {
  updateResults();
}
revealLinkedModule();
