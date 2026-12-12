
// ==========================================
// BILAL HOME 3 - Main Application
// ==========================================

const SUPABASE_URL = "https://vjuyabxqcboqfrwduywd.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_8oySvCYx0X5V8wd3u9VU3g_RXGKNJdT";

const AI_FUNCTION_URL =
  "https://vjuyabxqcboqfrwduywd.supabase.co/functions/v1/clever-api";

// إعدادات عامة
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

let supabaseClient = null;
let currentSession = null;
let currentChatId = null;
let chats = [];
let isSending = false;
let currentLanguage = "ar";

// ==========================================
// رسائل التنبيه
// ==========================================

function showToast(message) {
  const toast = $("#toast");

  if (!toast) {
    alert(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// ==========================================
// اللغة
// ==========================================

function setLanguage(language) {
  currentLanguage = language;

  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.body.dir = language === "ar" ? "rtl" : "ltr";

  const button = $("#languageToggle");

  if (button) {
    button.textContent = language === "ar" ? "English" : "العربية";
  }

  showToast(
    language === "ar"
      ? "تم تغيير اللغة"
      : "Language changed"
  );
}

const languageButton = $("#languageToggle");

if (languageButton) {
  languageButton.addEventListener("click", () => {
    setLanguage(currentLanguage === "ar" ? "en" : "ar");
  });
}

// ==========================================
// إنشاء Supabase
// ==========================================

function initializeSupabase() {
  if (!window.supabase || !window.supabase.createClient) {
    showToast("تعذر تحميل نظام الحسابات.");
    console.error("Supabase library is missing.");
    return false;
  }

  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  return true;
}

// ==========================================
// نافذة تسجيل الدخول
// ==========================================

function createAuthModal() {
  if ($("#bhAuthModal")) return;

  const modal = document.createElement("div");

  modal.id = "bhAuthModal";

  modal.style.cssText = `
    position:fixed;
    inset:0;
    z-index:9999;
    display:none;
    align-items:center;
    justify-content:center;
    padding:18px;
    background:rgba(0,0,0,.75);
    direction:rtl;
  `;

  modal.innerHTML = `
    <div style="
      width:100%;
      max-width:420px;
      padding:25px;
      border-radius:18px;
      background:#162338;
      color:#fff;
      box-sizing:border-box;
      position:relative;
    ">
      <button id="bhCloseAuth" type="button"
        style="
          position:absolute;
          left:15px;
          top:12px;
          background:transparent;
          color:white;
          border:0;
          font-size:25px;
          cursor:pointer;
        ">×</button>

      <h2 style="margin-top:10px;">حساب Bilal Home 3</h2>

      <p style="color:#bdc8d8;">
        سجّل الدخول أو أنشئ حساباً جديداً.
      </p>

      <input id="bhEmail" type="email"
        autocomplete="email"
        placeholder="البريد الإلكتروني"
        style="
          width:100%;
          padding:13px;
          margin:8px 0;
          border-radius:9px;
          box-sizing:border-box;
        ">

      <input id="bhPassword" type="password"
        autocomplete="current-password"
        placeholder="كلمة المرور"
        style="
          width:100%;
          padding:13px;
          margin:8px 0;
          border-radius:9px;
          box-sizing:border-box;
        ">

      <button id="bhLogin" type="button"
        style="
          width:100%;
          padding:13px;
          margin-top:12px;
          border:0;
          border-radius:9px;
          background:#d8b36a;
          color:#101827;
          font-weight:bold;
          cursor:pointer;
        ">تسجيل الدخول</button>

      <button id="bhSignup" type="button"
        style="
          width:100%;
          padding:13px;
          margin-top:9px;
          border:1px solid #d8b36a;
          border-radius:9px;
          background:transparent;
          color:white;
          cursor:pointer;
        ">إنشاء حساب جديد</button>

      <button id="bhLogout" type="button"
        style="
          width:100%;
          padding:13px;
          margin-top:9px;
          border:1px solid #bd5555;
          border-radius:9px;
          background:transparent;
          color:white;
          cursor:pointer;
          display:none;
        ">تسجيل الخروج</button>

      <p id="bhAuthMessage"
        style="font-size:13px;line-height:1.7;"></p>
    </div>
  `;

  document.body.appendChild(modal);

  $("#bhCloseAuth").addEventListener("click", closeAuthModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeAuthModal();
    }
  });

  $("#bhLogin").addEventListener("click", loginUser);
  $("#bhSignup").addEventListener("click", signupUser);
  $("#bhLogout").addEventListener("click", logoutUser);
}

function openAuthModal() {
  createAuthModal();

  const modal = $("#bhAuthModal");

  if (modal) {
    modal.style.display = "flex";
  }

  updateAuthInterface();
}

function closeAuthModal() {
  const modal = $("#bhAuthModal");

  if (modal) {
    modal.style.display = "none";
  }
}

function authMessage(message) {
  const element = $("#bhAuthMessage");

  if (element) {
    element.textContent = message;
  }
}

function updateAuthInterface() {
  const loggedIn = Boolean(currentSession?.user);

  const login = $("#bhLogin");
  const signup = $("#bhSignup");
  const logout = $("#bhLogout");

  if (!login || !signup || !logout) return;

  login.style.display = loggedIn ? "none" : "block";
  signup.style.display = loggedIn ? "none" : "block";
  logout.style.display = loggedIn ? "block" : "none";

  if (loggedIn) {
    authMessage("تم تسجيل الدخول: " + currentSession.user.email);
  } else {
    authMessage("أدخل بياناتك للمتابعة.");
  }
}

// ==========================================
// إنشاء حساب
// ==========================================

async function signupUser() {
  if (!supabaseClient) return;

  const email = $("#bhEmail")?.value.trim();
  const password = $("#bhPassword")?.value;

  if (!email || !password) {
    authMessage("أدخل البريد الإلكتروني وكلمة المرور.");
    return;
  }

  if (password.length < 6) {
    authMessage("كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
    return;
  }

  const button = $("#bhSignup");
  button.disabled = true;

  authMessage("جارٍ إنشاء الحساب...");

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password
    });

    if (error) throw error;

    if (data.session) {
      currentSession = data.session;
      authMessage("تم إنشاء الحساب بنجاح.");
      updateAuthInterface();
    } else {
      authMessage(
        "تم إرسال طلب إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيد الحساب."
      );
    }

  } catch (error) {
    authMessage("تعذر إنشاء الحساب: " + error.message);

  } finally {
    button.disabled = false;
  }
}

