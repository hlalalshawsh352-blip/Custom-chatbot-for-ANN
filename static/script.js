// ==========================================
// 1. تعريف العناصر الأساسية
// ==========================================

const input = document.getElementById("message");
const send = document.getElementById("send");
const chat = document.getElementById("chat");


// ==========================================
// 2. دالة التمرير إلى الأسفل
// ==========================================

function scrollToBottom() {
    chat.scrollTop = chat.scrollHeight;
}


// ==========================================
// 3. إرسال الرسالة
// ==========================================

async function sendMessage() {

    const message = input.value.trim();

    if (!message) {
        return;
    }

    // إضافة رسالة المستخدم
    const userMessage = document.createElement("div");

    userMessage.className = "message user";

    userMessage.innerHTML = `
        <strong>أنت:</strong>
        <p>${message}</p>
    `;

    chat.appendChild(userMessage);

    // تفريغ الحقل
    input.value = "";

    // تعطيل الإدخال مؤقتاً
    input.disabled = true;
    send.disabled = true;

    scrollToBottom();


    // مؤشر التحميل
    const loadingMessage = document.createElement("div");

    loadingMessage.className = "message bot";

    loadingMessage.innerHTML = `
        <strong>دراقون:</strong>
        <p>يكتب الآن...</p>
    `;

    chat.appendChild(loadingMessage);

    scrollToBottom();


    try {

        const response = await fetch("/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message
            })

        });


        const data = await response.json();


        if (!response.ok) {
            throw new Error(data.error || "حدث خطأ غير معروف");
        }


        // إزالة مؤشر التحميل
        loadingMessage.remove();


        // إضافة رد البوت
        const botMessage = document.createElement("div");

        botMessage.className = "message bot";

        botMessage.innerHTML = `
            <strong>دراقون:</strong>
            <p>${data.response}</p>
        `;

        chat.appendChild(botMessage);

        scrollToBottom();


    } catch (error) {

        loadingMessage.innerHTML = `
            <strong>دراقون:</strong>
            <p>حدث خطأ أثناء الاتصال بالخادم.</p>
        `;

        console.error(error);

    } finally {

        input.disabled = false;
        send.disabled = false;

        input.focus();

        scrollToBottom();

    }
}


// ==========================================
// 4. الأحداث
// ==========================================

send.addEventListener("click", sendMessage);


input.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        event.preventDefault();

        sendMessage();

    }

});