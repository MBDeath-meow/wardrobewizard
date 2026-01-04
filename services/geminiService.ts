
import { GoogleGenAI, Type } from "@google/genai";
import { ClothingItem, WeatherData, Category, UserProfile } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

// Schema for the AI response to ensure valid JSON structure
const outfitSchema = {
  type: Type.OBJECT,
  properties: {
    selectedItemIds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Array of IDs of the clothing items selected for the outfit."
    },
    reasoning: {
      type: Type.STRING,
      description: "A stylist-like explanation in Russian. Explicitly mention how the outfit aligns with the user's style preferences and if there is an interesting mix of price points/brands."
    },
    tags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: `3-4 short tags describing the vibe (e.g., Old Money, Streetwear, ${new Date().getFullYear()} Trend) in Russian.`
    }
  },
  required: ["selectedItemIds", "reasoning", "tags"]
};

// Schema for Image Analysis
const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Short descriptive name in Russian (e.g., 'Синие джинсы', 'Белая футболка')" },
    category: { 
      type: Type.STRING, 
      enum: ['Top', 'Bottom', 'Shoes', 'Outerwear', 'Accessory'],
      description: "The category of the item. Map: T-shirts/Jackets -> Top/Outerwear, Jeans/Pants -> Bottom, Sneakers/Boots -> Shoes." 
    },
    brand: { type: Type.STRING, description: "Brand name if clearly visible, otherwise empty string." },
    tags: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING }, 
      description: "3-5 descriptive tags in Russian (color, style, material)." 
    },
    seasons: {
        type: Type.ARRAY,
        items: { type: Type.STRING, enum: ['Лето', 'Зима', 'Демисезон', 'Всесезон'] },
        description: "Suitable seasons based on fabric and style. 'Лето' (shorts, linen, sandals), 'Зима' (puffer, wool, boots), 'Демисезон' (hoodies, jeans, trench), 'Всесезон' (t-shirts, accessories)."
    }
  },
  required: ["name", "category", "tags", "seasons"]
};