// ==========================================
// تسجيل الدخول
// ==========================================

async function loginUser() {
  if (!supabaseClient) return;

  const email = $("#bhEmail")?.value.trim();
  const password = $("#bhPassword")?.value;

  if (!email || !password) {
    authMessage("أدخل البريد الإلكتروني وكلمة المرور.");
    return;
  }

  const button = $("#bhLogin");
  button.disabled = true;

  authMessage("جارٍ تسجيل الدخول...");

  try {
    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    if (error) throw error;

    currentSession = data.session;

    updateAuthInterface();
    showToast("تم تسجيل الدخول بنجاح.");

    setTimeout(closeAuthModal, 800);

  } catch (error) {
    authMessage("تعذر تسجيل الدخول: " + error.message);

  } finally {
    button.disabled = false;
  }
}

// ==========================================
// تسجيل الخروج
// ==========================================

async function logoutUser() {
  if (!supabaseClient) return;

  const button = $("#bhLogout");
  button.disabled = true;

  try {
    const { error } = await supabaseClient.auth.signOut();

    if (error) throw error;

    currentSession = null;

    updateAuthInterface();
    showToast("تم تسجيل الخروج.");

    closeAuthModal();

  } catch (error) {
    authMessage("تعذر تسجيل الخروج: " + error.message);

  } finally {
    button.disabled = false;
  }
}

// ==========================================
// متابعة حالة الحساب
// ==========================================

async function checkUserSession() {
  if (!supabaseClient) return;

  const { data, error } = await supabaseClient.auth.getSession();

  if (!error) {
    currentSession = data.session;
  }

  updateAuthInterface();

  supabaseClient.auth.onAuthStateChange((event, session) => {
    currentSession = session;
    updateAuthInterface();
  });
}

// ==========================================
// المحادثات والتخزين المحلي
// ==========================================

function loadChats() {
  try {
    chats = JSON.parse(
      localStorage.getItem("bilal_home_3_chats") || "[]"
    );

    if (!Array.isArray(chats)) {
      chats = [];
    }

  } catch {
    chats = [];
  }

  renderChatList();
}

function saveChats() {
  try {
    localStorage.setItem(
      "bilal_home_3_chats",
      JSON.stringify(chats)
    );
  } catch (error) {
    console.error("Could not save chats:", error);
  }
}

function createNewChat() {
  currentChatId = Date.now().toString();

  chats.unshift({
    id: currentChatId,
    title: "محادثة جديدة",
    messages: [],
    createdAt: new Date().toISOString()
  });

  saveChats();
  renderChatList();
  renderMessages();

  const welcome = $("#welcomeScreen");
  const messages = $("#messages");

  if (welcome) welcome.style.display = "";
  if (messages) messages.innerHTML = "";

  const input = $("#promptInput");
  if (input) input.focus();
}

function getCurrentChat() {
  return chats.find(chat => chat.id === currentChatId);
}

function ensureCurrentChat() {
  let chat = getCurrentChat();

  if (!chat) {
    createNewChat();
    chat = getCurrentChat();
  }

  return chat;
}

