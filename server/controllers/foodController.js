const axios = require('axios');
const { calculateHealthScore } = require('../utils/healthScore');
const { checkDietSuitability } = require('../utils/dietChecker');

exports.searchFood = async (req, res) => {
  const { query, type, forbidden } = req.query;

  try {
    // 1. FETCH MAIN PRODUCT
    console.log(`Fetching ${query}...`);
    const apiUrl = type === 'barcode'
      ? `https://world.openfoodfacts.org/api/v0/product/${query}.json`
      : `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${query}&search_simple=1&action=process&json=1`;

    const response = await axios.get(apiUrl);
    
    let rawData;
    if (type === 'barcode') {
      if (response.data.status === 0) return res.status(404).json({ message: 'Food not found' });
      rawData = response.data.product;
    } else {
      if (response.data.count === 0) return res.status(404).json({ message: 'Food not found' });
      rawData = response.data.products[0];
    }

    // 2. PROCESS MAIN PRODUCT (Now with MORE Info)
    const processedFood = {
      barcode: rawData.code || 'N/A',
      name: rawData.product_name || 'Unknown Food',
      brand: rawData.brands || 'Unknown Brand',
      image: rawData.image_url,
      nutriScore: rawData.nutriscore_grade || 'e',
      ecoScore: rawData.ecoscore_grade || 'e',
      category: rawData.categories_tags?.[0], // We need this to find alternatives
      // --- MORE INFO ADDED HERE ---
      ingredientsText: rawData.ingredients_text || 'Ingredients not listed.',
      ingredients: rawData.ingredients_tags || [], // e.g., ["en:milk", "en:sugar"]
      allergens: rawData.allergens_tags || [],     // e.g., ["en:milk"]
      additives: rawData.additives_tags?.map(t => t.replace('en:', '').toUpperCase()) || [],
      nutrientLevels: rawData.nutrient_levels || {}, // high/moderate/low fat, etc.
      nutrients: {
        calories: rawData.nutriments['energy-kcal_100g'] || 0,
        protein: rawData.nutriments.proteins_100g || 0,
        carbs: rawData.nutriments.carbohydrates_100g || 0,
        sugar: rawData.nutriments.sugars_100g || 0,
        fat: rawData.nutriments.fat_100g || 0,
        sodium: rawData.nutriments.sodium_100g || 0,
      }
    };

    // 3. CHECK SUITABILITY
    const forbiddenList = forbidden ? forbidden.split(',') : [];
    const suitability = checkDietSuitability(processedFood, forbiddenList);
    const healthScore = calculateHealthScore(rawData);

    // 4. FIND ALTERNATIVE (If unsuitable)
    let alternative = null;
    
    if (!suitability.isSuitable && processedFood.category) {
      console.log(`Searching for alternative in category: ${processedFood.category}`);
      
      // FIX 1: Request 'ingredients_tags' and 'allergens_tags' in this URL
      const altUrl = `https://world.openfoodfacts.org/api/v2/search?categories_tags=${processedFood.category}&sort_by=popularity&page_size=20&fields=code,product_name,brands,image_url,nutriscore_grade,ingredients_text,ingredients_tags,allergens_tags,additives_tags,nutriments&json=true`;
      
      try {
        const altRes = await axios.get(altUrl);
        const candidates = altRes.data.products;

        // Find the first candidate that PASSES the diet check
        for (let item of candidates) {
          // Skip the original product itself
          if (item.code === processedFood.barcode) continue;

          // FIX 2: construct the object with ALL tags for the checker
          const itemProcessed = { 
            ingredientsText: item.ingredients_text || '',
            ingredients: item.ingredients_tags || [], // Now we have the system tags!
            allergens: item.allergens_tags || [],     // Now we have the allergen tags!
            additives: item.additives_tags || []
          };
          
          const altSuitability = checkDietSuitability(itemProcessed, forbiddenList);

          // If safe, pick it!
          if (altSuitability.isSuitable) {
            alternative = {
              name: item.product_name,
              brand: item.brands,
              image: item.image_url,
              nutriScore: item.nutriscore_grade,
              calories: item.nutriments['energy-kcal_100g'],
              barcode: item.code, 
              reason: "This is a safe, popular alternative."
            };
            break; // Stop looking after finding the first SAFE one
          }
        }
      } catch (err) {
        console.error("Error finding alternative:", err.message);
      }
    }

    // 5. SEND RESPONSE
    res.json({
      source: 'api',
      data: processedFood,
      customScore: healthScore,
      suitability: suitability,
      alternative: alternative // <--- Sending the suggestion
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};