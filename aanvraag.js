const form = document.querySelector("#request-form");
const result = document.querySelector("#result");
const summary = document.querySelector("#summary");
const status = document.querySelector("#copy-status");
const email = document.querySelector("#request-email");
const { intent, ref, type, symptoms } = form.elements;
const description = document.querySelector("#symptoms-label");

function clearResult() {
  result.hidden = true;
  status.textContent = "";
}

function updateIntent() {
  symptoms.required = intent.value === "Revisie";
  description.textContent = symptoms.required ? "Omschrijving van de storing" : "Toelichting (optioneel)";
  symptoms.setCustomValidity("");
}

form.hidden = false;
updateIntent();

const fromModule = new URLSearchParams(location.search);
const requestedPart = fromModule.get("onderdeel");
if (location.hash === "#aanvraag" && requestedPart) {
  ref.value = requestedPart.slice(0, ref.maxLength);
  const requestedType = fromModule.get("voertuig");
  if (Array.from(type.options).some((option) => option.value === requestedType)) {
    type.value = requestedType;
  }
  const requestedIntent = fromModule.get("aanvraag");
  if (Array.from(intent.options).some((option) => option.value === requestedIntent)) {
    intent.value = requestedIntent;
  }
  updateIntent();
}

ref.addEventListener("input", () => ref.setCustomValidity(""));
symptoms.addEventListener("input", () => symptoms.setCustomValidity(""));
intent.addEventListener("change", updateIntent);
form.addEventListener("input", clearResult);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(
    Array.from(new FormData(form), ([name, value]) => [name, value.trim()]),
  );
  ref.setCustomValidity(data.ref ? "" : "Vul het onderdeelnummer in.");
  symptoms.setCustomValidity(!symptoms.required || data.symptoms ? "" : "Omschrijf de storing.");
  if (!form.reportValidity()) return;

  const title = `EBS-module ${data.ref} · ${data.intent}`;
  const lines = [
    title,
    "",
    "Voertuigtype: " + data.type,
    "Onderdeelnummer: " + data.ref,
  ];
  if (data.model) lines.push("Merk en model: " + data.model);
  if (data.codes) lines.push("Foutcodes: " + data.codes);
  if (data.symptoms) lines.push("", description.textContent.replace(" (optioneel)", "") + ":", data.symptoms);
  summary.value = lines.join("\n");
  email.href = `mailto:info@astools.nl?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(summary.value)}`;
  result.hidden = false;
  status.textContent = "";
  summary.focus();
});

document.querySelector("#copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(summary.value);
    status.textContent = "Samenvatting gekopieerd.";
  } catch {
    summary.focus();
    summary.select();
    status.textContent = "De tekst is geselecteerd. Kopieer deze met je toetsenbord of het selectiemenu.";
  }
});
