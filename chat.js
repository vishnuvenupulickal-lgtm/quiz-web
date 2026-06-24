// ═══════════════════════ AI CHATBOT LOGIC ═══════════════════════

document.addEventListener('DOMContentLoaded', () => {
  // Inject Chat HTML if it doesn't exist
  if (!document.getElementById('aiChatWidget')) {
    const chatHTML = `
      <div id="aiChatWidget" class="chat-widget">
        <button id="chatFab" class="chat-fab pulse-glow">
          <span class="chat-icon">🤖</span>
        </button>
        
        <div id="chatWindow" class="chat-window hidden">
          <div class="chat-header">
            <div class="chat-title">
              <span class="chat-bot-icon">🤖</span>
              GK Assistant
            </div>
            <button id="closeChatBtn" class="chat-close-btn">✖</button>
          </div>
          
          <div id="chatMessages" class="chat-messages">
            <div class="chat-msg bot-msg">
              Hi! I'm your GK Assistant. How can I help you today?
            </div>
          </div>
          
          <div class="chat-input-area">
            <input type="text" id="chatInput" class="chat-input" placeholder="Type a message..." autocomplete="off" />
            <button id="chatSendBtn" class="chat-send-btn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="send-icon"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            </button>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', chatHTML);
  }

  // DOM Elements
  const fab = document.getElementById('chatFab');
  const chatWindow = document.getElementById('chatWindow');
  const closeBtn = document.getElementById('closeChatBtn');
  const sendBtn = document.getElementById('chatSendBtn');
  const chatInput = document.getElementById('chatInput');
  const messagesContainer = document.getElementById('chatMessages');

  // Toggle Chat
  fab.addEventListener('click', () => {
    chatWindow.classList.toggle('hidden');
    if (!chatWindow.classList.contains('hidden')) {
      chatInput.focus();
    }
  });

  closeBtn.addEventListener('click', () => {
    chatWindow.classList.add('hidden');
  });

  // Handle Sending
  const handleSend = () => {
    const text = chatInput.value.trim();
    if (!text) return;

    // Add User Message
    addMessage(text, 'user');
    chatInput.value = '';

    // Simulate thinking delay
    setTimeout(() => {
      const response = generateBotResponse(text);
      addMessage(response, 'bot');
    }, 600 + Math.random() * 500); // 600ms - 1100ms delay
  };

  sendBtn.addEventListener('click', handleSend);
  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
  });

  // UI Helpers
  function addMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-msg ${sender}-msg`;
    // Basic formatting for bold text
    msgDiv.innerHTML = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    messagesContainer.appendChild(msgDiv);
    
    // Auto scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // ═══════════════════════ MOCK AI LOGIC ═══════════════════════
  function generateBotResponse(input) {
    const lowerInput = input.toLowerCase();

    // Keywords mapping
    if (lowerInput.match(/\b(hello|hi|hey|greetings)\b/)) {
      return "Hello there! Ready to test your knowledge or need help navigating the app?";
    }
    
    if (lowerInput.match(/\b(help|how|guide)\b/)) {
      return "I can help you! You can choose between the **GK Quiz** (general knowledge) or the **Flag Quiz**. Use the buttons on the Home page to start. Want a random GK fact?";
    }

    if (lowerInput.match(/\b(start|play|begin)\b/)) {
      return "Awesome! You can click the **Start Quiz** button on the home screen to pick your category and difficulty.";
    }

    if (lowerInput.match(/\b(score|leaderboard|rank)\b/)) {
      return "You can check the top players by clicking the **Leaderboard** button on the navigation bar. Try to get your name up there!";
    }

    if (lowerInput.match(/\b(who are you|what are you|name)\b/)) {
      return "I am the GK Assistant, an AI built to guide you through the GK Master app and share interesting facts!";
    }

    if (lowerInput.match(/\b(fact|random|tell me something)\b/)) {
      const facts = [
        "Did you know? Honey never spoils. Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3,000 years old and still edible.",
        "Fun fact: The shortest war in history was between Britain and Zanzibar on August 27, 1896. Zanzibar surrendered after 38 minutes.",
        "A jiffy is an actual unit of time: 1/100th of a second.",
        "Bananas are curved because they grow towards the sun!",
        "A group of flamingos is called a 'flamboyance'."
      ];
      return facts[Math.floor(Math.random() * facts.length)];
    }
    
    if (lowerInput.match(/\b(flag|countries)\b/)) {
        return "We have a dedicated **Flag Quiz**! Click on the 'Flag Quiz' link in the top navigation bar to test your knowledge of world flags.";
    }

    // Default Fallback
    const fallbacks = [
      "That's interesting! Are you ready to take a quiz?",
      "I'm just a simple assistant, but I know a lot about quizzes! Try the GK Quiz or Flag Quiz.",
      "I didn't quite catch that. Try asking me for a 'random fact' or for 'help'!",
      "I'm still learning! But I do know that playing quizzes helps improve memory. Want to play?"
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }

});
