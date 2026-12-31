/* PARIMM : version anglaise des formulaires et des annonces (pages /en/ du site).
   Les pages /en/ sont déjà traduites. Les blocs qui viennent du CRM (annonces, contact, estimation, avis, alerte)
   s'affichent en français : ce petit script les remplace par l'anglais au moment où ils apparaissent, avant
   l'affichage à l'écran. Les textes saisis par l'agence (titres et descriptions des annonces) restent en français.
   Pour ajouter une traduction : une ligne « 'texte français': 'English text' » dans T, ou un motif dans R. */
(function () {
  'use strict';
  if (String(document.documentElement.lang || '').slice(0, 2) !== 'en') return;

  var T = {
    'Ouvrir le menu': 'Open the menu', 'Fermer le menu': 'Close the menu',
    /* ---------- annonces : liste, tri, filtres */
    'Tout': 'All', 'Vente ou location': 'Sale or rent', 'Trier': 'Sort', 'Trier les biens': 'Sort properties',
    'Les biens qui correspondent à votre recherche': 'Properties matching your search', 'Voir tous nos biens': 'View all our properties',
    'Ces biens ne sont plus en ligne. Voici tous nos biens disponibles en ce moment.': 'These properties are no longer listed. Here are all our properties currently available.',
    'Notre sélection': 'Our selection', 'Les plus récents': 'Newest first', 'Prix croissant': 'Price: low to high', 'Prix décroissant': 'Price: high to low',
    'Les plus grands': 'Largest first', 'Filtres': 'Filters', 'Type de bien': 'Property type', 'Tous': 'All',
    'Appartement': 'Apartment', 'Maison': 'House', 'Pièces': 'Rooms', 'Toutes': 'Any', 'Budget maximum (€)': 'Maximum budget (€)',
    'Sans limite': 'No limit', 'Surface minimum (m²)': 'Minimum floor area (m²)', 'Localisation': 'Location', 'Partout': 'Anywhere',
    'À vendre': 'For sale', 'À louer': 'For rent', 'Sous offre': 'Under offer', 'Nouveau': 'New', 'Baisse de prix': 'Price reduced', 'Photos sur demande': 'Photos on request',
    'charges comprises': 'service charges included', 'Prix sur demande': 'Price on request', 'Local professionnel': 'Commercial premises',
    'Effacer les filtres': 'Clear filters', 'Voir tous les biens': 'See all properties',
    'Aucun bien ne correspond à ces critères pour le moment.': 'No property matches these criteria at the moment.',
    'Aucune annonce pour le moment : de nouveaux biens arrivent régulièrement.': 'No listings at the moment: new properties come in regularly.',
    'Photo précédente': 'Previous photo', 'Photo suivante': 'Next photo', 'Studio': 'Studio',
    /* ---------- alerte nouveaux biens */
    'Vous ne trouvez pas le bien idéal ?': 'Can’t find the right property?',
    'Décrivez ce que vous cherchez : nous vous prévenons dès qu’un bien correspond, souvent avant sa mise en ligne sur les portails.': 'Tell us what you are looking for: we will let you know as soon as a property matches, often before it is listed on the property portals.',
    'Créer mon alerte': 'Create my alert', 'Être prévenu des nouveaux biens': 'Get alerts for new properties',
    'Soyez prévenu dès qu’un bien correspond': 'Be the first to know when a property matches',
    'Votre alerte est enregistrée. Dès qu’un bien correspond à votre recherche, l’agence vous prévient.': 'Your alert is saved. As soon as a property matches your search, we will let you know.',
    'Acheter': 'Buy', 'Louer': 'Rent', 'Acheter ou louer': 'Buy or rent', 'Peu importe': 'Any', 'Pièces minimum': 'Minimum rooms',
    'Loyer maximum (€ / mois)': 'Maximum rent (€ / month)', 'Loyer maximum (€ par mois)': 'Maximum rent (€ per month)',
    '(facultatif)': '(optional)', 'Secteurs': 'Areas', 'Prénom': 'First name', 'Nom': 'Last name', 'Email': 'Email', 'Téléphone': 'Phone',
    'Ex. : Paris 15e, Issy-les-Moulineaux': 'E.g. Paris 15th, Issy-les-Moulineaux',
    'J’accepte que l’agence me contacte pour me proposer des biens correspondant à ma recherche.': 'I agree to be contacted by the agency with properties matching my search.',
    'Vos coordonnées servent uniquement à vous proposer des biens. Vous pouvez arrêter l’alerte à tout moment par simple email.': 'Your details are only used to send you properties. You can stop the alert at any time by simple email.',
    'Confidentialité': 'Privacy (in French)', 'Site web': 'Website',
    'Indiquez au moins un budget, un nombre de pièces ou un secteur.': 'Please give at least a budget, a number of rooms or an area.',
    'Merci d’indiquer une adresse email valide : c’est là que nous vous prévenons.': 'Please enter a valid email address: this is where we will alert you.',
    'Merci de cocher la case : sans votre accord, nous ne pouvons pas vous prévenir.': 'Please tick the box: without your consent, we cannot alert you.',
    /* ---------- fiche du bien */
    '❚❚ Pause': '❚❚ Pause', '▶ Défilement': '▶ Slideshow', 'Arrêter le défilement des photos': 'Stop the photo slideshow',
    'Faire défiler les photos': 'Play the photo slideshow', 'Fermer': 'Close', 'Ascenseur': 'Lift', 'Surface': 'Floor area',
    'Chambres': 'Bedrooms', 'Chambre': 'Bedroom', 'Pièce': 'Room', 'Étage': 'Floor', 'Description': 'Description (in French)',
    'Caractéristiques': 'Features', 'Le bien': 'The property', 'Type': 'Type', 'appartement': 'apartment', 'maison': 'house',
    'Oui': 'Yes', 'Non': 'No', 'Extérieur': 'Outdoor space', 'Meublé': 'Furnished', 'Référence': 'Reference',
    'Prix et charges': 'Price and charges', 'Prix': 'Price', 'Prix au m²': 'Price per m²', 'Charges de copropriété': 'Building service charges',
    'Copropriété': 'Shared ownership building', 'Bien en copropriété': 'Part of a shared ownership building', 'Nombre de lots': 'Number of units',
    'Procédure en cours': 'Legal proceedings in progress', 'Loyer et charges': 'Rent and charges', 'Loyer charges comprises': 'Rent, charges included',
    'Loyer hors charges': 'Rent excluding charges', 'Charges': 'Charges', 'Dépôt de garantie': 'Security deposit',
    'Visite virtuelle': 'Virtual tour', 'Vidéo': 'Video', 'Visite 3D': '3D tour', 'Précédent': 'Previous', 'Suivant': 'Next',
    'Lancer la visite virtuelle': 'Play the virtual tour', 'Lancer la vidéo': 'Play the video', 'Lancer la visite 3D': 'Start the 3D tour',
    'La visite virtuelle est également disponible': 'The virtual tour is also available', 'La vidéo est également disponible': 'The video is also available',
    'La visite 3D est également disponible': 'The 3D tour is also available', 'ici': 'here', 'Lumineux': 'Bright', 'Bien agencé': 'Well laid out', 'À découvrir': 'Worth a visit', 'Atout': 'Highlight',
    'Lecture sur YouTube': 'Plays on YouTube', 'Lecture sur Vimeo': 'Plays on Vimeo', 'Lecture sur Matterport': 'Opens in Matterport', 'Visite virtuelle 3D': '3D virtual tour', 'Lire toute la description': 'Read the full description', 'Réduire': 'Show less',
    'Performance énergétique': 'Energy performance', 'Copier le lien de ce bien': 'Copy the link to this property', 'Lien copié': 'Link copied',
    'Ce bien vous intéresse ?': 'Interested in this property?', 'Demander une visite': 'Book a viewing',
    'Télécharger la brochure (PDF)': 'Download the brochure (PDF)', 'Demander la brochure': 'Request the brochure',
    'Voir le plan': 'View the floor plan', 'Voir le plan en l’état futur': 'View the proposed floor plan', 'Plan du bien': 'Floor plan', 'Plan en l’état futur': 'Proposed floor plan',
    'Avant d’ouvrir le plan': 'Before you open the plan', 'Laissez-nous vos coordonnées : le plan s’ouvre juste après.': 'Leave us your details: the plan opens straight away.', 'Ouvrir le plan': 'Open the plan',
    'Le plan n’est pas encore en ligne': 'The floor plan is not online yet',
    'Laissez-nous vos coordonnées : vous serez prévenu dès que le plan sera disponible.': 'Leave us your details: we will let you know as soon as the floor plan is available.',
    'Votre demande de plan est bien arrivée à l’agence.': 'Your floor plan request has reached the agency.',
    'Vous le recevrez par email, en pièce jointe, dès qu’il sera disponible.': 'We will email it to you as an attachment as soon as it is available.',
    'Plan non contractuel. Touchez-le pour l’agrandir.': 'For guidance only. Tap the plan to enlarge it.',
    'Projet d’aménagement possible, non contractuel. Touchez le plan pour l’agrandir.': 'Possible layout after works, for guidance only. Tap the plan to enlarge it.',
    'Votre projet en chiffres': 'Your purchase in figures', 'Votre apport (€)': 'Your deposit (€)', 'Taux du crédit (%)': 'Mortgage rate (%)',
    'Durée': 'Term', 'Frais de notaire (ancien)': 'Notary fees (resale property)', 'Montant à emprunter': 'Amount to borrow',
    'Mensualité estimée': 'Estimated monthly payment', 'Apport personnel en euros': 'Personal deposit in euros', 'Taux du crédit en %': 'Mortgage rate in %',
    'Durée du crédit': 'Mortgage term', 'Votre apport couvre tout le projet.': 'Your deposit covers the whole purchase.',
    'Calcul indicatif : frais de notaire d’environ 7,5 % du prix dans l’ancien, mensualité hors assurance emprunteur. Ce n’est pas une offre de prêt ; votre banque ou votre courtier vous donnera les conditions exactes.': 'Indicative calculation: notary fees of about 7.5% of the price for a resale property, monthly payment excluding borrower insurance. This is not a loan offer; your bank or broker will give you the exact terms.',
    /* ---------- demandes depuis la fiche (visite, brochure, appel) */
    'Laissez-nous vos coordonnées et vos disponibilités : nous vous rappelons pour fixer un rendez-vous.': 'Leave us your details and when you are available: we will call you back to book a viewing.',
    'Vos disponibilités': 'When are you available?', 'Une question sur le bien ?': 'A question about the property?',
    'J’accepte que l’agence me recontacte au sujet de ce bien.': 'I agree to be contacted by the agency about this property.',
    'Envoyer ma demande de visite': 'Send my viewing request', 'Ex. : en semaine après 18 h, samedi matin': 'E.g. weekdays after 6 pm, Saturday morning',
    'Vos coordonnées servent uniquement à organiser la visite de ce bien.': 'Your details are only used to arrange a viewing of this property.',
    'Voir le numéro et appeler': 'Show the number and call',
    'Vos coordonnées servent uniquement à vous recontacter au sujet de ce bien.': 'Your details are only used to contact you about this property.',
    'Vos coordonnées servent uniquement à vous répondre au sujet de ce bien.': 'Your details are only used to answer you about this property.',
    'La brochure n’est pas encore en ligne': 'The brochure is not online yet',
    'Laissez-nous vos coordonnées : l’agence l’ajoute à l’annonce et peut vous l’envoyer par email.': 'Leave us your details: we will add it to the listing and can email it to you.',
    'Me prévenir par email dès qu’elle est disponible, avec la brochure en pièce jointe': 'Email me the brochure as soon as it is available',
    'Envoyer la demande': 'Send the request', 'Votre demande de brochure est bien arrivée à l’agence.': 'Your brochure request has reached the agency.',
    'Vous la recevrez par email, en pièce jointe, dès qu’elle sera disponible.': 'You will receive it by email as soon as it is available.',
    'Nous revenons vers vous très vite.': 'We will get back to you very soon.', 'Nous avons hâte de vous en remettre les clés.': 'We look forward to handing you the keys.',
    'Votre demande de visite est enregistrée. Nous revenons vers vous sous 48 heures.': 'Your viewing request is saved. We will get back to you within 48 hours.',
    'Nous revenons vers vous sous 48 heures pour organiser la visite.': 'We will get back to you within 48 hours to arrange the viewing.',
    'Vous pouvez déjà appeler pour demander une visite :': 'You can already call to book a viewing:',
    'Merci d’indiquer votre prénom.': 'Please enter your first name.', 'Merci d’indiquer votre nom.': 'Please enter your last name.',
    'Merci d’indiquer une adresse email valide.': 'Please enter a valid email address.', 'Ce numéro de téléphone semble incomplet.': 'This phone number looks incomplete.',
    'Merci de cocher la case : sans votre accord, nous ne pouvons pas vous répondre.': 'Please tick the box: without your consent, we cannot answer you.',
    'Merci de cocher la case : sans votre accord, nous ne pouvons pas vous rappeler.': 'Please tick the box: without your consent, we cannot call you back.',
    'Merci d’indiquer votre numéro de téléphone, pour organiser la visite.': 'Please enter your phone number, so we can arrange the viewing.',
    'Merci d’indiquer votre numéro de téléphone.': 'Please enter your phone number.',
    'Cette adresse email semble incorrecte (vous pouvez aussi la laisser vide).': 'This email address looks wrong (you can also leave it empty).',
    'Un instant…': 'One moment…', 'Envoi impossible': 'Could not send', 'L’envoi n’a pas fonctionné.': 'Sending failed.',
    /* ---------- formulaire de contact */
    'Les champs marqués d’un astérisque rouge': 'Fields marked with a red asterisk', 'sont obligatoires.': 'are required.',
    'Quel est votre projet ?': 'What is your project?', 'Je souhaite vendre un bien': 'I would like to sell a property',
    'Je souhaite acheter un bien': 'I would like to buy a property', 'Je souhaite faire une estimation de mon bien': 'I would like a valuation of my property',
    'Je souhaite mettre un bien en gestion locative': 'I would like you to manage my rental property', 'Je souhaite mettre un bien en location': 'I would like to let a property',
    'Je souhaite trouver un bien en location': 'I am looking for a property to rent', 'Autre :': 'Other:', 'Autre projet': 'Other project', 'Votre projet': 'Your project', 'Un dernier mot': 'Anything else', 'Précisez votre projet': 'Tell us more about your project',
    'Votre recherche': 'Your search', 'Facultatif, mais cela nous permet de vous proposer tout de suite les bons biens.': 'Optional, but it helps us suggest the right properties straight away.',
    'Choisir': 'Choose', 'Local / commerce': 'Commercial premises / shop', 'Parking / box': 'Parking / garage', 'Autre': 'Other',
    '1 pièce (studio)': '1 room (studio)', '5 pièces et plus': '5 rooms or more', 'Secteurs souhaités': 'Preferred areas',
    'Votre bien': 'Your property', 'Facultatif : quelques informations pour préparer notre appel.': 'Optional: a few details to prepare our call.',
    'Adresse': 'Address', 'Code postal': 'Postcode', 'Surface (m²)': 'Floor area (m²)', 'Autres remarques': 'Other comments',
    'J’accepte que l’agence PARIMM me contacte par téléphone et/ou par email afin de m’aider à réaliser mon projet.': 'I agree to be contacted by PARIMM by phone and/or email to help me with my project.',
    'Recevoir une copie de mes réponses par email': 'Receive a copy of my answers by email', 'Envoyer': 'Send',
    'Vos informations servent uniquement à répondre à votre demande. Elles ne sont jamais transmises à des tiers. Voir notre': 'Your information is only used to answer your request. It is never passed on to third parties. See our',
    'politique de confidentialité': 'privacy policy (in French)', 'Ex. 650 000': 'E.g. 650,000', 'Ex. 50': 'E.g. 50', 'Ex. 1 800': 'E.g. 1,800',
    'Ex. Paris 15e, 75007, Boulogne': 'E.g. Paris 15th, 75007, Boulogne', 'Ex. 12 rue Lecourbe': 'E.g. 12 rue Lecourbe',
    'Quartier, budget, surface, date souhaitée…': 'Area, budget, size, preferred date…',
    'Merci d’indiquer un numéro de téléphone valide.': 'Please enter a valid phone number.', 'Merci de choisir votre projet.': 'Please choose your project.',
    'Merci de préciser votre projet.': 'Please tell us more about your project.',
    'Merci d’accepter d’être contacté : sans votre accord, nous ne pouvons pas vous répondre.': 'Please agree to be contacted: without your consent, we cannot answer you.',
    'Votre demande est bien arrivée. Un membre de l’agence vous rappelle très rapidement.': 'Your request has arrived. A member of our team will call you back very soon, in English.',
    'Une copie de vos réponses vient de vous être envoyée par email.': 'A copy of your answers has just been sent to you by email.',
    'Vous pouvez aussi nous appeler au 01 45 67 05 19.': 'You can also call us on +33 1 45 67 05 19.',
    /* ---------- estimation en ligne */
    'Les détails': 'The details', 'Vos coordonnées': 'Your details',
    'Quelques informations pour trouver les ventes comparables autour de chez vous.': 'A few details to find comparable sales near you.',
    'À la fin, vous pourrez télécharger si vous le souhaitez un PDF qui résume votre estimation.': 'At the end, you can download a PDF summarising your valuation if you wish.',
    'Duplex': 'Duplex', 'Loft': 'Loft', '(numéro et rue : l’estimation est plus précise)': '(number and street: the valuation is more accurate)',
    'Ville': 'Town', 'Surface habitable (m²)': 'Living area (m²)', 'Nombre de pièces': 'Number of rooms', '7 pièces et plus': '7 rooms or more',
    'Chaque détail affine le prix. Rien n’est obligatoire ici.': 'Each detail refines the price. Nothing is required here.',
    'Rez-de-chaussée': 'Ground floor', '1er': '1st', '7e et plus': '7th or above', 'Dernier étage ?': 'Top floor?', 'Non précisé': 'Not specified',
    'État général': 'General condition', 'À rénover': 'Needs renovation', 'À rafraîchir': 'Needs refreshing', 'Bon état': 'Good condition', 'Refait à neuf': 'Fully renovated',
    'DPE (étiquette énergie)': 'DPE (energy rating)', 'Je ne sais pas': 'I don’t know', 'Extérieurs et annexes': 'Outdoor space and extras',
    'Balcon': 'Balcony', 'Terrasse': 'Terrace', 'Jardin': 'Garden', 'Parking ou box': 'Parking or garage', 'Cave': 'Cellar',
    'Autres éléments à prendre en compte': 'Anything else to take into account',
    'Analysés un par un : ils peuvent faire monter ou baisser le prix. Décrivez seulement le bien, sans information personnelle.': 'Each one is analysed: it can raise or lower the price. Describe only the property, without personal information.',
    'Votre estimation est prête': 'Your valuation is ready',
    'Plus qu’un clic : indiquez vos coordonnées pour découvrir le prix de votre bien. Un conseiller PARIMM vous rappelle ensuite pour l’affiner avec vous.': 'One more click: enter your details to see the price of your property. A PARIMM adviser will then call you to refine it with you.',
    'J’accepte que l’agence PARIMM me contacte par téléphone ou par email dans les 48 heures suivant mon estimation.': 'I agree to be contacted by PARIMM by phone or email within 48 hours of my valuation.',
    'Merci de cocher la case pour être contacté afin d’accéder à votre estimation, ou appelez-nous directement au': 'Please tick the box to be contacted and see your valuation, or call us directly on',
    'Vos informations servent uniquement à vous donner cette estimation et à vous rappeler. Elles ne sont jamais transmises à des tiers. Voir notre': 'Your information is only used to give you this valuation and to call you back. It is never passed on to third parties. See our',
    '‹ Retour': '‹ Back', 'Continuer': 'Continue', 'Voir mon estimation': 'See my valuation', 'Places': 'Spaces', 'Surface m²': 'Area m²',
    'Nombre de places de parking': 'Number of parking spaces', '12 rue de la Convention': '12 rue de la Convention',
    'Par exemple : vue dégagée sur la tour Eiffel, très lumineux, traversant, proche du périphérique, vis-à-vis, travaux votés dans l’immeuble…': 'For example: open view of the Eiffel Tower, very bright, dual aspect, close to the ring road, overlooked, building works voted…',
    'Merci d’indiquer le code postal du bien (5 chiffres).': 'Please enter the property’s postcode (5 digits).', 'Merci d’indiquer la ville du bien.': 'Please enter the property’s town.',
    'Merci d’indiquer la surface habitable en m².': 'Please enter the living area in m².',
    'Nouveau calcul avec vos réponses modifiées…': 'New calculation with your updated answers…', 'Recherche des ventes autour de votre adresse…': 'Looking for sales around your address…',
    'Prise en compte de vos changements…': 'Taking your changes into account…', 'Comparaison avec les biens semblables au vôtre…': 'Comparing with properties similar to yours…',
    'Prise en compte de vos réponses…': 'Taking your answers into account…', 'Cela prend quelques secondes.': 'This takes a few seconds.',
    /* ---------- coordonnées contrôlées (tous les formulaires) et code envoyé par email (estimation) */
    'Vérifiez votre email': 'Check your email',
    'Nous venons d’envoyer un code à 6 chiffres à': 'We have just sent a 6-digit code to',
    '. Saisissez-le ci-dessous pour voir votre estimation.': '. Enter it below to see your valuation.',
    'Code reçu par email': 'Code received by email',
    'Pas reçu ? Regardez dans les courriers indésirables (spams), puis :': 'Not received? Check your spam folder, then:',
    'Recevoir un nouveau code': 'Get a new code', 'Corriger mon email': 'Correct my email', 'ou': 'or',
    'Le code reçu par email a 6 chiffres.': 'The code received by email has 6 digits.',
    'Un code vient d’être envoyé : il arrive en général en moins d’une minute.': 'A code has just been sent: it usually arrives in less than a minute.',
    'Nouveau code envoyé. Utilisez le dernier reçu.': 'New code sent. Use the latest one you received.',
    'La connexion a été interrompue. Merci de réessayer.': 'The connection was interrupted. Please try again.',
    'Ce code n’est pas le bon. Reprenez les 6 chiffres du dernier email reçu de PARIMM (regardez aussi dans les courriers indésirables).': 'This code is not correct. Use the 6 digits from the latest PARIMM email (check your spam folder too).',
    'Ce code a expiré (il est valable 30 minutes). Cliquez sur « Recevoir un nouveau code ».': 'This code has expired (it is valid for 30 minutes). Click “Get a new code”.',
    'Trop d’essais avec ce code. Cliquez sur « Recevoir un nouveau code ».': 'Too many attempts with this code. Click “Get a new code”.',
    'Cette demande a expiré. Cliquez sur « Corriger mon email » pour renvoyer vos réponses, ou appelez-nous au 01 45 67 05 19.': 'This request has expired. Click “Correct my email” to send your answers again, or call us on +33 1 45 67 05 19.',
    'Plusieurs codes ont déjà été envoyés à cette adresse. Merci de réessayer dans une heure ou de nous appeler au 01 45 67 05 19.': 'Several codes have already been sent to this address. Please try again in an hour or call us on +33 1 45 67 05 19.',
    'Plusieurs codes ont déjà été envoyés. Vérifiez votre adresse email (« Corriger mon email »), ou appelez-nous au 01 45 67 05 19.': 'Several codes have already been sent. Check your email address (“Correct my email”), or call us on +33 1 45 67 05 19.',
    'Un code vient d’être envoyé : attendez quelques secondes, il arrive (regardez aussi dans les courriers indésirables).': 'A code has just been sent: wait a few seconds, it is on its way (check your spam folder too).',
    'Le code n’a pas pu être envoyé. Merci de réessayer dans un instant ou de nous appeler au 01 45 67 05 19.': 'The code could not be sent. Please try again in a moment or call us on +33 1 45 67 05 19.',
    'Trop d’estimations depuis cette connexion. Merci de nous appeler au 01 45 67 05 19.': 'Too many valuations from this connection. Please call us on +33 1 45 67 05 19.',
    'Ce numéro de téléphone ne semble pas être un vrai numéro. Merci d’indiquer le vôtre : un conseiller doit pouvoir vous rappeler. Si c’est bien votre numéro, appelez-nous au 01 45 67 05 19.': 'This phone number does not look like a real number. Please enter yours: an adviser needs to be able to call you back. If it really is your number, call us on +33 1 45 67 05 19.',
    'Ce numéro de téléphone semble incomplet. Indiquez vos 10 chiffres (06 xx xx xx xx), ou l’indicatif du pays pour un numéro étranger (+44…).': 'This phone number looks incomplete. Enter your full number with your country code (for example +44…).',
    'Cette adresse email ne semble pas être la vôtre. Merci d’indiquer votre vraie adresse : c’est là que nous vous répondons.': 'This email address does not look like yours. Please enter your real address: this is where we will reply.',
    'Les adresses email temporaires ne sont pas acceptées. Merci d’indiquer votre adresse habituelle.': 'Temporary email addresses are not accepted. Please enter your usual address.',
    'L’estimation n’a pas pu être calculée.': 'The valuation could not be calculated.', 'La connexion a été interrompue.': 'The connection was interrupted.',
    'Vous pouvez réessayer ou nous appeler au': 'You can try again or call us on', 'Réessayer': 'Try again',
    'le prix ne change pas': 'the price does not change',
    '. Ce que vous avez modifié est déjà compris dans le prix du quartier, ou les points forts atteignent déjà le maximum retenu (+12 %).': '. What you changed is already included in the local price, or the strong points already reach the maximum allowed (+12%).',
    'Nouveau calcul fait avec vos réponses modifiées :': 'New calculation with your updated answers:',
    'Un conseiller PARIMM vous rappelle sous 48 heures avec une estimation personnalisée.': 'A PARIMM adviser will call you back within 48 hours with a personalised valuation.',
    'Nous n\'avons pas assez de ventes comparables pour vous donner un prix automatique fiable. Un conseiller PARIMM vous rappelle sous 48 heures avec une estimation personnalisée.': 'We do not have enough comparable sales to give you a reliable automatic price. A PARIMM adviser will call you back within 48 hours with a personalised valuation.',
    'par m² pour votre bien': 'per m² for your property', 'prix médian du quartier au m²': 'local median price per m²',
    'biens comparables de l’agence': 'comparable properties from the agency', 'ventes comparables': 'comparable sales',
    'Ce qui fait varier le prix': 'What changes the price', 'L’estimateur peut faire des erreurs': 'The estimator can make mistakes',
    ': il ne voit pas votre bien et se fonde seulement sur les ventes publiées et sur votre description. N’hésitez pas à nous contacter afin d’affiner votre projet :': ': it cannot see your property and only uses published sales and your description. Feel free to contact us to refine your project:',
    'un conseiller PARIMM vous rappelle sous 48 heures': 'a PARIMM adviser will call you back within 48 hours',
    ', et peut venir voir le bien si vous le souhaitez. Pressé ? Appelez-nous :': ', and can come and see the property if you wish. In a hurry? Call us:',
    'Modifier mes réponses': 'Change my answers',
    'Télécharger en PDF': 'Download as PDF (in French)',
    'Avant de télécharger votre estimation': 'Before downloading your valuation',
    'Ce PDF est un document original de l’agence PARIMM, qui en conserve une copie.': 'This PDF is an original document issued by PARIMM, which keeps a copy of it.',
    'Il est destiné à votre usage personnel : toute modification, reproduction ou utilisation du nom ou du logo PARIMM en dehors de ce document est interdite.': 'It is for your personal use only: any alteration, reproduction or use of the PARIMM name or logo outside this document is prohibited.',
    'Un document modifié ou altéré n’a aucune valeur et n’engage pas l’agence PARIMM, qui décline toute responsabilité quant à son utilisation.': 'A modified or altered document has no value and does not bind PARIMM, which accepts no liability for its use.',
    'Je certifie avoir lu ces conditions et je m’engage à les respecter.': 'I confirm that I have read these terms and agree to comply with them.',
    'Télécharger le PDF': 'Download the PDF',
    'Annuler': 'Cancel',
    'Nous avons hâte de remettre les clés de votre bien à ses futurs propriétaires.': 'We look forward to handing the keys of your property to its new owners.',
    'Dernier étage': 'Top floor', 'Dernier étage.': 'Top floor.', 'Vue dégagée': 'Open view', 'Vue exceptionnelle': 'Exceptional view', 'Traversant': 'Dual aspect',
    'Exposé plein sud': 'South facing', 'Exposé au nord': 'North facing', 'Sans vis-à-vis': 'Not overlooked', 'Vis-à-vis': 'Overlooked', 'Vis-à-vis important': 'Heavily overlooked',
    'Logement sombre': 'Dark home', 'Nuisances sonores': 'Noise', 'Sur rue passante': 'On a busy street', 'Standing': 'High-end building',
    'Gardien dans l\'immeuble': 'Caretaker in the building', 'Cachet de l\'ancien (moulures, parquet, hauteur sous plafond…)': 'Period features (mouldings, parquet, high ceilings…)',
    'Travaux de copropriété à venir': 'Upcoming building works', 'Charges de copropriété élevées': 'High service charges', 'Immeuble mal entretenu': 'Poorly maintained building',
    'Problème d\'humidité': 'Damp problem', 'Vendu occupé (locataire en place)': 'Sold with a sitting tenant', 'Vente en viager': 'Life annuity sale (viager)',
    'Quartier moins recherché': 'Less sought-after area', 'Mansardé / sous combles': 'Attic / sloping ceilings', 'Pièces en sous-sol (souplex)': 'Rooms below ground (souplex)',
    'Entresol (bas de plafond, peu de lumière)': 'Mezzanine floor (low ceiling, little light)', 'Une pièce ou l\'électricité à refaire': 'A room or the wiring to redo',
    'Voie ferrée à proximité': 'Railway nearby', 'Proximité d\'un aéroport / couloir aérien': 'Near an airport / flight path',
    'Proximité d\'une voie à fort trafic (bruit, pollution)': 'Near a busy road (noise, pollution)', 'DPE G (passoire thermique)': 'DPE G (very poor insulation)',
    'Plus non cumulables entièrement (prudence)': 'Strong points not fully added up (caution)', 'Moins plafonnés (prudence)': 'Weak points capped (caution)',
    /* ---------- avis Google */
    'Ils nous ont fait confiance': 'They trusted us', 'Avis Google': 'Google reviews', 'Lire la suite': 'Read more',
    'Laisser un avis': 'Leave a review', 'Avis précédent': 'Previous review', 'Avis suivant': 'Next review', 'Avis de nos clients': 'Reviews from our clients', 'carrousel': 'carousel', 'Sélection d’avis de notre fiche Google.': 'A selection of reviews from our Google profile.', 'Prénom N.': 'First name L.',
    '« Ici s\'affichera un avis de votre fiche Google. »': '“A review from your Google profile will appear here.”',
    'Aperçu : ici s\'afficheront vos vrais avis Google, une fois recopiés dans le CRM (Réglages > Avis Google). Tant qu\'aucun avis n\'est rempli, ce bloc n\'apparaît pas sur le site.': 'Preview: your real Google reviews will appear here once copied into the CRM (Settings > Google reviews). Until a review is filled in, this block does not appear on the site.'
  };

  // Motifs : textes qui contiennent un nombre, un prénom ou un prix.
  var R = [
    [/^Merci d['’]indiquer votre (prénom|nom) en entier\.$/, function (m, k) { return 'Please enter your full ' + (k === 'nom' ? 'last name' : 'first name') + '.'; }],
    [/^Merci d['’]indiquer votre (prénom|nom) sans chiffres\.$/, function (m, k) { return 'Please enter your ' + (k === 'nom' ? 'last name' : 'first name') + ' without numbers.'; }],
    [/^Merci d['’]indiquer votre vrai (prénom|nom)\.$/, function (m, k) { return 'Please enter your real ' + (k === 'nom' ? 'last name' : 'first name') + '.'; }],
    [/^Vérifiez votre adresse email : vouliez-vous dire (.+) \?$/, 'Please check your email address: did you mean $1?'],
    [/^Cette adresse email ne peut pas recevoir de messages : le domaine « (.+) » n['’]existe pas\. Vérifiez l['’]orthographe \(par exemple @gmail\.com, @orange\.fr\)\.$/, 'This email address cannot receive messages: the domain “$1” does not exist. Please check the spelling (for example @gmail.com).'],
    [/^(.+) \(aperçu : tapez 6 chiffres au choix\)$/, '$1 (preview: type any 6 digits)'],
    [/^· Propriétaire bailleur$/, '· Landlord'], [/^· Propriétaire en gestion$/, '· Owner, property management client'],
    [/^· Vendeur$/, '· Seller'], [/^· Vendeuse$/, '· Seller'], [/^· Acheteur$/, '· Buyer'], [/^· Acheteuse$/, '· Buyer'],
    [/^· Locataire$/, '· Tenant'], [/^· Propriétaire$/, '· Owner'],
    [/^À vendre \((\d+)\)$/, 'For sale ($1)'], [/^À louer \((\d+)\)$/, 'For rent ($1)'],
    [/^1 bien$/, '1 property'], [/^(\d+) biens$/, '$1 properties'],
    [/^1 bien correspondant à vos critères$/, '1 property matching your criteria'], [/^(\d+) biens correspondants à vos critères$/, '$1 properties matching your criteria'],
    [/^1 pièce$/, '1 room'], [/^(\d+) pièces$/, '$1 rooms'], [/^(\d+) ch\.$/, '$1 bed.'], [/^(\d+) et plus$/, '$1 or more'], [/^(\d+) ans$/, '$1 years'],
    [/^(.+) \/ mois$/, '$1 / month'], [/^(.+) \/ an$/, '$1 / year'], [/^Réf\. (.+)$/, 'Ref. $1'], [/^Classe ([A-G])$/, 'Class $1'],
    [/^Photo (\d+)$/, 'Photo $1'], [/^(.+), photo (\d+)$/, '$1, photo $2'],
    [/^DPE · (.+) kWh\/m²\/an$/, 'Energy (DPE) · $1 kWh/m²/year'], [/^GES · (.+) kg CO2\/m²\/an$/, 'Emissions (GES) · $1 kg CO2/m²/year'],
    [/^(appartement|maison|studio|duplex|loft|local professionnel|parking) · (.+)$/i, function (m, t, l) { return (T[t.charAt(0).toUpperCase() + t.slice(1)] || T[t] || t).toLowerCase() + ' · ' + l; }],
    [/^Revenus nets conseillés : environ (.+) \/ mois \(35 % d’endettement\)\.$/, 'Recommended net income: about $1 / month (35% debt ratio).'],
    [/^Contactez (.+) pour organiser une visite ou poser vos questions\.$/, 'Contact $1 to arrange a viewing or ask any question.'],
    [/^Appeler l’agence$/, 'Call the agency'], [/^Appeler (.+?)( ·)?$/, 'Call $1$2'],
    [/^Merci (.+), vos réponses sont enregistrées$/, 'Thank you $1, your answers are saved'],
    [/^C’est noté, (.+) !$/, 'Noted, $1!'], [/^Merci ([^,.:;]{1,60}) !$/, 'Thank you $1!'],
    [/^(.+) sait que vous allez appeler\. S’il ne peut pas décrocher, il vous rappelle rapidement\.$/, '$1 knows you are about to call. If he cannot pick up, he will call you back quickly.'],
    [/^Laissez d’abord votre nom et votre numéro : si (.+) est en rendez-vous, il vous rappelle\.$/, 'First leave your name and number: if $1 is in a meeting, he will call you back.'],
    [/^Ce bouton permet d’appeler directement (.+?), directeur d’agence(, pour demander une visite)?\.$/, function (m, q, v) { return 'This button calls ' + q + ', agency director, directly' + (v ? ' to book a viewing' : '') + '.'; }],
    [/^Ce bouton permet d’appeler directement (.+?)(, pour demander une visite)?\.$/, function (m, q, v) { return 'This button calls ' + q.replace(/^le directeur d’agence$/, 'the agency director') + ' directly' + (v ? ' to book a viewing' : '') + '.'; }],
    [/^(.*?) ?Vous pouvez aussi nous appeler au (.+)\.$/, function (m, a, t) { return (a ? tr1(a) + ' ' : '') + 'You can also call us on ' + t + '.'; }],
    [/^Note : (.+) sur 5$/, 'Rating: $1 out of 5'], [/^(\d+) avis Google$/, '$1 Google reviews'],
    [/^(.+), votre bien est estimé à$/, '$1, your property is valued at'],
    [/^ventes comparables entre (\d{4}) et (\d{4})$/, 'comparable sales between $1 and $2'],
    [/^Nouveau calcul fait avec vos réponses modifiées\. Avant : (.+)\.$/, 'New calculation with your updated answers. Before: $1.'],
    [/^Les ventes plus anciennes sont ramenées aux prix d’aujourd’hui \((.+) % dans le secteur depuis (.+)\)\.$/, 'Older sales are adjusted to today’s prices ($1% in the area since $2).'],
    [/^Lu dans votre description, déjà compris dans le prix du quartier : (.+)\.$/, 'Read in your description, already included in the local price: $1.'],
    [/^(\d+)e étage sans ascenseur$/, '$1th floor without lift'], [/^Étage élevé avec ascenseur \((\d+)e\)$/, 'High floor with lift ($1th)'],
    [/^(Terrasse|Balcon|Jardin) \((.+) m²\)$/, function (m, k, s) { return T[k] + ' (' + s + ' m²)'; }],
    [/^Parking \((\d+) places?\)$/, function (m, n) { return 'Parking (' + n + ' space' + (n > 1 ? 's' : '') + ')'; }],
    [/^DPE ([A-G])$/, 'DPE $1'], [/^0(\d) (\d\d) (\d\d) (\d\d) (\d\d)$/, '+33 $1 $2 $3 $4 $5'],
    [/^(\d)\. (.+)$/, function (m, n, t) { return n + '. ' + (tr1(t) || t); }],
    [/^Surface du (balcon|terrasse|jardin) en m²$/, function (m, k) { return T[k.charAt(0).toUpperCase() + k.slice(1)] + ' area in m²'; }]
  ];

  // Mentions légales des annonces : phrase par phrase (le texte des honoraires vient du CRM).
  var P = [
    [/Honoraires : /g, 'Agency fees: '], [/à la charge du vendeur/g, 'paid by the seller'], [/à la charge de l’acquéreur|à la charge de l'acquéreur/g, 'paid by the buyer'],
    [/à la charge du locataire/g, 'paid by the tenant'], [/€ TTC par m²/g, '€ incl. VAT per m²'], [/\(visite, dossier, bail\)/g, '(viewing, file, lease)'],
    [/\(état des lieux\)/g, '(inventory)'], [/ et /g, ' and '],
    [/Bien en copropriété de (\d+) lots/g, 'Part of a shared ownership building of $1 units'], [/Bien en copropriété/g, 'Part of a shared ownership building'],
    [/, pas de procédure en cours contre le syndicat/g, ', no legal proceedings against the owners’ association'],
    [/, procédure en cours contre le syndicat/g, ', legal proceedings in progress against the owners’ association'],
    [/Montant estimé des dépenses annuelles d’énergie pour un usage standard : entre /g, 'Estimated annual energy costs for standard use: between '],
    [/\(prix de (\d{4})\)/g, '($1 prices)'],
    [/Les informations sur les risques auxquels ce bien est exposé sont disponibles sur le site Géorisques : /g, 'Information on the risks this property is exposed to is available on the Géorisques website: ']
  ];

  function norm(s) { return s.replace(/\s+/g, ' ').replace(/’/g, '\''); }
  var N = {};
  Object.keys(T).forEach(function (k) { N[norm(k)] = T[k]; });

  function tr1(t) {
    var k = norm(t);
    if (Object.prototype.hasOwnProperty.call(N, k)) return N[k];
    for (var i = 0; i < R.length; i++) {
      var re = R[i][0];
      if (re.test(t)) return t.replace(re, R[i][1]);
    }
    return null;
  }

  function traduire(s, parent) {
    var t = s.trim();
    if (!t || !/[A-Za-zÀ-ÿ]/.test(t)) return null;
    var r = tr1(t);
    if (r == null && parent && parent.closest && parent.closest('.pa-mentions')) {
      r = t;
      P.forEach(function (p) { r = r.replace(p[0], p[1]); });
    }
    if (r == null || r === t) return null;
    return /^[:,.]/.test(r) ? s.replace(/^\s+/, '').replace(t, r) : s.replace(t, r);
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  var SAUTER = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };

  function attributs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (v) { var r = traduire(v); if (r != null) el.setAttribute(ATTRS[i], r); }
    }
  }

  function parcourir(n) {
    if (n.nodeType === 3) {
      var p = n.parentNode;
      if (!p || SAUTER[p.nodeName] || (p.closest && p.closest('[data-pa-fr]'))) return;
      var r = traduire(n.nodeValue, p);
      if (r != null) n.nodeValue = r;
      return;
    }
    if (n.nodeType !== 1) return;
    attributs(n);
    if (SAUTER[n.nodeName]) return;
    for (var c = n.firstChild; c; c = c.nextSibling) parcourir(c);
  }

  var obs = new MutationObserver(function (liste) {
    liste.forEach(function (m) {
      if (m.type === 'childList') m.addedNodes.forEach(parcourir);
      else if (m.type === 'characterData') parcourir(m.target);
      else if (m.type === 'attributes' && m.target.nodeType === 1) attributs(m.target);
    });
  });
  obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  document.addEventListener('DOMContentLoaded', function () { if (document.body) parcourir(document.body); });

  // Fenêtre « copier le lien » quand le navigateur ne permet pas de copier.
  var invite = window.prompt;
  window.prompt = function (msg, val) { return invite.call(window, msg === 'Lien du bien :' ? 'Link to this property:' : msg, val); };
})();
