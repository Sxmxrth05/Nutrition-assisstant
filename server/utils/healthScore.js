exports.calculateHealthScore = (foodData) => {
  let score = 100;
  
  // Penalize Nutri-Score (a=0, e=30)
  const nutriMap = { 'a': 0, 'b': 5, 'c': 10, 'd': 20, 'e': 30 };
  score -= (nutriMap[foodData.nutriscore_grade] || 10);

  // Penalize Sugar (>10g is bad)
  const sugar = foodData.nutriments?.sugars_100g || 0;
  if (sugar > 10) score -= 10;
  if (sugar > 25) score -= 15;

  return Math.max(0, Math.min(score, 100)); // Keep between 0-100
};