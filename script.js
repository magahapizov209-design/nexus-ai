
const chat = document.getElementById("chat");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const newChatButton = document.getElementById("newChat");
const history = document.getElementById("history");
const sidebar = document.querySelector(".sidebar");
const menuButton = document.getElementById("menuButton");

let conversations = [];
let currentConversation = [];

function scrollToBottom() {
  chat.scrollTop = chat.scrollHeight;
}

function addMessage(text, sender) {
  welcome.style.display = "none";

  const message = document.createElement("div");
  message.className = `message ${sender}`;

  if (sender === "ai") {
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "✦";
    message.appendChild(avatar);
  }

  const content = document.createElement("div");
  content.className = "message-content";
  content.textContent = text;

  message.appendChild(content);
  messages.appendChild(message);

  scrollToBottom();

  return content;
}

function updateHistory() {
  history.innerHTML = "";

  conversations.forEach((conversation, index) => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.textContent = conversation.title || "Новый диалог";

    item.addEventListener("click", () => {
      currentConversation = conversation.messages;
      renderConversation();
      sidebar.classList.remove("open");
    });

    history.appendChild(item);
  });
}

function renderConversation() {
  messages.innerHTML = "";

  if (currentConversation.length === 0) {
    welcome.style.display = "block";
    return;
  }

  welcome.style.display = "none";

  currentConversation.forEach(message => {
    addMessage(message.text, message.sender);
  });

  scrollToBottom();
}

function startNewChat() {
  if (currentConversation.length > 0) {
    const exists = conversations.some(
      item => item.messages === currentConversation
    );

    if (!exists) {
      conversations.unshift({
        title: currentConversation[0].text.slice(0, 30),
        messages: currentConversation
      });
    }
  }

  currentConversation = [];
  messages.innerHTML = "";
  welcome.style.display = "block";

  updateHistory();
}

async function sendMessage(text) {
  const cleanText = text.trim();

  if (!cleanText || sendButton.disabled) return;

  addMessage(cleanText, "user");

  currentConversation.push({
    text: cleanText,
    sender: "user"
  });

  input.value = "";
  input.style.height = "auto";

  sendButton.disabled = true;

  const loading = addMessage("NEXUS готовится к ответу...", "ai");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: cleanText,
        history: currentConversation.slice(0, -1)
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Ошибка сервера");
    }

    loading.textContent = data.reply;

    currentConversation.push({
      text: data.reply,
      sender: "ai"
    });

    if (!conversations.some(
      item => item.messages === currentConversation
    )) {
      conversations.unshift({
        title: cleanText.slice(0, 30),
        messages: currentConversation
      });
    }

    updateHistory();

  } catch (error) {
    loading.textContent =
      "Не удалось получить ответ. Проверь подключение сервера и попробуй снова.";

    console.error(error);

  } finally {
    sendButton.disabled = false;
    scrollToBottom();
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = input.scrollHeight + "px";
});

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

newChatButton.addEventListener("click", () => {
  startNewChat();
  sidebar.classList.remove("open");
});

menuButton.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    sendMessage(button.dataset.prompt);
  });
});

