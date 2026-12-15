(function () {
  'use strict';
  document.body.classList.remove('no-js');
  var WA = '33754096567';
  /* Instagram page: replace with the full link of the page, e.g. 'https://www.instagram.com/saveursdumaroc/'. */
  var INSTAGRAM = 'https://www.instagram.com/saveursdumaroc.fr/';
  /* Google Maps listing of the restaurant (opens the reviews). */
  var GOOGLE_REVIEWS = 'https://www.google.com/maps?cid=12498180008637459416';
  /* Google rating shown above the reviews, e.g. { score: 4.8, count: 57 }. Hidden while null. */
  /* Uber Eats page of the restaurant: replace with the exact link of the shop on Uber Eats. */
  var UBER_EATS = 'https://www.ubereats.com/fr/search?q=Saveurs%20du%20Maroc%20N%C3%AEmes';
  var RATING = { score: 4.6, count: 7 };
  /* Reviews copied from Google: { name, stars (1-5), date, text }. The section shows only the buttons while empty. */
  var REVIEWS = [
    { name: 'Nouralhadi Ifrak', stars: 5, date: { fr: 'Octobre 2026', en: 'October 2026' },
      text: 'Cuisine marocaine authentique et produits de qualité. Le tajine est excellent et le thé à la menthe parfait pour finir le repas. Service rapide et personnel très agréable. Une valeur sûre\u00a0👏\u2060👏' },
    { name: 'Zakaria Kebir', stars: 5, date: { fr: 'Septembre 2026', en: 'September 2026' },
      text: 'Très bonne découverte. Je recommande vivement.' },
    { name: 'Rouchdi Fakir', stars: 5, date: { fr: 'Septembre 2026', en: 'September 2026' }, text: '' }
  ];
  var root = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var page = document.body.dataset.page || 'accueil';
  /* old one-page links (/#carte…) now have their own page */
  if (page === 'accueil') {
    var OLD = { '#carte': '/carte', '#reserver': '/reservation', '#infos': '/a-propos#infos' };
    if (OLD[location.hash]) { location.replace(OLD[location.hash]); return; }
  }

  /* ------------------------------------------------ translations */
  var T = {
    fr: {
      'nav.home': 'Accueil', 'nav.menu': 'Notre carte', 'nav.book': 'Réservation', 'nav.order': 'Commander', 'nav.about': 'À propos',
      'top.hours': '7j/7 · de 7h à minuit', 'top.hoursShort': '7j/7 · 7h – 0h',
      'cta.order': 'Commander', 'cta.fullMenu': 'Voir toute la carte',
      'go.eyebrow': 'Bienvenue', 'go.title1': 'Sur place, à emporter', 'go.title2': 'ou livré', 'go.see': 'Voir →',
      'go.menu': 'Tajines, couscous, pastillas, petits-déjeuners… avec les prix.', 'go.book': 'Réservez votre table en quelques secondes sur WhatsApp.', 'go.order': 'En livraison avec Uber Eats, ou à emporter.',
      'pc.h1': 'Notre', 'pc.h2': 'carte', 'pc.lead': 'Du petit-déjeuner au dîner, toute la carte avec les prix. Toutes nos viandes sont halal.',
      'pr.h1': 'Réserver', 'pr.h2': 'une table', 'pr.lead': 'Choisissez le jour, l\'heure et le nombre de personnes : nous confirmons rapidement sur WhatsApp.',
      'po.h1': 'Commander', 'po.h2': 'chez nous', 'po.lead': 'En livraison avec Uber Eats, à emporter, ou une pastilla sur commande.',
      'pa.h1': 'À propos', 'pa.h2': 'de nous', 'pa.lead': 'La cuisine marocaine faite maison, au cœur de Nîmes.',
      'ord.k1': 'Livraison', 'ord.t1': 'Livré chez vous avec Uber Eats', 'ord.p1': 'Commandez vos tajines, couscous et petits-déjeuners sur Uber Eats, livrés chez vous ou au bureau.', 'ord.b1': 'Commander sur Uber Eats',
      'ord.k2': 'À emporter', 'ord.t2': 'Passez la récupérer', 'ord.p2': 'Envoyez-nous votre commande sur WhatsApp ou appelez-nous, puis venez la chercher au 13 rue de la République.', 'ord.b2': 'Commander sur WhatsApp',
      'ord.k3': 'Sur commande · 24 h à l\'avance', 'ord.t3': 'Pastillas pour 1, 2 ou 4', 'ord.p3': 'Au poulet ou au poisson, à commander la veille.', 'ord.b3': 'Commander une pastilla',
      'ord.fish': 'Poisson', 'ord.chicken': 'Poulet', 'ord.note': 'Envie de voir les plats avant de choisir ?',
      'ab.eyebrow': 'Notre maison', 'ab.title1': 'Un coin de Maroc', 'ab.title2': 'à Nîmes',
      'ab.p1': 'Saveurs du Maroc, c\'est la cuisine marocaine comme à la maison, au cœur de Nîmes, rue de la République.',
      'ab.p2': 'Des tajines mijotés lentement, le couscous du vendredi et du samedi, des pastillas préparées sur commande, du msemen et de la harcha le matin. Tout est fait maison, et toutes nos viandes sont halal.',
      'ab.p3': 'On vous accueille tous les jours de 7h à minuit, pour un petit-déjeuner, un déjeuner, un dîner ou simplement un thé à la menthe. Sur place, à emporter ou en livraison.',
      'val.t1': 'Fait maison', 'val.p1': 'Frites et pain maison avec chaque tajine.', 'val.t2': 'Viande halal', 'val.p2': 'Toutes nos viandes sont halal.',
      'val.t3': '7j/7, de 7h à minuit', 'val.p3': 'Du petit-déjeuner au dîner.', 'val.t4': 'Sur place, à emporter, livré', 'val.p4': 'En salle, à emporter ou avec Uber Eats.',
      'hero.h1': 'Le Maroc', 'hero.h2': 'à chaque bouchée',
      'hero.tagline': 'Cuisine marocaine authentique · Nîmes',
      'hero.lead': 'Tajines servis avec frites et pain maison, couscous le vendredi et le samedi, pastillas sur commande et petit-déjeuner marocain dès 7h. Viande halal, sur place ou à emporter.',
      'cta.book': 'Réserver une table', 'cta.menu': 'Voir la carte',
      'tea.title': 'Fait maison', 'tea.text': 'frites et pain maison', 'tea.ribbon': 'frites maison et ½ pain maison avec chaque tajine',
      'status.open': 'Ouvert maintenant · jusqu\'à 00:00', 'status.closed': 'Fermé · ouvre à 07:00',
      'dishes.eyebrow': 'Nos incontournables', 'dishes.title1': 'Les plats', 'dishes.title2': 'signature',
      'dishes.text': 'Nos tajines sont servis avec frites maison et ½ pain maison. Le couscous, c\'est le vendredi et le samedi.',
      'menu.eyebrow': 'Notre carte', 'menu.title1': 'À la table', 'menu.title2': 'du Maroc',
      'menu.text': 'Toute la carte avec les prix, du petit-déjeuner au dîner. Toutes nos viandes sont halal.',
      'menu.all': 'Tout', 'menu.formulas': 'Petits-déjeuners',
      'res.eyebrow': 'Réservation', 'res.title1': 'Votre table', 'res.title2': 'vous attend',
      'res.text': 'Réservez en quelques secondes : remplissez le formulaire, nous recevons votre demande sur WhatsApp et vous confirmons rapidement.',
      'res.s1': 'Choisissez la date, l\'heure et le nombre de convives', 'res.s2': 'Envoyez le message pré-rempli sur WhatsApp', 'res.s3': 'Nous confirmons votre table',
      'f.name': 'Nom', 'f.date': 'Date', 'f.time': 'Heure', 'f.guests': 'Nombre de personnes', 'f.note': 'Message (facultatif)',
      'f.notePh': 'Anniversaire, chaise bébé, allergies…', 'f.submit': 'Envoyer ma réservation', 'f.or': 'Ou écrivez-nous directement :',
      'f.errName': 'Merci d\'indiquer votre nom.', 'f.errDate': 'Merci de choisir une date (aujourd\'hui ou plus tard).', 'f.errTime': 'Cette heure est déjà passée, choisissez-en une autre.',
      'info.eyebrow': 'Nous trouver', 'info.title1': 'Au cœur de', 'info.hours': 'Horaires', 'info.days': 'Tous les jours, 7j/7',
      'info.address': 'Adresse', 'info.route': 'Itinéraire →', 'info.book': 'Réservations', 'info.bookText': 'Sur WhatsApp ou par téléphone, pendant nos heures d\'ouverture', 'info.go': 'Y aller',
      'foot.text': 'Cuisine marocaine · viande halal · 13 rue de la République, 30900 Nîmes', 'foot.hours': 'Ouvert tous les jours de 07:00 à 00:00',
      'fab': 'Réserver',
      'wa.hello': 'Bonjour Saveurs du Maroc ! Je souhaite réserver une table.', 'wa.name': 'Nom', 'wa.date': 'Date', 'wa.time': 'Heure', 'wa.guests': 'Personnes', 'wa.note': 'Message',
      'wa.quick': 'Bonjour Saveurs du Maroc ! Je souhaite réserver une table.',
      'bf.title': 'Petits-déjeuners', 'bf.sub': 'Nos formules du matin, servies dès 7h',
      'hero.reviews': '7 avis Google', 'hero.halal': 'Viande halal',
      'mq.1': 'Ouvert 7j/7 · de 7h à minuit', 'mq.2': 'Viande 100 % halal', 'mq.3': '8 formules petit-déjeuner', 'mq.4': 'Pastillas sur commande · 1, 2 ou 4 pers.', 'mq.s1': 'fait maison', 'mq.s2': 'Bsahtek', 'mq.s3': 'avec amour', 'mq.s4': 'fait maison',
      'f.call': 'appeler', 'f.order': 'Une commande à emporter ou une pastilla ?', 'f.orderLink': 'Commander',
      'wa.order': 'Bonjour Saveurs du Maroc ! Je souhaite passer une commande à emporter :',
      'wa.pastilla': 'Bonjour Saveurs du Maroc ! Je souhaite commander une pastilla (poulet ou poisson, pour 1, 2 ou 4 personnes) pour le … à …h.',
      'menu.orderPastilla': 'Commander sur WhatsApp', 'from': 'dès',
      'rev.eyebrow': 'Avis clients', 'rev.title1': 'Ils ont goûté,', 'rev.title2': 'ils en parlent',
      'rev.google': 'Nos avis Google', 'rev.ig': 'Suivez-nous sur Instagram', 'rev.count': 'avis Google', 'rev.starsOnly': 'Note laissée sur Google, sans commentaire.'
    },
    en: {
      'nav.home': 'Home', 'nav.menu': 'Our menu', 'nav.book': 'Book a table', 'nav.order': 'Order', 'nav.about': 'About us',
      'top.hours': 'Open 7 days · 7am to midnight', 'top.hoursShort': '7/7 · 7am – 12am',
      'cta.order': 'Order', 'cta.fullMenu': 'See the full menu',
      'go.eyebrow': 'Welcome', 'go.title1': 'Eat in, take away', 'go.title2': 'or delivered', 'go.see': 'See →',
      'go.menu': 'Tajines, couscous, pastillas, breakfasts… with prices.', 'go.book': 'Book your table in a few seconds on WhatsApp.', 'go.order': 'Delivered with Uber Eats, or to take away.',
      'pc.h1': 'Our', 'pc.h2': 'menu', 'pc.lead': 'From breakfast to dinner, the whole menu with prices. All our meat is halal.',
      'pr.h1': 'Book', 'pr.h2': 'a table', 'pr.lead': 'Pick the day, the time and the number of guests: we confirm quickly on WhatsApp.',
      'po.h1': 'Order', 'po.h2': 'from us', 'po.lead': 'Delivered with Uber Eats, to take away, or a pastilla made to order.',
      'pa.h1': 'About', 'pa.h2': 'us', 'pa.lead': 'Homemade Moroccan cooking in the heart of Nîmes.',
      'ord.k1': 'Delivery', 'ord.t1': 'Delivered with Uber Eats', 'ord.p1': 'Order our tajines, couscous and breakfasts on Uber Eats, delivered to your home or office.', 'ord.b1': 'Order on Uber Eats',
      'ord.k2': 'Takeaway', 'ord.t2': 'Pick it up', 'ord.p2': 'Send us your order on WhatsApp or call us, then collect it at 13 rue de la République.', 'ord.b2': 'Order on WhatsApp',
      'ord.k3': 'To order · 24 hours ahead', 'ord.t3': 'Pastillas for 1, 2 or 4', 'ord.p3': 'Chicken or fish, to order the day before.', 'ord.b3': 'Order a pastilla',
      'ord.fish': 'Fish', 'ord.chicken': 'Chicken', 'ord.note': 'Want to see the dishes first?',
      'ab.eyebrow': 'Our place', 'ab.title1': 'A corner of Morocco', 'ab.title2': 'in Nîmes',
      'ab.p1': 'Saveurs du Maroc is Moroccan home cooking in the heart of Nîmes, on rue de la République.',
      'ab.p2': 'Slow-cooked tajines, couscous on Fridays and Saturdays, pastillas made to order, msemen and harcha in the morning. Everything is homemade, and all our meat is halal.',
      'ab.p3': 'We welcome you every day from 7am to midnight, for breakfast, lunch, dinner or just a mint tea. Eat in, take away or delivered.',
      'val.t1': 'Homemade', 'val.p1': 'Homemade fries and bread with every tajine.', 'val.t2': 'Halal meat', 'val.p2': 'All our meat is halal.',
      'val.t3': '7 days, 7am to midnight', 'val.p3': 'From breakfast to dinner.', 'val.t4': 'Eat in, takeaway, delivery', 'val.p4': 'In the restaurant, to take away or with Uber Eats.',
      'hero.h1': 'Morocco', 'hero.h2': 'in every bite',
      'hero.tagline': 'Authentic Moroccan cuisine · Nîmes',
      'hero.lead': 'Tajines with homemade fries and bread, couscous on Fridays and Saturdays, pastillas to order and Moroccan breakfast from 7am. Halal meat, eat in or take away.',
      'cta.book': 'Book a table', 'cta.menu': 'See the menu',
      'tea.title': 'Homemade', 'tea.text': 'fries and bread', 'tea.ribbon': 'homemade fries and half a homemade loaf with every tajine',
      'status.open': 'Open now · until midnight', 'status.closed': 'Closed · opens at 07:00',
      'dishes.eyebrow': 'Our must-tries', 'dishes.title1': 'Signature', 'dishes.title2': 'dishes',
      'dishes.text': 'Our tajines come with homemade fries and half a homemade loaf. Couscous is served on Fridays and Saturdays.',
      'menu.eyebrow': 'Our menu', 'menu.title1': 'At the', 'menu.title2': 'Moroccan table',
      'menu.text': 'The full menu with prices, from breakfast to dinner. All our meat is halal.',
      'menu.all': 'All', 'menu.formulas': 'Breakfasts',
      'res.eyebrow': 'Reservation', 'res.title1': 'Your table', 'res.title2': 'is waiting',
      'res.text': 'Book in seconds: fill in the form, we receive your request on WhatsApp and confirm quickly.',
      'res.s1': 'Pick the date, time and number of guests', 'res.s2': 'Send the pre-filled message on WhatsApp', 'res.s3': 'We confirm your table',
      'f.name': 'Name', 'f.date': 'Date', 'f.time': 'Time', 'f.guests': 'Number of guests', 'f.note': 'Message (optional)',
      'f.notePh': 'Birthday, high chair, allergies…', 'f.submit': 'Send my booking', 'f.or': 'Or message us directly:',
      'f.errName': 'Please enter your name.', 'f.errDate': 'Please choose a date (today or later).', 'f.errTime': 'That time has already passed, please pick another.',
      'info.eyebrow': 'Find us', 'info.title1': 'In the heart of', 'info.hours': 'Opening hours', 'info.days': 'Every day, 7 days a week',
      'info.address': 'Address', 'info.route': 'Directions →', 'info.book': 'Bookings', 'info.bookText': 'On WhatsApp or by phone, during opening hours', 'info.go': 'Directions',
      'foot.text': 'Moroccan cuisine · halal meat · 13 rue de la République, 30900 Nîmes', 'foot.hours': 'Open every day from 07:00 to midnight',
      'fab': 'Book a table',
      'wa.hello': 'Hello Saveurs du Maroc! I would like to book a table.', 'wa.name': 'Name', 'wa.date': 'Date', 'wa.time': 'Time', 'wa.guests': 'Guests', 'wa.note': 'Message',
      'wa.quick': 'Hello Saveurs du Maroc! I would like to book a table.',
      'bf.title': 'Breakfasts', 'bf.sub': 'Our morning set menus, served from 7am',
      'hero.reviews': '7 Google reviews', 'hero.halal': 'Halal meat',
      'mq.1': 'Open 7 days · 7am to midnight', 'mq.2': '100% halal meat', 'mq.3': '8 breakfast set menus', 'mq.4': 'Pastillas to order · for 1, 2 or 4', 'mq.s1': 'homemade', 'mq.s2': 'Bsahtek', 'mq.s3': 'with love', 'mq.s4': 'homemade',
      'f.call': 'call us', 'f.order': 'A takeaway order or a pastilla?', 'f.orderLink': 'Order',
      'wa.order': 'Hello Saveurs du Maroc! I would like to place a takeaway order:',
      'wa.pastilla': 'Hello Saveurs du Maroc! I would like to order a pastilla (chicken or fish, for 2 or 4 people) for … at …',
      'menu.orderPastilla': 'Order on WhatsApp', 'from': 'from',
      'rev.eyebrow': 'Guest reviews', 'rev.title1': 'They tasted,', 'rev.title2': 'they tell',
      'rev.google': 'Our Google reviews', 'rev.ig': 'Follow us on Instagram', 'rev.count': 'Google reviews', 'rev.starsOnly': 'Rated on Google, no written comment.'
    }
  };

  /* ------------------------------------------------ menu data (prices in €, same as the printed menu and the caisse) */
  /* item: [name (fr), name (en), price, description fr, description en] */
  var DISHES = [
    { img: '1-tajine-viande-pruneaux', price: '11,99', fr: ['Tajine de veau blanc', 'Veau fondant, pruneaux, œuf, amandes et sésame · frites et ½ pain maison'], en: ['Veal tajine with prunes', 'Tender veal, prunes, egg, almonds and sesame · homemade fries and bread'] },
    { img: '2-tajine-poulet-olives', price: '9,99', fr: ['Tajine de poulet', 'Olives et citron confit · frites et ½ pain maison'], en: ['Chicken tajine', 'Olives and preserved lemon · homemade fries and bread'] },
    { img: '3-couscous-legumes', price: '9,99', from: true, fr: ['Couscous', 'Légumes, poulet, veau ou royal · le vendredi et le samedi'], en: ['Couscous', 'Vegetable, chicken, veal or royal · Fridays and Saturdays'] },
    { img: '4-tajine-kefta', price: '11,99', fr: ['Tajine de kefta', 'Boulettes de viande épicées · frites et ½ pain maison'], en: ['Kefta tajine', 'Spiced meatballs · homemade fries and bread'] }
  ];
  var MENU = [
    { id: 'tajines', icon: 'i-tajine', fr: 'Tajines', en: 'Tajines', note: { fr: 'Frites maison et ½ pain maison inclus', en: 'Homemade fries and half a homemade loaf included' }, items: [
      ['Tajine de veau blanc', 'Veal tajine', '11,99', 'Pruneaux, œuf, amandes, sésame', 'Prunes, egg, almonds, sesame'],
      ['Tajine de kefta', 'Kefta (spiced meatball) tajine', '11,99'],
      ['Tajine de poulet', 'Chicken tajine', '9,99', 'Olives, citron confit', 'Olives, preserved lemon'] ] },
    { id: 'couscous', icon: 'i-couscous', fr: 'Couscous', en: 'Couscous', note: { fr: 'Tous les vendredis et samedis', en: 'Every Friday and Saturday' }, items: [
      ['Couscous légumes', 'Vegetable couscous', '9,99'], ['Couscous poulet', 'Chicken couscous', '10,99'], ['Couscous veau', 'Veal couscous', '11,99'],
      ['Couscous double viande', 'Two-meat couscous', '13,99'], ['Couscous royal', 'Royal couscous', '16,99', 'Veau, poulet, merguez', 'Veal, chicken, merguez'] ] },
    { id: 'bols', icon: 'i-bowl', fr: 'Bol Saveurs', en: 'Soups', items: [
      ['Harira', 'Harira (tomato, lentil & chickpea soup)', '5', 'Servie avec dattes et thé', 'Served with dates and tea'],
      ['Bissara', 'Bissara (split pea soup)', '5', 'Servie avec un œuf dur', 'Served with a boiled egg'] ] },
    { id: 'pastillas', icon: 'i-pie', fr: 'Pastillas', en: 'Pastillas', order: true, note: { fr: 'Sur commande, 24 h à l\'avance', en: 'To order, 24 hours in advance' }, items: [
      ['Pastilla au poisson · 1 pers.', 'Fish pastilla · 1 person', '6'], ['Pastilla au poisson · 2 pers.', 'Fish pastilla · 2 people', '12'], ['Pastilla au poisson · 4 pers.', 'Fish pastilla · 4 people', '24'],
      ['Pastilla au poulet · 1 pers.', 'Chicken pastilla · 1 person', '5'], ['Pastilla au poulet · 2 pers.', 'Chicken pastilla · 2 people', '10'], ['Pastilla au poulet · 4 pers.', 'Chicken pastilla · 4 people', '20'] ] },
    { id: 'weekend', icon: 'i-tajine', fr: 'Plat du weekend', en: 'Weekend specials', note: { fr: 'Un plat différent chaque weekend', en: 'A different dish every weekend' }, items: [
      ['Rfissa', 'Rfissa', '14,99'], ['Paella', 'Paella', '13,99'], ['Sardine', 'Sardines', '13,99'] ] },
    { id: 'accomp', icon: 'i-leaf', fr: 'Accompagnements', en: 'Sides & salads', items: [
      ['Salade marocaine', 'Moroccan salad', '4', 'Tomate, oignon, concombre, poivron', 'Tomato, onion, cucumber, pepper'],
      ['Tchakchouka', 'Tchakchouka', '4', 'Poivron grillé, tomate, ail, épices', 'Grilled pepper, tomato, garlic, spices'],
      ['Zaalouk', 'Zaalouk', '4', 'Aubergine, épices', 'Aubergine, spices'],
      ['Lentilles', 'Lentils', '4'], ['Haricots', 'White beans', '4'] ] },
    { id: 'douceurs', icon: 'i-bread', fr: 'Douceurs maison', en: 'Homemade breads & treats', items: [
      ['Msemen', 'Msemen (flaky flatbread)', '2'], ['Msemen miel / fromage', 'Msemen with honey / cheese', '3'],
      ['Msemen farci légumes', 'Msemen stuffed with vegetables', '3'], ['Msemen farci kefta', 'Msemen stuffed with kefta', '4'],
      ['Harcha', 'Harcha (semolina flatbread)', '2'], ['Harcha miel / fromage', 'Harcha with honey / cheese', '3'],
      ['Petite tranche de pizza', 'Small pizza slice', '1,50'], ['Tranche de pizza maison', 'Homemade pizza slice', '2,50'], ['Pain', 'Bread', '2'] ] },
    { id: 'desserts', icon: 'i-sweet', fr: 'Desserts', en: 'Desserts', items: [
      ['Orange à la cannelle', 'Orange with cinnamon', '4'], ['Pâtisseries orientales (3 pièces)', 'Oriental pastries (3 pieces)', '4'] ] },
    { id: 'jus', icon: 'i-cup', fr: 'Jus frais', en: 'Fresh juices', items: [
      ['Orange', 'Orange', '4'], ['Pomme', 'Apple', '4'], ['Banane', 'Banana', '4'], ['Avocat', 'Avocado', '4'], ['De saison', 'Seasonal', '4'] ] },
    { id: 'chaudes', icon: 'i-tea', fr: 'Boissons chaudes', en: 'Hot drinks', items: [
      ['Café', 'Coffee', '1,50'], ['Thé à la menthe · petit', 'Mint tea · small', '2,50'], ['Thé à la menthe · moyen', 'Mint tea · medium', '3,50'], ['Thé à la menthe · grand', 'Mint tea · large', '5'] ] },
    { id: 'fraiches', icon: 'i-cup', fr: 'Boissons fraîches', en: 'Cold drinks', items: [
      ['Canette', 'Can', '1,50', 'À partir de 1,50 € selon la boisson', 'From €1.50 depending on the drink'], ['Grande boisson', 'Large drink', '3'] ] }
  ];
  var TABS = [
    { key: 'all' }, { key: 'tajines', cats: ['tajines'] }, { key: 'couscous', cats: ['couscous'] },
    { key: 'pastillas', cats: ['pastillas', 'weekend'], fr: 'Pastillas & weekend', en: 'Pastillas & weekend' },
    { key: 'starters', cats: ['bols', 'accomp'], fr: 'Soupes & accompagnements', en: 'Soups & sides' },
    { key: 'sweet', cats: ['douceurs', 'desserts'], fr: 'Douceurs', en: 'Sweets' },
    { key: 'drinks', cats: ['jus', 'chaudes', 'fraiches'], fr: 'Boissons', en: 'Drinks' },
    { key: 'formulas' }
  ];
  // Petits-déjeuners : mettre le prix dans price (ex. '9,90') ; vide = « prix sur place »
  var D = { fr: { t: 'Thé', j: 'Jus d\'orange', e: 'Eau', tc: 'Thé ou café' }, en: { t: 'Tea', j: 'Orange juice', e: 'Water', tc: 'Tea or coffee' } };
  var FORMULAS = [
    { name: 'Mini Beldi', price: '', d: 'tje', fr: 'Baghrir, msemen, harcha, Vache qui rit, miel et confiture', en: 'Baghrir, msemen, harcha, Laughing Cow cheese, honey and jam' },
    { name: 'Continental', price: '', d: 'te', fr: '2 œufs au plat, cachir et fromage, olives noires, fromage frais, Vache qui rit', en: '2 fried eggs, cachir (beef cold cut) and cheese, black olives, fresh cheese, Laughing Cow cheese' },
    { name: 'Continental Spécial', price: '', d: 'tje', fr: '2 œufs au plat, cachir et fromage, olives, fromage frais, yaourt granola, pancake, pain complet', en: '2 fried eggs, cachir and cheese, olives, fresh cheese, granola yoghurt, pancake, wholemeal bread' },
    { name: 'Reghifa Spécial', price: '', d: 'tje', fr: 'Msemen farci œufs et fromage, cachir, tomates cerises, crackers et fruits secs', en: 'Msemen stuffed with egg and cheese, cachir, cherry tomatoes, crackers and dried fruit' },
    { name: 'Français', en_name: 'French', price: '', d: 'Ce', fr: 'Croissant, pain au chocolat, pain aux raisins, pain de mie grillé, beurre, confiture, miel, pâte à tartiner, yaourt granola', en: 'Croissant, pain au chocolat, raisin swirl, toast, butter, jam, honey, chocolate spread, granola yoghurt' },
    { name: 'Amsterdam', price: '', d: 'tje', fr: 'Tartines aux œufs brouillés, omelette, salade de fruits, yaourt granola, crudités, olives, pancake chocolat', en: 'Scrambled egg toast, omelette, fruit salad, granola yoghurt, raw vegetables, olives, chocolate pancake' },
    { name: 'Beldi', price: '', d: 'tje', fr: 'Baghrir, msemen, harcha, pancakes, soupe, amlou, fromage frais, confiture, yaourt granola, Vache qui rit', en: 'Baghrir, msemen, harcha, pancakes, soup, amlou, fresh cheese, jam, granola yoghurt, Laughing Cow cheese' },
    { name: 'Fassi', price: '', d: 'te', fr: 'Khlii aux œufs, yaourt granola, pruneaux, salade de fruits frais', en: 'Khlii (cured beef) with eggs, granola yoghurt, prunes, fresh fruit salad' }
  ];

  var TITLES = {
    accueil: { fr: 'Saveurs du Maroc — Restaurant marocain à Nîmes · Tajines, couscous, halal', en: 'Saveurs du Maroc — Moroccan restaurant in Nîmes · Tajines, couscous, halal' },
    carte: { fr: 'Notre carte — Saveurs du Maroc, restaurant marocain à Nîmes', en: 'Our menu — Saveurs du Maroc, Moroccan restaurant in Nîmes' },
    reservation: { fr: 'Réserver une table — Saveurs du Maroc, Nîmes', en: 'Book a table — Saveurs du Maroc, Nîmes' },
    commander: { fr: 'Commander — livraison Uber Eats et à emporter · Saveurs du Maroc, Nîmes', en: 'Order — Uber Eats delivery and takeaway · Saveurs du Maroc, Nîmes' },
    'a-propos': { fr: 'À propos — Saveurs du Maroc, restaurant marocain à Nîmes', en: 'About us — Saveurs du Maroc, Moroccan restaurant in Nîmes' }
  };
  var lang = root.lang === 'en' ? 'en' : 'fr';
  var activeTab = 'all';
  var t = function (k) { return (T[lang] && T[lang][k]) || T.fr[k] || k; };
  var drinks = function (f, l) { return f.d.split('').map(function (c) { return D[l][c === 'C' ? 'tc' : c]; }).join(' · '); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  function renderDishes() {
    if (!$('dishes')) return;
    $('dishes').innerHTML = DISHES.map(function (d, i) {
      var tx = d[lang];
      return '<article class="dish reveal" style="--d:' + (i * 0.1) + 's">' +
        '<figure><img src="assets/img/recipes/' + d.img + '-900.webp" alt="' + esc(tx[0]) + '" loading="lazy" width="900" height="900"></figure>' +
        '<div class="info"><h3>' + esc(tx[0]) + '</h3><p>' + esc(tx[1]) + '</p><span class="price-tag">' + (d.from ? esc(t('from')) + ' ' : '') + d.price + ' €</span></div></article>';
    }).join('');
  }
  function stars(n) {
    var h = '<span class="stars" aria-label="' + n + '/5">';
    for (var i = 1; i <= 5; i++) h += '<svg class="' + (i <= Math.round(n) ? '' : 'off') + '"><use href="#i-rate"/></svg>';
    return h + '</span>';
  }
  function renderReviews() {
    var r = $('rating'); if (!r) return;
    if (RATING) {
      r.hidden = false;
      r.innerHTML = '<span class="score">' + String(RATING.score).replace('.', lang === 'fr' ? ',' : '.') + '</span>' + stars(RATING.score) +
        '<small>' + RATING.count + ' ' + esc(t('rev.count')) + '</small>';
    }
    var hr = document.querySelector('#heroRating .stars'); if (hr && RATING) hr.outerHTML = stars(RATING.score);
    document.getElementById('reviews').innerHTML = REVIEWS.map(function (v, i) {
      return '<figure class="review reveal" style="--d:' + ((i % 3) * 0.1) + 's">' + stars(v.stars) +
        (v.text ? '<blockquote>' + esc(v.text) + '</blockquote>' : '<p class="stars-only">' + esc(t('rev.starsOnly')) + '</p>') +
        '<figcaption><span class="avatar">' + esc(v.name.charAt(0).toUpperCase()) + '</span><div><strong>' + esc(v.name) + '</strong><span>' + esc((v.date && v.date[lang]) || v.date || '') + '</span></div>' +
        '<svg class="g" aria-label="Google"><use href="#i-google"/></svg></figcaption></figure>';
    }).join('');
  }
  ['googleBtn', 'heroRating'].forEach(function (id) { if ($(id)) $(id).href = GOOGLE_REVIEWS; });
  if ($('igBtn')) $('igBtn').href = INSTAGRAM;
  document.querySelectorAll('[data-ig]').forEach(function (a) { a.href = INSTAGRAM; });
  document.querySelectorAll('[data-google]').forEach(function (a) { a.href = GOOGLE_REVIEWS; });
  document.querySelectorAll('[data-uber]').forEach(function (a) { a.href = UBER_EATS; });
  /* restaurant details for Google, built from the menu above (always in French) */
  function renderLd() {
    var num = function (p) { return p.replace(',', '.'); };
    var ld = {
      '@context': 'https://schema.org', '@type': 'Restaurant', name: 'Saveurs du Maroc',
      url: 'https://saveursdumaroc.online/', image: 'https://saveursdumaroc.online/assets/img/hero-tajine.webp',
      description: 'Restaurant marocain à Nîmes : tajines, couscous, pastillas, petit-déjeuner marocain. Viande halal. Sur place ou à emporter.',
      telephone: '+33754096567', priceRange: '€', servesCuisine: ['Marocaine', 'Halal'], acceptsReservations: true,
      address: { '@type': 'PostalAddress', streetAddress: '13 rue de la République', postalCode: '30900', addressLocality: 'Nîmes', addressCountry: 'FR' },
      geo: { '@type': 'GeoCoordinates', latitude: 43.8315652, longitude: 4.3574346 },
      hasMap: GOOGLE_REVIEWS, sameAs: [INSTAGRAM],
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '07:00', closes: '23:59' }],
      hasMenu: { '@type': 'Menu', inLanguage: 'fr', hasMenuSection: MENU.map(function (c) {
        return { '@type': 'MenuSection', name: c.fr, hasMenuItem: c.items.map(function (it) {
          var m = { '@type': 'MenuItem', name: it[0], offers: { '@type': 'Offer', price: num(it[2]), priceCurrency: 'EUR' } };
          if (it[3]) m.description = it[3];
          return m;
        }) };
      }).concat([{ '@type': 'MenuSection', name: 'Petits-déjeuners', hasMenuItem: FORMULAS.map(function (f) {
        var m = { '@type': 'MenuItem', name: 'Petit-déjeuner ' + f.name, description: f.fr + ' · ' + drinks(f, 'fr') };
        if (f.price) m.offers = { '@type': 'Offer', price: num(f.price), priceCurrency: 'EUR' };
        return m;
      }) }]) }
    };
    var el = document.getElementById('ld');
    if (el) el.textContent = JSON.stringify(ld);
  }
  function renderTabs() {
    if (!$('tabs')) return;
    $('tabs').innerHTML = TABS.map(function (tb) {
      var label = tb.key === 'all' ? t('menu.all') : tb.key === 'formulas' ? t('menu.formulas') : (tb[lang] || MENU.filter(function (m) { return m.id === tb.cats[0]; })[0][lang]);
      return '<button class="tab" type="button" data-tab="' + tb.key + '" aria-pressed="' + (tb.key === activeTab) + '">' + esc(label) + '</button>';
    }).join('');
  }
  function renderMenu() {
    if (!$('menuGrid')) return;
    $('menuGrid').innerHTML = MENU.map(function (c, i) {
      return '<article class="cat reveal" data-cat="' + c.id + '" style="--d:' + ((i % 3) * 0.08) + 's">' +
        '<h3><span class="glyph"><svg><use href="#' + c.icon + '"/></svg></span>' + esc(c[lang]) + '</h3>' +
        (c.note ? '<p class="note">' + esc(c.note[lang]) + (c.order ? ' · <a data-wa-msg="wa.pastilla" href="https://wa.me/' + WA + '" target="_blank" rel="noopener">' + esc(t('menu.orderPastilla')) + '</a>' : '') + '</p>' : '') +
        '<ul>' + c.items.map(function (it) {
          var main = it[0], sub = (lang === 'en' && it[1] !== it[0] ? '<small>' + esc(it[1]) + '</small>' : '') + (it[3] ? '<small>' + esc(lang === 'en' ? (it[4] || it[3]) : it[3]) + '</small>' : '');
          return '<li><span class="name">' + esc(main) + sub + '</span><span class="dots"></span><span class="price">' + it[2] + ' €</span></li>';
        }).join('') + '</ul></article>';
    }).join('');
    document.getElementById('formulas').innerHTML = '<h3 class="formulas-title">' + esc(t('bf.title')) + '<span>' + esc(t('bf.sub')) + '</span></h3>' + FORMULAS.map(function (f, i) {
      return '<article class="formula' + (i % 2 ? ' alt' : '') + ' reveal" style="--d:' + ((i % 4) * 0.08) + 's"><h3>' + esc(lang === 'en' && f.en_name ? f.en_name : f.name) + '</h3>' +
        (f.price ? '<span class="big">' + f.price + ' €</span>' : '') +
        '<p>' + esc(f[lang]) + '</p><p class="fine">' + esc(drinks(f, lang)) + '</p></article>';
    }).join('');
    applyFilter();
  }
  function applyFilter() {
    var tb = TABS.filter(function (x) { return x.key === activeTab; })[0];
    document.querySelectorAll('.cat').forEach(function (el) {
      el.classList.toggle('hide', !(activeTab === 'all' || (tb.cats && tb.cats.indexOf(el.dataset.cat) > -1)));
    });
    document.getElementById('menuGrid').style.display = activeTab === 'formulas' ? 'none' : '';
    document.getElementById('formulas').style.display = (activeTab === 'all' || activeTab === 'formulas') ? '' : 'none';
    document.querySelectorAll('#menuGrid .reveal, #formulas .reveal').forEach(function (el) { el.classList.add('in'); });
  }
  if ($('tabs')) $('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('.tab'); if (!b) return;
    activeTab = b.dataset.tab;
    document.querySelectorAll('.tab').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    applyFilter();
  });

  /* ------------------------------------------------ language */
  function applyLang() {
    root.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.dataset.i18nPh); });
    document.getElementById('langBtn').innerHTML = lang === 'fr' ? '<span><b>FR</b> / EN</span>' : '<span>FR / <b>EN</b></span>';
    if (TITLES[page]) document.title = TITLES[page][lang];
    renderDishes(); renderTabs(); renderMenu(); renderReviews(); updateStatus(); fillTimes(); updateWaLinks(); renderLd();
    observeReveals();
  }
  document.getElementById('langBtn').addEventListener('click', function () {
    lang = lang === 'fr' ? 'en' : 'fr';
    try { localStorage.setItem('sdm-lang', lang); } catch (e) {}
    applyLang();
  });

  /* ------------------------------------------------ nav */
  var nav = document.getElementById('nav'), burger = document.getElementById('burger');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  burger.addEventListener('click', function () {
    var open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  });
  document.getElementById('navLinks').addEventListener('click', function (e) {
    if (e.target.closest('a')) { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); }
  });
  document.querySelectorAll('[data-nav]').forEach(function (a) { if (a.dataset.nav === page) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); } });

  /* ------------------------------------------------ open / closed (Paris time) */
  function parisNow() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    return { date: o.year + '-' + o.month + '-' + o.day, h: +o.hour, m: +o.minute };
  }
  function updateStatus() {
    var n = parisNow(), open = n.h >= 7;
    var s = $('status'); if (!s) return;
    s.classList.toggle('closed', !open);
    document.getElementById('statusText').textContent = t(open ? 'status.open' : 'status.closed');
  }
  setInterval(updateStatus, 60000);

  /* ------------------------------------------------ reservation form */
  var guests = 2, gOut = $('gOut'), fDate = $('fDate'), fTime = $('fTime');
  function fillTimes() {
    if (!fTime) return;
    fillTimesNow();
  }
  if ($('resForm')) {
  document.getElementById('gMinus').addEventListener('click', function () { guests = Math.max(1, guests - 1); gOut.textContent = guests; });
  document.getElementById('gPlus').addEventListener('click', function () { guests = Math.min(40, guests + 1); gOut.textContent = guests; });
  var today = parisNow().date;
  fDate.min = today; fDate.value = today;
  }
  function fillTimesNow() {
    var keep = fTime.value, html = '';
    var n = parisNow(), isToday = fDate.value === n.date;
    for (var m = 7 * 60; m <= 23 * 60 + 30; m += 30) {
      var hh = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
      var past = isToday && m <= n.h * 60 + n.m;
      html += '<option value="' + hh + '"' + (past ? ' disabled' : '') + '>' + hh + '</option>';
    }
    fTime.innerHTML = html;
    var opts = Array.prototype.filter.call(fTime.options, function (o) { return !o.disabled; });
    var pref = opts.filter(function (o) { return o.value === keep; })[0] || opts.filter(function (o) { return o.value === '20:00'; })[0] || opts[0];
    if (pref) fTime.value = pref.value;
  }
  if (fDate) fDate.addEventListener('change', fillTimes);
  function fmtDate(iso) {
    var d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  if ($('resForm')) $('resForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = document.getElementById('formMsg'), name = document.getElementById('fName').value.trim();
    msg.textContent = '';
    if (!name) { msg.textContent = t('f.errName'); document.getElementById('fName').focus(); return; }
    if (!fDate.value || fDate.value < parisNow().date) { msg.textContent = t('f.errDate'); fDate.focus(); return; }
    if (!fTime.value || fTime.selectedOptions[0].disabled) { msg.textContent = t('f.errTime'); fTime.focus(); return; }
    var note = document.getElementById('fNote').value.trim();
    var text = t('wa.hello') + '\n\n' +
      '• ' + t('wa.name') + ' : ' + name + '\n' +
      '• ' + t('wa.date') + ' : ' + fmtDate(fDate.value) + '\n' +
      '• ' + t('wa.time') + ' : ' + fTime.value + '\n' +
      '• ' + t('wa.guests') + ' : ' + guests + (note ? '\n• ' + t('wa.note') + ' : ' + note : '');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  function updateWaLinks() {
    document.querySelectorAll('[data-wa]').forEach(function (a) { a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t('wa.quick')); });
    document.querySelectorAll('[data-wa-order]').forEach(function (a) { a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t('wa.order')); });
    document.querySelectorAll('[data-wa-msg]').forEach(function (a) { a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t(a.dataset.waMsg)); });
  }

  /* ------------------------------------------------ scroll reveals + dish tilt */
  var ro = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  function observeReveals() {
    document.querySelectorAll('.reveal:not(.in)').forEach(function (el) { ro ? ro.observe(el) : el.classList.add('in'); });
  }
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fine && $('dishes')) {
    document.getElementById('dishes').addEventListener('pointermove', function (e) {
      var c = e.target.closest('.dish'); if (!c) return;
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = 'perspective(900px) rotateY(' + (x * 10) + 'deg) rotateX(' + (-y * 10) + 'deg) translateY(-6px)';
    });
    document.getElementById('dishes').addEventListener('pointerout', function (e) {
      var c = e.target.closest('.dish'); if (c && !c.contains(e.relatedTarget)) c.style.transform = '';
    });
  }

  /* WhatsApp button: show its label briefly once the hero is scrolled past */
  var fab = document.getElementById('waFab'), peeked = false;
  window.addEventListener('scroll', function () {
    if (!peeked && window.scrollY > window.innerHeight * 0.8) {
      peeked = true; fab.classList.add('peek'); setTimeout(function () { fab.classList.remove('peek'); }, 3500);
    }
  }, { passive: true });

  document.getElementById('year').textContent = new Date().getFullYear();
  applyLang();
})();
