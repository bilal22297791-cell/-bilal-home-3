// ==========================================
// BILAL HOME 3 - Main Application
// ==========================================

const SUPABASE_URL = "https://vjuyabxqcboqfrwduywd.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_8oySvCYx0X5V8wd3u9VU3g_RXGKNJdT";

const AI_FUNCTION_URL =
  "https://vjuyabxqcboqfrwduywd.supabase.co/functions/v1/clever-api";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

let supabaseClient = null;
let currentSession = null;
let currentUser = null;
let currentChatId = null;
let selectedFile = null;
let isSending = false;
let language = "ar";

const STORAGE_KEY = "bilal_home_3_chats";

const translations = {
  ar: {
    newChat: "محادثة جديدة",
    welcome: "مرحباً بك في Bilal Home 3",
    welcomeText: "كيف يمكنني مساعدتك اليوم؟",
    placeholder: "اكتب رسالتك هنا...",
    send: "إرسال",
    loginRequired: "يرجى تسجيل الدخول أولاً لاستخدام المساعد الذكي.",
    thinking: "يفكر الآن...",
    error: "حدث خطأ أثناء الاتصال. حاول مرة أخرى.",
    empty: "اكتب رسالة أولاً.",
    copied: "تم نسخ الرد.",
    login: "تسجيل الدخول",
    signup: "إنشاء حساب",
    logout: "تسجيل الخروج",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    account: "حسابك",
    close: "إغلاق",
    attached: "الملف المحدد",
    newChatMessage: "بدأت محادثة جديدة.",
    voiceUnsupported: "الإملاء الصوتي غير مدعوم في هذا المتصفح.",
    voiceListening: "استمع الآن، تحدث...",
    authSuccess: "تم تسجيل الدخول بنجاح.",
    signupSuccess: "تحقق من بريدك الإلكتروني لتأكيد الحساب.",
    loggedOut: "تم تسجيل الخروج."
  },
  en: {
    newChat: "New chat",
    welcome: "Welcome to Bilal Home 3",
    welcomeText: "How can I help you today?",
    placeholder: "Write your message here...",
    send: "Send",
    loginRequired: "Please sign in first to use the AI assistant.",
    thinking: "Thinking...",
    error: "A connection error occurred. Please try again.",
    empty: "Write a message first.",
    copied: "Reply copied.",
    login: "Sign in",
    signup: "Create account",
    logout: "Sign out",
    email: "Email address",
    password: "Password",
    account: "Your account",
    close: "Close",
    attached: "Selected file",
    newChatMessage: "Started a new chat.",
    voiceUnsupported: "Voice input is not supported in this browser.",
    voiceListening: "Listening... Speak now.",
    authSuccess: "Signed in successfully.",
    signupSuccess: "Check your email to confirm your account.",
    loggedOut: "Signed out."
  }
};

function t(key) {
  return translations[language][key] || key;
}

// ==========================================
// Notifications
// ==========================================

