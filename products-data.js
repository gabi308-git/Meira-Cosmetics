// The clinic's product list (taken from the shelf photos). No prices are shown on the site.
// featured: true  -> also shown on the home page ("המומלצים שלי"), 2 per supplier.
// tag: optional label shown on the card (from the shelf display signs).
window.MEIRA_BRANDS = {
  noon:     'NOON Aesthetics',
  biofor:   'ביופור · BIOFOR',
  '2080':   '2080',
  zingboim: 'חוה זינגבוים'
};

window.MEIRA_PRODUCTS = [
  // ---------- NOON Aesthetics ----------
  { brand: 'noon', name: 'Antioxidant Complex', code: '15 mL', desc: 'סרום נוגדי חמצון, בתוספת DermShield™.', needs: ['אנטי־אייג׳ינג'], img: 'noon-antioxidant-complex.webp' },
  { brand: 'noon', name: 'AcNo Complex', code: '15 mL', desc: 'סרום לעור שמן ונוטה לאקנה, בתוספת DermShield™.', needs: ['עור שמן ואקנה'], img: 'noon-acno-complex.webp' },
  { brand: 'noon', name: 'HydroCalming + Vit. Complex', code: '15 mL', desc: 'סרום מרגיע ומעניק לחות, עם ויטמינים.', needs: ['הרגעה ורגישות', 'לחות'], img: 'noon-hydrocalming.webp' },
  { brand: 'noon', name: 'NAM-Brightening Complex', code: '15 mL', desc: 'סרום הבהרה על בסיס ניאצינאמיד.', needs: ['הבהרה ואחידות'], img: 'noon-nam-brightening.webp' },
  { brand: 'noon', name: 'TXA-Brightening Complex', code: '15 mL', desc: 'סרום הבהרה על בסיס חומצה טרנקסמית.', needs: ['הבהרה ואחידות'], img: 'noon-txa-brightening.webp' },
  { brand: 'noon', name: 'Brush & Go SPF 50', code: '2 × 5 mL', desc: 'הגנה מהשמש SPF 50 לכל סוגי העור, במברשת לשימוש חוזר במהלך היום.', needs: ['הגנה מהשמש'], img: 'noon-brush-go.webp' },
  { brand: 'noon', name: 'Lacto-S Oil Control', code: '50 mL', desc: 'לאיזון עור שמן, בתוספת DermShield™.', needs: ['עור שמן ואקנה', 'פילינג וחידוש'], img: 'noon-lacto-s.webp' },
  { brand: 'noon', name: 'Retinol Charisma 0.3%', code: '40 mL', desc: 'רטינול 0.3% לחידוש העור, בתוספת DermShield™.', needs: ['אנטי־אייג׳ינג'], img: 'noon-retinol-charisma-03.jpg' },
  { brand: 'noon', name: 'Azelaic-Br 13', code: '50 mL', desc: 'תכשיר עם חומצה אזלאית להבהרה ולאיזון.', needs: ['הבהרה ואחידות', 'עור שמן ואקנה'], img: 'noon-azelaic-br.webp' },
  { brand: 'noon', name: 'In-Depth Filler Cream', code: '50 mL', desc: 'קרם למילוי ולטיפוח עור בוגר.', needs: ['אנטי־אייג׳ינג', 'לחות'], img: 'noon-filler-cream.webp' },
  { brand: 'noon', name: 'MicroSoft Cleanser', code: '120 mL', desc: 'תכשיר ניקוי עדין לכל סוגי העור, בתוספת DermShield™.', needs: ['ניקוי'], img: 'noon-microsoft-cleanser.webp' },
  { brand: 'noon', name: 'AcNo Solution', code: '30 gr', desc: 'תערובת מרוכזת לעור בעייתי ומגורה: ניאצינאמיד, חומצה סליצילית, אוליגופפטיד־10 ותמציות צמחים.', needs: ['עור שמן ואקנה', 'הרגעה ורגישות'], img: 'noon-acno-solution.webp', tag: 'DermShield™ בפטנט' },
  { brand: 'noon', name: 'LactoCeramide-15', code: '50 gr', desc: 'טיפול אינטנסיבי לחידוש ולשיקום שכבת ההגנה של העור: חומצה לקטית 15% וסרמידים.', needs: ['אנטי־אייג׳ינג', 'פילינג וחידוש'], img: 'noon-lactoceramide.png', tag: 'DermShield™ בפטנט' },
  { brand: 'noon', name: 'In-Depth Filler Serum', code: '30 mL', desc: 'סרום להפחתת עומק הקמטים.', needs: ['אנטי־אייג׳ינג'], img: 'noon-filler-serum.webp', tag: 'רב מכר', featured: true },
  { brand: 'noon', name: 'DeFlame', code: '50 mL', desc: 'תכשיר להגנה על העור ולהרגעתו, בתוספת DermShield™.', needs: ['הרגעה ורגישות'], img: 'noon-deflame.webp', tag: 'המועדף שלנו' },
  { brand: 'noon', name: 'Pre-Procedure Program', code: 'ערכה', desc: 'ערכה להכנת העור לפני טיפול: C-Foaming Cleanser,‏ Retinol Charisma 0.3%,‏ Lacto 10,‏ Optimal Moisturizing Guardian,‏ Vitamin C Serum ו־TXA-Brightening Complex.', needs: ['ערכות'], img: 'noon-pre-procedure.webp', featured: true },

  // ---------- BIOFOR ----------
  { brand: 'biofor', name: 'Lacto Feel', code: 'E4', desc: 'קרם חומצה לקטית לחידוש העור ולמרקם חלק יותר.', needs: ['אנטי־אייג׳ינג', 'פילינג וחידוש'], img: 'biofor-lacto-feel.jpg' },
  { brand: 'biofor', name: 'Double Peel Cream', code: '', desc: 'קרם להבהרת העור ולחידושו.', needs: ['הבהרה ואחידות', 'אנטי־אייג׳ינג'], img: 'biofor-double-peel.jpg' },
  { brand: 'biofor', name: 'A-R Control', code: 'E5', desc: 'לחידוש העור ולאיזון הפרשת השומן.', needs: ['עור שמן ואקנה', 'פילינג וחידוש'], img: 'biofor-ar-control.jpg' },
  { brand: 'biofor', name: 'Skin Tone', code: 'P6', desc: 'קרם הבהרה לגוון עור אחיד.', needs: ['הבהרה ואחידות'], img: 'biofor-skin-tone.jpg' },
  { brand: 'biofor', name: 'Skin Brush', code: 'R0.5', desc: 'פילינג קריסטלים מחליק.', needs: ['פילינג וחידוש'], img: 'biofor-skin-brush.jpg' },
  { brand: 'biofor', name: 'Renew', code: '', desc: 'טיפול פנים לחידוש העור.', needs: ['אנטי־אייג׳ינג'], img: 'biofor-renew.jpg' },
  { brand: 'biofor', name: 'Glow', code: '', desc: 'קרם לחות שנותן זוהר מיידי.', needs: ['לחות'], img: 'biofor-glow.jpg' },
  { brand: 'biofor', name: 'Active Light', code: 'R12', desc: 'טיפול פפטידים לחידוש העור.', needs: ['אנטי־אייג׳ינג'], img: 'biofor-active-light.jpg', featured: true },
  { brand: 'biofor', name: 'Sun Brush', code: '', desc: 'קרם הגנה מינרלי SPF 30.', needs: ['הגנה מהשמש'], img: 'biofor-sun-brush.jpg' },
  { brand: 'biofor', name: 'Light Cream', code: 'P7', desc: 'קרם לחות קליל.', needs: ['לחות'], img: 'biofor-light-cream.jpg' },
  { brand: 'biofor', name: 'Firming', code: 'R16', desc: 'קרם עיניים למיצוק.', needs: ['אזור העיניים', 'אנטי־אייג׳ינג'], img: 'biofor-firming.jpg', featured: true },
  { brand: 'biofor', name: 'Soapless Soap', code: 'A0', desc: 'תכשיר ניקוי ללא סבון, עם AHA ו־BHA.', needs: ['ניקוי', 'פילינג וחידוש'], img: 'biofor-soapless-soap.jpg' },
  { brand: 'biofor', name: 'Pearl Sun Protection', code: 'SPF 30', desc: 'קרם הגנה SPF 30 נגד קרינת UVA ו־UVB.', needs: ['הגנה מהשמש'], img: 'biofor-pearl-sun.jpg' },

  // ---------- 2080 ----------
  { brand: '2080', name: 'Sunsitive', code: '50 mL', desc: 'הגנה מהשמש SPF 50 נגד UVA,‏ UVB וקרינת IR.', needs: ['הגנה מהשמש', 'הרגעה ורגישות'], img: '2080-sunsitive.webp' },
  { brand: '2080', name: 'Sunsitive Stay Spray', code: '100 mL', desc: 'תרסיס הגנה SPF 50 נגד UVA ו־UVB.', needs: ['הגנה מהשמש'], img: '2080-stay-spray.webp' },
  { brand: '2080', name: 'Polisher', code: '30 mL', desc: 'להבהרה, לחידוש ולאחידות העור.', needs: ['הבהרה ואחידות', 'פילינג וחידוש'], img: '2080-polisher.webp', featured: true },
  { brand: '2080', name: 'Purifier', code: '200 mL', desc: 'לניקוי רעלים, לפילינג ולהרגעה.', needs: ['ניקוי', 'פילינג וחידוש', 'הרגעה ורגישות'], img: '2080-purifier.webp', featured: true },

  // ---------- Hava Zingboim ----------
  { brand: 'zingboim', name: 'Clarifying Mask', code: '', desc: 'מסכה מבהירה לעור שמן.', needs: ['עור שמן ואקנה'], img: 'zingboim-clarifying-mask.png', featured: true }
];
