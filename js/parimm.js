/* Site PARIMM : menu du haut (téléphone), page en cours, et mesure d'audience sans cookie.
   Mesure d'audience : seulement le nombre de visites et les pages vues, pour l'agence. Aucun cookie, rien n'est
   enregistré sur l'appareil du visiteur (sauf son refus, s'il le demande), aucune donnée transmise à un tiers. */
(function () {
  'use strict';
  var CRM = 'https://crm.parimm.com';

  // ---------------------------------------------------------------- menu
  // Bouton à trois traits : ouvre le panneau du menu ; les traits deviennent une petite maison (voir parimm.css).
  var hdr = document.querySelector('.hdr');
  var bouton = document.querySelector('.hburger');
  function ouvrir(oui) {
    if (!hdr || !bouton) return;
    hdr.classList.toggle('ouvert', oui);
    bouton.setAttribute('aria-expanded', String(oui));
    bouton.setAttribute('aria-label', oui ? 'Fermer le menu' : 'Ouvrir le menu');
  }
  function fermer() { ouvrir(false); }
  if (hdr && bouton) {
    bouton.addEventListener('click', function () { ouvrir(!hdr.classList.contains('ouvert')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && hdr.classList.contains('ouvert')) { fermer(); bouton.focus(); }
    });
    document.addEventListener('click', function (e) { if (!hdr.contains(e.target)) fermer(); });
    Array.prototype.forEach.call(hdr.querySelectorAll('.hnav a'), function (a) { a.addEventListener('click', fermer); });
    // Retour arrière du navigateur (page gardée en mémoire) : menu fermé.
    window.addEventListener('pageshow', fermer);
  }
  if (hdr) {
    var ombre = function () { hdr.classList.toggle('ombre', window.scrollY > 8); };
    window.addEventListener('scroll', ombre, { passive: true });
    ombre();
  }

  // Acheter / Louer : les deux mènent à « Nos biens », filtré sur la vente ou la location.
  if (/^\/nos-biens\/?$/.test(location.pathname)) {
    var t = /transaction=location/.test(location.search) ? 'location' : /transaction=vente/.test(location.search) ? 'vente' : '';
    Array.prototype.forEach.call(document.querySelectorAll('.hnav a'), function (a) {
      var h = a.getAttribute('href') || '';
      if (h.indexOf('/nos-biens/') !== 0) return;
      if (t && h.indexOf('transaction=' + t) > 0) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  // ---------------------------------------------------------------- mesure d'audience (sans cookie)
  function refus() {
    try { if (localStorage.getItem('parimm-mesure') === 'non') return true; } catch (e) { /* stockage indisponible */ }
    return navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  }
  function envoyer(page) {
    if (refus() || /^(localhost|127\.)/.test(location.hostname) || navigator.webdriver) return;
    var ref = '';
    var interne = 0;
    try {
      if (document.referrer) { var h = new URL(document.referrer).hostname; if (h === location.hostname) interne = 1; else ref = h; }
    } catch (e) { ref = ''; }
    if (page && String(page).split('?')[0] !== location.pathname) interne = 1; // un bien ouvert depuis la page « Nos biens »
    var corps = JSON.stringify({ p: String(page || location.pathname).slice(0, 200), r: ref, i: interne, l: window.innerWidth || 0 });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(CRM + '/api/public/site/visite', new Blob([corps], { type: 'text/plain' }))) return;
    } catch (e) { /* on essaie autrement */ }
    try { fetch(CRM + '/api/public/site/visite', { method: 'POST', body: corps, keepalive: true, mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } }); } catch (e) { /* tant pis */ }
  }
  // Les annonces signalent l'ouverture d'un bien (pour savoir quels biens sont les plus regardés).
  window.parimmVue = function (page) { envoyer(page); };
  var page = location.pathname;
  var q = /transaction=(vente|location)/.exec(location.search);
  if (q) page += '?transaction=' + q[1];
  envoyer(page);

  // Politique de confidentialité : refuser (ou accepter de nouveau) la mesure d'audience.
  Array.prototype.forEach.call(document.querySelectorAll('[data-mesure]'), function (zone) {
    function maj() {
      var non = false;
      try { non = localStorage.getItem('parimm-mesure') === 'non'; } catch (e) { non = false; }
      zone.innerHTML = '';
      var p = document.createElement('p');
      p.textContent = non ? 'Vos visites ne sont pas comptées. ' : 'Vos visites sont comptées de façon anonyme. ';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'mesure-choix';
      b.textContent = non ? 'Être de nouveau compté' : 'Ne plus être compté';
      b.addEventListener('click', function () {
        try { if (non) localStorage.removeItem('parimm-mesure'); else localStorage.setItem('parimm-mesure', 'non'); } catch (e) { /* stockage indisponible */ }
        maj();
      });
      p.appendChild(b);
      zone.appendChild(p);
    }
    maj();
  });
})();