function showToast(message) {
  const toast = $("#toast");

  if (!toast) {
    alert(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

// ==========================================
// Supabase initialization
// ==========================================

function initializeSupabase() {
  if (!window.supabase?.createClient) {
    showToast("تعذر تحميل خدمة الحسابات.");
    return false;
  }

  if (!supabaseClient) {
    supabaseClient = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY
    );
  }

  return true;
}

// ==========================================
// Authentication window
// ==========================================

function createAuthWindow() {
  if ($("#bh-auth-modal")) return;

  const modal = document.createElement("div");
  modal.id = "bh-auth-modal";

  modal.style.cssText = `
    position:fixed;
    inset:0;
    z-index:9999;
    background:rgba(0,0,0,.75);
    display:none;
    align-items:center;
    justify-content:center;
    padding:18px;
    direction:rtl;
  `;

  modal.innerHTML = `
    <div style="
      width:100%;
      max-width:420px;
      background:#162338;
      color:#fff;
      border:1px solid rgba(216,179,106,.3);
      border-radius:18px;
      padding:24px;
      box-sizing:border-box;
    ">
      <div style="
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
      ">
        <h2 id="bh-auth-title" style="margin:0 0 18px">
          حساب Bilal Home 3
        </h2>
        <button id="bh-auth-close" type="button"
          style="margin-bottom:18px">✕</button>
      </div>

      <input id="bh-email" type="email"
        autocomplete="email"
        placeholder="البريد الإلكتروني"
        style="
          width:100%;padding:13px;margin:8px 0;
          box-sizing:border-box;border-radius:9px;
        ">

      <input id="bh-password" type="password"
        autocomplete="current-password"
        placeholder="كلمة المرور"
        style="
          width:100%;padding:13px;margin:8px 0;
          box-sizing:border-box;border-radius:9px;
        ">

      <button id="bh-login" type="button"
        style="width:100%;padding:12px;margin-top:10px">
        تسجيل الدخول
      </button>

      <button id="bh-signup" type="button"
        style="width:100%;padding:12px;margin-top:8px">
        إنشاء حساب
      </button>

      <button id="bh-logout" type="button" hidden
        style="width:100%;padding:12px;margin-top:8px">
        تسجيل الخروج
      </button>

      <p id="bh-auth-message" aria-live="polite"></p>
    </div>
  `;

  document.body.appendChild(modal);

  $("#bh-auth-close").addEventListener("click", closeAuthWindow);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeAuthWindow();
  });

  $("#bh-login").addEventListener("click", loginUser);
  $("#bh-signup").addEventListener("click", signupUser);
  $("#bh-logout").addEventListener("click", logoutUser);
}

function openAuthWindow() {
  createAuthWindow();

  const modal = $("#bh-auth-modal");
  if (modal) modal.style.display = "flex";

  updateAuthWindow();
}

function closeAuthWindow() {
  const modal = $("#bh-auth-modal");
  if (modal) modal.style.display = "none";
}

function authMessage(message) {
  const element = $("#bh-auth-message");
  if (element) element.textContent = message;
}

function updateAuthWindow() {
  if (!$("#bh-auth-modal")) return;

  const loggedIn = Boolean(currentUser);

  $("#bh-login").hidden = loggedIn;
  $("#bh-signup").hidden = loggedIn;
  $("#bh-logout").hidden = !loggedIn;

  $("#bh-auth-title").textContent = loggedIn
    ? currentUser.email
    : "حساب Bilal Home 3";

  authMessage(
    loggedIn
      ? "أنت مسجل الدخول حالياً."
      : "أنشئ حسابك أو سجل الدخول للمتابعة."
  );
}

async function signupUser() {
  if (!initializeSupabase()) return;

  const email = $("#bh-email").value.trim();
  const password = $("#bh-password").value;

  if (!email || !email.includes("@")) {
    authMessage("أدخل بريداً إلكترونياً صحيحاً.");
    return;
  }

  if (password.length < 6) {
    authMessage("كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
    return;
  }

  const button = $("#bh-signup");
  button.disabled = true;
  authMessage("جارٍ إنشاء الحساب...");

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin +
          window.location.pathname
      }
    });

    if (error) throw error;

    if (data.session) {
      currentSession = data.session;
      currentUser = data.user;
      updateAuthWindow();
      closeAuthWindow();
      showToast(t("authSuccess"));
    } else {
      authMessage(t("signupSuccess"));
    }
  } catch (error) {
    authMessage("تعذر إنشاء الحساب: " + error.message);
  } finally {
    button.disabled = false;
  }
}

async function loginUser() {
  if (!initializeSupabase()) return;

  const email = $("#bh-email").value.trim();
  const password = $("#bh-password").value;

  if (!email || !password) {
    authMessage("أدخل البريد الإلكتروني وكلمة المرور.");
    return;
  }

  const button = $("#bh-login");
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
    currentUser = data.user;

    updateAuthWindow();
    closeAuthWindow();
    showToast(t("authSuccess"));
  } catch (error) {
    authMessage("تعذر تسجيل الدخول: " + error.message);
  } finally {
    button.disabled = false;
  }
}

