import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { initialProducts } from './src/data/initialProducts';
import { Product, Order, DashboardStats } from './src/types';

// In-Memory Database State
let dbProducts: Product[] = [...initialProducts];

// Preseed some dummy historical orders for beautiful visual charts in admin dashboard
const preseededOrders: Order[] = [
  {
    id: 'ord-1001',
    customerName: 'Aria Taylor',
    customerEmail: 'aria.t@gmail.com',
    items: [
      {
        productId: 'prod-ts-mastery',
        title: 'TypeScript Advanced Mastery',
        price: 29.99,
        quantity: 1,
        downloadUrl: '/downloads/prod-ts-mastery.pdf',
        licenseKey: 'KEYS-TS-893A-981F-ARIA'
      }
    ],
    totalAmount: 29.99,
    paymentId: 'ch_sim_87A1BC9F',
    createdAt: '2026-05-20T14:30:00Z'
  },
  {
    id: 'ord-1002',
    customerName: 'Robert Vance',
    customerEmail: 'robert.v@outlook.com',
    items: [
      {
        productId: 'prod-fullstack-dev',
        title: 'Full Stack React & Tailwind Bootcamp',
        price: 99.00,
        quantity: 1,
        downloadUrl: '/downloads/prod-fullstack-dev.zip',
        licenseKey: 'KEYS-FS-11A0-77B2-ROBT'
      },
      {
        productId: 'prod-agile-guide',
        title: 'The Modern Agile Product Guide',
        price: 19.49,
        quantity: 1,
        downloadUrl: '/downloads/prod-agile-guide.pdf',
        licenseKey: 'KEYS-AG-332D-A81E-ROBT'
      }
    ],
    totalAmount: 118.49,
    paymentId: 'ch_sim_01FA75C2',
    createdAt: '2026-05-22T09:15:00Z'
  },
  {
    id: 'ord-1003',
    customerName: 'Emma Watson',
    customerEmail: 'emma@gmail.com',
    items: [
      {
        productId: 'prod-uiux-design',
        title: 'UI/UX Design Fundamentals',
        price: 49.00,
        quantity: 1,
        downloadUrl: '/downloads/prod-uiux-design.zip',
        licenseKey: 'KEYS-UI-66EF-9321-EMMA'
      }
    ],
    totalAmount: 49.00,
    paymentId: 'ch_sim_25EFD390',
    createdAt: '2026-05-24T18:45:00Z'
  },
  {
    id: 'ord-1004',
    customerName: 'Kenji Suzuki',
    customerEmail: 'kenji.s@yahoo.co.jp',
    items: [
      {
        productId: 'prod-saas-template',
        title: 'NextJS SaaS Blueprint Kit',
        price: 79.00,
        quantity: 1,
        downloadUrl: '/downloads/prod-saas-template.zip',
        licenseKey: 'KEYS-NS-5509-CD91-KENJ'
      }
    ],
    totalAmount: 79.00,
    paymentId: 'ch_sim_99B41AA0',
    createdAt: '2026-05-25T11:05:00Z'
  }
];

let dbOrders: Order[] = [...preseededOrders];

