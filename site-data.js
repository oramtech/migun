/*
  הקובץ היחיד שצריך לערוך כדי לעדכן את האתר.
  כותבים את הערך בין המירכאות, שומרים (Commit) – והאתר מתעדכן תוך דקה־שתיים.
  שדה שנשאר ריק ('') פשוט לא מוצג באתר.
*/
window.SITE = {

  // כתובות ה-Web app של Google Apps Script שכותב את הטפסים לגיליונות. כל כתובת מסתיימת ב-/exec.
  // registrationEndpoint: הכתובת שהתקבלה בפריסה מתוך גיליון ההרשמה.
  // abstractsEndpoint:    הכתובת שהתקבלה בפריסה מתוך גיליון התקצירים.
  // ההוראות לקבלת הכתובות בקובץ README. כל עוד שדה ריק, הדף שלו מציג "ייפתח בקרוב"
  // ומפנה לכתובת הדוא"ל של הכנס.
  registrationEndpoint: 'https://script.google.com/macros/s/AKfycbyTezIzBGNFneCagiFgZtL5fAQbLoBDUuvVOdKujHLredoAwWmNgd5M4eGqW5TG7cNk/exec',
  abstractsEndpoint: 'https://script.google.com/macros/s/AKfycbzz_SeOLPuG9lcthH1M00Gf7X32JaJyxZ3Q2whDIzTovXxA6VBHRjwcSNq46_Wkayw/exec',

  // תמונת הפתיח (צילום הקמפוס). כרגע היא נטענת מאתר ה-Wix הישן.
  // עדיף להוריד את הקובץ, להעלות אותו לתיקיית assets ולכתוב כאן למשל: 'assets/campus.jpg'
  heroImage: 'https://static.wixstatic.com/media/cb6918_3c99887534a34532af3d7a283e09debb~mv2.png/v1/fill/w_980,h_653,al_c,q_90,usm_0.66_1.00_0.01,enc_auto/cb6918_3c99887534a34532af3d7a283e09debb~mv2.png',

  // קובץ PDF של הקול הקורא. מעלים את הקובץ לתיקיית assets וכותבים כאן, למשל: 'assets/kol-kore.pdf'
  callPdf: '',

  // מקטע הדוברים הבכירים מוסתר כרגע. כדי להציג אותו: showSpeakers: true
  showSpeakers: false,

  // הדוברים הבכירים. name ריק מציג "השם יפורסם בהמשך".
  // photo (לא חובה): נתיב לתמונה בתיקיית assets, למשל 'assets/speaker-1.jpg'
  speakers: [
    { role: 'אישיות בכירה – תעשייה', name: '', photo: '' },
    { role: 'אישיות בכירה – אקדמיה', name: '', photo: '' },
    { role: 'אישיות בכירה – צבא', name: '', photo: '' }
  ],

  // רשימת המציגים. כל מציג בשורה משלו, לפי הדוגמאות.
  // sector (לא חובה): 'אקדמיה', 'תעשייה' או 'מערכת הביטחון'.
  // כל עוד הרשימה ריקה, המקטע "מציגים" לא מופיע באתר.
  presenters: [
    // { name: 'שם המציג/ה', affiliation: 'מוסד או חברה', title: 'כותרת ההרצאה', sector: 'אקדמיה' },
    // { name: 'שם המציג/ה', affiliation: 'מוסד או חברה', title: 'כותרת ההרצאה', sector: 'תעשייה' },
  ],

  // מה שמחפשים במפה וב-Waze. אם הסיכה לא נופלת על הבניין, משנים את הטקסט כאן.
  mapQuery: 'Dan Kahn Mechanical Engineering Building, Technion, Haifa',

  // הסדרי כניסה וחניה למשתתפים ברכב פרטי, למשל:
  // 'אישור כניסה חד־פעמי יישלח לנרשמים בדוא"ל. החניה בחניון הפקולטה.'
  parkingNote: '',

  // יצירת קשר. הדוא"ל והטלפון מוצגים במקטע "השארו בקשר" ובדפי הטפסים.
  contactEmail: 'Migun2027@technion.ac.il',
  contactPhone: '',

  // טופס יצירת הקשר שבעמוד הבית:
  // אם ממלאים כאן כתובת של שירות טפסים (למשל Formspree), ההודעות נשלחות ישירות מהאתר.
  // אם משאירים ריק, הטופס פותח לגולש הודעת דוא"ל מוכנה אל contactEmail.
  contactFormEndpoint: ''

};
