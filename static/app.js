// ==========================================
// تعريف العناصر (DOM Elements)
// ==========================================
const input = document.getElementById("message");
const send = document.getElementById("send");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const newChat = document.getElementById("newChat");
const clearChat = document.getElementById("clearChat");

// ==========================================
// إعدادات مكتبة Marked
// ==========================================
marked.setOptions({
    gfm: true,
    breaks: true,
    headerIds: false,
    mangle: false
});

// ==========================================
// تحويل النصوص (Markdown)
// ==========================================
function renderMarkdown(text) {
    // ملاحظة أمنية: يُنصح بشدة استخدام مكتبة DOMPurify لتنظيف النص 
    // لتجنب ثغرات XSS مثل: return DOMPurify.sanitize(marked.parse(text));
    return marked.parse(text);
}

// ==========================================
// إضافة رسالة للواجهة
// ==========================================
function addMessage(type, name, text) {
    const message = document.createElement("div");
    message.className = `message ${type}`;
    
    const avatar = type === "bot" ? "🧠" : "👤";

    message.innerHTML = `
        <div class="avatar">${avatar}</div>
        <div class="message-content">
            <div class="message-name">${name}</div>
            <div class="message-text"></div>
        </div>
    `;

    const content = message.querySelector(".message-text");

    if (type === "bot") {
        content.innerHTML = renderMarkdown(text);
    } else {
        content.textContent = text; // حماية ضد ثغرات XSS لمدخلات المستخدم
    }

    messages.appendChild(message);

    if (type === "bot") {
        highlightCode(message);
        addCopyButtons(message);
        renderMath(message);
    }

    scrollBottom();
    return message;
}

// ==========================================
// إرسال الرسالة
// ==========================================
async function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    // إخفاء رسالة الترحيب وتعطيل الإدخال مؤقتاً (لمنع التكرار)
    welcome.style.display = "none";
    toggleInput(true);

    // إضافة رسالة المستخدم
    addMessage("user", "أنت", text);
    
    // تفريغ الحقل وتعديل حجمه
    input.value = "";
    resizeTextarea();

    // إضافة حالة التحميل (Loading)
    const loading = addMessage("bot", "دراقون", "يفكر... 🧠");
    const content = loading.querySelector(".message-text");

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: text })
        });

        const data = await response.json();

        if (data.error) {
            content.textContent = data.error;
        } else {
            content.innerHTML = renderMarkdown(data.response);
            highlightCode(loading);
            addCopyButtons(loading);
            renderMath(loading);
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        content.textContent = "تعذر الاتصال بالخادم. حاول مرة أخرى.";
    } finally {
        // إعادة تفعيل حقل الإدخال بعد انتهاء الطلب
        toggleInput(false);
        scrollBottom();
        input.focus();
    }
}

// ==========================================
// تفعيل/تعطيل حقل الإدخال
// ==========================================
function toggleInput(isDisabled) {
    input.disabled = isDisabled;
    send.disabled = isDisabled;
    send.style.opacity = isDisabled ? "0.5" : "1";
    send.style.cursor = isDisabled ? "not-allowed" : "pointer";
}

// ==========================================
// تلوين الأكواد (Syntax Highlighting)
// ==========================================
function highlightCode(container) {
    const blocks = container.querySelectorAll("pre code");
    blocks.forEach(block => hljs.highlightElement(block));
}

// ==========================================
// زر نسخ الكود
// ==========================================
function addCopyButtons(container) {
    const blocks = container.querySelectorAll("pre");
    blocks.forEach(pre => {
        if (pre.querySelector(".copy-code")) return;

        const button = document.createElement("button");
        button.className = "copy-code";
        button.textContent = "نسخ";

        button.addEventListener("click", async () => {
            const code = pre.querySelector("code");
            if (!code) return;

            try {
                await navigator.clipboard.writeText(code.innerText.trim());
                button.textContent = "تم النسخ ✓";
                button.classList.add("copied");
                
                setTimeout(() => {
                    button.textContent = "نسخ";
                    button.classList.remove("copied");
                }, 2000);
            } catch (err) {
                button.textContent = "فشل النسخ";
            }
        });

        pre.appendChild(button);
    });
}

// ==========================================
// عرض المعادلات الرياضية (MathJax)
// ==========================================
function renderMath(container) {
    if (window.MathJax && MathJax.typesetPromise) {
        MathJax.typesetPromise([container]).catch(error => {
            console.error("MathJax:", error);
        });
    }
}

// ==========================================
// التمرير للأسفل
// ==========================================
function scrollBottom() {
    const chat = document.getElementById("chat");
    if (chat) {
        chat.scrollTop = chat.scrollHeight;
    }
}

// ==========================================
// تعديل ارتفاع حقل النص تلقائياً
// ==========================================
function resizeTextarea() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 150) + "px";
}

// ==========================================
// إعادة ضبط المحادثة
// ==========================================
function resetChat() {
    messages.innerHTML = "";
    welcome.style.display = "block";
    input.value = "";
    resizeTextarea();
    input.focus();
}

// ==========================================
// مستمعي الأحداث (Event Listeners)
// ==========================================

// تحديث حجم الحقل أثناء الكتابة
input.addEventListener("input", resizeTextarea);

input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        // التأكد من أن الحقل غير معطل قبل الإرسال
        if (!input.disabled) sendMessage();
    }
});

send.addEventListener("click", sendMessage);

if (newChat) newChat.addEventListener("click", resetChat);
if (clearChat) clearChat.addEventListener("click", resetChat);

// تفعيل الاقتراحات إن وُجدت
document.querySelectorAll(".suggestion").forEach(button => {
    button.addEventListener("click", () => {
        input.value = button.dataset.message;
        resizeTextarea();
        sendMessage();
    });
});