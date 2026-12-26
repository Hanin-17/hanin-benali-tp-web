const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const btnMenu = document.getElementById("btn-menu");
const menuNav = document.getElementById("menu-nav");
const liensMenu = menuNav.querySelectorAll("a");

const boutonsFiltre = document.querySelectorAll(".btn-filtre");
const checkboxVege = document.getElementById("filtre-vege");
const cartesPlat = document.querySelectorAll(".carte-plat");
const compteurPlats = document.getElementById("compteur-plats");
const aucunPlat = document.getElementById("aucun-plat");

const formReservation = document.getElementById("form-reservation");
const champNom = document.getElementById("res-nom");
const champEmail = document.getElementById("res-email");
const champDate = document.getElementById("res-date");
const champHeure = document.getElementById("res-heure");
const champPersonnes = document.getElementById("res-personnes");
const champNotes = document.getElementById("res-notes");

const erreurNom = document.getElementById("erreur-nom");
const erreurEmail = document.getElementById("erreur-email");
const erreurDate = document.getElementById("erreur-date");
const erreurHeure = document.getElementById("erreur-heure");
const erreurPersonnes = document.getElementById("erreur-personnes");
const statutReservation = document.getElementById("statut-reservation");

let categorieActive = "tous";

// Date locale au format YYYY-MM-DD (évite le décalage UTC)
function dateLocaleISO(date) {
  const annee = date.getFullYear();
  const mois = String(date.getMonth() + 1).padStart(2, "0");
  const jour = String(date.getDate()).padStart(2, "0");
  return `${annee}-${mois}-${jour}`;
}

function formaterDateFR(valeurISO) {
  const [annee, mois, jour] = valeurISO.split("-").map(Number);
  return new Date(annee, mois - 1, jour).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const aujourdhuiISO = dateLocaleISO(new Date());
champDate.min = aujourdhuiISO;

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

// Filtrage de la carte (catégorie + végétarien)
function appliquerFiltres() {
  const seulementVege = checkboxVege.checked;
  let visibles = 0;

  for (const carte of cartesPlat) {
    const correspondCategorie =
      categorieActive === "tous" || carte.dataset.categorie === categorieActive;
    const correspondVege =
      !seulementVege || carte.dataset.vegetarien === "true";

    const afficher = correspondCategorie && correspondVege;
    carte.classList.toggle("cache", !afficher);
    if (afficher) {
      visibles += 1;
    }
  }

  compteurPlats.textContent =
    visibles <= 1
      ? `${visibles} article affiché`
      : `${visibles} articles affichés`;
  aucunPlat.classList.toggle("cache", visibles > 0);
}

for (const bouton of boutonsFiltre) {
  bouton.addEventListener("click", () => {
    categorieActive = bouton.dataset.categorie;

    for (const btn of boutonsFiltre) {
      const estActif = btn === bouton;
      btn.classList.toggle("actif", estActif);
      btn.setAttribute("aria-pressed", String(estActif));
    }

    appliquerFiltres();
  });
}

checkboxVege.addEventListener("change", appliquerFiltres);

// Validation du formulaire de réservation (simulation côté client)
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
champDate.addEventListener("input", () => definirErreur(champDate, erreurDate, ""));
champHeure.addEventListener("change", () => definirErreur(champHeure, erreurHeure, ""));
champPersonnes.addEventListener("input", () => definirErreur(champPersonnes, erreurPersonnes, ""));

formReservation.addEventListener("submit", (event) => {
  event.preventDefault();
  statutReservation.classList.add("cache");
  statutReservation.replaceChildren();

  const nom = champNom.value.trim();
  const email = champEmail.value.trim();
  const dateVal = champDate.value;
  const heure = champHeure.value;
  const personnes = Number(champPersonnes.value);
  const notes = champNotes.value.trim();

  let premierChampInvalide = null;

  if (nom.length < 2) {
    definirErreur(champNom, erreurNom, "Veuillez indiquer votre nom (au moins 2 caractères).");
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

  if (!dateVal) {
    definirErreur(champDate, erreurDate, "Veuillez choisir une date.");
    premierChampInvalide = premierChampInvalide || champDate;
  } else if (dateVal < aujourdhuiISO) {
    definirErreur(champDate, erreurDate, "Veuillez choisir aujourd'hui ou une date ultérieure.");
    premierChampInvalide = premierChampInvalide || champDate;
  } else {
    definirErreur(champDate, erreurDate, "");
  }

  if (!heure) {
    definirErreur(champHeure, erreurHeure, "Veuillez choisir un créneau horaire.");
    premierChampInvalide = premierChampInvalide || champHeure;
  } else {
    definirErreur(champHeure, erreurHeure, "");
  }

  if (!Number.isInteger(personnes) || personnes < 1 || personnes > 12) {
    definirErreur(champPersonnes, erreurPersonnes, "Indiquez un nombre entier entre 1 et 12.");
    premierChampInvalide = premierChampInvalide || champPersonnes;
  } else {
    definirErreur(champPersonnes, erreurPersonnes, "");
  }

  if (premierChampInvalide !== null) {
    premierChampInvalide.focus();
    return;
  }

  const ligneTitre = document.createElement("p");
  const strongTitre = document.createElement("strong");
  strongTitre.textContent = "Demande enregistrée (simulation) !";
  ligneTitre.appendChild(strongTitre);

  const ligneDetails = document.createElement("p");
  const motPersonne = personnes > 1 ? "personnes" : "personne";
  ligneDetails.textContent = `Merci ${nom}. Table demandée pour ${personnes} ${motPersonne}, le ${formaterDateFR(dateVal)} à ${heure}.`;

  statutReservation.appendChild(ligneTitre);
  statutReservation.appendChild(ligneDetails);

  if (notes) {
    const ligneNotes = document.createElement("p");
    ligneNotes.textContent = `Remarque notée : ${notes}`;
    statutReservation.appendChild(ligneNotes);
  }

  const ligneInfo = document.createElement("p");
  ligneInfo.textContent = "Aucun email réel n'est envoyé depuis GitHub Pages.";
  statutReservation.appendChild(ligneInfo);

  statutReservation.classList.remove("cache");
  formReservation.reset();
});