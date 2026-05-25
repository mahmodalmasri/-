/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { User } from '../db/schema';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User as UserIcon, 
  HelpCircle, 
  Cpu, 
  Volume2, 
  RefreshCw 
} from 'lucide-react';

interface GeminiCompanionProps {
  currentUser: User;
}

interface Message {
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
  isSimulated?: boolean;
}

const PRESETS = [
  'كيف أتجنب طروء اللحن الخفي في قراءة المد الجائز المنفصل؟',
  'أريد طريقة ميسرة لترسيخ وتكرار سورة النساء والآيات الطوال.',
  'ما هي أفضل التدابير لتنظيم الأوراد الأسبوعية وزيادة نقاط التحفيز؟'
];

export default function GeminiCompanion({ currentUser }: GeminiCompanionProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: `مرحباً بك يا ${currentUser.name} في كنف المساعد القرآني والتربوي الذكي! 🌺\n\nأنا هنا لخدمتك وإجابتك على أحكام التدوين ومخارج الحروف، أو وضع خطط الحفظ وتفسير الآيات. كيف يمكنني إعانتك اليوم؟`,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMockMode, setIsMockMode] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // جلب حالة وتوافر مفتاح Gemini API من خادمنا الداخلي
  useEffect(() => {
    fetch('/api/gemini/status')
      .then(res => res.json())
      .then(data => {
        setIsMockMode(data.isMockMode);
      })
      .catch(() => {
        setIsMockMode(true);
      });
  }, []);

  // تمرير التلقائي لأسفل المحادثة
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    // إضافة رسالة المستخدم
    const newMsg: Message = {
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/gemini/companion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          context: {
            user_name: currentUser.name,
            role: currentUser.role,
            points_balance: currentUser.points || 0,
            badges_earned: currentUser.badges || []
          }
        })
      });

      const data = await response.json();
      
      setMessages(prev => [
        ...prev,
        {
          sender: 'ai',
          text: data.text || 'عذراً، لم أستطع تكوين الرد الذكي بالشكل المطلوب الآن، يرجى المحاولة مرة أخرى.',
          timestamp: new Date(),
          isSimulated: data.isSimulated
        }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'ai',
          text: 'حصل بروتوكول اتصال بالخادم المساعد، جاري توجيهك بالوضع الداخلي للمواصلة الدافئة.',
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm mb-6 flex flex-col h-[520px] font-sans">
      
      {/* هيدر الكرت الذكي */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-purple-50 text-purple-700 rounded-xl relative">
            <Bot className="w-5 h-5 animate-pulse" />
            <Sparkles className="w-2.5 h-2.5 text-amber-500 absolute top-1 right-1" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
              مساعد التحفيظ والقرآن الذكي
            </h3>
            <p className="text-[10px] text-gray-500">مرافقة الأوراد والحفظ بذكاء اصطناعي تفاعلي موثق</p>
          </div>
        </div>

        {/* مؤشر حالة الاتصال ومود Gemini */}
        <div className="flex items-center gap-1.5">
          {isMockMode ? (
            <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              <Cpu className="w-3 h-3 text-slate-500" /> وضع المحاكاة
            </span>
          ) : (
            <span className="bg-purple-100 text-purple-700 text-[10px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
              <Sparkles className="w-3 h-3 text-amber-500" /> متصل بـ Gemini 3.5
            </span>
          )}
        </div>
      </div>

      {/* خلاصة الرسائل */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto custom-scroll p-4 space-y-4 my-3 bg-gray-50/70 border border-gray-100 rounded-2xl"
      >
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'mr-auto flex-row-reverse' : 'ml-auto'}`}
          >
            {/* الأيقونة */}
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
              msg.sender === 'user' ? 'bg-emerald-800 text-white' : 'bg-purple-600 text-white'
            }`}>
              {msg.sender === 'user' ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* محتوى النص البابلي */}
            <div className="space-y-1">
              <div className={`p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                msg.sender === 'user' 
                  ? 'bg-emerald-800 text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 border-2 border-slate-100 rounded-tl-none'
              }`}>
                {msg.text}
              </div>
              
              <div className={`text-[9px] text-gray-400 flex items-center gap-1 ${
                msg.sender === 'user' ? 'justify-start' : 'justify-end'
              }`}>
                <span>{msg.timestamp.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                {msg.sender === 'ai' && msg.isSimulated && (
                  <span className="text-amber-550">(نموذج توجيهي)</span>
                )}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 max-w-[70%] ml-auto">
            <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center animate-spin">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div className="bg-white text-gray-600 border border-slate-200 text-xs p-3 rounded-2xl rounded-tl-none">
              يتأمل المساعد في كلماتك العطرة لصيغ أنفع خطة...
            </div>
          </div>
        )}
      </div>

      {/* الأسئلة الجاهزة المسبقة للنقر الفوري لتذوق السلاسة */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-1 px-1 custom-scroll shrink-0 border-t border-gray-100 pt-3">
        <span className="text-[10px] text-gray-400 font-bold whitespace-nowrap shrink-0">اسأل فورياً:</span>
        {PRESETS.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(p)}
            disabled={isLoading}
            className="bg-purple-50 hover:bg-purple-100 border border-purple-100/50 text-purple-950 px-2.5 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap cursor-pointer hover:shadow-xs transition-colors shrink-0"
          >
            {p}
          </button>
        ))}
      </div>

      {/* حقل الإدخال والإرسال */}
      <div className="flex items-center gap-2 mt-3 shrink-0">
        <input
          id="companion-chat-input"
          type="text"
          placeholder="تحدث معي، اسأل عن أحكام التجويد، أو خطط حفظ الأجزاء..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputText)}
          disabled={isLoading}
          className="flex-1 text-xs border border-gray-200 px-4 py-3 bg-gray-50 rounded-xl focus:bg-white focus:outline-none focus:border-purple-600 placeholder-gray-400 font-medium"
        />

        <button
          id="companion-chat-send"
          onClick={() => handleSendMessage(inputText)}
          disabled={isLoading || !inputText.trim()}
          className="bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-xl transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
