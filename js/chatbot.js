/**
 * VíaFuturo AFP — Controlador de Interfaz del Chatbot "Chatin"
 *
 * Responsabilidad única:
 * - Gestionar la interfaz de la ventana flotante, eventos de usuario,
 *   sugerencias rápidas, indicador de escritura y el historial de conversación
 *   en formato compatible con APIs de LLMs ({ role, content }).
 */

(function () {
  'use strict';

  const service = window.ViaFuturoAssistantService;
  if (!service) return;

  const { config, getAssistantResponse } = service;

  // Estado del chatbot
  let isOpen = false;
  let isProcessing = false;
  let conversationHistory = [];

  // Elementos del DOM
  const launcherWrap = document.getElementById('chatbot-launcher-wrap');
  const fabBtn = document.getElementById('chatbot-fab');
  const chatWindow = document.getElementById('chatbot-window');
  const messagesContainer = document.getElementById('chatbot-messages');
  const chatForm = document.getElementById('chatbot-form');
  const chatInput = document.getElementById('chatbot-input');
  const sendBtn = document.getElementById('chatbot-send-btn');
  const minimizeBtn = document.getElementById('chatbot-minimize-btn');
  const closeBtn = document.getElementById('chatbot-close-btn');
  const newChatBtn = document.getElementById('chatbot-new-btn');

  if (!fabBtn || !chatWindow || !messagesContainer || !chatForm || !chatInput) {
    return;
  }

  function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  }

  function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  /**
   * Crea y agrega una burbuja de mensaje de forma segura usando textContent.
   * @param {'user'|'assistant'} role
   * @param {string} content
   */
  function appendMessageBubble(role, content) {
    const wrapper = document.createElement('div');
    wrapper.className = `chat-msg chat-msg--${role}`;

    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.textContent = content;

    const time = document.createElement('span');
    time.className = 'chat-time';
    time.textContent = getCurrentTime();

    wrapper.appendChild(bubble);
    wrapper.appendChild(time);
    messagesContainer.appendChild(wrapper);
    scrollToBottom();
  }

  function renderQuickSuggestions() {
    const suggestionsWrap = document.createElement('div');
    suggestionsWrap.className = 'chatbot-suggestions';
    suggestionsWrap.id = 'chatbot-suggestions';

    config.quickSuggestions.forEach((text) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chatbot-chip';
      chip.textContent = text;
      chip.addEventListener('click', () => {
        handleSendMessage(text);
      });
      suggestionsWrap.appendChild(chip);
    });

    messagesContainer.appendChild(suggestionsWrap);
    scrollToBottom();
  }

  function removeSuggestionsIfPresent() {
    const existing = document.getElementById('chatbot-suggestions');
    if (existing) {
      existing.remove();
    }
  }

  function showTypingIndicator() {
    const typingWrap = document.createElement('div');
    typingWrap.className = 'chat-msg chat-msg--assistant';
    typingWrap.id = 'chatbot-typing';

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.setAttribute('aria-label', `${config.name} está escribiendo`);

    for (let i = 0; i < 3; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'typing-dot';
      indicator.appendChild(dot);
    }

    typingWrap.appendChild(indicator);
    messagesContainer.appendChild(typingWrap);
    scrollToBottom();
  }

  function hideTypingIndicator() {
    const typing = document.getElementById('chatbot-typing');
    if (typing) {
      typing.remove();
    }
  }

  function setProcessingState(processing) {
    isProcessing = processing;
    chatInput.disabled = processing;
    sendBtn.disabled = processing;
    if (!processing && isOpen) {
      chatInput.focus();
    }
  }

  function initConversation() {
    conversationHistory = [];
    messagesContainer.innerHTML = '';

    conversationHistory.push({
      role: 'assistant',
      content: config.welcomeMessage
    });

    appendMessageBubble('assistant', config.welcomeMessage);
    renderQuickSuggestions();
  }

  function openChat() {
    isOpen = true;
    chatWindow.classList.add('is-open');
    launcherWrap.classList.add('is-open');
    fabBtn.setAttribute('aria-expanded', 'true');
    chatWindow.setAttribute('aria-hidden', 'false');

    if (conversationHistory.length === 0) {
      initConversation();
    }

    setTimeout(() => {
      chatInput.focus();
      scrollToBottom();
    }, 100);
  }

  function closeChat() {
    isOpen = false;
    chatWindow.classList.remove('is-open');
    launcherWrap.classList.remove('is-open');
    fabBtn.setAttribute('aria-expanded', 'false');
    chatWindow.setAttribute('aria-hidden', 'true');
  }

  function toggleChat() {
    if (isOpen) {
      closeChat();
    } else {
      openChat();
    }
  }

  async function handleSendMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text || isProcessing) {
      return;
    }

    removeSuggestionsIfPresent();
    chatInput.value = '';

    // Guardar y mostrar mensaje del usuario
    conversationHistory.push({ role: 'user', content: text });
    appendMessageBubble('user', text);

    setProcessingState(true);
    showTypingIndicator();

    try {
      const reply = await getAssistantResponse(text, conversationHistory);
      hideTypingIndicator();

      conversationHistory.push({ role: 'assistant', content: reply });
      appendMessageBubble('assistant', reply);
    } catch (error) {
      hideTypingIndicator();
      const errorMsg =
        'Lo siento, ocurrió un inconveniente temporal al procesar tu consulta. Por favor, inténtalo nuevamente.';
      appendMessageBubble('assistant', errorMsg);
    } finally {
      setProcessingState(false);
    }
  }

  // Eventos de UI
  fabBtn.addEventListener('click', toggleChat);
  if (minimizeBtn) minimizeBtn.addEventListener('click', closeChat);
  if (closeBtn) closeBtn.addEventListener('click', closeChat);

  if (newChatBtn) {
    newChatBtn.addEventListener('click', () => {
      if (isProcessing) return;
      initConversation();
    });
  }

  chatForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handleSendMessage(chatInput.value);
  });

  chatInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage(chatInput.value);
    }
  });
})();
