 const CLE_STOCKAGE = "todo_list_hanin_semaine_v1";
const ANCIENNE_CLE = "todo_list_hanin_v1";

const JOURS = [
  { id: "lundi", nom: "Lundi" },
  { id: "mardi", nom: "Mardi" },
  { id: "mercredi", nom: "Mercredi" },
  { id: "jeudi", nom: "Jeudi" },
  { id: "vendredi", nom: "Vendredi" },
  { id: "samedi", nom: "Samedi" },
  { id: "dimanche", nom: "Dimanche" },
];

const ORDRE_JS_JOURS = [
  "dimanche",
  "lundi",
  "mardi",
  "mercredi",
  "jeudi",
  "vendredi",
  "samedi",
];

const CITATIONS = [
  {
    texte: "Chaque petit pas compte : avance à ton rythme, tu es capable de grandes choses.",
    label: "— Doux rappel",
  },
  {
    texte: "La discipline d'aujourd'hui construit la fierté de demain.",
    label: "— Motivation du jour",
  },
  {
    texte: "Tu n'as pas besoin d'être parfaite, juste de continuer à avancer.",
    label: "— Pensée positive",
  },
  {
    texte: "Une tâche terminée après l'autre : c'est comme ça qu'on accomplit de grands projets.",
    label: "— Étape par étape",
  },
  {
    texte: "Crois en ton potentiel et célèbre chacune de tes petites victoires.",
    label: "— Confiance en soi",
  },
  {
    texte: "Fais de ton mieux aujourd'hui, respire, et sois fière de tes efforts.",
    label: "— Bienveillance",
  },
  {
    texte: "Le courage, c'est parfois simplement de commencer la première ligne.",
    label: "— Élan du jour",
  },
  {
    texte: "Reste constante, garde le sourire : tes efforts finiront toujours par payer.",
    label: "— Persévérance",
  },
];

const MESSAGES_BRAVO = [
  "Bravo ! Une tâche de moins sur ta liste ! 🎉",
  "Super avancée, continue comme ça ! ✨",
  "Bien joué ! Tu peux être fière de toi ! 🌸",
  "Magnifique, un objectif de plus atteint ! 💗",
];

const boutonsJour = document.querySelectorAll(".btn-jour");
const titreJourActif = document.getElementById("titre-jour-actif");
const formObjectif = document.getElementById("form-objectif");
const champObjectif = document.getElementById("champ-objectif");
const resumeObjectif = document.getElementById("resume-objectif");
const statutObjectif = document.getElementById("statut-objectif");

const formTache = document.getElementById("form-tache");
const champTache = document.getElementById("champ-tache");
const messageErreur = document.getElementById("message-erreur");
const messageBravo = document.getElementById("message-bravo");
const listeTaches = document.getElementById("liste-taches");
const messageVide = document.getElementById("message-vide");
const compteurTaches = document.getElementById("compteur-taches");
const boutonsFiltre = document.querySelectorAll(".btn-filtre");
const btnEffacerTerminees = document.getElementById("btn-effacer-terminees");

const texteCitation = document.getElementById("texte-citation");
const auteurCitation = document.getElementById("auteur-citation");
const btnNouvelleCitation = document.getElementById("btn-nouvelle-citation");

const jourAujourdhui = ORDRE_JS_JOURS[new Date().getDay()];
let jourActif = jourAujourdhui;
let planning = chargerPlanning();
let filtreActif = "toutes";
let indexCitationActuelle = 0;
let minuteurBravo = null;
let minuteurStatutObjectif = null;

function creerPlanningVide() {
  const vide = {};
  for (const jour of JOURS) {
    vide[jour.id] = { objectif: "", taches: [] };
  }
  return vide;
}

function validerTaches(liste) {
  if (!Array.isArray(liste)) {
    return [];
  }
  return liste.filter(
    (t) =>
      t &&
      typeof t.id === "string" &&
      typeof t.texte === "string" &&
      typeof t.terminee === "boolean"
  );
}

function chargerPlanning() {
  const resultat = creerPlanningVide();
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE);
    if (brut) {
      const donnees = JSON.parse(brut);
      if (donnees && typeof donnees === "object") {
        for (const jour of JOURS) {
          const entree = donnees[jour.id];
          if (entree && typeof entree === "object") {
            resultat[jour.id] = {
              objectif: typeof entree.objectif === "string" ? entree.objectif : "",
              taches: validerTaches(entree.taches),
            };
          }
        }
      }
      return resultat;
    }

    // Reprise automatique des anciennes tâches si elles existent
    const ancienBrut = localStorage.getItem(ANCIENNE_CLE);
    if (ancienBrut) {
      const anciennesTaches = validerTaches(JSON.parse(ancienBrut));
      if (anciennesTaches.length > 0) {
        resultat[jourAujourdhui].taches = anciennesTaches;
        localStorage.setItem(CLE_STOCKAGE, JSON.stringify(resultat));
      }
    }
  } catch {
    return creerPlanningVide();
  }
  return resultat;
}

