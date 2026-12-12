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

const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => toast.classList.remove("show"), 2400);
}

function setLanguage(next) {
  lang = next;

  document.documentElement.lang = next;
  document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
  document.body.dir = next === "ar" ? "rtl" : "ltr";

  const toggle = $("#langToggle");

  if (toggle) {
    toggle.textContent = next === "ar" ? "English" : "العربية";
  }

  $$("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;

    if (translations[next][key]) {
      element.innerHTML = translations[next][key];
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

$$(".swatch").forEach(button => {
  button.addEventListener("click", () => {
    $$(".swatch").forEach(item => item.classList.remove("active"));

    button.classList.add("active");
    chosenColor = button.dataset.color;

    updatePreview();
  });
});

// تنزيل معاينة الشعار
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
    const link = document.createElement("a");

    link.href = url;
    link.download = "bilal-home-logo-preview.svg";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

// أزرار الأدوات
$$("[data-tool]").forEach(button => {
  button.addEventListener("click", () => {
    const tool = button.dataset.tool;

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

// ======================================
// Supabase - تسجيل الدخول وإنشاء الحساب
// ======================================

const SUPABASE_URL =
  "https://vjuyabxqcboqfrwduywd.supabase.co";

// استبدل النص التالي بمفتاح Publishable من Supabase
const SUPABASE_PUBLISHABLE_KEY =
  sb_publishable_8oySvCYx0X5V8wd3u9VU3g_RXGKNJdT

function initializeBilalAuth() {
  // التأكد من تحميل مكتبة Supabase
  if (!window.supabase || !window.supabase.createClient) {
    console.error("Supabase library was not loaded.");
    return;
  }

  // التأكد من وضع المفتاح الصحيح
  if (
    !SUPABASE_PUBLISHABLE_KEY ||
    SUPABASE_PUBLISHABLE_KEY === "ضع_مفتاح_النشر_هنا"
  ) {
    console.error("Please add your Supabase Publishable key.");
    return;
  }

  const authClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  // منع إنشاء الواجهة مرتين
  if (document.getElementById("bh-auth")) return;

  const authSection = document.createElement("section");

  authSection.id = "bh-auth";

  authSection.style.cssText = `
    max-width: 500px;
    margin: 40px auto;
    padding: 25px;
    background: #172438;
    color: white;
    border-radius: 16px;
    text-align: center;
    direction: rtl;
    box-sizing: border-box;
  `;

  authSection.innerHTML = `
    <h2>حساب Bilal Home 3</h2>
    <p>أنشئ حسابك أو سجّل الدخول للمنصة</p>

    <input
      id="bh-email"
      type="email"
      autocomplete="email"
      placeholder="البريد الإلكتروني"
      style="width:100%;padding:13px;margin:8px 0;box-sizing:border-box;border-radius:8px;"
    >

    <input
      id="bh-password"
      type="password"
      autocomplete="current-password"
      placeholder="كلمة المرور"
      style="width:100%;padding:13px;margin:8px 0;box-sizing:border-box;border-radius:8px;"
    >

    <button id="bh-signup" type="button">إنشاء حساب</button>
    <button id="bh-login" type="button">تسجيل الدخول</button>
    <button id="bh-logout" type="button" hidden>تسجيل الخروج</button>

    <p id="bh-auth-message" style="overflow-wrap:anywhere;"></p>
  `;

  const mainElement = document.querySelector("main");

  if (mainElement) {
    mainElement.prepend(authSection);
  } else {
    document.body.prepend(authSection);
  }

  const emailInput = document.getElementById("bh-email");
  const passwordInput = document.getElementById("bh-password");
  const signupButton = document.getElementById("bh-signup");
  const loginButton = document.getElementById("bh-login");
  const logoutButton = document.getElementById("bh-logout");
  const messageElement = document.getElementById("bh-auth-message");

  function showAuthMessage(message) {
    messageElement.textContent = message;
  }

  // إنشاء حساب جديد
  signupButton.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !emailInput.validity.valid) {
      showAuthMessage("أدخل بريداً إلكترونياً صحيحاً.");
      return;
    }

    if (password.length < 6) {
      showAuthMessage("يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.");
      return;
    }

    signupButton.disabled = true;
    showAuthMessage("جارٍ إنشاء الحساب...");

    try {
      const { data, error } = await authClient.auth.signUp({
        email,
        password
      });

      if (error) throw error;

      if (data.session) {
        showAuthMessage("تم إنشاء الحساب وتسجيل الدخول بنجاح.");
      } else {
        showAuthMessage(
          "تم إرسال طلب إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيده إذا كان التأكيد مفعّلاً."
        );
      }
    } catch (error) {
      showAuthMessage("تعذر إنشاء الحساب: " + error.message);
    } finally {
      signupButton.disabled = false;
    }
  });

  // تسجيل الدخول
  loginButton.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      showAuthMessage("أدخل البريد الإلكتروني وكلمة المرور.");
      return;
    }

    loginButton.disabled = true;
    showAuthMessage("جارٍ تسجيل الدخول...");

    try {
      const { error } = await authClient.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      showAuthMessage("تم تسجيل الدخول بنجاح.");
    } catch (error) {
      showAuthMessage("تعذر تسجيل الدخول: " + error.message);
    } finally {
      loginButton.disabled = false;
    }
  });

  // تسجيل الخروج
  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;

    try {
      const { error } = await authClient.auth.signOut();

      if (error) throw error;

      showAuthMessage("تم تسجيل الخروج.");
    } catch (error) {
      showAuthMessage("تعذر تسجيل الخروج: " + error.message);
    } finally {
      logoutButton.disabled = false;
    }
  });

  // متابعة حالة الحساب
  authClient.auth.onAuthStateChange((event, session) => {
    const loggedIn = Boolean(session);

    signupButton.hidden = loggedIn;
    loginButton.hidden = loggedIn;
    logoutButton.hidden = !loggedIn;

    if (session?.user) {
      showAuthMessage(
        "مرحباً بك. الحساب المسجل: " + session.user.email
      );
    } else if (event === "SIGNED_OUT") {
      showAuthMessage("تم تسجيل الخروج.");
    }
  });

  // فحص الجلسة الحالية عند فتح الموقع
  authClient.auth.getSession().then(({ data, error }) => {
    if (error) {
      showAuthMessage("تعذر التحقق من جلسة الدخول.");
      return;
    }

    if (data.session?.user) {
      showAuthMessage(
        "مرحباً بعودتك: " + data.session.user.email
      );
    }
  });
}

// تشغيل واجهة الحساب بعد تحميل الصفحة
if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeBilalAuth
  );
} else {
  initializeBilalAuth();
}

// ======================================
// نهاية كود Bilal Home 3
// ======================================