// Helper to access Gemini securely without crashing if the secret isn't configured
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // 1. GET ALL PRODUCTS
  app.get('/api/products', (req, res) => {
    res.json(dbProducts);
  });

  // 2. CREATE A PRODUCT
  app.post('/api/products', (req, res) => {
    const newProduct: Product = {
      ...req.body,
      id: `prod-${Date.now()}`,
      salesCount: 0,
      createdAt: new Date().toISOString(),
      isActive: true
    };
    dbProducts.unshift(newProduct);
    res.status(201).json(newProduct);
  });

  // 3. EDIT A PRODUCT
  app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const index = dbProducts.findIndex((p) => p.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }
    dbProducts[index] = {
      ...dbProducts[index],
      ...req.body
    };
    res.json(dbProducts[index]);
  });

  // 4. DELETE A PRODUCT
  app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const index = dbProducts.findIndex((p) => p.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }
    // Delete or toggle status
    dbProducts.splice(index, 1);
    res.json({ message: 'Product deleted successfully', id });
  });

  // 5. SECURE SIMULATED CHECKOUT
  app.post('/api/checkout', (req, res) => {
    const { customerName, customerEmail, cartItems } = req.body;
    if (!customerName || !customerEmail || !cartItems || cartItems.length === 0) {
      return res.status(400).json({ error: 'Missing required checkout information.' });
    }

    // Process and calculate payments dynamically from in-memory prices to ensure security
    let computedTotalValue = 0;
    const orderItems = [];

    for (const item of cartItems) {
      const liveProduct = dbProducts.find((p) => p.id === item.product.id);
      if (!liveProduct) {
        return res.status(400).json({ error: `Product ${item.product.title} is no longer available.` });
      }

      const quantity = item.quantity || 1;
      const price = liveProduct.price;
      computedTotalValue += price * quantity;

      // Increment live in-memory product sales counter
      liveProduct.salesCount += quantity;

      // Construct verified order item line
      const extension = liveProduct.type === 'ebook' ? '.pdf' : '.zip';
      const lowercaseName = liveProduct.title.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const mockKey = `KEYS-${liveProduct.title.substring(0, 2).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}-${customerName.substring(0, 4).toUpperCase()}`;

      orderItems.push({
        productId: liveProduct.id,
        title: liveProduct.title,
        price: price,
        quantity: quantity,
        downloadUrl: `/downloads/${lowercaseName}${extension}`,
        licenseKey: mockKey
      });
    }

    // Build finalized order record
    const newOrder: Order = {
      id: `ord-${1000 + dbOrders.length + 1}`,
      customerName,
      customerEmail,
      items: orderItems,
      totalAmount: Math.round(computedTotalValue * 100) / 100,
      paymentId: `ch_sim_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      createdAt: new Date().toISOString()
    };

    dbOrders.push(newOrder);

    // Return invoice receipt detail
    res.status(201).json({
      success: true,
      message: 'Secure payment processed successfully.',
      order: newOrder
    });
  });

  // 6. DASHBOARD & SALES STATISTICS
  app.get('/api/stats', (req, res) => {
    const stats: DashboardStats = {
      totalRevenue: Number(dbOrders.reduce((sum, o) => sum + o.totalAmount, 0).toFixed(2)),
      totalSales: dbOrders.reduce((sum, o) => sum + o.items.reduce((acc, i) => acc + i.quantity, 0), 0),
      totalProducts: dbProducts.length,
      ebookSales: dbOrders.reduce((sum, o) => sum + o.items.reduce((acc, i) => {
        const prod = dbProducts.find(p => p.id === i.productId);
        return acc + ((prod?.type === 'ebook') ? i.quantity : 0);
      }, 0), 0),
      courseSales: dbOrders.reduce((sum, o) => sum + o.items.reduce((acc, i) => {
        const prod = dbProducts.find(p => p.id === i.productId);
        return acc + ((prod?.type === 'course') ? i.quantity : 0);
      }, 0), 0),
      salesByDate: []
    };

    // Calculate sales grouped by date for charts
    const dateMap: { [key: string]: number } = {};
    dbOrders.forEach((order) => {
      const dateStr = new Date(order.createdAt).toISOString().split('T')[0];
      dateMap[dateStr] = (dateMap[dateStr] || 0) + order.totalAmount;
    });

    stats.salesByDate = Object.entries(dateMap)
      .map(([date, amount]) => ({ date, amount: Math.round(amount * 100) / 100 }))
      .sort((a, b) => a.date.localeCompare(b.date));

    res.json(stats);
  });

  // 7. GET COMPLETED ORDERS (ADMIN)
  app.get('/api/orders', (req, res) => {
    res.json(dbOrders);
  });

  // 8. AI DESCRIPTION ENHANCER (ADMIN)
  app.post('/api/ai-enhance', async (req, res) => {
    const { title, type, keywords } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Title is required for enhancement.' });
    }

    const client = getGeminiClient();
    if (!client) {
      // Graceful fallback description if GEMINI_API_KEY is not configured
      return res.json({
        description: `This premium ${type || 'digital product'} titled "${title}" offers practical strategies, actionable checklists, and comprehensive frameworks designed to accelerate your growth. Perfect for developers, architects, and remote professionals seeking real results.`,
        tags: [type || 'Digital', 'Technology', 'Self-development']
      });
    }

    try {
      const prompt = `You are a professional copywriter specialized in selling digital products and e-books online. 
Create an engaging, persuasive, high-converting product description (2 to 3 sentences, around 45-60 words) and list 4 associated trending search tags.
Title of Product: "${title}"
Type of Product: "${type || 'digital resource'}"
Included Keywords/Key ideas: "${keywords || 'expert advice, professional growth'}"

Respond STRICTLY in JSON format with these exact keys:
{
  "description": "persuasive description string here",
  "tags": ["tag1", "tag2", "tag3", "tag4"]
}`;

      const response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      const jsonText = response.text || '';
      const resultObj = JSON.parse(jsonText.trim());
      res.json(resultObj);
    } catch (err: any) {
      console.error('Gemini explanation enhancement failed:', err);
      res.status(500).json({ error: 'Failed to generate copy from Gemini' });
    }
  });

  // 9. AI RECOMMENDATION ASSISTANT (CLIENT/SHOPPER CHAT)
  app.post('/api/recommend', async (req, res) => {
    const { messageHistory } = req.body;
    if (!messageHistory || messageHistory.length === 0) {
      return res.status(400).json({ error: 'Message history is required.' });
    }

    const client = getGeminiClient();
    if (!client) {
      return res.json({
        text: "Hi there! I am the Coursezy Smart Assistant. To get personalized, dynamic recommendations, please make sure your **GEMINI_API_KEY** is configured in your Secrets panel. In the meantime, I highly recommend checking out our **TypeScript Advanced Mastery** ebook or the complete **Full Stack React Bootcamp**!"
      });
    }

    try {
      // Build catalog context for the LLM
      const catalogInfo = dbProducts
        .filter(p => p.isActive)
        .map(p => `- [${p.type.toUpperCase()}] "${p.title}" by ${p.author} ($${p.price}) - Description: ${p.description}`)
        .join('\n');

      const systemInstruction = `You are the friendly, expert online counselor and shopping assistant for "Coursezy", a premium portal for digital products and developer e-books.
Your task is to recommend appropriate resources from our active catalog to users based on their requests, questions, or current technology goals.

ACTIVE PRODUCT CATALOG:
${catalogInfo}

INSTRUCTIONS:
1. Speak in a helpful, conversational, professional tone. Avoid using developer jargon where unnecessary.
2. Recommend ONLY products from the list above. Highlight their concrete value.
3. Keep answers compact, short, and visually appealing using standard bullet points of recommended items.
4. If they ask for something not present in our catalog, kindly guide them to the closest alternative catalog resource (e.g. recommend CSS template for visual design, Python/TypeScript ebook for advanced languages).`;

      // Build conversation turn strings
      const formattedContents = messageHistory.map((msg: any) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: formattedContents,
        config: {
          systemInstruction: systemInstruction,
        }
      });

      res.json({ text: response.text });
    } catch (err: any) {
      console.error('Assistant chat failure:', err);
      res.status(500).json({ error: 'AI Assistant failed' });
    }
  });

  // Integrate Vite for development, or serve standard build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Coursezy Full Stack Server running on http://localhost:${PORT}`);
  });
}

startServer();