function sauvegarderPlanning() {
  try {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(planning));
  } catch {
    // Stockage indisponible (ex. mode navigation privée strict)
  }
}

function obtenirNomJour(idJour) {
  const trouve = JOURS.find((j) => j.id === idJour);
  return trouve ? trouve.nom : idJour;
}

function genererId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function afficherErreur(texte) {
  messageErreur.textContent = texte;
}

function effacerMessagesTemporaires() {
  afficherErreur("");
  statutObjectif.textContent = "";
  messageBravo.classList.add("cache");

  if (minuteurBravo !== null) {
    clearTimeout(minuteurBravo);
    minuteurBravo = null;
  }
  if (minuteurStatutObjectif !== null) {
    clearTimeout(minuteurStatutObjectif);
    minuteurStatutObjectif = null;
  }
}

function afficherBravo() {
  const idx = Math.floor(Math.random() * MESSAGES_BRAVO.length);
  messageBravo.textContent = MESSAGES_BRAVO[idx];
  messageBravo.classList.remove("cache");

  if (minuteurBravo !== null) {
    clearTimeout(minuteurBravo);
  }
  minuteurBravo = setTimeout(() => {
    messageBravo.classList.add("cache");
    minuteurBravo = null;
  }, 3200);
}

function afficherStatutObjectif(texte) {
  statutObjectif.textContent = texte;
  if (minuteurStatutObjectif !== null) {
    clearTimeout(minuteurStatutObjectif);
  }
  minuteurStatutObjectif = setTimeout(() => {
    statutObjectif.textContent = "";
    minuteurStatutObjectif = null;
  }, 2800);
}

function afficherNouvelleCitation() {
  if (CITATIONS.length <= 1) {
    return;
  }
  let nouvelIndex = indexCitationActuelle;
  while (nouvelIndex === indexCitationActuelle) {
    nouvelIndex = Math.floor(Math.random() * CITATIONS.length);
  }
  indexCitationActuelle = nouvelIndex;
  const citation = CITATIONS[nouvelIndex];
  texteCitation.textContent = citation.texte;
  auteurCitation.textContent = citation.label;
}

function mettreAJourResumeObjectif() {
  const objectif = planning[jourActif].objectif.trim();
  if (objectif === "") {
    resumeObjectif.textContent = "";
    resumeObjectif.classList.add("cache");
  } else {
    resumeObjectif.textContent = `Objectif fixé : ${objectif}`;
    resumeObjectif.classList.remove("cache");
  }
}

function mettreAJourBadgesJours() {
  for (const bouton of boutonsJour) {
    const idJour = bouton.dataset.jour;
    const estActif = idJour === jourActif;
    const restantes = planning[idJour].taches.filter((t) => !t.terminee).length;
    const badge = bouton.querySelector(".badge-jour");
    if (badge) {
      badge.textContent = String(restantes);
    }

    const nom = obtenirNomJour(idJour);
    const libelleRestantes =
      restantes === 0
        ? "aucune tâche restante"
        : restantes === 1
          ? "1 tâche restante"
          : `${restantes} tâches restantes`;

    bouton.classList.toggle("actif", estActif);
    bouton.setAttribute("aria-pressed", String(estActif));
    bouton.setAttribute("aria-label", `${nom}, ${libelleRestantes}`);
  }
}

function afficherEnteteJour() {
  const nom = obtenirNomJour(jourActif);
  titreJourActif.textContent =
    jourActif === jourAujourdhui ? `${nom} (aujourd'hui)` : nom;
  champObjectif.value = planning[jourActif].objectif;
  mettreAJourResumeObjectif();
}

function activerFiltre(nouveauFiltre) {
  filtreActif = nouveauFiltre;
  for (const bouton of boutonsFiltre) {
    const estActif = bouton.dataset.filtre === nouveauFiltre;
    bouton.classList.toggle("actif", estActif);
    bouton.setAttribute("aria-pressed", String(estActif));
  }
}

function obtenirTachesFiltrees() {
  const tachesDuJour = planning[jourActif].taches;
  if (filtreActif === "actives") {
    return tachesDuJour.filter((t) => !t.terminee);
  }
  if (filtreActif === "terminees") {
    return tachesDuJour.filter((t) => t.terminee);
  }
  return tachesDuJour;
}

function mettreAJourCompteur() {
  const tachesDuJour = planning[jourActif].taches;
  const restantes = tachesDuJour.filter((t) => !t.terminee).length;
  const terminees = tachesDuJour.length - restantes;
  const libelle = restantes > 1 ? "tâches restantes" : "tâche restante";
  compteurTaches.textContent = `${restantes} ${libelle}`;
  btnEffacerTerminees.disabled = terminees === 0;
}