async function logoutUser() {
  if (!supabaseClient) return;

  const button = $("#bh-logout");
  button.disabled = true;

  try {
    const { error } = await supabaseClient.auth.signOut();
    if (error) throw error;

    currentSession = null;
    currentUser = null;

    updateAuthWindow();
    closeAuthWindow();
    showToast(t("loggedOut"));
  } catch (error) {
    authMessage("تعذر تسجيل الخروج: " + error.message);
  } finally {
    button.disabled = false;
  }
}

async function checkSession() {
  if (!initializeSupabase()) return;

  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error("Session error:", error);
    return;
  }

  currentSession = data.session;
  currentUser = data.session?.user || null;

  updateAuthWindow();

  supabaseClient.auth.onAuthStateChange((_event, session) => {
    currentSession = session;
    currentUser = session?.user || null;
    updateAuthWindow();
  });
}

// ==========================================
// Language
// ==========================================

function setLanguage(nextLanguage) {
  language = nextLanguage === "en" ? "en" : "ar";

  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.body.dir = language === "ar" ? "rtl" : "ltr";

  const toggle = $("#languageToggle");

  if (toggle) {
    toggle.textContent = language === "ar" ? "English" : "العربية";
  }

  const prompt = $("#promptInput");

  if (prompt) {
    prompt.placeholder = t("placeholder");
  }

  updateAuthWindow();
}

function initializeLanguage() {
  const toggle = $("#languageToggle");

  if (toggle) {
    toggle.addEventListener("click", () => {
      setLanguage(language === "ar" ? "en" : "ar");
    });
  }

  setLanguage("ar");
}

// ==========================================
// Chat storage
// ==========================================

function loadChats() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveChats(chats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  } catch (error) {
    console.error("Could not save chats:", error);
    showToast("تعذر حفظ المحادثات على هذا الجهاز.");
  }
}

function getCurrentChat() {
  return loadChats().find(chat => chat.id === currentChatId);
}

function createNewChat() {
  const chat = {
    id: String(Date.now()),
    title: language === "ar" ? "محادثة جديدة" : "New chat",
    messages: [],
    updatedAt: new Date().toISOString()
  };

  const chats = loadChats();
  chats.unshift(chat);

  saveChats(chats);

  currentChatId = chat.id;
  renderMessages();
  renderChatList();
  showWelcome();

  if ($("#promptInput")) $("#promptInput").focus();
}

function saveMessage(role, content) {
  let chats = loadChats();
  let chat = chats.find(item => item.id === currentChatId);

  if (!chat) {
    chat = {
      id: String(Date.now()),
      title: content.slice(0, 35),
      messages: [],
      updatedAt: new Date().toISOString()
    };

    chats.unshift(chat);
    currentChatId = chat.id;
  }

  chat.messages.push({
    role,
    content,
    createdAt: new Date().toISOString()
  });

  if (role === "user" && chat.messages.length === 1) {
    chat.title = content.slice(0, 35);
  }

  chat.updatedAt = new Date().toISOString();

  chats = [
    chat,
    ...chats.filter(item => item.id !== chat.id)
  ];

  saveChats(chats);
  renderChatList();
}

function renderChatList() {
  const list = $("#chatList");
  if (!list) return;

  list.innerHTML = "";

  loadChats().forEach(chat => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = chat.title || "محادثة";
    button.className = "chat-history-item";

    if (chat.id === currentChatId) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      currentChatId = chat.id;
      renderMessages();
      renderChatList();
      hideWelcome();
      closeMobileSidebar();
    });

    list.appendChild(button);
  });
}

// ==========================================
// Message rendering
// ==========================================

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function formatMessage(value) {
  let safe = escapeHTML(value);

  safe = safe.replace(/```([\s\S]*?)```/g, (_match, code) =>
    "<pre><code>" + code + "</code></pre>"
  );

  safe = safe.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  safe = safe.replace(/\*(.*?)\*/g, "<em>$1</em>");
  safe = safe.replace(/\n/g, "<br>");

  return safe;
}

function hideWelcome() {
  const welcome = $("#welcomeScreen");
  if (welcome) welcome.hidden = true;
}

