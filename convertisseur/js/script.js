const CATEGORIES = {
    longueur: {
        defautDepart: "m",
        defautArrivee: "km",
        unites: {
            m: { nom: "Mètre (m)", symbole: "m", facteur: 1 },
            km: { nom: "Kilomètre (km)", symbole: "km", facteur: 1000 },
            cm: { nom: "Centimètre (cm)", symbole: "cm", facteur: 0.01 },
            mm: { nom: "Millimètre (mm)", symbole: "mm", facteur: 0.001 },
            mi: { nom: "Mile (mi)", symbole: "mi", facteur: 1609.344 },
            ft: { nom: "Pied (ft)", symbole: "ft", facteur: 0.3048 },
            in: { nom: "Pouce (in)", symbole: "in", facteur: 0.0254 }
        }
    },
    masse: {
        defautDepart: "kg",
        defautArrivee: "g",
        unites: {
            kg: { nom: "Kilogramme (kg)", symbole: "kg", facteur: 1 },
            g: { nom: "Gramme (g)", symbole: "g", facteur: 0.001 },
            mg: { nom: "Milligramme (mg)", symbole: "mg", facteur: 0.000001 },
            t: { nom: "Tonne (t)", symbole: "t", facteur: 1000 },
            lb: { nom: "Livre (lb)", symbole: "lb", facteur: 0.45359237 },
            oz: { nom: "Once (oz)", symbole: "oz", facteur: 0.028349523125 }
        }
    },
    temperature: {
        defautDepart: "c",
        defautArrivee: "f",
        unites: {
            c: { nom: "Degré Celsius (°C)", symbole: "°C" },
            f: { nom: "Degré Fahrenheit (°F)", symbole: "°F" },
            k: { nom: "Kelvin (K)", symbole: "K" }
        }
    }
};

const REGEX_NOMBRE = /^[+-]?(\d+(\.\d+)?|\.\d+)$/;

const formulaire = document.getElementById("form-convertisseur");
const selectCategorie = document.getElementById("categorie");
const champValeur = document.getElementById("valeur");
const selectDepart = document.getElementById("unite-depart");
const selectArrivee = document.getElementById("unite-arrivee");
const btnInverser = document.getElementById("btn-inverser");
const btnReinitialiser = document.getElementById("btn-reinitialiser");
const messageErreur = document.getElementById("message-erreur");
const zoneResultat = document.getElementById("resultat");

// Remplit les deux listes déroulantes selon la catégorie choisie
function remplirUnites(categorieKey) {
    const categorie = CATEGORIES[categorieKey];
    selectDepart.innerHTML = "";
    selectArrivee.innerHTML = "";

    Object.entries(categorie.unites).forEach(([code, info]) => {
        const optionDepart = new Option(info.nom, code);
        const optionArrivee = new Option(info.nom, code);
        selectDepart.add(optionDepart);
        selectArrivee.add(optionArrivee);
    });

    selectDepart.value = categorie.defautDepart;
    selectArrivee.value = categorie.defautArrivee;
}

function convertirTemperature(valeur, depart, arrivee) {
    let enCelsius;

    if (depart === "c") {
        enCelsius = valeur;
    } else if (depart === "f") {
        enCelsius = (valeur - 32) * (5 / 9);
    } else {
        enCelsius = valeur - 273.15;
    }

    if (enCelsius < -273.15 - 1e-9) {
        return { erreur: "Température impossible : inférieure au zéro absolu (-273,15 °C / 0 K)." };
    }

    if (arrivee === "c") {
        return { valeur: enCelsius };
    }
    if (arrivee === "f") {
        return { valeur: enCelsius * (9 / 5) + 32 };
    }
    return { valeur: enCelsius + 273.15 };
}

function formaterNombre(nombre) {
    const propre = Math.abs(nombre) < 1e-12 ? 0 : nombre;

    if (propre !== 0 && (Math.abs(propre) < 0.0001 || Math.abs(propre) >= 1e9)) {
        return propre.toExponential(4).replace(".", ",");
    }

    return new Intl.NumberFormat("fr-FR", {
        maximumFractionDigits: 4
    }).format(propre);
}

function afficherErreur(texte) {
    messageErreur.textContent = texte;
    champValeur.setAttribute("aria-invalid", texte ? "true" : "false");
    if (texte) {
        zoneResultat.textContent = "—";
    }
}

function convertir() {
    const texteBrut = champValeur.value.trim();

    if (texteBrut === "") {
        afficherErreur("Veuillez saisir une valeur à convertir.");
        return;
    }

    const texteNormalise = texteBrut.replace(",", ".");
    if (!REGEX_NOMBRE.test(texteNormalise)) {
        afficherErreur("Veuillez saisir un nombre valide (ex : 42 ou 3,5).");
        return;
    }

    const valeur = Number(texteNormalise);
    const categorieKey = selectCategorie.value;
    const depart = selectDepart.value;
    const arrivee = selectArrivee.value;
    const unites = CATEGORIES[categorieKey].unites;

    let resultat;

    if (categorieKey === "temperature") {
        const conversionTemp = convertirTemperature(valeur, depart, arrivee);
        if (conversionTemp.erreur) {
            afficherErreur(conversionTemp.erreur);
            return;
        }
        resultat = conversionTemp.valeur;
    } else {
        const valeurEnBase = valeur * unites[depart].facteur;
        resultat = valeurEnBase / unites[arrivee].facteur;
    }

    afficherErreur("");
    zoneResultat.textContent =
        `${formaterNombre(valeur)} ${unites[depart].symbole} = ` +
        `${formaterNombre(resultat)} ${unites[arrivee].symbole}`;
}

// Événements
formulaire.addEventListener("submit", (event) => {
    event.preventDefault();
    convertir();
});

selectCategorie.addEventListener("change", () => {
    remplirUnites(selectCategorie.value);
    if (champValeur.value.trim() !== "") {
        convertir();
    } else {
        afficherErreur("");
        zoneResultat.textContent = "Entrez une valeur pour voir le résultat.";
    }
});

champValeur.addEventListener("input", convertir);

selectDepart.addEventListener("change", () => {
    if (champValeur.value.trim() !== "") {
        convertir();
    }
});

selectArrivee.addEventListener("change", () => {
    if (champValeur.value.trim() !== "") {
        convertir();
    }
});

btnInverser.addEventListener("click", () => {
    const ancienneDepart = selectDepart.value;
    selectDepart.value = selectArrivee.value;
    selectArrivee.value = ancienneDepart;

    if (champValeur.value.trim() !== "") {
        convertir();
    }
});

btnReinitialiser.addEventListener("click", () => {
    champValeur.value = "";
    afficherErreur("");
    zoneResultat.textContent = "Entrez une valeur pour voir le résultat.";
    champValeur.focus();
});

remplirUnites(selectCategorie.value);