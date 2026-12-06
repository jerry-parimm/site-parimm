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

  // ---------------------------------------------------------------- WhatsApp : écrire à Simon Assouline
  // Bouton rond en bas à droite de chaque page. Sur la fiche d'un bien, le message cite le bien (réf. et titre).
  // Rien n'est envoyé tant que le visiteur n'a pas lui-même appuyé sur « Envoyer » dans WhatsApp.
  (function () {
    var NUMERO = '33660670519';
    var anglais = document.documentElement.lang === 'en';
    var wa = document.createElement('a');
    wa.className = 'wa-flottant';
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.setAttribute('aria-label', anglais ? 'Message Simon Assouline on WhatsApp' : 'Écrire à Simon Assouline sur WhatsApp');
    wa.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16.04 3C9.4 3 4 8.36 4 14.97c0 2.11.56 4.17 1.62 5.99L4 29l8.25-2.15a12.1 12.1 0 0 0 3.79.6h.01C22.68 27.45 28 22.08 28 15.47 28 8.86 22.68 3 16.04 3zm0 21.98h-.01c-1.18 0-2.34-.3-3.36-.86l-.24-.14-4.9 1.28 1.31-4.76-.16-.25a9.86 9.86 0 0 1-1.52-5.28c0-5.48 4.5-9.94 10.03-9.94 5.5 0 9.86 4.73 9.86 10.44 0 5.48-4.5 9.51-9.01 9.51zm5.5-7.4c-.3-.15-1.78-.87-2.05-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.96 1.17-.18.2-.35.22-.65.07-.3-.15-1.27-.46-2.42-1.48a9.06 9.06 0 0 1-1.67-2.07c-.18-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.58c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.78-.72 2.03-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35z"/></svg><span>' + (anglais ? 'WhatsApp' : 'WhatsApp') + '</span>';
    function lien() {
      var bien = document.documentElement.getAttribute('data-pa-bien');
      var texte = anglais
        ? 'Hello Simon, I am contacting you from the PARIMM website' + (bien ? ' about this property: ' + bien : '') + '.'
        : 'Bonjour Simon, je vous contacte depuis le site PARIMM' + (bien ? ' au sujet de ce bien : ' + bien : '') + '.';
      return 'https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(texte);
    }
    wa.href = lien();
    // Le lien est recalculé au moment du clic (une fiche de bien a pu être ouverte entre-temps).
    ['mouseenter', 'focus', 'touchstart', 'mousedown'].forEach(function (ev) { wa.addEventListener(ev, function () { wa.href = lien(); }, { passive: true }); });
    document.body.appendChild(wa);
  })();

  // ---------------------------------------------------------------- Aura : bulle « Une question ? » (assistante du CRM)
  // Le script vient du CRM de l'agence ; s'il ne répond pas, la page fonctionne normalement, sans la bulle.
  (function () {
    var s = document.createElement('script');
    s.src = 'https://crm.parimm.com/api/public/site/aura.js';
    s.defer = true;
    document.body.appendChild(s);
  })();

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