function showWelcome() {
  const welcome = $("#welcomeScreen");
  if (welcome) welcome.hidden = false;

  const messages = $("#messages");
  if (messages) messages.innerHTML = "";
}

function addMessage(role, content, options = {}) {
  const container = $("#messages");
  if (!container) return null;

  hideWelcome();

  const message = document.createElement("div");
  message.className = "message " + role;

  const body = document.createElement("div");
  body.className = "message-content";
  body.innerHTML = formatMessage(content);

  message.appendChild(body);

  if (role === "assistant" && !options.loading) {
    const actions = document.createElement("div");
    actions.className = "message-actions";

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.textContent = "نسخ";

    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(content);
        showToast(t("copied"));
      } catch {
        showToast("تعذر نسخ الرد.");
      }
    });

    actions.appendChild(copyButton);
    message.appendChild(actions);
  }

  container.appendChild(message);
  container.scrollTop = container.scrollHeight;

  return message;
}

function renderMessages() {
  const container = $("#messages");
  if (!container) return;

  container.innerHTML = "";

  const chat = getCurrentChat();

  if (!chat || !chat.messages.length) {
    showWelcome();
    return;
  }

  hideWelcome();

  chat.messages.forEach(message => {
    addMessage(message.role, message.content);
  });
}

// ==========================================
// Send message to AI function
// ==========================================

async function requestAI(prompt) {
  if (!currentSession?.access_token) {
    throw new Error("LOGIN_REQUIRED");
  }

  const response = await fetch(AI_FUNCTION_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_PUBLISHABLE_KEY,
      "Authorization": "Bearer " + currentSession.access_token
    },
    body: JSON.stringify({
      prompt: prompt
    })
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.error || result.message || "HTTP " + response.status
    );
  }

  if (result.success === false) {
    throw new Error(result.error || "تعذر الحصول على الرد.");
  }

  const reply = result.reply || result.response || result.message;

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("لم يصل رد صالح من المساعد.");
  }

  return reply;
}

async function sendMessage() {
  if (isSending) return;

  const input = $("#promptInput");
  if (!input) return;

  const prompt = input.value.trim();

  if (!prompt && !selectedFile) {
    showToast(t("empty"));
    return;
  }

  if (!currentUser || !currentSession) {
    showToast(t("loginRequired"));
    openAuthWindow();
    return;
  }

  let finalPrompt = prompt;

  if (selectedFile) {
    finalPrompt +=
      "\n\nالملف المرفق: " + selectedFile.name +
      "\nملاحظة: تم إرفاق اسم الملف فقط؛ لم تتم معالجة محتوياته.";
  }

  if (!finalPrompt.trim()) return;

  isSending = true;

  const sendButton = $("#sendBtn");
  if (sendButton) sendButton.disabled = true;

  input.value = "";
  input.style.height = "";

  const attachment = selectedFile;
  selectedFile = null;

  if ($("#fileName")) $("#fileName").textContent = "";

  saveMessage("user", finalPrompt);
  renderMessages();

  const loadingMessage = addMessage(
    "assistant",
    t("thinking"),
    { loading: true }
  );

  try {
    const reply = await requestAI(finalPrompt);

    if (loadingMessage) loadingMessage.remove();

    saveMessage("assistant", reply);
    renderMessages();

  } catch (error) {
    if (loadingMessage) loadingMessage.remove();

    console.error("AI request failed:", error);

    let message = t("error");

    if (error.message === "LOGIN_REQUIRED") {
      message = t("loginRequired");
      openAuthWindow();
    } else {
      message += " (" + error.message + ")";
    }

    addMessage("assistant", message);

  } finally {
    isSending = false;

    if (sendButton) sendButton.disabled = false;

    if (input) input.focus();
  }
}

// ==========================================
// Composer and attachments
// ==========================================

