import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Image as ImageIcon, X, Bot, User, Lightbulb, TrendingUp, Camera, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  image?: string;
}

interface AIChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

const AIChatbot: React.FC<AIChatbotProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: `Hello ${user?.name || 'there'}! 👋 I'm your AI business assistant. I can help you with:

• Business ideas and strategies
• Market analysis and trends
• Product recommendations
• Image analysis for products
• Pricing strategies
• Customer insights

${user?.role === 'shopkeeper' 
  ? 'As a shopkeeper, I can help you optimize your inventory, find trending products, and grow your business!' 
  : 'As a customer, I can help you find the best deals, discover new products, and make smart purchasing decisions!'
}

How can I assist you today?`,
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const businessIdeas = {
    shopkeeper: [
      "Start a subscription box service for seasonal produce",
      "Create a loyalty program with points and rewards",
      "Offer cooking classes using your fresh ingredients",
      "Partner with local restaurants for bulk supply",
      "Launch a mobile app for easy ordering",
      "Start a community garden initiative",
      "Offer home delivery services",
      "Create recipe cards with your products",
    ],
    customer: [
      "Start a food blog featuring local products",
      "Create a meal planning service",
      "Organize community buying groups",
      "Start a cooking YouTube channel",
      "Launch a local food review platform",
      "Create a farmers market guide app",
      "Start a healthy eating consultation service",
      "Organize cooking workshops in your community",
    ]
  };

  const getAIResponse = async (userMessage: string, image?: string) => {
    setIsTyping(true);
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    let response = '';

    if (image) {
      // Image analysis responses
      const imageAnalysisResponses = [
        "Based on the image you've shared, I can see fresh produce! Here's my analysis:\n\n• Quality: The items look fresh and vibrant\n• Market potential: High demand for organic produce\n• Pricing suggestion: Premium pricing due to quality\n• Storage tips: Keep in cool, dry conditions\n• Best selling times: Morning hours for maximum freshness appeal",
        "Great image! I can analyze this product for you:\n\n• Visual appeal: Very attractive presentation\n• Market category: Popular consumer item\n• Competitive advantage: Unique positioning possible\n• Recommended pricing: Mid to premium range\n• Marketing angle: Focus on quality and freshness",
        "Excellent product image! Here's my business insight:\n\n• Product positioning: High-quality market segment\n• Target audience: Health-conscious consumers\n• Seasonal demand: Year-round with peak seasons\n• Profit margins: Good potential with proper pricing\n• Cross-selling opportunities: Bundle with complementary items"
      ];
      response = imageAnalysisResponses[Math.floor(Math.random() * imageAnalysisResponses.length)];
    } else if (userMessage.toLowerCase().includes('business idea') || userMessage.toLowerCase().includes('idea')) {
      const ideas = businessIdeas[user?.role || 'customer'];
      const randomIdeas = ideas.sort(() => 0.5 - Math.random()).slice(0, 3);
      response = `Here are some great business ideas for you:\n\n${randomIdeas.map((idea, index) => `${index + 1}. ${idea}`).join('\n\n')}\n\nWould you like me to elaborate on any of these ideas or provide more specific guidance?`;
    } else if (userMessage.toLowerCase().includes('price') || userMessage.toLowerCase().includes('pricing')) {
      response = user?.role === 'shopkeeper' 
        ? "For pricing strategies, consider:\n\n• Cost-plus pricing: Add 30-50% markup\n• Competitive pricing: Research local market rates\n• Value-based pricing: Price based on customer perceived value\n• Dynamic pricing: Adjust based on demand and seasonality\n• Bundle pricing: Offer discounts for multiple items\n\nWhat specific products are you looking to price?"
        : "Here are smart shopping tips for better prices:\n\n• Compare prices across different shops\n• Look for seasonal discounts\n• Buy in bulk for better rates\n• Check for loyalty program benefits\n• Shop during off-peak hours for deals\n• Follow shops for special promotions\n\nWhat products are you interested in?";
    } else if (userMessage.toLowerCase().includes('trend') || userMessage.toLowerCase().includes('market')) {
      response = "Current market trends I'm seeing:\n\n🌱 Organic and sustainable products are in high demand\n📱 Mobile ordering and delivery services growing\n🥗 Health-conscious eating trends increasing\n🏪 Local and artisanal products preferred\n💚 Eco-friendly packaging important to consumers\n📊 Subscription-based services gaining popularity\n\nWhich trend interests you most for your business strategy?";
    } else if (userMessage.toLowerCase().includes('help') || userMessage.toLowerCase().includes('assist')) {
      response = user?.role === 'shopkeeper'
        ? "I can help you with:\n\n📊 Business analytics and insights\n💡 Product recommendations\n💰 Pricing strategies\n📈 Growth opportunities\n🎯 Marketing ideas\n📱 Technology solutions\n🤝 Customer engagement\n📸 Product image analysis\n\nWhat specific area would you like to focus on?"
        : "I can assist you with:\n\n🛒 Smart shopping strategies\n💰 Finding the best deals\n🥗 Product recommendations\n📍 Local shop discoveries\n⭐ Quality assessments\n📸 Product image analysis\n🎯 Personalized suggestions\n📊 Market insights\n\nWhat would you like help with today?";
    } else {
      // General responses
      const generalResponses = [
        "That's an interesting point! Based on current market trends, I'd suggest focusing on customer experience and quality. What specific aspect would you like to explore further?",
        "Great question! In today's market, success often comes from understanding your customers' needs. Would you like me to share some insights about customer behavior?",
        "I see what you're getting at. For sustainable business growth, consider both short-term tactics and long-term strategy. What's your primary goal right now?",
        "That's a smart approach! Market research shows that businesses focusing on value and customer satisfaction tend to perform better. How can I help you implement this?",
      ];
      response = generalResponses[Math.floor(Math.random() * generalResponses.length)];
    }

    setIsTyping(false);
    return response;
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() && !selectedImage) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage || 'Shared an image',
      timestamp: new Date(),
      image: selectedImage || undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    
    const aiResponse = await getAIResponse(inputMessage, selectedImage || undefined);
    
    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'ai',
      content: aiResponse,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, aiMessage]);
    setInputMessage('');
    setSelectedImage(null);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const quickPrompts = user?.role === 'shopkeeper' 
    ? [
        "Give me business ideas",
        "How to increase sales?",
        "Pricing strategies",
        "Market trends",
      ]
    : [
        "Best shopping tips",
        "Find good deals",
        "Product recommendations",
        "Market insights",
      ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[600px] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">AI Business Assistant</h3>
              <p className="text-sm text-green-100">Always here to help you grow</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex items-start space-x-2 max-w-[80%] ${
                message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  message.type === 'user' 
                    ? 'bg-green-500 text-white' 
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {message.type === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`rounded-2xl p-3 ${
                  message.type === 'user'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {message.image && (
                    <img
                      src={message.image}
                      alt="Shared image"
                      className="w-full max-w-xs rounded-lg mb-2"
                    />
                  )}
                  <p className="whitespace-pre-line text-sm">{message.content}</p>
                  <p className={`text-xs mt-1 ${
                    message.type === 'user' ? 'text-green-100' : 'text-gray-500'
                  }`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex items-start space-x-2">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <Bot className="w-4 h-4 text-gray-600" />
                </div>
                <div className="bg-gray-100 rounded-2xl p-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        <div className="px-4 py-2 border-t border-gray-100">
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => setInputMessage(prompt)}
                className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm hover:bg-green-100 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Image Preview */}
        {selectedImage && (
          <div className="px-4 py-2 border-t border-gray-100">
            <div className="relative inline-block">
              <img
                src={selectedImage}
                alt="Selected"
                className="w-20 h-20 object-cover rounded-lg"
              />
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center space-x-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              title="Upload image"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask me anything about business, products, or upload an image..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() && !selectedImage}
              className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatbot;