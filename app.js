const translations = {
  ar: {
    navTools:"الأدوات",navAbout:"عن المنصة",navContact:"تواصل معنا",start:"ابدأ الآن",
    eyebrow:"استوديو إبداعي مدعوم بالذكاء الاصطناعي",heroTitle:"حوّل أفكارك إلى<br><em>إبداع لا حدود له</em>",
    heroText:"أنشئ تصاميمك، ابتكر شعاراتك، وجهّز محتواك الإعلاني من مكان واحد.",explore:"اكتشف الأدوات",freeNote:"نسخة تجريبية مجانية — قيد التطوير",
    toolsEyebrow:"مساحة عملك",toolsTitle:"ماذا تريد أن تبدع اليوم؟",toolsText:"اختر الأداة المناسبة وابدأ رحلتك الإبداعية.",
    coming:"قريباً",available:"تجريبي",imageTitle:"مولّد الصور بالذكاء الاصطناعي",imageDesc:"حوّل وصفك النصي إلى أفكار وصور إبداعية.",
    logoTitle:"مصمم الشعارات",logoDesc:"اكتب اسم مشروعك واختر الألوان وشاهد معاينة أولية.",
    postTitle:"تصميم المنشورات",postDesc:"أفكار لتصاميم السوشيال ميديا والإعلانات.",editTitle:"تحرير الصور",editDesc:"مساحة مستقبلية لتحسين الصور وتعديلها.",
    tryTool:"استكشف الأداة ←",demoEyebrow:"جرّب الآن",demoTitle:"اصنع فكرة شعارك الأولى",
    demoText:"هذه معاينة محلية بسيطة تساعدك على تجربة الاسم والألوان. ليست مولّداً بالذكاء الاصطناعي بعد.",
    brandLabel:"اسم العلامة التجارية",colorLabel:"لون الشعار",downloadPreview:"تنزيل المعاينة SVG",
    aboutTitle:"إبداعك يبدأ من هنا.",aboutText:"نبني أدوات بسيطة تساعد أصحاب المشاريع والمبدعين على تحويل أفكارهم إلى تصاميم.",
    contactUs:"راسلنا",footer:"صُنع للإبداع • النسخة الأولية"
  },
  en: {
    navTools:"Tools",navAbout:"About",navContact:"Contact",start:"Get started",
    eyebrow:"AI-powered creative studio",heroTitle:"Turn your ideas into<br><em>limitless creativity</em>",
    heroText:"Create designs, build logos, and prepare marketing content in one place.",explore:"Explore tools",freeNote:"Free preview — in development",
    toolsEyebrow:"Your workspace",toolsTitle:"What will you create today?",toolsText:"Choose a tool and start your creative journey.",
    coming:"Coming soon",available:"Preview",imageTitle:"AI Image Generator",imageDesc:"Turn text prompts into creative image concepts.",
    logoTitle:"Logo Creator",logoDesc:"Enter your brand name, choose colors, and preview a simple logo.",
    postTitle:"Social Post Designer",postDesc:"Ideas for social media and advertising designs.",editTitle:"Photo Editor",editDesc:"A future space for image enhancement and editing.",
    tryTool:"Explore tool →",demoEyebrow:"Try it now",demoTitle:"Create your first logo idea",
    demoText:"This simple local preview lets you test a name and colors. It is not an AI generator yet.",
    brandLabel:"Brand name",colorLabel:"Logo color",downloadPreview:"Download SVG preview",
    aboutTitle:"Your creativity starts here.",aboutText:"We build simple tools to help businesses and creators turn ideas into designs.",
    contactUs:"Contact us",footer:"Made for creativity • Early preview"
  }
};

let lang = "ar";
let chosenColor = "#d8b36a";

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

function showToast(message) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = message;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2400);
}

function setLanguage(next) {
  lang = next;
  document.documentElement.lang = next;
  document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
  document.body.dir = next === "ar" ? "rtl" : "ltr";

  const toggle = $("#langToggle");
  if (toggle) toggle.textContent = next === "ar" ? "English" : "العربية";

  $$("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (translations[next][key]) {
      el.innerHTML = translations[next][key];
    }
  });

  const brand = $("#brandName");
  if (brand) {
    brand.placeholder = next === "ar"
      ? "مثال: شاهين للتصميم"
      : "e.g. Shahin Design";
  }

  updatePreview();
}

function updatePreview() {
  const brand = $("#brandName");
  const previewName = $("#previewName");
  const symbol = $(".preview-symbol");

  if (!brand || !previewName || !symbol) return;

  const name = brand.value.trim() ||
    (lang === "ar" ? "اسم علامتك" : "Your Brand");

  previewName.textContent = name;
  previewName.style.color = chosenColor;
  symbol.style.color = chosenColor;
}

const langToggle = $("#langToggle");
if (langToggle) {
  langToggle.addEventListener("click", () => {
    setLanguage(lang === "ar" ? "en" : "ar");
  });
}

const brandInput = $("#brandName");
if (brandInput) {
  brandInput.addEventListener("input", updatePreview);
}

$$(".swatch").forEach(btn => {
  btn.addEventListener("click", () => {
    $$(".swatch").forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    chosenColor = btn.dataset.color;
    updatePreview();
  });
});

const downloadButton = $("#downloadLogo");

if (downloadButton) {
  downloadButton.addEventListener("click", () => {
    const brand = $("#brandName");

    const name = (brand?.value.trim() ||
      (lang === "ar" ? "اسم علامتك" : "Your Brand"))
      .replace(/[<>&"]/g, "");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600">
      <rect width="900" height="600" rx="32" fill="#172438"/>
      <circle cx="450" cy="220" r="100" fill="none" stroke="${chosenColor}" stroke-width="3"/>
      <text x="450" y="255" text-anchor="middle" font-size="110" fill="${chosenColor}">✦</text>
      <text x="450" y="390" text-anchor="middle" font-family="Arial,sans-serif" font-size="48" font-weight="bold" fill="#ffffff">${name}</text>
      <text x="450" y="440" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" letter-spacing="7" fill="${chosenColor}">BILAL HOME 3</text>
    </svg>`;

    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "bilal-home-logo-preview.svg";
    a.click();

    URL.revokeObjectURL(url);
  });
}

// أزرار الأدوات
$$("[data-tool]").forEach(btn => {
  btn.addEventListener("click", () => {
    const tool = btn.dataset.tool;

    if (tool === "image") {
      window.location.href = "image-generator.html";
      return;
    }

    const messages = {
      logo: lang === "ar"
        ? "استخدم معاينة الشعار في الأسفل لتجربة فكرتك."
        : "Use the logo preview section below to try your idea.",

      posts: lang === "ar"
        ? "أداة المنشورات قيد التخطيط."
        : "The social post designer is planned.",

      edit: lang === "ar"
        ? "أداة تحرير الصور قيد التخطيط."
        : "The photo editor is planned."
    };

    showToast(messages[tool] || "Coming soon");
  });
});

// السنة الحالية
const yearElement = $("#year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

updatePreview();
