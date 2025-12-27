import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Scan, Leaf, AlertCircle, Settings, Moon, Sun, ChevronRight, X, Info, ThumbsUp } from 'lucide-react';
import BarcodeScanner from '../components/BarcodeScanner';

export default function Home() {
  // --- STATE ---
  const [query, setQuery] = useState('');
  const [foodData, setFoodData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');
  
  // Custom Diet State
  const [forbiddenText, setForbiddenText] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  // Dark Mode State
  const [darkMode, setDarkMode] = useState(false);

  // --- HANDLERS ---
  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  const searchFood = async (searchTerm) => {
    const term = searchTerm || query;
    if (!term) return;

    setLoading(true);
    setError('');
    setFoodData(null);

    try {
      const type = /^\d+$/.test(term) ? 'barcode' : 'name';
      const res = await axios.get(`http://localhost:5000/api/v1/food/search`, {
        params: { 
          query: term, 
          type,
          forbidden: forbiddenText 
        }
      });
      setFoodData(res.data);
    } catch (err) {
      console.error(err);
      setError('Food not found. Please try another name or barcode.');
    } finally {
      setLoading(false);
    }
  };

  const handleScanResult = (barcode) => {
    setIsScanning(false);
    setQuery(barcode);
    searchFood(barcode);
  };

  // Helper for Badge Color
  const getScoreColor = (score) => {
    if (score >= 80) return 'bg-gradient-to-br from-green-400 to-green-600 shadow-green-500/30';
    if (score >= 50) return 'bg-gradient-to-br from-yellow-400 to-orange-500 shadow-yellow-500/30';
    return 'bg-gradient-to-br from-red-400 to-red-600 shadow-red-500/30';
  };

  // --- RENDER ---
  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen transition-colors duration-300 bg-gray-50 dark:bg-gray-900 font-sans text-gray-800 dark:text-gray-100 relative overflow-x-hidden">
        
        {/* Background Decorative Blob */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-green-400/20 dark:bg-green-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />

        {/* --- NAV / HEADER --- */}
        <nav className="flex justify-between items-center p-6 max-w-5xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold">N</div>
            <span className="text-xl font-bold tracking-tight text-gray-800 dark:text-white">NutriAssist</span>
          </div>
          <button 
            onClick={toggleTheme} 
            className="p-3 rounded-full bg-white dark:bg-gray-800 shadow-sm hover:shadow-md transition text-gray-600 dark:text-gray-300"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </nav>

        <main className="max-w-3xl mx-auto px-4 pb-20 mt-8">
          
          {/* --- HERO TEXT --- */}
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400">
              Eat Smarter, <br/> Live Better.
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              Scan barcodes or search to uncover hidden ingredients.
            </p>
          </div>

          {/* --- SETTINGS TOGGLE --- */}
          <div className="flex justify-center mb-6">
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                showSettings 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 shadow-sm hover:shadow'
              }`}
            >
              <Settings size={16} />
              {showSettings ? 'Close Filters' : 'Customize Diet'}
            </button>
          </div>

          {/* --- SETTINGS PANEL --- */}
          {showSettings && (
            <div className="mb-8 p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 animate-fade-in-down">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-gray-800 dark:text-white">Forbidden Ingredients</h3>
                  <p className="text-xs text-gray-400 mt-1">We'll warn you if food contains these items.</p>
                </div>
                <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-red-500"><X size={18}/></button>
              </div>
              <textarea
                className="w-full p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none transition-all dark:text-white"
                placeholder="e.g. peanuts, milk, sugar, palm oil..."
                rows="2"
                value={forbiddenText}
                onChange={(e) => setForbiddenText(e.target.value)}
              />
            </div>
          )}

          {/* --- SEARCH INPUT --- */}
          <div className="relative shadow-2xl shadow-gray-200/50 dark:shadow-black/50 rounded-2xl mb-12 group">
            <input
              type="text"
              placeholder="Search food (e.g. Oreo) or scan..."
              className="w-full h-16 pl-6 pr-32 rounded-2xl bg-white dark:bg-gray-800 text-gray-800 dark:text-white text-lg focus:outline-none focus:ring-2 focus:ring-green-500/50 transition-all placeholder:text-gray-400"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchFood()}
            />
            
            <div className="absolute right-2 top-2 bottom-2 flex gap-2">
              <button 
                onClick={() => setIsScanning(true)}
                className="w-12 h-12 flex items-center justify-center rounded-xl text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-gray-700 transition"
                title="Scan Barcode"
              >
                <Scan size={24} />
              </button>
              <button
                onClick={() => searchFood()}
                className="w-12 h-12 flex items-center justify-center rounded-xl bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-500/30 transition-all active:scale-95"
              >
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Search size={24} />}
              </button>
            </div>
          </div>

          {/* --- ERROR --- */}
          {error && (
            <div className="p-4 mb-8 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl flex items-center gap-3 text-red-600 dark:text-red-400 animate-pulse">
              <AlertCircle />
              {error}
            </div>
          )}

          {/* --- RESULTS CARD --- */}
          {foodData && (
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700 animate-fade-in-up">
              
              {/* 1. PRODUCT HEADER */}
              <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center border-b border-gray-100 dark:border-gray-700">
                <div className="relative w-40 h-40 bg-white p-4 rounded-2xl shadow-inner flex items-center justify-center">
                  <img 
                    src={foodData.data.image || 'https://placehold.co/400?text=No+Image'} 
                    alt={foodData.data.name} 
                    className="w-full h-full object-contain mix-blend-multiply" 
                  />
                </div>

                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-3xl font-bold text-gray-800 dark:text-white leading-tight mb-2">{foodData.data.name}</h2>
                  <p className="text-gray-500 dark:text-gray-400 font-medium text-lg mb-4">{foodData.data.brand}</p>
                  
                  {/* Suitability Badge */}
                  {foodData.suitability && !foodData.suitability.isSuitable ? (
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 rounded-lg border border-red-100 dark:border-red-800 text-sm font-medium">
                      <AlertCircle size={16} />
                      {foodData.suitability.reasons[0]}
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg border border-green-100 dark:border-green-800 text-sm font-medium">
                      <Leaf size={16} /> Suitable for you
                    </div>
                  )}
                </div>

                {/* Score Circle */}
                <div className="flex flex-col items-center justify-center">
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-xl ${getScoreColor(foodData.customScore)}`}>
                    {foodData.customScore}
                  </div>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-3">Health Score</span>
                </div>
              </div>

             {/* 2. ALTERNATIVE SUGGESTION (Clickable) */}
              {foodData.alternative && (
                <div 
                  onClick={() => {
                    setQuery(foodData.alternative.barcode); // Update search bar text
                    searchFood(foodData.alternative.barcode); // Trigger search
                    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to top
                  }}
                  className="group cursor-pointer p-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/10 border-b border-green-100 dark:border-green-800/30 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-green-100 dark:bg-green-800 rounded-full text-green-600 dark:text-green-300 group-hover:scale-110 transition-transform">
                      <ThumbsUp size={24} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-green-800 dark:text-green-400 mb-1 flex items-center gap-2">
                        Better Alternative Found!
                        <span className="text-xs font-normal bg-white dark:bg-black/20 px-2 py-0.5 rounded-full border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 opacity-0 group-hover:opacity-100 transition-opacity">
                          Click to view
                        </span>
                      </h4>
                      <p className="text-sm text-green-700 dark:text-green-300 mb-3">
                        Since you can't have the item above, try this <b>Safe</b> option:
                      </p>
                      
                      <div className="flex items-center gap-4 bg-white dark:bg-gray-900 p-3 rounded-xl shadow-sm border border-green-100 dark:border-gray-700 group-hover:shadow-md transition-shadow">
                        <img src={foodData.alternative.image} alt="Alt" className="w-12 h-12 object-contain" />
                        <div>
                          <p className="font-bold text-gray-800 dark:text-white group-hover:text-green-600 transition-colors">
                            {foodData.alternative.name}
                          </p>
                          <p className="text-xs text-gray-500">{foodData.alternative.brand} • {foodData.alternative.calories} kcal</p>
                        </div>
                        <div className="ml-auto text-xs font-bold px-2 py-1 bg-green-100 text-green-800 rounded">
                          Nutri-Score: {foodData.alternative.nutriScore?.toUpperCase()}
                        </div>
                        <ChevronRight className="text-gray-400 group-hover:text-green-500 group-hover:translate-x-1 transition-all" size={20}/>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. DETAILED INFO GRID */}
              <div className="grid md:grid-cols-2 gap-0">
                
                {/* Left: Ingredients */}
                <div className="p-6 md:p-8 border-b md:border-b-0 md:border-r border-gray-100 dark:border-gray-700">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Info size={16} /> Ingredients
                  </h3>
                  <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                    {foodData.data.ingredientsText}
                  </p>
                  
                  {/* Additives Tags */}
                  {foodData.data.additives.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {foodData.data.additives.map(tag => (
                        <span key={tag} className="text-xs font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-600 dark:text-gray-300">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: Nutrition & Levels */}
                <div className="p-6 md:p-8 bg-gray-50 dark:bg-gray-800/50">
                   {/* Macro Grid */}
                   <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Nutrients (100g)</h3>
                   <div className="grid grid-cols-2 gap-3 mb-6">
                      <NutrientBox label="Calories" value={foodData.data.nutrients.calories} unit="kcal" />
                      <NutrientBox label="Protein" value={foodData.data.nutrients.protein} unit="g" />
                      <NutrientBox label="Carbs" value={foodData.data.nutrients.carbs} unit="g" />
                      <NutrientBox 
                        label="Sugar" 
                        value={foodData.data.nutrients.sugar} 
                        unit="g" 
                        highlight={foodData.data.nutrients.sugar > 10} 
                      />
                   </div>

                   {/* Traffic Light System */}
                   <div className="space-y-2">
                     <LevelBar label="Fat" level={foodData.data.nutrientLevels?.fat} />
                     <LevelBar label="Saturated Fat" level={foodData.data.nutrientLevels?.['saturated-fat']} />
                     <LevelBar label="Sugars" level={foodData.data.nutrientLevels?.sugars} />
                     <LevelBar label="Salt" level={foodData.data.nutrientLevels?.salt} />
                   </div>
                </div>
              </div>

            </div>
          )}

        </main>

        {/* --- SCANNER MODAL --- */}
        {isScanning && (
          <BarcodeScanner 
            onResult={handleScanResult} 
            onClose={() => setIsScanning(false)} 
          />
        )}

      </div>
    </div>
  );
}

// Sub-component for nutrient boxes
const NutrientBox = ({ label, value, unit, highlight }) => (
  <div className={`
    p-4 rounded-2xl border transition-all hover:scale-105
    ${highlight 
      ? 'bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-800/30' 
      : 'bg-white dark:bg-gray-700 border-gray-100 dark:border-gray-600'}
  `}>
    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-1">{label}</p>
    <p className={`text-2xl font-extrabold ${highlight ? 'text-red-500 dark:text-red-400' : 'text-gray-800 dark:text-white'}`}>
      {value || 0}<span className="text-sm font-medium text-gray-400 ml-1">{unit}</span>
    </p>
  </div>
);
// Traffic Light Color Helper
const getLevelColor = (level) => {
  if (level === 'high') return 'bg-red-500 text-red-500';
  if (level === 'moderate') return 'bg-yellow-500 text-yellow-500';
  if (level === 'low') return 'bg-green-500 text-green-500';
  return 'bg-gray-300 text-gray-300'; // unknown
};

const LevelBar = ({ label, level }) => {
  if(!level) return null;
  const colorClass = getLevelColor(level);
  
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-500 dark:text-gray-400 capitalize">{label}</span>
      <div className="flex items-center gap-2">
        <span className={`text-xs font-bold uppercase ${colorClass.split(' ')[1]}`}>{level}</span>
        <div className={`w-2 h-2 rounded-full ${colorClass.split(' ')[0]}`}></div>
      </div>
    </div>
  );
};