function initializeComposer() {
  const form = $("#chatForm");
  const input = $("#promptInput");
  const fileInput = $("#fileInput");
  const attachButton = $("#attachBtn");
  const sendButton = $("#sendBtn");

  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      sendMessage();
    });
  }

  if (input) {
    input.addEventListener("input", () => {
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 180) + "px";
    });

    input.addEventListener("keydown", event => {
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

  if (sendButton && !form) {
    sendButton.addEventListener("click", sendMessage);
  }

  if (attachButton && fileInput) {
    attachButton.addEventListener("click", () => {
      fileInput.click();
    });
  }

  if (fileInput) {
    fileInput.addEventListener("change", () => {
      selectedFile = fileInput.files?.[0] || null;

      const fileName = $("#fileName");

      if (fileName) {
        fileName.textContent = selectedFile
          ? t("attached") + ": " + selectedFile.name
          : "";
      }
    });
  }
}

// ==========================================
// Voice input
// ==========================================

function initializeVoice() {
  const voiceButton = $("#voiceBtn");
  if (!voiceButton) return;

  voiceButton.addEventListener("click", () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showToast(t("voiceUnsupported"));
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = language === "ar" ? "ar" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    showToast(t("voiceListening"));

    recognition.onresult = event => {
      const text = event.results[0][0].transcript;
      const input = $("#promptInput");

      if (input) {
        input.value = (input.value + " " + text).trim();
        input.dispatchEvent(new Event("input"));
        input.focus();
      }
    };

    recognition.onerror = () => {
      showToast("تعذر استخدام الميكروفون.");
    };

    recognition.start();
  });
}

// ==========================================
// Sidebar and tools
// ==========================================

function closeMobileSidebar() {
  const sidebar = $("#sidebar");
  const overlay = $("#mobileOverlay");

  if (sidebar) sidebar.classList.remove("open");
  if (overlay) overlay.classList.remove("show");
}

function initializeSidebar() {
  const newChatButton = $("#newChatBtn");

  if (newChatButton) {
    newChatButton.addEventListener("click", () => {
      createNewChat();
      closeMobileSidebar();
    });
  }

  const overlay = $("#mobileOverlay");

  if (overlay) {
    overlay.addEventListener("click", closeMobileSidebar);
  }

  const menuButton = $("#menuBtn") || $("#sidebarToggle");

  if (menuButton) {
    menuButton.addEventListener("click", () => {
      const sidebar = $("#sidebar");
      const mobileOverlay = $("#mobileOverlay");

      if (sidebar) sidebar.classList.toggle("open");
      if (mobileOverlay) mobileOverlay.classList.toggle("show");
    });
  }

  const settingsButton = $("#settingsBtn");

  if (settingsButton) {
    settingsButton.addEventListener("click", openAuthWindow);
  }

  $$("[data-tool]").forEach(button => {
    button.addEventListener("click", () => {
      const tool = button.dataset.tool;

      if (tool === "image") {
        window.location.href = "image-generator.html";
        return;
      }

      const toolMessages = {
        video: "أداة إنشاء الفيديو قيد التطوير.",
        design: "أداة التصميم قيد التطوير.",
        edit: "أداة تحرير الصور قيد التطوير."
      };

      showToast(
        toolMessages[tool] || "هذه الأداة قيد التطوير حالياً."
      );

      closeMobileSidebar();
    });
  });
}

// ==========================================
// Welcome suggestions
// ==========================================

function initializeWelcomeSuggestions() {
  $$(".suggestion-card, .welcome-card, [data-prompt]").forEach(card => {
    card.addEventListener("click", () => {
      const promptText =
        card.dataset.prompt ||
        card.getAttribute("data-message") ||
        card.textContent.trim();

      const input = $("#promptInput");

      if (input) {
        input.value = promptText;
        input.focus();
        input.dispatchEvent(new Event("input"));
      }
    });
  });
}

// ==========================================
// Start application
// ==========================================

async function initializeBilalHome() {
  createAuthWindow();

  initializeLanguage();
  initializeSidebar();
  initializeComposer();
  initializeVoice();
  initializeWelcomeSuggestions();

  await checkSession();

  const chats = loadChats();

  if (chats.length) {
    currentChatId = chats[0].id;
    renderMessages();
  } else {
    showWelcome();
  }

  renderChatList();

  console.log("Bilal Home 3 initialized.");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeBilalHome);
} else {
  initializeBilalHome();
}
