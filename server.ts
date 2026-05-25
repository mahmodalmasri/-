/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// تحميل متغيرات البيئة
dotenv.config();

const isProd = process.env.NODE_ENV === 'production';
const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // تهيئة عميل Gemini الكفء مع إرسال محدد العميل للاستخدام الإحصائي
  let ai: GoogleGenAI | null = null;
  const initGeminiClient = () => {
    if (!ai) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
        ai = new GoogleGenAI({
          apiKey: apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
      }
    }
    return ai;
  };

  // API 1: فحص حالة المساعد الذكي وصلاحيته
  app.get('/api/gemini/status', (req, res) => {
    const isMock = !process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY';
    res.json({
      status: 'active',
      isMockMode: isMock,
      message: isMock ? 'وضع المحاكاة التفاعلية نشط' : 'اتصال الذكاء الاصطناعي الحقيقي مستقر ونشط'
    });
  });

  // API 2: المساعد الفوري للتسميع والتجويد
  app.post('/api/gemini/companion', async (req, res) => {
    const { prompt, context } = req.body;
    
    // التحقق من توافر المفتاح الحقيقي
    const geminiClient = initGeminiClient();

    if (!geminiClient) {
      // ردود محاكاة فورية ذكية وغنية باللغة العربية في حال عدم توفر المفتاح الحقيقي
      // لضمان تقديم تجربة مستخدم كاملة وجميلة تليق بالمنصة
      setTimeout(() => {
        let simulatedReply = '';
        const lowercasePrompt = prompt.toLowerCase();
        
        if (lowercasePrompt.includes('تسميع') || lowercasePrompt.includes('حفظ')) {
          simulatedReply = `أحسنتم بارك الله فيكم! لحفظ القرآن الكريم بشكل راسخ ومستقر، أنصحكم باتباع خطة خماسية واعدة:
1. **الربط المتين**: اقرأ الآيات المرصودة خمس مرات بتركيز كامل قبل البدء بالاستظهار.
2. **الاستماع المتكرر**: استمع للشيخ الحصري أو المنشاوي بتمكين فائق لضبط مخارج الحروف والغُنن.
3. **التكرار**: كرر الآية الواحدة 10 مرات، ثم اربطها بالتي قبلها.
4. **المراجعة الدورية**: دمج المراجعة في صلوات النوافل والتراويح.
5. **شريك الحفظ**: تفضل بالاستفادة من «رحلتي مع القرآن» لتسجيل أخطاء التجويد وإرسال النتيجة فورياً لولي أمرك لمتابعة تمكين الورد اليومي بنجاح.`;
        } else if (lowercasePrompt.includes('تجويد') || lowercasePrompt.includes('لحن') || lowercasePrompt.includes('مد')) {
          simulatedReply = `وعليكم السلام ورحمة الله وبركاته. التجويد هو حلية القراءة وزينة الأداء. إليك تفصيل ما سألت عنه:
- **اللحن الجلي**: هو خطأ يطرأ على الألفاظ والتشكيل ويخل بالمعنى (مثل فتح التاء في "صراط الذين أنعمتَ عليهم" لتصبح أنعمتُ)، وهو محرم باتفاق القراء.
- **اللحن الخفي**: هو خطأ يطرأ على كمال النطق ولا يفسد المعنى كترك الغنة وقصر المدود، وينبغي للقارئ المتقن تجنبه ليعطي الحرف كامل حقه ومستحقه.
- نسعد بتقديم نظام رصد الأخطاء التابع للمشرف بحلقتكم لتصحيح هذه التلاوة غداً إن شاء الله بالتسميع المباشر بالمسجد.`;
        } else {
          simulatedReply = `مرحباً بك في منصة المراكز القرآنية الذكية! أنا مستشارك الذكي المعتمد لمرافقة رحلتك الإيمانية مع القرآن الكريم. 
بناءً على مشاركتك، يسعدني جداً توجيهك بأقصر طرق الارتقاء في الحلقات وتفادي عقبات التلعثم أو النسيان. 
يمكنك تفقد خطتك الفردية الحالية المعتمدة بمركزنا، والتواصل مع منشئ التسميع بالمنصة لمعالجة أي تلعثم بالقرآن. نسأل الله لكم التوفيق والتيسير الهادف.`;
        }

        res.json({ text: simulatedReply, isSimulated: true });
      }, 800);
      return;
    }

    try {
      // توجيه الطلب لنماذج Gemini 3.5 الفعالة
      const systemInstruction = `أنت "مستشار التحفيظ الذكي" لمنصة إدارة المراكز القرآنية الذكية. 
مهمتك تقديم نصائح بالغة الدقة والأهمية للطلاب وأولياء الأمور والمعلمين باللغة العربية الفصحى الجميلة والدافئة وتتميز بحفاوة إسلامية. 
ساعد بوضع خطط الحفظ، تفسير معاني الآيات من المأثور بتبسيط كبير، شرح أحكام التجويد (مخارج الحروف، الإظهار، الإدغام، المدود، التلقين، تلافي اللحن الجلي والخفي)، ورفع همم الطلاب.
سياق المستخدم الحالي: ${JSON.stringify(context || {})}`;

      const response = await geminiClient.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ text: response.text || '', isSimulated: false });
    } catch (error: any) {
      console.error('Error in Gemini API route:', error);
      res.status(500).json({ error: error?.message || 'تعذر الاتصال بذكاء اصطناعي حقيقي حالياً.' });
    }
  });

  // تكوين معالج Vite في التطوير لضمان التشغيل بسلاسة
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // تشغيل الستاتيك الفعلي في وضع الإنتاج الكلي 
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express and Vite server running on http://localhost:${PORT}`);
  });
}

startServer();
