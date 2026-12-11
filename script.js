/* Menu : une pastille qui glisse d'une rubrique à l'autre */
(function () {
  var nav = document.querySelector(".site-header nav");
  if (!nav) return;

  var pastille = nav.querySelector(".pastille");
  var liens = Array.prototype.slice.call(nav.querySelectorAll("a"));
  var sections = liens.map(function (a) {
    return document.querySelector(a.getAttribute("href"));
  });

  var verrou = false;   // vrai pendant le défilement déclenché par un clic
  var minuteur;
  var courant = null;

  /* Place la pastille sous un lien (avec ou sans animation) */
  function placer(lien, animer) {
    if (!lien) return;
    if (!animer) pastille.style.transition = "none";

    pastille.style.width = lien.offsetWidth + "px";
    pastille.style.height = lien.offsetHeight + "px";
    pastille.style.transform =
      "translate(" + lien.offsetLeft + "px, " + lien.offsetTop + "px)";

    if (!animer) {
      void pastille.offsetWidth;          // force le navigateur à appliquer la position
      pastille.style.transition = "";
    }

    liens.forEach(function (a) {
      var actif = a === lien;
      a.classList.toggle("actif", actif);
      if (actif) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    nav.classList.add("pret");
    courant = lien;
  }

  /* Quelle rubrique occupe l'écran ? */
  function lienCourant() {
    var repere = window.innerHeight * 0.35;
    var index = 0;
    sections.forEach(function (s, i) {
      if (s && s.getBoundingClientRect().top <= repere) index = i;
    });
    var basDePage =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (basDePage) index = sections.length - 1;
    return liens[index];
  }

  function majDepuisScroll() {
    if (!verrou) {
      var lien = lienCourant();
      if (lien !== courant) placer(lien, true);
    }
  }

  function liberer() {
    verrou = false;
    majDepuisScroll();
  }

  /* Au défilement (limité à une mise à jour par image) */
  var attente = false;
  window.addEventListener("scroll", function () {
    if (verrou) {
      clearTimeout(minuteur);
      minuteur = setTimeout(liberer, 150);   // fin du défilement déclenché par le clic
    }
    if (!attente) {
      attente = true;
      requestAnimationFrame(function () {
        attente = false;
        majDepuisScroll();
      });
    }
  }, { passive: true });

  /* Au clic : la pastille part tout de suite vers le lien choisi */
  liens.forEach(function (lien) {
    lien.addEventListener("click", function () {
      verrou = true;
      clearTimeout(minuteur);
      minuteur = setTimeout(liberer, 1000);  // sécurité si la page ne défile pas
      placer(lien, true);
    });
  });

  /* Au redimensionnement, ou quand les polices sont chargées : on recale sans animation */
  function recaler() { placer(courant || lienCourant(), false); }
  window.addEventListener("resize", recaler);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(recaler);

  recaler();
})();


/* Fenêtres de projet : ouverture au clic, fermeture par la croix, le fond ou la touche Échap */
(function () {
  var racine = document.documentElement;

  document.querySelectorAll("[data-ouvrir]").forEach(function (declencheur) {
    declencheur.addEventListener("click", function (e) {
      e.preventDefault();
      var modale = document.getElementById(declencheur.getAttribute("data-ouvrir"));
      if (modale && modale.showModal) {
        modale.showModal();
        racine.classList.add("modale-ouverte");   // bloque le défilement de la page derrière
      }
    });
  });

  document.querySelectorAll("dialog.modale").forEach(function (modale) {
    modale.addEventListener("close", function () {
      racine.classList.remove("modale-ouverte");
    });
    modale.addEventListener("click", function (e) {
      if (e.target === modale) modale.close();    // clic sur le fond sombre
    });
    modale.querySelectorAll("[data-fermer]").forEach(function (bouton) {
      bouton.addEventListener("click", function () { modale.close(); });
    });
  });
})();