export const generateDailyOutfit = async (
  wardrobe: ClothingItem[],
  weather: WeatherData,
  userProfile: UserProfile,
  context: string = "casual workday with evening drinks"
): Promise<{ selectedItemIds: string[], reasoning: string, tags: string[], trendSources?: {title: string, uri: string}[] }> => {

  try {
    // If no API key is set (development), return a fallback mock response based on first available items
    if (!process.env.API_KEY) {
      console.warn("No API_KEY found. Returning mock outfit.");
      const top = wardrobe.find(i => i.category === 'Top');
      const bottom = wardrobe.find(i => i.category === 'Bottom');
      const shoes = wardrobe.find(i => i.category === 'Shoes');
      const acc = wardrobe.find(i => i.category === 'Accessory');
      
      const ids = [top, bottom, shoes, acc].filter(Boolean).map(i => i!.id);
      
      return {
        selectedItemIds: ids,
        reasoning: "Поскольку API ключ отсутствует, вот базовый вариант из вашего гардероба.",
        tags: ["Casual", "Жара", "Ходить по городу"]
      };
    }

    const model = "gemini-3-flash-preview"; 
    
    // Prepare wardrobe inventory including seasons and PRICE information
    const inventoryList = wardrobe.map(item => 
      `- ID: ${item.id}, Name: ${item.name}, Category: ${item.category}, Brand: ${item.brand || 'Unknown'}, Price: ${item.price ? item.price : 'N/A'}, Seasons: [${item.seasons.join(', ')}], Tags: ${item.tags.join(', ')}`
    ).join('\n');

    const prompt = `
      Act as a high-end personal stylist aware of the latest fashion trends.
      
      User Profile:
      - Name: ${userProfile.name}
      - Style Preferences: ${userProfile.stylePreferences?.join(', ') || 'Timeless, Stylish'}

      Context: 
      - Location/Weather: ${weather.temp}°C, ${weather.condition}.
      - Occasion: ${context}.
      - Date: ${new Date().toLocaleDateString()}.
      
      Goal: Create the most stylish outfit possible from the User's Wardrobe below.

      CRITICAL RULES:
      1. Weather Compatibility: 
         - If Temp > 20°C: STRICTLY exclude items marked only as 'Зима' or 'Демисезон' (unless it's a light evening layer). Prefer 'Лето' and 'Всесезон'.
         - If Temp < 5°C: STRICTLY exclude items marked only as 'Лето'. Ensure there is an 'Outerwear' or warm 'Top' marked 'Зима' or 'Демисезон'.
         - If Temp 5-15°C: Prioritize 'Демисезон'.
      
      2. Style & Price Balance:
         - Adhere to the user's Style Preferences: '${userProfile.stylePreferences?.join(', ') || 'General'}'.
         - Consider the 'Price' and 'Brand' of items if available.
         - Aim for a balanced look. For example, if the user likes 'High-Low Mix', combine premium/expensive items with basic/affordable ones.
         - Do not sacrifice style for price, but use price context to create a smarter outfit (e.g., suggesting a statement piece).

      Step 1: Use Google Search to find current fashion trends for men's/women's outfits (infer from wardrobe) suitable for this specific weather and occasion in ${new Date().getFullYear()}. Look for what is trending in street style, popular brand lookbooks (like Zara, Massimo Dutti, Uniqlo trends), or fashion blogs.
      
      Step 2: Select items from the 'Available Wardrobe' that best match these identified trends, the weather rules, and the User's style/price preferences.
      
      Available Wardrobe:
      ${inventoryList}
      
      Step 3: Return the result in JSON format. In the 'reasoning', EXPLAIN why this combination works for the WEATHER, trends, and USER PREFERENCES (mentioning price balance if relevant).
    `;

    const response = await genAI.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: outfitSchema
      }
    });

    const jsonText = response.text || "{}";
    const result = JSON.parse(jsonText);

    // Extract grounding chunks (Sources)
    let trendSources: { title: string; uri: string }[] = [];
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      trendSources = response.candidates[0].groundingMetadata.groundingChunks
        .map((chunk: any) => {
          if (chunk.web) {
            return { title: chunk.web.title, uri: chunk.web.uri };
          }
          return null;
        })
        .filter((item: any) => item !== null);
    }

    return { ...result, trendSources };

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback in case of error
    return {
      selectedItemIds: wardrobe.slice(0, 3).map(i => i.id),
      reasoning: "Не удалось соединиться со стилистом, но вот классический образ.",
      tags: ["Оффлайн", "Базовый"]
    };
  }
};

export const analyzeClothingImage = async (base64Image: string): Promise<{
    name: string, 
    category: string, 
    brand: string, 
    tags: string[],
    seasons: string[]
}> => {
    try {
        if (!process.env.API_KEY) {
            // Mock response if no key
            return {
                name: "Тестовая вещь",
                category: "Top",
                brand: "Unknown",
                tags: ["test", "mock"],
                seasons: ["Всесезон"]
            };
        }

        const model = "gemini-3-flash-preview";
        
        const imagePart = {
            inlineData: {
                mimeType: "image/jpeg",
                data: base64Image
            }
        };

        const prompt = "Analyze this clothing item image. Identify the Item Name (in Russian), Category (Top, Bottom, Shoes, Outerwear, Accessory), Brand (if visible, else empty), Tags (in Russian), and Seasons (Лето, Зима, Демисезон, Всесезон).";

        const response = await genAI.models.generateContent({
            model: model,
            contents: {
                parts: [imagePart, { text: prompt }]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: analysisSchema
            }
        });

        const jsonText = response.text || "{}";
        return JSON.parse(jsonText);

    } catch (error) {
        console.error("Image Analysis Error:", error);
        return {
            name: "Новая вещь",
            category: "Top",
            brand: "",
            tags: [],
            seasons: ["Всесезон"]
        };
    }
}