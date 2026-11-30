/* The second layer: French that lives in data objects - trust-bar labels,
 * hair textures, colour families, FAQ entries, testimonials, accessory names.
 *
 * These reach `t()` as plain strings exactly like the inline ones, so keying
 * them by the French works the same way and the data files stay untouched.
 *
 * Deliberately NOT here:
 *   - the ~595 wig names in the collection pages ("Châtain Foncé Balayage
 *     Chaud" and so on). They are catalogue entries a customer quotes back
 *     when ordering, and translating them would make two names for one item.
 *   - invented shade names that are already English everywhere ("Jet Black",
 *     "Cookies & Cream", "Goldilocks"): they are brand names, not words.
 *   - the reviewer attributions ("— Mouna.D, Sfax"): people and places.
 */

import type { DictEntry } from './dict';

export const DICT_DATA: Record<string, DictEntry> = {
  // --- trust bar / announcement ------------------------------------------
  'Livraison Gratuite Pour La Premiere commande': { tr: 'İlk siparişte ücretsiz teslimat', ru: 'Бесплатная доставка на первый заказ', de: 'Kostenlose Lieferung bei der ersten Bestellung' },

  'Paiement 100% Sécurisé': { tr: '%100 güvenli ödeme', ru: '100% безопасная оплата', de: '100% sichere Zahlung' },
  'Livraison Rapide': { tr: 'Hızlı teslimat', ru: 'Быстрая доставка', de: 'Schnelle Lieferung' },

  // --- hair textures and their descriptions ------------------------------
  'Frisés': { tr: 'Kıvırcık', ru: 'Кучерявые', de: 'Kraus' },
  'Boucles': { tr: 'Bukleler', ru: 'Локоны', de: 'Locken' },
  'Ondulé': { tr: 'Dalgalı', ru: 'Волнистые', de: 'Gewellt' },
  'Crepus': { tr: 'Kıvırcık', ru: 'Курчавые', de: 'Kraus' },
  'Cheveux Naturels': { tr: 'Doğal saç', ru: 'Натуральные волосы', de: 'Echthaar' },
  'Cheveux raides et soyeux, parfaits pour un look chic et sophistiqué.': { tr: 'Şık ve sofistike bir görünüm için düz, ipeksi saçlar.', ru: 'Прямые шелковистые волосы — для элегантного и утончённого образа.', de: 'Glattes, seidiges Haar, perfekt für einen eleganten Look.' },
  'Ondulations naturelles pour un style décontracté et élégant.': { tr: 'Rahat ve zarif bir stil için doğal dalgalar.', ru: 'Естественные волны для непринуждённого и элегантного стиля.', de: 'Natürliche Wellen für einen lässigen, eleganten Stil.' },
  'Boucles définies et rebondissantes, pleines de volume et de vitalité.': { tr: 'Belirgin ve canlı bukleler, hacim ve enerji dolu.', ru: 'Чёткие упругие локоны, полные объёма и энергии.', de: 'Definierte, sprungkräftige Locken voller Volumen und Vitalität.' },
  'Texture frisée authentique, célébrant la beauté naturelle des cheveux afro.': { tr: 'Afro saçın doğal güzelliğini öne çıkaran özgün kıvırcık doku.', ru: 'Подлинная курчавая текстура, воспевающая естественную красоту афроволос.', de: 'Authentisch krause Textur, die die natürliche Schönheit von Afrohaar feiert.' },

  // --- colour families and descriptive shades ----------------------------
  'Noir': { tr: 'Siyah', ru: 'Чёрный', de: 'Schwarz' },
  'Noirs': { tr: 'Siyahlar', ru: 'Чёрные', de: 'Schwarztöne' },
  'Bruns': { tr: 'Kahveler', ru: 'Каштановые', de: 'Brauntöne' },
  'Blond': { tr: 'Sarı', ru: 'Блонд', de: 'Blond' },
  'Blonds': { tr: 'Sarılar', ru: 'Блонды', de: 'Blondtöne' },
  'Rouge': { tr: 'Kırmızı', ru: 'Красный', de: 'Rot' },
  'Rouges': { tr: 'Kırmızılar', ru: 'Красные', de: 'Rottöne' },
  'Bleu': { tr: 'Mavi', ru: 'Синий', de: 'Blau' },
  'Rose': { tr: 'Pembe', ru: 'Розовый', de: 'Rosa' },
  'Violet': { tr: 'Mor', ru: 'Фиолетовый', de: 'Violett' },
  'Turquoise': { tr: 'Turkuaz', ru: 'Бирюзовый', de: 'Türkis' },
  'Châtain': { tr: 'Kestane', ru: 'Шатен', de: 'Kastanienbraun' },
  'Acajou': { tr: 'Maun', ru: 'Махагон', de: 'Mahagoni' },
  'Auburn': { tr: 'Bakır kahve', ru: 'Тёмно-рыжий', de: 'Auburn' },
  'Ombré': { tr: 'Ombre', ru: 'Омбре', de: 'Ombré' },
  'Mèches': { tr: 'Röfleler', ru: 'Мелирование', de: 'Strähnen' },
  'Balayages': { tr: 'Balyajlar', ru: 'Балаяж', de: 'Balayage' },
  'Fantaisie': { tr: 'Fantezi', ru: 'Фантазийные', de: 'Fantasie' },
  'Couleurs': { tr: 'Renkler', ru: 'Цвета', de: 'Farben' },
  'Noir Naturel': { tr: 'Doğal siyah', ru: 'Натуральный чёрный', de: 'Naturschwarz' },
  'Noir Jais': { tr: 'Jet siyah', ru: 'Иссиня-чёрный', de: 'Jettschwarz' },
  'Rouge Vif': { tr: 'Canlı kırmızı', ru: 'Ярко-красный', de: 'Leuchtend Rot' },
  'Brun Clair': { tr: 'Açık kahve', ru: 'Светло-каштановый', de: 'Hellbraun' },
  'Brun Moyen': { tr: 'Orta kahve', ru: 'Средне-каштановый', de: 'Mittelbraun' },
  'Brun Foncé': { tr: 'Koyu kahve', ru: 'Тёмно-каштановый', de: 'Dunkelbraun' },
  'Brun Cendré': { tr: 'Küllü kahve', ru: 'Пепельно-каштановый', de: 'Aschbraun' },
  'Brun Souris': { tr: 'Fare kahvesi', ru: 'Мышино-каштановый', de: 'Mausbraun' },
  'Brun Toffee': { tr: 'Toffee kahve', ru: 'Каштановый тоффи', de: 'Toffeebraun' },
  'Brun Très Clair': { tr: 'Çok açık kahve', ru: 'Очень светлый каштановый', de: 'Sehr helles Braun' },
  'Brun Très Foncé': { tr: 'Çok koyu kahve', ru: 'Очень тёмный каштановый', de: 'Sehr dunkles Braun' },
  'Brun Cendré Moyen': { tr: 'Orta küllü kahve', ru: 'Средний пепельно-каштановый', de: 'Mittleres Aschbraun' },
  'Châtain Foncé': { tr: 'Koyu kestane', ru: 'Тёмный шатен', de: 'Dunkles Kastanienbraun' },
  'Blond Miel': { tr: 'Bal sarısı', ru: 'Медовый блонд', de: 'Honigblond' },
  'Blond Foncé': { tr: 'Koyu sarı', ru: 'Тёмный блонд', de: 'Dunkelblond' },
  'Blond Glacé': { tr: 'Buzlu sarı', ru: 'Ледяной блонд', de: 'Eisblond' },
  'Blond Platine': { tr: 'Platin sarı', ru: 'Платиновый блонд', de: 'Platinblond' },
  'Blond Fraise': { tr: 'Çilek sarısı', ru: 'Клубничный блонд', de: 'Erdbeerblond' },
  'Blond Sale': { tr: 'Kirli sarı', ru: 'Грязный блонд', de: 'Dunkelblond-Mix' },
  'Blond Mèches': { tr: 'Röfleli sarı', ru: 'Блонд с мелированием', de: 'Blond mit Strähnen' },
  'Blond Doré Clair': { tr: 'Açık altın sarısı', ru: 'Светлый золотистый блонд', de: 'Helles Goldblond' },
  'Blond Très Clair': { tr: 'Çok açık sarı', ru: 'Очень светлый блонд', de: 'Sehr helles Blond' },
  'Blond Cendré Clair': { tr: 'Açık küllü sarı', ru: 'Светлый пепельный блонд', de: 'Helles Aschblond' },
  'Auburn Clair': { tr: 'Açık bakır kahve', ru: 'Светлый тёмно-рыжий', de: 'Helles Auburn' },
  'Auburn Foncé': { tr: 'Koyu bakır kahve', ru: 'Тёмный тёмно-рыжий', de: 'Dunkles Auburn' },
  'Gris Argent': { tr: 'Gümüş gri', ru: 'Серебристо-серый', de: 'Silbergrau' },
  'Gris Argenté': { tr: 'Gümüş gri', ru: 'Серебристо-серый', de: 'Silbergrau' },
  'Gris Sable': { tr: 'Kum grisi', ru: 'Песочно-серый', de: 'Sandgrau' },
  'Rose Pastel': { tr: 'Pastel pembe', ru: 'Пастельно-розовый', de: 'Pastellrosa' },
  'Prune Cerise': { tr: 'Vişne eriği', ru: 'Сливово-вишнёвый', de: 'Pflaume-Kirsche' },
  'Miel Chocolat': { tr: 'Çikolata balı', ru: 'Медово-шоколадный', de: 'Honig-Schokolade' },
  'Roux Gingembre': { tr: 'Zencefil kızılı', ru: 'Имбирно-рыжий', de: 'Ingwerrot' },
  'Gingembre Doré': { tr: 'Altın zencefil', ru: 'Золотисто-имбирный', de: 'Goldener Ingwer' },
  'Épice Automne': { tr: 'Sonbahar baharatı', ru: 'Осенняя пряность', de: 'Herbstgewürz' },
  'Pêches & Crème': { tr: 'Şeftali ve krema', ru: 'Персик со сливками', de: 'Pfirsich & Sahne' },
  'Sandy Naturel': { tr: 'Doğal kum', ru: 'Натуральный песочный', de: 'Natur-Sandton' },
  'Bronde Chêne': { tr: 'Meşe bronde', ru: 'Дубовый бронд', de: 'Eichen-Bronde' },
  'Bronde Châtain': { tr: 'Kestane bronde', ru: 'Каштановый бронд', de: 'Kastanien-Bronde' },
  'Bronde Noisette': { tr: 'Fındık bronde', ru: 'Ореховый бронд', de: 'Haselnuss-Bronde' },
  'Espresso Fondu': { tr: 'Geçişli espresso', ru: 'Эспрессо с растушёвкой', de: 'Espresso-Verlauf' },
  'Cappuccino Glacé': { tr: 'Buzlu cappuccino', ru: 'Ледяной капучино', de: 'Eis-Cappuccino' },
  'Brownie Cannelle': { tr: 'Tarçınlı brownie', ru: 'Брауни с корицей', de: 'Zimt-Brownie' },
  'Balayage Argent': { tr: 'Gümüş balyaj', ru: 'Серебряный балаяж', de: 'Silber-Balayage' },
  'Balayage Bronde': { tr: 'Bronde balyaj', ru: 'Бронд-балаяж', de: 'Bronde-Balayage' },
  'Balayage Bronze': { tr: 'Bronz balyaj', ru: 'Бронзовый балаяж', de: 'Bronze-Balayage' },
  'Balayage Biscuit': { tr: 'Bisküvi balyaj', ru: 'Печенье-балаяж', de: 'Keks-Balayage' },
  'Balayage Cannelle': { tr: 'Tarçın balyaj', ru: 'Коричный балаяж', de: 'Zimt-Balayage' },
  'Balayage Espresso': { tr: 'Espresso balyaj', ru: 'Эспрессо-балаяж', de: 'Espresso-Balayage' },
  'Balayage Cendré Noir': { tr: 'Küllü siyah balyaj', ru: 'Пепельно-чёрный балаяж', de: 'Aschschwarz-Balayage' },
  'Balayage Châtain Miel': { tr: 'Bal kestanesi balyaj', ru: 'Медово-каштановый балаяж', de: 'Honig-Kastanien-Balayage' },
  'Ombré Argent Noir': { tr: 'Gümüş-siyah ombre', ru: 'Серебристо-чёрное омбре', de: 'Silber-Schwarz-Ombré' },
  'Ombré Toffee Miel': { tr: 'Toffee-bal ombre', ru: 'Тоффи-медовое омбре', de: 'Toffee-Honig-Ombré' },
  'Ombré Chocolat Miel': { tr: 'Çikolata-bal ombre', ru: 'Шоколадно-медовое омбре', de: 'Schokolade-Honig-Ombré' },
  'Ombré Espresso Miel': { tr: 'Espresso-bal ombre', ru: 'Эспрессо-медовое омбре', de: 'Espresso-Honig-Ombré' },

  // --- product families in menus and cards -------------------------------
  'perruque': { tr: 'peruk', ru: 'парик', de: 'Perücke' },
  'Demi-perruque': { tr: 'Yarım peruk', ru: 'Полупарик', de: 'Halbperücke' },
  'Demi perruque': { tr: 'Yarım peruk', ru: 'Полупарик', de: 'Halbperücke' },
  'Tissages': { tr: 'Dokumalar', ru: 'Тресы', de: 'Tressen' },
  'Clips': { tr: 'Klipsler', ru: 'Заколки-клипсы', de: 'Clips' },
  'Chouchous': { tr: 'Toka lastikleri', ru: 'Резинки-скранчи', de: 'Haargummis' },
  'Soin': { tr: 'Bakım', ru: 'Уход', de: 'Pflege' },
  'Haircare': { tr: 'Saç bakımı', ru: 'Уход за волосами', de: 'Haarpflege' },
  'Hair Care': { tr: 'Saç bakımı', ru: 'Уход за волосами', de: 'Haarpflege' },
  'Accessoire': { tr: 'Aksesuar', ru: 'Аксессуар', de: 'Zubehör' },
  'Paiement': { tr: 'Ödeme', ru: 'Оплата', de: 'Zahlung' },
  'Cheveux Crepus': { tr: 'Kıvırcık saç', ru: 'Курчавые волосы', de: 'Krauses Haar' },
  'Cheveux Ondulé': { tr: 'Dalgalı saç', ru: 'Волнистые волосы', de: 'Gewelltes Haar' },
  'Cheveux Boucles': { tr: 'Bukleli saç', ru: 'Кудрявые волосы', de: 'Lockiges Haar' },
  'Frange Hd avc cotês': { tr: 'Yanlı HD kâkül', ru: 'HD-чёлка с прядями у лица', de: 'HD-Pony mit Seitensträhnen' },
  'Cheveux lisses noir naturel': { tr: 'Doğal siyah düz saç', ru: 'Прямые натурально-чёрные волосы', de: 'Glattes naturschwarzes Haar' },
  'Cheveux ondulés ombre et balayage': { tr: 'Ombre ve balyajlı dalgalı saç', ru: 'Волнистые волосы с омбре и балаяжем', de: 'Gewelltes Haar mit Ombré und Balayage' },
  'Cheveux lisse noir nero, noir naturel, marron chocolat': { tr: 'Düz saç: nero siyahı, doğal siyah, çikolata kahvesi', ru: 'Прямые волосы: чёрный неро, натуральный чёрный, шоколадный', de: 'Glattes Haar: Nero-Schwarz, Naturschwarz, Schokobraun' },

  // --- accessories --------------------------------------------------------
  'Shampoing Nourrissant': { tr: 'Besleyici şampuan', ru: 'Питательный шампунь', de: 'Nährendes Shampoo' },
  'Après-Shampoing Hydratant': { tr: 'Nemlendirici saç kremi', ru: 'Увлажняющий кондиционер', de: 'Feuchtigkeitsspendende Spülung' },
  'Masque Réparateur': { tr: 'Onarıcı maske', ru: 'Восстанавливающая маска', de: 'Reparaturmaske' },
  'Sérum Elixir Argan': { tr: 'Argan elixir serum', ru: 'Сыворотка-эликсир с аргановым маслом', de: 'Argan-Elixier-Serum' },
  'Hair Spray Nourrissant': { tr: 'Besleyici saç spreyi', ru: 'Питательный спрей для волос', de: 'Nährendes Haarspray' },
  'Brosse Lissante': { tr: 'Düzleştirici fırça', ru: 'Разглаживающая щётка', de: 'Glättbürste' },
  'Colle Perruque': { tr: 'Peruk yapıştırıcısı', ru: 'Клей для парика', de: 'Perückenkleber' },
  'Bonnet Satin': { tr: 'Saten bone', ru: 'Атласная шапочка', de: 'Satinhaube' },
  'Barrettes Ornées': { tr: 'Süslü toka', ru: 'Декоративные заколки', de: 'Verzierte Haarspangen' },

  // --- loyalty: how points are earned ------------------------------------
  'Par 1 TND dépensé': { tr: 'Harcanan her 1 TND için', ru: 'За каждый потраченный 1 TND', de: 'Pro ausgegebenem 1 TND' },
  'Célébrez votre anniversaire': { tr: 'Doğum gününüzü kutlayın', ru: 'Отметьте свой день рождения', de: 'Feiern Sie Ihren Geburtstag' },
  'Récompense anniversaire': { tr: 'Doğum günü ödülü', ru: 'Подарок на день рождения', de: 'Geburtstagsprämie' },
  'Écrivez un avis produit': { tr: 'Bir ürün yorumu yazın', ru: 'Напишите отзыв о товаре', de: 'Schreiben Sie eine Produktbewertung' },
  'Suivez-nous sur Instagram': { tr: "Instagram'da bizi takip edin", ru: 'Подпишитесь на нас в Instagram', de: 'Folgen Sie uns auf Instagram' },
  'Suivez-nous sur Facebook': { tr: "Facebook'ta bizi takip edin", ru: 'Подпишитесь на нас в Facebook', de: 'Folgen Sie uns auf Facebook' },
  'Après votre premier achat': { tr: 'İlk alışverişinizden sonra', ru: 'После первой покупки', de: 'Nach Ihrem ersten Kauf' },
  'Note Moyenne': { tr: 'Ortalama puan', ru: 'Средняя оценка', de: 'Durchschnittsnote' },
  "Années d'Expérience": { tr: 'Yıllık deneyim', ru: 'Лет опыта', de: 'Jahre Erfahrung' },
  'Clientes Satisfaites': { tr: 'Memnun müşteri', ru: 'Довольных клиенток', de: 'Zufriedene Kundinnen' },
  'Lire notre blog': { tr: 'Blogumuzu okuyun', ru: 'Читать наш блог', de: 'Unseren Blog lesen' },

  // --- conditions page section titles ------------------------------------
  '1. Commande de Cheveux': { tr: '1. Saç siparişi', ru: '1. Заказ волос', de: '1. Haarbestellung' },
  '2. Services Généraux': { tr: '2. Genel hizmetler', ru: '2. Общие услуги', de: '2. Allgemeine Leistungen' },
  '3. Consultations': { tr: '3. Danışmanlık', ru: '3. Консультации', de: '3. Beratungen' },
  '4. Livraison': { tr: '4. Teslimat', ru: '4. Доставка', de: '4. Lieferung' },
  '5. Politique de Retour': { tr: '5. İade politikası', ru: '5. Политика возврата', de: '5. Rückgaberichtlinie' },
  '6. Paiement': { tr: '6. Ödeme', ru: '6. Оплата', de: '6. Zahlung' },
  '7. Dispositions Générales': { tr: '7. Genel hükümler', ru: '7. Общие положения', de: '7. Allgemeine Bestimmungen' },

  // --- online-only notice -------------------------------------------------
  'Nous n’avons aucun magasin où se rendre.': { tr: 'Ziyaret edebileceğiniz bir mağazamız yok.', ru: 'У нас нет магазина, который можно посетить.', de: 'Wir haben kein Ladengeschäft, das Sie besuchen können.' },
  'Tout se passe ici et sur WhatsApp.': { tr: 'Her şey burada ve WhatsApp üzerinden yürür.', ru: 'Всё происходит здесь и в WhatsApp.', de: 'Alles läuft hier und über WhatsApp.' },
  'Votre commande vous est envoyée.': { tr: 'Siparişiniz adresinize gönderilir.', ru: 'Ваш заказ отправляется вам.', de: 'Ihre Bestellung wird Ihnen zugeschickt.' },

  // --- wedding style descriptions ----------------------------------------
  'Des ondulations naturelles ou un lissé parfait, nos extensions cheveux lâchés ajoutent volume et longueur pour un look romantique et aérien.': { tr: 'Doğal dalgalar ya da kusursuz düzlük: açık saç kaynaklarımız romantik ve hafif bir görünüm için hacim ve uzunluk katar.', ru: 'Естественные волны или идеальная гладкость: наши пряди для распущенных волос добавляют объём и длину для романтичного, воздушного образа.', de: 'Natürliche Wellen oder perfekte Glätte: unsere Extensions für offenes Haar schenken Volumen und Länge für einen romantischen, luftigen Look.' },
  'Élégants et intemporels, nos chignons subliment votre silhouette et tiennent parfaitement en place toute la journée de cérémonie.': { tr: 'Zarif ve zamansız topuzlarımız siluetinizi güzelleştirir ve tören boyunca mükemmel şekilde yerinde kalır.', ru: 'Элегантные и вневременные, наши пучки подчёркивают силуэт и безупречно держатся весь день церемонии.', de: 'Elegant und zeitlos: Unsere Dutts betonen Ihre Silhouette und halten den ganzen Zeremonientag perfekt.' },
  'Le meilleur des deux mondes : volume en haut, fluidité en bas. Idéal pour un look de mariée à la fois sophistiqué et naturel.': { tr: 'İki dünyanın en iyisi: üstte hacim, altta akıcılık. Hem sofistike hem doğal bir gelin görünümü için ideal.', ru: 'Лучшее из двух миров: объём сверху, струящиеся пряди снизу. Идеально для образа невесты — утончённого и естественного.', de: 'Das Beste aus beidem: Volumen oben, fließend unten. Ideal für einen Brautlook, der zugleich edel und natürlich ist.' },
  'Des tresses romantiques et travaillées qui apportent une touche bohème chic à votre look de mariée. Résistantes et confortables.': { tr: 'Gelin görünümünüze bohem şık bir dokunuş katan romantik ve özenli örgüler. Dayanıklı ve konforlu.', ru: 'Романтичные, тщательно сплетённые косы, придающие образу невесты бохо-шик. Прочные и комфортные.', de: 'Romantische, kunstvoll geflochtene Zöpfe, die Ihrem Brautlook Boho-Chic verleihen. Strapazierfähig und bequem.' },

  // --- FAQ ----------------------------------------------------------------
  'Vos cheveux sont-ils vraiment 100% naturels ?': { tr: 'Saçlarınız gerçekten %100 doğal mı?', ru: 'Ваши волосы действительно на 100% натуральные?', de: 'Ist Ihr Haar wirklich 100% echt?' },
  'Quels types de cheveux proposez-vous ?': { tr: 'Hangi saç tiplerini sunuyorsunuz?', ru: 'Какие типы волос вы предлагаете?', de: 'Welche Haartypen bieten Sie an?' },
  'Quels sont vos délais de livraison ?': { tr: 'Teslimat süreniz nedir?', ru: 'Каковы сроки доставки?', de: 'Wie lange dauert die Lieferung?' },
  'Comment passer commande ?': { tr: 'Nasıl sipariş verilir?', ru: 'Как сделать заказ?', de: 'Wie bestelle ich?' },
  'Puis-je colorer ou décolorer les cheveux ?': { tr: 'Saçları boyayabilir veya rengini açabilir miyim?', ru: 'Можно ли красить или осветлять волосы?', de: 'Kann ich das Haar färben oder blondieren?' },
  'Combien de temps durent vos extensions ?': { tr: 'Saç kaynaklarınız ne kadar dayanır?', ru: 'Сколько служат ваши пряди?', de: 'Wie lange halten Ihre Extensions?' },
  'Comment choisir la bonne couleur ?': { tr: 'Doğru rengi nasıl seçerim?', ru: 'Как выбрать подходящий цвет?', de: 'Wie wähle ich die richtige Farbe?' },
  'Proposez-vous des consultations ?': { tr: 'Danışmanlık hizmeti veriyor musunuz?', ru: 'Проводите ли вы консультации?', de: 'Bieten Sie Beratungen an?' },
  'Quelle est la différence entre les longueurs disponibles ?': { tr: 'Mevcut uzunluklar arasındaki fark nedir?', ru: 'В чём разница между доступными длинами?', de: 'Worin unterscheiden sich die verfügbaren Längen?' },
  'Comment entretenir mes extensions de cheveux naturels ?': { tr: 'Doğal saç kaynaklarımın bakımını nasıl yaparım?', ru: 'Как ухаживать за натуральными прядями?', de: 'Wie pflege ich meine Echthaar-Extensions?' },
  'Oui, absolument. Tous nos cheveux sont 100% naturels et humains, soigneusement sélectionnés pour leur qualité exceptionnelle. Ils conservent leurs cuticules intactes, ce qui garantit une texture soyeuse, un éclat naturel et une durabilité optimale. Aucun mélange synthétique n’est utilisé.': { tr: 'Evet, kesinlikle. Tüm saçlarımız %100 doğal insan saçıdır ve olağanüstü kaliteleri için özenle seçilir. Kütikülleri sağlam kalır; bu da ipeksi bir doku, doğal bir parlaklık ve uzun ömür sağlar. Hiçbir sentetik karışım kullanılmaz.', ru: 'Да, безусловно. Все наши волосы — 100% натуральные человеческие, тщательно отобранные за исключительное качество. Кутикула сохраняется целой, что обеспечивает шелковистую текстуру, естественный блеск и долговечность. Никаких синтетических примесей.', de: 'Ja, absolut. Unser Haar ist zu 100% echtes Menschenhaar, sorgfältig nach außergewöhnlicher Qualität ausgewählt. Die Schuppenschicht bleibt intakt, was seidige Textur, natürlichen Glanz und lange Haltbarkeit sichert. Es wird keinerlei Synthetik beigemischt.' },
  'Nous proposons quatre types de cheveux 100% naturels : lisses, ondulés, bouclés et crépus (afro). Chaque type est disponible en plusieurs longueurs (de 12 à 24 pouces) et en plus de 16 couleurs différentes pour s’adapter parfaitement à votre style.': { tr: '%100 doğal dört saç tipi sunuyoruz: düz, dalgalı, bukleli ve kıvırcık (afro). Her tip, stilinize tam uyması için birçok uzunlukta (12-24 inç) ve 16’dan fazla renkte mevcuttur.', ru: 'Мы предлагаем четыре типа 100% натуральных волос: прямые, волнистые, кудрявые и курчавые (афро). Каждый тип доступен в нескольких длинах (от 12 до 24 дюймов) и более чем в 16 цветах, чтобы точно подойти вашему стилю.', de: 'Wir bieten vier Arten von 100% Echthaar: glatt, gewellt, lockig und kraus (Afro). Jede Art gibt es in mehreren Längen (12 bis 24 Zoll) und in über 16 Farben, passend zu Ihrem Stil.' },
  'Nos délais de livraison sont de 2 à 5 jours ouvrés en France métropolitaine. Pour les commandes internationales, comptez 5 à 10 jours ouvrés. Vous recevrez un numéro de suivi dès l’expédition de votre colis.': { tr: 'Fransa anakarasında teslimat süremiz 2-5 iş günüdür. Uluslararası siparişlerde 5-10 iş günü hesaplayın. Kargonuz gönderilir gönderilmez bir takip numarası alırsınız.', ru: 'Срок доставки по материковой Франции — 2–5 рабочих дней. Для международных заказов рассчитывайте на 5–10 рабочих дней. Номер отслеживания вы получите сразу после отправки посылки.', de: 'Unsere Lieferzeit beträgt 2 bis 5 Werktage im französischen Mutterland. Für internationale Bestellungen rechnen Sie mit 5 bis 10 Werktagen. Eine Sendungsnummer erhalten Sie, sobald Ihr Paket versandt wurde.' },
  'Sélectionnez simplement le type de cheveux, la couleur et la longueur souhaités sur notre page produit, ajoutez au panier, puis suivez les instructions de paiement. Pour les commandes de cheveux, un acompte de 50% du montant total est exigé à la commande. Le solde est à régler avant l’expédition.': { tr: 'Ürün sayfamızda istediğiniz saç tipini, rengi ve uzunluğu seçin, sepete ekleyin ve ödeme adımlarını izleyin. Saç siparişlerinde sipariş anında toplam tutarın %50’si ön ödeme olarak alınır. Kalan tutar gönderimden önce ödenir.', ru: 'Просто выберите нужный тип волос, цвет и длину на странице товара, добавьте в корзину и следуйте инструкциям по оплате. Для заказов волос при оформлении требуется предоплата 50% от суммы. Остаток оплачивается до отправки.', de: 'Wählen Sie auf unserer Produktseite Haartyp, Farbe und Länge, legen Sie den Artikel in den Warenkorb und folgen Sie den Zahlungshinweisen. Bei Haarbestellungen ist bei Auftragserteilung eine Anzahlung von 50% fällig. Der Restbetrag wird vor dem Versand beglichen.' },
  'Oui, étant donné que nos cheveux sont 100% naturels, ils peuvent être colorés, décolorés, lissés ou bouclés comme vos propres cheveux. Nous recommandons toutefois de faire appel à un professionnel pour obtenir le meilleur résultat sans endommager la fibre capillaire.': { tr: 'Evet, saçlarımız %100 doğal olduğu için kendi saçınız gibi boyanabilir, rengi açılabilir, düzleştirilebilir veya bukle yapılabilir. Yine de saç telini yıpratmadan en iyi sonucu almak için bir profesyonele başvurmanızı öneririz.', ru: 'Да: поскольку наши волосы на 100% натуральные, их можно красить, осветлять, выпрямлять и завивать, как свои собственные. Всё же советуем обратиться к профессионалу, чтобы получить лучший результат и не повредить волос.', de: 'Ja. Da unser Haar zu 100% echt ist, lässt es sich färben, blondieren, glätten oder locken wie Ihr eigenes. Wir empfehlen jedoch, eine Fachkraft hinzuzuziehen, um das beste Ergebnis ohne Schädigung der Haarfaser zu erzielen.' },
  'Avec un entretien approprié, nos extensions de cheveux naturels durent de 6 mois à 1 an, voire plus. La durée de vie dépend de la fréquence d’utilisation, des soins apportés et des produits utilisés. Les cheveux lisses ont tendance à durer plus longtemps que les textures bouclées ou crépues.': { tr: 'Doğru bakımla doğal saç kaynaklarımız 6 ay ile 1 yıl, hatta daha uzun süre dayanır. Ömrü kullanım sıklığına, yapılan bakıma ve kullanılan ürünlere bağlıdır. Düz saçlar genellikle bukleli veya kıvırcık dokulardan daha uzun dayanır.', ru: 'При правильном уходе наши натуральные пряди служат от 6 месяцев до года и дольше. Срок зависит от частоты ношения, ухода и используемых средств. Прямые волосы обычно служат дольше, чем кудрявые или курчавые.', de: 'Bei richtiger Pflege halten unsere Echthaar-Extensions 6 Monate bis 1 Jahr und länger. Die Lebensdauer hängt von der Tragehäufigkeit, der Pflege und den verwendeten Produkten ab. Glattes Haar hält in der Regel länger als lockige oder krause Texturen.' },
  'Nous proposons une palette de 16 couleurs allant du noir naturel au violet pastel en passant par le blond miel et l’auburn. Vous pouvez consulter notre nuancier interactif sur la page « Couleurs ». Nous offrons également une consultation personnalisée sur demande pour vous aider à trouver la teinte parfaite.': { tr: 'Doğal siyahtan pastel mora, bal sarısından bakır kahveye uzanan 16 renklik bir palet sunuyoruz. Etkileşimli renk kartelamızı «Renkler» sayfasında inceleyebilirsiniz. Ayrıca mükemmel tonu bulmanız için talep üzerine kişiye özel danışmanlık veriyoruz.', ru: 'Мы предлагаем палитру из 16 цветов — от натурального чёрного до пастельно-фиолетового, включая медовый блонд и тёмно-рыжий. Интерактивная палитра доступна на странице «Цвета». По запросу мы также проводим персональную консультацию, чтобы подобрать идеальный оттенок.', de: 'Wir bieten eine Palette von 16 Farben, von Naturschwarz über Honigblond und Auburn bis Pastellviolett. Unsere interaktive Farbkarte finden Sie auf der Seite „Farben“. Auf Wunsch beraten wir Sie zudem persönlich, um den perfekten Ton zu finden.' },
  'Oui, nous proposons des consultations personnalisées sur demande pour vous aider à choisir le type, la couleur et la longueur idéaux. Veuillez noter que nos consultations sont payantes et non gratuites. Contactez-nous par email ou téléphone pour prendre rendez-vous.': { tr: 'Evet, ideal tipi, rengi ve uzunluğu seçmenize yardımcı olmak için talep üzerine kişiye özel danışmanlık veriyoruz. Danışmanlıklarımızın ücretli olduğunu, ücretsiz olmadığını lütfen unutmayın. Randevu için e-posta veya telefonla bize ulaşın.', ru: 'Да, по запросу мы проводим персональные консультации, чтобы помочь выбрать идеальный тип, цвет и длину. Обратите внимание: консультации платные, не бесплатные. Для записи свяжитесь с нами по электронной почте или телефону.', de: 'Ja, auf Wunsch bieten wir persönliche Beratungen an, um Typ, Farbe und Länge ideal zu wählen. Bitte beachten Sie: Unsere Beratungen sind kostenpflichtig, nicht gratis. Für einen Termin erreichen Sie uns per E-Mail oder Telefon.' },
  'Nos cheveux sont disponibles en 7 longueurs : 12” (30cm), 14” (35cm), 16” (40cm), 18” (45cm), 20” (50cm), 22” (55cm) et 24” (60cm). Le choix dépend de l’effet souhaité : les longueurs courtes (12”–16”) offrent un look naturel et facile à entretenir, tandis que les longueurs longues (20”–24”) garantissent un rendu glamour et volumineux.': { tr: 'Saçlarımız 7 uzunlukta mevcuttur: 12” (30cm), 14” (35cm), 16” (40cm), 18” (45cm), 20” (50cm), 22” (55cm) ve 24” (60cm). Seçim istenen etkiye bağlıdır: kısa boylar (12”–16”) doğal ve bakımı kolay bir görünüm verir, uzun boylar (20”–24”) ise gösterişli ve hacimli bir sonuç sağlar.', ru: 'Наши волосы доступны в 7 длинах: 12” (30 см), 14” (35 см), 16” (40 см), 18” (45 см), 20” (50 см), 22” (55 см) и 24” (60 см). Выбор зависит от желаемого эффекта: короткие длины (12”–16”) дают естественный и простой в уходе образ, а длинные (20”–24”) — гламурный и объёмный.', de: 'Unser Haar gibt es in 7 Längen: 12” (30 cm), 14” (35 cm), 16” (40 cm), 18” (45 cm), 20” (50 cm), 22” (55 cm) und 24” (60 cm). Die Wahl hängt vom gewünschten Effekt ab: Kurze Längen (12”–16”) wirken natürlich und sind pflegeleicht, lange Längen (20”–24”) sorgen für einen glamourösen, voluminösen Look.' },
  'Pour préserver la qualité de vos extensions, nous recommandons : de les laver avec un shampooing sans sulfate 1 à 2 fois par semaine, d’appliquer un masque hydratant hebdomadaire, d’éviter les outils chauffants à température excessive, de les brosser délicatement avec une brosse en poils de sanglier, et de les attacher en tresse lâche avant de dormir.': { tr: 'Kaynaklarınızın kalitesini korumak için önerimiz: haftada 1-2 kez sülfatsız şampuanla yıkayın, haftalık nemlendirici maske uygulayın, aşırı sıcak şekillendiricilerden kaçının, domuz kılı fırçayla nazikçe tarayın ve uyumadan önce gevşek bir örgü yapın.', ru: 'Чтобы сохранить качество прядей, рекомендуем: мыть бессульфатным шампунем 1–2 раза в неделю, раз в неделю наносить увлажняющую маску, избегать слишком горячих приборов, бережно расчёсывать щёткой из натуральной щетины и заплетать свободную косу на ночь.', de: 'Um die Qualität Ihrer Extensions zu erhalten, empfehlen wir: 1- bis 2-mal wöchentlich mit sulfatfreiem Shampoo waschen, wöchentlich eine Feuchtigkeitsmaske auftragen, zu heiße Styling-Geräte meiden, behutsam mit einer Wildschweinborstenbürste bürsten und vor dem Schlafen locker flechten.' },

  // --- testimonials (the clearly French ones; the dialect-mixed notes are
  //     left as written, because rendering them in another language would
  //     put words the customer did not use in her mouth) --------------------
  'Je viens de recevoir la perruque, elle est superbe très jolie et cheveux naturel parfaite.': { tr: 'Peruğu yeni aldım, harika, çok güzel ve saçı doğal, mükemmel.', ru: 'Только что получила парик — он великолепный, очень красивый, волосы натуральные, идеально.', de: 'Ich habe die Perücke gerade erhalten — sie ist wunderschön, sehr hübsch, das Haar natürlich, perfekt.' },
  "La perruque la taille est parfait, couleur comme la photo et comme j'ai commandé, très satisfaite.": { tr: 'Peruğun bedeni mükemmel, rengi fotoğraftaki gibi ve sipariş ettiğim gibi, çok memnunum.', ru: 'Размер парика идеальный, цвет как на фото и как я заказывала, очень довольна.', de: 'Die Größe der Perücke ist perfekt, die Farbe wie auf dem Foto und wie bestellt — sehr zufrieden.' },
  'Merci pour la qualité de service et pour le professionnalisme :) perruque bien reçu et hyper satisfaite.': { tr: 'Hizmet kalitesi ve profesyonellik için teşekkürler :) peruk elime ulaştı, çok memnunum.', ru: 'Спасибо за качество сервиса и профессионализм :) парик получила, очень довольна.', de: 'Danke für die Servicequalität und die Professionalität :) Perücke gut angekommen, ich bin hochzufrieden.' },
  "Bonjour, j'ai bien reçu la commande et je suis très satisfaite. Merci beaucoup pour votre professionnalisme ainsi que pour l'excellent suivi.": { tr: 'Merhaba, siparişi eksiksiz aldım ve çok memnunum. Profesyonelliğiniz ve mükemmel takibiniz için çok teşekkürler.', ru: 'Здравствуйте, заказ получила и очень довольна. Большое спасибо за профессионализм и отличное сопровождение.', de: 'Hallo, ich habe die Bestellung erhalten und bin sehr zufrieden. Vielen Dank für Ihre Professionalität und die ausgezeichnete Betreuung.' },
  "Franchement, j'ai adoré la perruque. La qualité est incroyable, elle est douce, naturelle et très facile à coiffer. La couleur est exactement comme sur la photo et elle me va parfaitement. C'est sûr que je vais commander encore une fois sans hésiter ! Merci pour votre professionnalisme et votre gentillesse.": { tr: 'Açıkçası peruğa bayıldım. Kalitesi inanılmaz; yumuşak, doğal ve şekillendirmesi çok kolay. Rengi tam fotoğraftaki gibi ve bana mükemmel yakışıyor. Kesinlikle tereddütsüz tekrar sipariş vereceğim! Profesyonelliğiniz ve nezaketiniz için teşekkürler.', ru: 'Честно, парик мне очень понравился. Качество невероятное: мягкий, натуральный и очень легко укладывается. Цвет точно как на фото и идеально мне подходит. Обязательно закажу снова без колебаний! Спасибо за профессионализм и доброжелательность.', de: 'Ehrlich, ich habe die Perücke geliebt. Die Qualität ist unglaublich — weich, natürlich und sehr leicht zu frisieren. Die Farbe ist genau wie auf dem Foto und steht mir perfekt. Ich bestelle ganz sicher wieder, ohne zu zögern! Danke für Ihre Professionalität und Ihre Freundlichkeit.' },
  "Honnêtement, j'ai beaucoup hésité avant de faire cet achat, mais ton écoute, ta patience et tes conseils m'ont vraiment rassurée. Aujourd'hui, je viens de recevoir mon topper et je suis sincèrement bluffée par la qualité et la couleur. Le rendu est tellement naturel qu'on dirait vraiment mes propres cheveux ! Je suis vraiment très contente de mon achat. Merci infiniment.": { tr: 'Dürüst olmak gerekirse bu alışverişi yapmadan önce çok tereddüt ettim, ama beni dinlemen, sabrın ve tavsiyelerin içimi gerçekten rahatlattı. Bugün topper’ımı aldım ve kalitesi ile rengi beni içtenlikle şaşırttı. Sonuç o kadar doğal ki sanki kendi saçım! Alışverişimden gerçekten çok memnunum. Sonsuz teşekkürler.', ru: 'Честно говоря, я долго сомневалась перед покупкой, но твоё внимание, терпение и советы меня по-настоящему успокоили. Сегодня я получила свой топпер и искренне поражена качеством и цветом. Результат настолько естественный, что это как мои собственные волосы! Я очень довольна покупкой. Огромное спасибо.', de: 'Ehrlich gesagt habe ich vor diesem Kauf lange gezögert, aber dein Zuhören, deine Geduld und deine Ratschläge haben mich wirklich beruhigt. Heute habe ich meinen Topper erhalten und bin aufrichtig begeistert von Qualität und Farbe. Das Ergebnis ist so natürlich, als wäre es mein eigenes Haar! Ich bin mit meinem Kauf wirklich sehr zufrieden. Tausend Dank.' },
};
