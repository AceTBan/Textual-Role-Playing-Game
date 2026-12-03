'use strict';

document.addEventListener('DOMContentLoaded', function() {
    let lancer = document.querySelector('#lancer'),
        attaque = document.querySelector('#attaque'),
        auto = document.querySelector('#auto'),
        reset = document.querySelector('#reset'),
        copier = document.querySelector('#copier'),
        inverser = document.querySelector('#inverser'),
        aleatoire = document.querySelector('#aleatoire'),
        vitesseSelect = document.querySelector('#vitesse'),
        resume = document.querySelector('#resume'),
        malik, valentin,
        tourDeCombat = 0,
        coupsCritiquesTotaux = 0,
        secondesCombat = 0,
        timerCombat = null,
        timerAuto = null,
        historiqueCombats = [],
        totalParties = 0,
        victoiresGlobales = {};

    const nomsEpiques = ['Arthur', 'Merlin', 'Lancelot', 'Ragnar', 'Valkyrie', 'Zelda', 'Ganon', 'Kratos', 'Geralt', 'Ciri', 'Gandalf', 'Aragorn'];
    const classesDispo = ['Guerrier', 'Mage', 'Voleur'];

    function majBarresPV() {
        if (!malik || !valentin) return;

        let pct1 = Math.max(0, Math.round((malik.sante / malik.initialSante) * 100));
        let pct2 = Math.max(0, Math.round((valentin.sante / valentin.initialSante) * 100));

        let barre1 = document.querySelector('#barre-pv1');
        let barre2 = document.querySelector('#barre-pv2');

        document.querySelector('#label-pv1').textContent = `${malik.nom} (${Math.max(0, malik.sante)}/${malik.initialSante} PV)`;
        document.querySelector('#label-pv2').textContent = `${valentin.nom} (${Math.max(0, valentin.sante)}/${valentin.initialSante} PV)`;

        barre1.style.width = pct1 + '%';
        barre2.style.width = pct2 + '%';

        barre1.style.background = pct1 > 50 ? '#2ecc71' : (pct1 > 25 ? '#f39c12' : '#e74c3c');
        barre2.style.background = pct2 > 50 ? '#2ecc71' : (pct2 > 25 ? '#f39c12' : '#e74c3c');
    }

    inverser.addEventListener('click', function() {
        let inputNom1 = document.querySelector('#nom1');
        let inputNom2 = document.querySelector('#nom2');
        let selectClasse1 = document.querySelector('#classe1');
        let selectClasse2 = document.querySelector('#classe2');

        [inputNom1.value, inputNom2.value] = [inputNom2.value, inputNom1.value];
        [selectClasse1.value, selectClasse2.value] = [selectClasse2.value, selectClasse1.value];
    });

    aleatoire.addEventListener('click', function() {
        let index1 = Math.floor(Math.random() * nomsEpiques.length);
        let index2 = Math.floor(Math.random() * nomsEpiques.length);
        while (index2 === index1) {
            index2 = Math.floor(Math.random() * nomsEpiques.length);
        }

        document.querySelector('#nom1').value = nomsEpiques[index1];
        document.querySelector('#nom2').value = nomsEpiques[index2];

        document.querySelector('#classe1').value = classesDispo[Math.floor(Math.random() * classesDispo.length)];
        document.querySelector('#classe2').value = classesDispo[Math.floor(Math.random() * classesDispo.length)];
    });

    auto.addEventListener('click', function() {
        if (timerAuto) {
            clearInterval(timerAuto);
            timerAuto = null;
            auto.textContent = 'Auto-Combat';
        } else {
            auto.textContent = 'Pause Auto';
            let delai = parseInt(vitesseSelect.value, 10) || 500;

            timerAuto = setInterval(() => {
                if (!attaque.disabled) {
                    attaque.click();
                } else {
                    clearInterval(timerAuto);
                    timerAuto = null;
                    auto.textContent = 'Auto-Combat';
                    auto.disabled = true;
                }
            }, delai);
        }
    });

    copier.addEventListener('click', function() {
        let textePropre = resume.innerText;

        navigator.clipboard.writeText(textePropre).then(() => {
            let texteOriginal = copier.textContent;
            copier.textContent = '✅ Copié !';
            setTimeout(() => {
                copier.textContent = texteOriginal;
            }, 1500);
        });
    });

    document.addEventListener('keydown', function(event) {
        if (document.activeElement.tagName === 'INPUT') return;

        if ((event.key === 'Enter' || event.key === ' ') && !attaque.disabled) {
            event.preventDefault();
            attaque.click();
        }
    });

    reset.addEventListener('click', function() {
        clearInterval(timerCombat);
        clearInterval(timerAuto);
        timerAuto = null;
        malik = null;
        valentin = null;
        tourDeCombat = 0;
        secondesCombat = 0;
        attaque.disabled = true;
        auto.disabled = true;
        auto.textContent = 'Auto-Combat';
        resume.innerHTML = '<p>Jeu réinitialisé. Prêt pour un nouveau combat !</p>';

        // Réinitialisation visuelle des barres de vie
        document.querySelector('#label-pv1').textContent = 'Combattant 1';
        document.querySelector('#label-pv2').textContent = 'Combattant 2';
        document.querySelector('#barre-pv1').style.width = '100%';
        document.querySelector('#barre-pv2').style.width = '100%';
        document.querySelector('#barre-pv1').style.background = '#2ecc71';
        document.querySelector('#barre-pv2').style.background = '#2ecc71';
    });

    lancer.addEventListener('click', function() {
        let nomPerso1 = document.querySelector('#nom1').value.trim() || 'Malik';
        let nomPerso2 = document.querySelector('#nom2').value.trim() || 'Valentin';

        let classePerso1 = document.querySelector('#classe1').value;
        let classePerso2 = document.querySelector('#classe2').value;

        malik = new Perso(nomPerso1, classePerso1);
        valentin = new Perso(nomPerso2, classePerso2);

        tourDeCombat = 0;
        coupsCritiquesTotaux = 0;
        secondesCombat = 0;

        clearInterval(timerCombat);
        timerCombat = setInterval(() => {
            secondesCombat++;
        }, 1000);

        resume.innerHTML = '<p>' + malik.histoire() + '</p>';
        resume.innerHTML = '<p>' + valentin.histoire() + '</p>' + resume.innerHTML;
        attaque.disabled = false;

        auto.disabled = false;
        clearInterval(timerAuto);
        timerAuto = null;
        auto.textContent = 'Auto-Combat';

        // Mise à jour initiale des barres de PV
        majBarresPV();
    });

    attaque.addEventListener('click', function() {
        if (malik && valentin) {
            tourDeCombat++;
            resume.innerHTML += '<p><strong>--- Tour n° ' + tourDeCombat + ' ---</strong></p>';

            let resultatMalik = malik.patate(valentin);
            let resultatValentin = valentin.patate(malik);

            if (resultatMalik.includes('💥')) coupsCritiquesTotaux++;
            if (resultatValentin.includes('💥')) coupsCritiquesTotaux++;

            resume.innerHTML += resultatMalik;
            resume.innerHTML += resultatValentin;
            resume.innerHTML += '<p>' + malik.nom + ' : ' + malik.sante + ' PV</p>';
            resume.innerHTML += '<p>' + valentin.nom + ' : ' + valentin.sante + ' PV</p>';

            // Mise à jour en direct des barres de PV
            majBarresPV();

            if (malik.sante <= 0 || valentin.sante <= 0 || tourDeCombat >= 20) {
                attaque.disabled = true;
                clearInterval(timerCombat);

                if (tourDeCombat >= 20 && malik.sante > 0 && valentin.sante > 0) {
                    resume.innerHTML += '<p style="color: #e67e22; font-weight: bold;">⏱️ Limite de 20 tours atteinte ! Les combattants s\'effondrent d\'épuisement !</p>';
                }

                let vainqueur = '';
                if (malik.sante > 0 && malik.sante > valentin.sante) {
                    vainqueur = malik.nom;
                } else if (valentin.sante > 0 && valentin.sante > malik.sante) {
                    vainqueur = valentin.nom;
                } else {
                    vainqueur = 'Match nul';
                }

                totalParties++;
                if (vainqueur !== 'Match nul') {
                    victoiresGlobales[vainqueur] = (victoiresGlobales[vainqueur] || 0) + 1;
                }

                historiqueCombats.unshift({
                    vainqueur: vainqueur,
                    tours: tourDeCombat,
                    temps: secondesCombat
                });

                let texteBilan = '<h4>🏆 Statistiques de session :</h4>';
                texteBilan += '<p>Parties jouées : <strong>' + totalParties + '</strong></p><ul>';
                for (let combattant in victoiresGlobales) {
                    texteBilan += '<li>' + combattant + ' : <strong>' + victoiresGlobales[combattant] + ' victoires</strong></li>';
                }
                texteBilan += '</ul>';

                texteBilan += '<h4>📜 Historique récent :</h4><ul>';
                historiqueCombats.slice(0, 3).forEach((h, index) => {
                    texteBilan += '<li>Partie ' + (index + 1) + ' : <strong>' + h.vainqueur + '</strong> (' + h.tours + ' tours, ' + h.temps + 's)</li>';
                });
                texteBilan += '</ul>';

                resume.innerHTML += '<p>Combat terminé en <strong>' + tourDeCombat + ' tours</strong>, <strong>' + coupsCritiquesTotaux + ' coup(s) critique(s)</strong> et en <strong>' + secondesCombat + ' secondes</strong> !</p>';
                resume.innerHTML += texteBilan;

                showWinner(vainqueur);
            }

            // Défilement automatique vers le bas du journal
            resume.scrollTop = resume.scrollHeight;
        }
    });

    function showWinner(winner) {
        let messageFin = (winner === 'Match nul')
            ? 'Match nul après ' + secondesCombat + ' secondes ! Voulez-vous rejouer ?'
            : winner + ' a gagné en ' + secondesCombat + ' secondes ! Voulez-vous rejouer ?';

        setTimeout(function() {
            if (confirm(messageFin)) {
                lancer.click();
            }
        }, 100);
    }

    resume.innerHTML += '<p>Bienvenue dans le jeu de combat ! Appuyez sur "Lancer" pour commencer.</p>';
});