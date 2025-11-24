import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Send, MessageCircle, Trash2, Layers } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const botResponses = [
  "Grinding wheels are ideal for surface finishing and removing material quickly. They come in various grit sizes for different applications.",
  "Currently, we have 120 units of cutting discs in stock, available in multiple sizes ranging from 4 to 9 inches.",
  "Polishing pads are mainly used for final surface treatment to achieve a smooth, mirror-like finish on metals and other materials.",
  "Sanding discs are coated abrasives perfect for wood and metal surface preparation. We recommend starting with lower grits and working up to higher grits.",
  "Flap discs combine grinding and finishing in one tool, making them highly efficient for metalworking applications.",
  "Wire wheels are excellent for rust removal, paint stripping, and cleaning weld spatter from metal surfaces.",
  "For aluminum, we recommend using non-ferrous grinding wheels to prevent loading and achieve optimal results.",
  "Our inventory includes various grit sizes: 40 for heavy material removal, 80 for general purpose, and 120+ for fine finishing.",
  "Always wear proper safety equipment including eye protection, gloves, and dust masks when working with abrasives.",
  "The choice between bonded and coated abrasives depends on your application. Bonded are better for precision grinding, while coated are ideal for surface conditioning.",
  "Store abrasives in a dry environment away from extreme temperatures to maintain their effectiveness and extend shelf life.",
  "Regular suppliers include Norton, 3M, and Metabo. We maintain relationships with multiple manufacturers to ensure consistent availability.",
];

const quickSuggestions = [
  "Show abrasive types",
  "Check stock levels",
  "Usage tips",
  "Safety guidelines",
  "Product recommendations",
  "Storage best practices",
];

export function ChatBot({ onBack }: { onBack: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hello! I'm the TAP Abrasive Virtual Assistant. How can I help you today? Feel free to ask about abrasive types, inventory, usage techniques, or safety guidelines.",
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const generateBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('stock') || lowerMessage.includes('inventory')) {
      return "Currently, we have 120 units of cutting discs, 85 grinding wheels, 95 sanding discs, and 60 polishing pads in stock. All items are available for immediate shipment.";
    }

    if (lowerMessage.includes('type') || lowerMessage.includes('kind')) {
      return "We offer six main types of abrasives: Sanding Discs, Grinding Wheels, Cutting Discs, Polishing Pads, Flap Discs, and Wire Wheels. Each serves specific purposes in material processing and finishing.";
    }

    if (lowerMessage.includes('safety') || lowerMessage.includes('safe')) {
      return "Always wear proper safety equipment: eye protection, gloves, dust masks, and hearing protection. Ensure tools are properly mounted, inspect abrasives before use, and never exceed the maximum RPM rating.";
    }

    if (lowerMessage.includes('usage') || lowerMessage.includes('use') || lowerMessage.includes('tip')) {
      return "For best results: match the abrasive to your material, start with coarser grits and progress to finer ones, maintain consistent pressure, and keep the work surface clean. Always follow manufacturer guidelines.";
    }

    if (lowerMessage.includes('storage') || lowerMessage.includes('store')) {
      return "Store abrasives in a dry, temperature-controlled environment. Keep them flat to prevent warping, away from direct sunlight, and in their original packaging when possible. Proper storage extends shelf life significantly.";
    }

    if (lowerMessage.includes('recommend') || lowerMessage.includes('suggestion')) {
      return "I'd be happy to recommend the right abrasive! Could you tell me more about your project? What material are you working with, and what's your desired finish?";
    }

    if (lowerMessage.includes('price') || lowerMessage.includes('cost')) {
      return "For pricing information and quotes, please contact our sales team or check with your dashboard administrator. Prices vary based on quantity, type, and current promotions.";
    }

    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return "Hello! How can I assist you with your abrasive needs today?";
    }

    if (lowerMessage.includes('thank')) {
      return "You're welcome! Feel free to ask if you have any other questions about our abrasive products.";
    }

    return botResponses[Math.floor(Math.random() * botResponses.length)];
  };

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: generateBotResponse(inputText),
        sender: 'bot',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 1500 + Math.random() * 1000);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputText(suggestion);
    inputRef.current?.focus();
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: '1',
        text: "Hello! I'm the TAP Abrasive Virtual Assistant. How can I help you today? Feel free to ask about abrasive types, inventory, usage techniques, or safety guidelines.",
        sender: 'bot',
        timestamp: new Date(),
      },
    ]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="bg-slate-800 border-b border-slate-700 px-6 py-4">
        <div className="container mx-auto max-w-5xl">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-slate-300 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                <MessageCircle className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">TAP Abrasive Virtual Assistant</h1>
                <p className="text-slate-400 text-sm">Ask our AI assistant about abrasive types, stock, and techniques</p>
              </div>
            </div>

            <button
              onClick={handleClearChat}
              className="flex items-center space-x-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors text-white"
            >
              <Trash2 className="w-4 h-4" />
              <span className="text-sm">Clear Chat</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="container mx-auto max-w-5xl h-full flex flex-col p-6">
          <div className="flex-1 overflow-y-auto mb-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-800">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-2xl px-4 py-3 rounded-2xl ${
                    message.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-white text-slate-800 rounded-bl-sm shadow-lg'
                  }`}
                >
                  {message.sender === 'bot' && (
                    <div className="flex items-center space-x-2 mb-2">
                      <Layers className="w-4 h-4 text-blue-600" />
                      <span className="text-xs font-semibold text-slate-600">TAP Assistant</span>
                    </div>
                  )}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
                  <p
                    className={`text-xs mt-2 ${
                      message.sender === 'user' ? 'text-blue-200' : 'text-slate-400'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="max-w-2xl px-4 py-3 rounded-2xl bg-white text-slate-800 rounded-bl-sm shadow-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Layers className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-semibold text-slate-600">TAP Assistant</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></div>
                    <span className="text-sm text-slate-500 ml-2">TAP Assistant is typing...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-4 border border-slate-700">
            <div className="flex flex-wrap gap-2 mb-3">
              {quickSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs rounded-full transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <div className="flex space-x-3">
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about products, inventory, techniques..."
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputText.trim() || isTyping}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-xl transition-colors flex items-center space-x-2"
              >
                <Send className="w-5 h-5" />
                <span className="font-semibold">Send</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-800 border-t border-slate-700 px-6 py-3">
        <div className="container mx-auto max-w-5xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <p>© 2025 TAP Abrasive. AI Virtual Assistant.</p>
            <p>Responses are simulated for demonstration purposes</p>
          </div>
        </div>
      </div>

      <style>{`
        .delay-100 {
          animation-delay: 0.1s;
        }
        .delay-200 {
          animation-delay: 0.2s;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 8px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: #1e293b;
          border-radius: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #475569;
          border-radius: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #64748b;
        }
      `}</style>
    </div>
  );
}