function creerElementTache(tache) {
  const li = document.createElement("li");
  li.className = tache.terminee ? "item-tache terminee" : "item-tache";

  const idCheckbox = `tache-${tache.id}`;

  const etiquette = document.createElement("label");
  etiquette.className = "libelle-tache";
  etiquette.htmlFor = idCheckbox;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.id = idCheckbox;
  checkbox.className = "case-tache";
  checkbox.checked = tache.terminee;
  checkbox.addEventListener("change", () => basculerTache(tache.id));

  const spanTexte = document.createElement("span");
  spanTexte.className = "texte-tache";
  spanTexte.textContent = tache.texte;

  etiquette.append(checkbox, spanTexte);

  const btnSupprimer = document.createElement("button");
  btnSupprimer.type = "button";
  btnSupprimer.className = "btn-supprimer";
  btnSupprimer.textContent = "Supprimer";
  btnSupprimer.setAttribute("aria-label", `Supprimer la tâche : ${tache.texte}`);
  btnSupprimer.addEventListener("click", () => supprimerTache(tache.id));

  li.append(etiquette, btnSupprimer);
  return li;
}

function afficherTaches() {
  const tachesDuJour = planning[jourActif].taches;
  const filtrees = obtenirTachesFiltrees();
  listeTaches.innerHTML = "";

  for (const tache of filtrees) {
    listeTaches.appendChild(creerElementTache(tache));
  }

  if (filtrees.length === 0) {
    const nom = obtenirNomJour(jourActif);
    if (tachesDuJour.length === 0) {
      messageVide.textContent = `Aucune tâche pour ${nom}. Ajoute-en une ci-dessus !`;
    } else if (filtreActif === "actives") {
      messageVide.textContent = `Bravo ! Toutes tes tâches de ${nom} sont terminées !`;
    } else {
      messageVide.textContent = `Aucune tâche terminée pour ${nom} pour le moment.`;
    }
    messageVide.classList.remove("cache");
  } else {
    messageVide.classList.add("cache");
  }

  mettreAJourCompteur();
  mettreAJourBadgesJours();
}

function changerJour(nouveauJour) {
  if (!planning[nouveauJour]) {
    return;
  }
  jourActif = nouveauJour;
  effacerMessagesTemporaires();
  afficherEnteteJour();
  afficherTaches();
}

function ajouterTache(texte) {
  const propre = texte.trim();
  if (propre === "") {
    afficherErreur("Veuillez saisir une tâche avant d'ajouter.");
    champTache.focus();
    return;
  }

  afficherErreur("");
  const nouvelleTache = {
    id: genererId(),
    texte: propre,
    terminee: false,
  };

  planning[jourActif].taches.unshift(nouvelleTache);
  if (filtreActif === "terminees") {
    activerFiltre("toutes");
  }
  sauvegarderPlanning();
  afficherTaches();
  champTache.value = "";
  champTache.focus();
}

function basculerTache(id) {
  let vientDEtreTerminee = false;

  planning[jourActif].taches = planning[jourActif].taches.map((t) => {
    if (t.id === id) {
      vientDEtreTerminee = !t.terminee;
      return { ...t, terminee: !t.terminee };
    }
    return t;
  });

  sauvegarderPlanning();
  afficherTaches();

  if (vientDEtreTerminee) {
    afficherBravo();
  }
}

function supprimerTache(id) {
  planning[jourActif].taches = planning[jourActif].taches.filter((t) => t.id !== id);
  sauvegarderPlanning();
  afficherTaches();
}

for (const bouton of boutonsJour) {
  bouton.addEventListener("click", () => {
    changerJour(bouton.dataset.jour);
  });
}

champObjectif.addEventListener("input", () => {
  planning[jourActif].objectif = champObjectif.value;
  sauvegarderPlanning();
  mettreAJourResumeObjectif();
});

formObjectif.addEventListener("submit", (event) => {
  event.preventDefault();
  const propre = champObjectif.value.trim();
  champObjectif.value = propre;
  planning[jourActif].objectif = propre;
  sauvegarderPlanning();
  mettreAJourResumeObjectif();

  const nom = obtenirNomJour(jourActif);
  if (propre === "") {
    afficherStatutObjectif(`Objectif effacé pour ${nom}.`);
  } else {
    afficherStatutObjectif(`Objectif enregistré pour ${nom} ! 💗`);
  }
});

formTache.addEventListener("submit", (event) => {
  event.preventDefault();
  ajouterTache(champTache.value);
});

champTache.addEventListener("input", () => {
  if (messageErreur.textContent !== "") {
    afficherErreur("");
  }
});

btnNouvelleCitation.addEventListener("click", afficherNouvelleCitation);

for (const bouton of boutonsFiltre) {
  bouton.addEventListener("click", () => {
    activerFiltre(bouton.dataset.filtre);
    afficherTaches();
  });
}

btnEffacerTerminees.addEventListener("click", () => {
  planning[jourActif].taches = planning[jourActif].taches.filter((t) => !t.terminee);
  sauvegarderPlanning();
  afficherTaches();
});

afficherEnteteJour();
afficherTaches();