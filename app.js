const form = document.querySelector("#form");
const input = document.querySelector("#question");
const messagesElement = document.querySelector("#messages");
const sendButton = document.querySelector("#send");
const savedChatsKey = "guia-do-mac:conversas";
const history = [];
let contextPath = "";

function readSavedChats() {
  try {
    const saved = JSON.parse(localStorage.getItem(savedChatsKey) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function updateSavedChats() {
  const select = document.querySelector("#saved-chats");
  select.replaceChildren(new Option("Conversas salvas", ""));
  for (const chat of readSavedChats().sort((a, b) => b.updatedAt - a.updatedAt)) {
    select.appendChild(new Option(chat.title, chat.id));
  }
}

function saveChat() {
  if (!history.length) {
    addBubble("Ainda não há mensagens para salvar.", "assistant");
    return;
  }

  const defaultTitle = history.find((message) => message.role === "user")?.content?.slice(0, 45) || "Conversa sem título";
  const title = window.prompt("Nome desta conversa:", defaultTitle);
  if (title === null) return;

  const chats = readSavedChats();
  const now = Date.now();
  chats.push({
    id: crypto.randomUUID(),
    title: title.trim() || defaultTitle,
    createdAt: now,
    updatedAt: now,
    contextPath,
    messages: history.map((message) => ({ role: message.role, content: message.content }))
  });
  try {
    localStorage.setItem(savedChatsKey, JSON.stringify(chats));
    updateSavedChats();
    document.querySelector("#saved-chats").value = chats.at(-1).id;
    addBubble("Conversa salva neste navegador.", "assistant");
  } catch {
    addBubble("Não consegui salvar. O armazenamento local do navegador pode estar cheio ou bloqueado.", "assistant");
  }
}

function startNewChat() {
  history.length = 0;
  contextPath = "";
  messagesElement.replaceChildren();
  const welcome = document.createElement("div");
  welcome.className = "welcome";
  welcome.id = "welcome";
  welcome.innerHTML = '<div class="welcome-mark" aria-hidden="true">👋</div><h2>Como posso ajudar?</h2><p>Pergunte sobre o Mac com suas palavras. Também posso procurar arquivos e pastas pelo nome e mostrar onde estão no Finder.</p>';
  messagesElement.appendChild(welcome);
  document.querySelector("#context").classList.remove("visible");
  document.querySelector("#saved-chats").value = "";
  input.value = "";
  input.placeholder = "Pergunte sobre o Mac ou peça para localizar algo…";
  input.focus();
}

function loadSavedChat(id) {
  const chat = readSavedChats().find((item) => item.id === id);
  if (!chat) return;
  history.length = 0;
  history.push(...chat.messages);
  contextPath = chat.contextPath || "";
  messagesElement.replaceChildren();
  for (const message of history) addBubble(message.content, message.role);
  addBubble(`Conversa “${chat.title}” carregada.`, "assistant");
  input.focus();
}

async function loadHealth() {
  const health = document.querySelector("#health");
  const label = health.querySelector("span:last-child");
  try {
    const response = await fetch("/api/health");
    const status = await response.json();
    if (status.ok) {
      label.textContent = "Ollama pronto";
      health.title = `Modelo: ${status.modelName}`;
      health.classList.add("ready");
      return;
    }

    label.textContent = status.ollama ? "Modelo não instalado" : "Ollama indisponível";
    health.title = status.error || "Confira o Ollama e tente novamente.";
    health.classList.add("warning");
  } catch {
    label.textContent = "Servidor indisponível";
    health.title = "Não consegui verificar o estado do Guia do Mac.";
    health.classList.add("warning");
  }
}

async function loadFinderContext() {
  const pathFromFinder = new URLSearchParams(window.location.search).get("path");
  if (!pathFromFinder) return;

  try {
    const response = await fetch(`/api/context?path=${encodeURIComponent(pathFromFinder)}`);
    const context = await response.json();
    if (!response.ok) throw new Error(context.error || "Não consegui validar o item selecionado.");
    contextPath = context.path;
    const contextElement = document.querySelector("#context");
    const label = document.createElement("strong");
    label.textContent = `${context.kind} selecionada: `;
    const name = document.createTextNode(context.name);
    const pathElement = document.createElement("span");
    pathElement.textContent = context.path;
    contextElement.replaceChildren(label, name, document.createElement("br"), pathElement);
    contextElement.classList.add("visible");
    input.placeholder = `Pergunte sobre ${context.name}…`;
  } catch (error) {
    addBubble(`Não consegui carregar o item selecionado: ${error.message}`, "assistant");
  }
}

function addBubble(text, kind) {
  document.querySelector("#welcome")?.remove();
  const bubble = document.createElement("div");
  bubble.className = `message ${kind}`;
  bubble.textContent = text;
  messagesElement.appendChild(bubble);
  messagesElement.scrollTop = messagesElement.scrollHeight;
  return bubble;
}

function addFiles(files) {
  if (!files?.length) return;
  const list = document.createElement("div");
  list.className = "files";

  for (const file of files) {
    const card = document.createElement("article");
    card.className = "file";

    const name = document.createElement("div");
    name.className = "file-name";
    name.textContent = `${file.kind}: ${file.name}`;

    const location = document.createElement("div");
    location.className = "file-path";
    location.textContent = file.path;

    const reveal = document.createElement("button");
    reveal.className = "reveal";
    reveal.type = "button";
    reveal.textContent = "Mostrar no Finder";
    reveal.addEventListener("click", async () => {
      reveal.disabled = true;
      reveal.textContent = "Abrindo…";
      try {
        const response = await fetch("/api/reveal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path: file.path })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        reveal.textContent = "Aberto no Finder";
      } catch (error) {
        reveal.textContent = error.message || "Não consegui abrir";
        reveal.disabled = false;
      }
    });

    card.append(name, location, reveal);
    list.appendChild(card);
  }

  messagesElement.appendChild(list);
  messagesElement.scrollTop = messagesElement.scrollHeight;
}

function addAction(action) {
  const card = document.createElement("section");
  card.className = "action-card";
  const title = document.createElement("div");
  title.className = "action-title";
  title.textContent = action.title;
  card.appendChild(title);

  const source = document.createElement("div");
  source.className = "action-detail";
  source.textContent = `De: ${action.source}`;
  card.appendChild(source);

  if (action.target) {
    const target = document.createElement("div");
    target.className = "action-detail";
    target.textContent = `Para: ${action.target}`;
    card.appendChild(target);
  }

  const buttons = document.createElement("div");
  buttons.className = "action-buttons";
  const approve = document.createElement("button");
  approve.className = "approve";
  approve.type = "button";
  approve.textContent = action.type === "trash" ? "Enviar ao Lixo" : "Confirmar";
  const cancel = document.createElement("button");
  cancel.className = "cancel";
  cancel.type = "button";
  cancel.textContent = "Cancelar";
  buttons.append(approve, cancel);
  card.appendChild(buttons);
  messagesElement.appendChild(card);
  messagesElement.scrollTop = messagesElement.scrollHeight;

  async function decide(confirmed) {
    approve.disabled = true;
    cancel.disabled = true;
    try {
      const response = await fetch("/api/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: action.id, confirmed })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não consegui concluir a ação.");
      card.remove();
      addBubble(result.message, "assistant");
      history.push({ role: "assistant", content: result.message });
    } catch (error) {
      approve.disabled = false;
      cancel.disabled = false;
      addBubble(error.message, "assistant");
    }
  }

  approve.addEventListener("click", () => decide(true));
  cancel.addEventListener("click", () => decide(false));
}

async function sendMessage(text) {
  const message = text.trim();
  if (!message || sendButton.disabled) return;

  addBubble(message, "user");
  history.push({ role: "user", content: message });
  input.value = "";
  sendButton.disabled = true;
  const waiting = addBubble("Pensando…", "assistant");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history, contextPath })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Não consegui responder.");
    waiting.textContent = data.reply;
    history.push({ role: "assistant", content: data.reply });
    addFiles(data.files);
    if (data.action) addAction(data.action);
  } catch (error) {
    waiting.textContent = `Não consegui conectar ao assistente: ${error.message}`;
  } finally {
    sendButton.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

document.querySelectorAll(".suggestions button").forEach((button) => {
  button.addEventListener("click", () => sendMessage(button.textContent));
});

document.querySelector("#save-chat").addEventListener("click", saveChat);
document.querySelector("#new-chat").addEventListener("click", startNewChat);
document.querySelector("#saved-chats").addEventListener("change", (event) => loadSavedChat(event.target.value));
updateSavedChats();
loadHealth();
loadFinderContext();
