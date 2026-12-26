const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const btnMenu = document.getElementById("btn-menu");
const menuNav = document.getElementById("menu-nav");
const liensMenu = menuNav.querySelectorAll("a");
const btnImprimer = document.getElementById("btn-imprimer");

const boutonsFiltreProjet = document.querySelectorAll(".btn-filtre-projet");
const cartesProjet = document.querySelectorAll(".carte-projet");

const formContact = document.getElementById("form-contact");
const champNom = document.getElementById("contact-nom");
const champEmail = document.getElementById("contact-email");
const champMessage = document.getElementById("contact-message");

const erreurNom = document.getElementById("erreur-nom");
const erreurEmail = document.getElementById("erreur-email");
const erreurMessage = document.getElementById("erreur-message");
const statutContact = document.getElementById("statut-contact");

// Menu mobile accessible
function fermerMenu() {
  menuNav.classList.remove("ouvert");
  btnMenu.setAttribute("aria-expanded", "false");
}

btnMenu.addEventListener("click", () => {
  const estOuvert = menuNav.classList.toggle("ouvert");
  btnMenu.setAttribute("aria-expanded", String(estOuvert));
});

for (const lien of liensMenu) {
  lien.addEventListener("click", fermerMenu);
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuNav.classList.contains("ouvert")) {
    fermerMenu();
    btnMenu.focus();
  }
});

// Bouton Imprimer / Enregistrer en PDF
btnImprimer.addEventListener("click", () => {
  window.print();
});

// Filtrage des mini-projets du portfolio
function filtrerProjets(categorie) {
  for (const bouton of boutonsFiltreProjet) {
    const estActif = bouton.dataset.categorie === categorie;
    bouton.classList.toggle("actif", estActif);
    bouton.setAttribute("aria-pressed", String(estActif));
  }

  for (const carte of cartesProjet) {
    const doitAfficher =
      categorie === "tous" || carte.dataset.categorie === categorie;
    carte.classList.toggle("cache", !doitAfficher);
  }
}

for (const bouton of boutonsFiltreProjet) {
  bouton.addEventListener("click", () => {
    filtrerProjets(bouton.dataset.categorie);
  });
}

// Validation du formulaire de contact (simulation côté client)
function definirErreur(champ, elementErreur, message) {
  elementErreur.textContent = message;
  if (message) {
    champ.setAttribute("aria-invalid", "true");
  } else {
    champ.removeAttribute("aria-invalid");
  }
}

champNom.addEventListener("input", () => definirErreur(champNom, erreurNom, ""));
champEmail.addEventListener("input", () => definirErreur(champEmail, erreurEmail, ""));
champMessage.addEventListener("input", () => definirErreur(champMessage, erreurMessage, ""));

formContact.addEventListener("submit", (event) => {
  event.preventDefault();
  statutContact.classList.add("cache");

  const nom = champNom.value.trim();
  const email = champEmail.value.trim();
  const message = champMessage.value.trim();

  let premierChampInvalide = null;

  if (nom.length < 2) {
    definirErreur(champNom, erreurNom, "Veuillez saisir votre nom (au moins 2 caractères).");
    premierChampInvalide = premierChampInvalide || champNom;
  } else {
    definirErreur(champNom, erreurNom, "");
  }

  if (!REGEX_EMAIL.test(email)) {
    definirErreur(champEmail, erreurEmail, "Veuillez saisir une adresse email valide.");
    premierChampInvalide = premierChampInvalide || champEmail;
  } else {
    definirErreur(champEmail, erreurEmail, "");
  }

  if (message.length < 10) {
    definirErreur(champMessage, erreurMessage, "Votre message doit contenir au moins 10 caractères.");
    premierChampInvalide = premierChampInvalide || champMessage;
  } else {
    definirErreur(champMessage, erreurMessage, "");
  }

  if (premierChampInvalide !== null) {
    premierChampInvalide.focus();
    return;
  }

  statutContact.textContent =
    "Merci pour votre message ! (Simulation : aucun email réel n'est envoyé depuis GitHub Pages.)";
  statutContact.classList.remove("cache");
  formContact.reset();
});