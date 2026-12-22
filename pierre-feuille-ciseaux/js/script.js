const scoreJoueurEl = document.getElementById("score-joueur");
const scoreOrdiEl = document.getElementById("score-ordi");
const btnPierre = document.getElementById("btn-pierre");
const btnFeuille = document.getElementById("btn-feuille");
const btnCiseaux = document.getElementById("btn-ciseaux");
const detailChoix = document.getElementById("detail-choix");
const messageResultat = document.getElementById("message-resultat");
const btnRejouer = document.getElementById("btn-rejouer");

let scoreJoueur = 0;
let scoreOrdi = 0;
const choixPossibles = ["pierre", "feuille", "ciseaux"];

function jouerManche(choixJoueur) {
    const indexAleatoire = Math.floor(Math.random() * 3);
    const choixOrdi = choixPossibles[indexAleatoire];

    detailChoix.textContent = "Vous : " + choixJoueur + " | Ordinateur : " + choixOrdi;

    messageResultat.classList.remove("gagne", "perdu", "egalite");

    if (choixJoueur === choixOrdi) {
        messageResultat.textContent = "Égalité !";
        messageResultat.classList.add("egalite");
    } else if (
        (choixJoueur === "pierre" && choixOrdi === "ciseaux") ||
        (choixJoueur === "feuille" && choixOrdi === "pierre") ||
        (choixJoueur === "ciseaux" && choixOrdi === "feuille")
    ) {
        messageResultat.textContent = "Gagné !";
        messageResultat.classList.add("gagne");
        scoreJoueur++; 
    } else {
        messageResultat.textContent = "Perdu !";
        messageResultat.classList.add("perdu");
        scoreOrdi++;
    }

   
    scoreJoueurEl.textContent = scoreJoueur;
    scoreOrdiEl.textContent = scoreOrdi;
}

btnPierre.addEventListener("click", function() {
    jouerManche("pierre");
});

btnFeuille.addEventListener("click", function() {
    jouerManche("feuille");
});

btnCiseaux.addEventListener("click", function() {
    jouerManche("ciseaux");
});

btnRejouer.addEventListener("click", function() {
    scoreJoueur = 0;
    scoreOrdi = 0;
    scoreJoueurEl.textContent = 0;
    scoreOrdiEl.textContent = 0;
    detailChoix.textContent = "Choisissez une option pour commencer.";
    messageResultat.textContent = "";
    messageResultat.classList.remove("gagne", "perdu", "egalite");
});