function saveMessage(role, content) {
  const chat = ensureCurrentChat();

  chat.messages.push({
    role,
    content,
    time: new Date().toISOString()
  });

  if (chat.messages.length === 1 && role === "user") {
    chat.title = content.slice(0, 35);
  }

  saveChats();
  renderChatList();
}

function openChat(chatId) {
  currentChatId = chatId;

  renderMessages();
  renderChatList();

  const welcome = $("#welcomeScreen");
  const messages = $("#messages");
  const chat = getCurrentChat();

  if (welcome) {
    welcome.style.display =
      chat?.messages?.length ? "none" : "";
  }

  if (messages) {
    messages.style.display =
      chat?.messages?.length ? "block" : "";
  }
}

function renderChatList() {
  const list = $("#chatList");

  if (!list) return;

  list.innerHTML = "";

  chats.forEach(chat => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "chat-history-item";
    button.textContent = chat.title || "محادثة جديدة";

    if (chat.id === currentChatId) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      openChat(chat.id);
    });

    list.appendChild(button);
  });
}

// ==========================================
// عرض الرسائل
// ==========================================

function renderMessages() {
  const container = $("#messages");

  if (!container) return;

  container.innerHTML = "";

  const chat = getCurrentChat();

  if (!chat) return;

  chat.messages.forEach(message => {
    addMessageToScreen(message.role, message.content);
  });
}

function addMessageToScreen(role, content) {
  const container = $("#messages");

  if (!container) return;

  const message = document.createElement("div");

  message.className =
    role === "user" ? "message user-message" : "message assistant-message";

  const text = document.createElement("div");
  text.className = "message-content";
  text.textContent = content;

  message.appendChild(text);

  if (role === "assistant") {
    const copyButton = document.createElement("button");

    copyButton.type = "button";
    copyButton.className = "copy-message";
    copyButton.textContent = "نسخ الرد";

    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(content);
        showToast("تم نسخ الرد.");
      } catch {
        showToast("تعذر نسخ الرد.");
      }
    });

    message.appendChild(copyButton);
  }

  container.appendChild(message);

  container.scrollTop = container.scrollHeight;
}

// ==========================================
// مؤشر انتظار الرد
// ==========================================

function showTyping() {
  const container = $("#messages");

  if (!container) return;

  const typing = document.createElement("div");

  typing.id = "bhTyping";
  typing.className = "message assistant-message";
  typing.textContent = "جارٍ التفكير والرد...";

  container.appendChild(typing);
  container.scrollTop = container.scrollHeight;
}

function hideTyping() {
  $("#bhTyping")?.remove();
}

// ==========================================
// الاتصال بالمساعد الذكي
// ==========================================

async function requestAI(prompt) {
  const { data, error } =
    await supabaseClient.auth.getSession();

  if (error) {
    throw new Error("تعذر التحقق من حسابك.");
  }

  const session = data.session;

  if (!session) {
    openAuthModal();
    throw new Error("يرجى تسجيل الدخول أولاً.");
  }

  const response = await fetch(AI_FUNCTION_URL, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_PUBLISHABLE_KEY,
      "Authorization": "Bearer " + session.access_token
    },

    body: JSON.stringify({
      prompt: prompt
    })
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("استجابة غير مفهومة من الخادم.");
  }

  if (!response.ok || result.success === false) {
    throw new Error(
      result.error || result.message || "حدث خطأ أثناء الاتصال بالمساعد."
    );
  }

  const reply =
    result.reply ||
    result.response ||
    result.message;

  if (!reply) {
    throw new Error("لم يصل رد من المساعد الذكي.");
  }

  return reply;
}

// ==========================================
// إرسال الرسائل
// ==========================================

async function sendMessage() {
  const input = $("#promptInput");

  if (!input || isSending) return;

  const prompt = input.value.trim();

  if (!prompt) return;

  if (!currentSession) {
    openAuthModal();
    showToast("سجّل الدخول أولاً للمتابعة.");
    return;
  }

  isSending = true;

  const sendButton = $("#sendBtn");

  if (sendButton) {
    sendButton.disabled = true;
  }

  const welcome = $("#welcomeScreen");

  if (welcome) {
    welcome.style.display = "none";
  }

  const messages = $("#messages");

  if (messages) {
    messages.style.display = "block";
  }

  input.value = "";

  saveMessage("user", prompt);
  addMessageToScreen("user", prompt);

  showTyping();

  try {
    const reply = await requestAI(prompt);

    hideTyping();

    saveMessage("assistant", reply);
    addMessageToScreen("assistant", reply);

  } catch (error) {
    hideTyping();

    const errorMessage =
      "عذراً، لم أتمكن من إكمال طلبك. " + error.message;

    addMessageToScreen("assistant", errorMessage);

    showToast("تعذر الحصول على الرد.");

  } finally {
    isSending = false;

    if (sendButton) {
      sendButton.disabled = false;
    }

    input.focus();
  }
}

// ==========================================
// نموذج المحادثة
// ==========================================

const chatForm = $("#chatForm");

if (chatForm) {
  chatForm.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage();
  });
}

const promptInput = $("#promptInput");

if (promptInput) {
  promptInput.addEventListener("keydown", event => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      window.innerWidth > 600
    ) {
      event.preventDefault();
      sendMessage();
    }
  });
}

// ==========================================
// محادثة جديدة
// ==========================================

const newChatButton = $("#newChatBtn");

if (newChatButton) {
  newChatButton.addEventListener("click", () => {
    createNewChat();
  });
}

// ==========================================
// فتح الحساب والإعدادات
// ==========================================

const settingsButton = $("#settingsBtn");

if (settingsButton) {
  settingsButton.addEventListener("click", () => {
    openAuthModal();
  });
}

// ==========================================
// القائمة الجانبية
// ==========================================

function toggleSidebar() {
  const sidebar = $("#sidebar");
  const overlay = $("#mobileOverlay");

  if (!sidebar) return;

  sidebar.classList.toggle("open");

  if (overlay) {
    overlay.classList.toggle("show");
  }
}

["menuBtn", "sidebarToggle"].forEach(id => {
  const button = $("#" + id);

  if (button) {
    button.addEventListener("click", toggleSidebar);
  }
});

const mobileOverlay = $("#mobileOverlay");

if (mobileOverlay) {
  mobileOverlay.addEventListener("click", toggleSidebar);
}

// ==========================================
// أدوات المنصة
// ==========================================

$$("[data-tool]").forEach(button => {
  button.addEventListener("click", () => {
    const tool = button.dataset.tool;

    const prompts = {
      image: "أريد إنشاء صورة بالذكاء الاصطناعي: ",
      video: "أريد إنشاء فيديو بالذكاء الاصطناعي: ",
      design: "أريد تصميم إعلان احترافي: ",
      edit: "أريد تعديل هذه الصورة: "
    };

    if (tool === "image") {
      showToast("أداة الصور قيد الربط.");
    } else if (tool === "video") {
      showToast("أداة الفيديو قيد التطوير.");
    } else if (tool === "design") {
      showToast("أداة التصميم قيد التطوير.");
    } else if (tool === "edit") {
      showToast("أداة تحرير الصور قيد التطوير.");
    }

    if (prompts[tool] && $("#promptInput")) {
      $("#promptInput").value = prompts[tool];
      $("#promptInput").focus();
    }
  });
});

// ==========================================
// اقتراحات الصفحة الرئيسية
// ==========================================

$$("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => {
    const prompt = button.dataset.prompt;

    if ($("#promptInput")) {
      $("#promptInput").value = prompt;
      $("#promptInput").focus();
    }
  });
});

// ==========================================
// إرفاق الملفات
// ==========================================

const attachButton = $("#attachBtn");
const fileInput = $("#fileInput");

if (attachButton && fileInput) {
  attachButton.addEventListener("click", () => {
    fileInput.click();
  });

  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];

    if (!file) return;

    const fileName = $("#fileName");

    if (fileName) {
      fileName.textContent = file.name;
    }

    showToast(
      "تم اختيار الملف. رفع محتوى الملفات غير مفعّل بعد."
    );
  });
}

// ==========================================
// الإملاء الصوتي
// ==========================================

const voiceButton = $("#voiceBtn");

if (voiceButton) {
  voiceButton.addEventListener("click", () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showToast("الإملاء الصوتي غير مدعوم في هذا المتصفح.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang =
      currentLanguage === "ar" ? "ar" : "en-US";

    recognition.interimResults = false;

    recognition.onresult = event => {
      const transcript =
        event.results[0][0].transcript;

      const input = $("#promptInput");

      if (input) {
        input.value +=
          (input.value ? " " : "") + transcript;

        input.focus();
      }
    };

    recognition.onerror = () => {
      showToast("تعذر استخدام الميكروفون.");
    };

    recognition.start();

    showToast("تحدث الآن...");
  });
}

// ==========================================
// بدء تشغيل المنصة
// ==========================================

async function initializeBilalHome() {
  createAuthModal();

  if (!initializeSupabase()) {
    return;
  }

  await checkUserSession();

  loadChats();

  const welcome = $("#welcomeScreen");

  if (chats.length > 0) {
    currentChatId = chats[0].id;
    renderMessages();

    if (welcome) {
      welcome.style.display =
        chats[0].messages.length > 0 ? "none" : "";
    }
  } else {
    createNewChat();
  }

  console.log("Bilal Home 3 is ready.");
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeBilalHome
  );
} else {
  initializeBilalHome();
}
