
import React, { useState } from 'react';
import { generateMealPlan, getRecipe } from '../geminiService';
import { MealPlanResponse, DailyPlan, Meal, Recipe, AIConfig } from '../types';

interface MealPlannerProps {
  config: AIConfig;
}

const MealPlanner: React.FC<MealPlannerProps> = ({ config }) => {
  const [loading, setLoading] = useState(false);
  const [recipeLoading, setRecipeLoading] = useState(false);
  const [mealPlan, setMealPlan] = useState<MealPlanResponse | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  
  const [preferences, setPreferences] = useState({
    diet: 'No preference',
    goal: 'Maintenance',
    allergies: '',
    activity: 'Moderately active',
    healthConditions: '',
    tastePreferences: '',
    age: '',
    weight: '',
    height: '',
    gender: 'Male'
  });

  const handleGenerate = async () => {
    setLoading(true);
    const prefString = `User Profile: Gender: ${preferences.gender}, Age: ${preferences.age}, Weight: ${preferences.weight}kg, Height: ${preferences.height}cm. 
    Dietary Preferences: Diet: ${preferences.diet}, Goal: ${preferences.goal}, Allergies: ${preferences.allergies}, Activity: ${preferences.activity}, 
    Health Conditions: ${preferences.healthConditions}, Taste: ${preferences.tastePreferences}`;
    
    try {
      const result = await generateMealPlan(prefString, config);
      setMealPlan(result);
    } catch (error) {
      console.error(error);
      alert('Error generating meal plan.');
    } finally {
      setLoading(false);
    }
  };

  const handleMealClick = async (meal: Meal) => {
    setSelectedMeal(meal);
    setRecipeLoading(true);
    setRecipe(null);
    const prefString = `Diet: ${preferences.diet}, Allergies: ${preferences.allergies}`;
    try {
      const result = await getRecipe(meal.title, prefString, config);
      setRecipe(result);
    } catch (error) {
      console.error(error);
    } finally {
      setRecipeLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-10 max-w-5xl mx-auto">
        <div className="mb-10">
          <h2 className="text-3xl font-black mb-2 text-slate-900">Tailored Meal Planning</h2>
          <p className="text-slate-500 leading-relaxed">Scenario 1: Scientific meal generation based on your unique metabolic and personnel profile.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 mb-10">
          {/* Personnel Column (Formerly Physical Profile) */}
          <div className="space-y-6">
            <h3 className="text-sm font-black text-emerald-600 uppercase tracking-widest border-b pb-2">Personnel</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Age</label>
                <input 
                  type="number"
                  placeholder="25"
                  value={preferences.age}
                  onChange={(e) => setPreferences({...preferences, age: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Gender</label>
                <select 
                  value={preferences.gender}
                  onChange={(e) => setPreferences({...preferences, gender: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Non-binary</option>
                  <option>Other</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Weight (kg)</label>
                <input 
                  type="number"
                  placeholder="70"
                  value={preferences.weight}
                  onChange={(e) => setPreferences({...preferences, weight: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Height (cm)</label>
                <input 
                  type="number"
                  placeholder="175"
                  value={preferences.height}
                  onChange={(e) => setPreferences({...preferences, height: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Activity Level</label>
              <select 
                value={preferences.activity}
                onChange={(e) => setPreferences({...preferences, activity: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              >
                <option>Sedentary</option>
                <option>Lightly active</option>
                <option>Moderately active</option>
                <option>Very active</option>
              </select>
            </div>
          </div>

          {/* Diet Column */}
          <div className="space-y-6">
            <h3 className="text-sm font-black text-blue-600 uppercase tracking-widest border-b pb-2">Preferences</h3>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Dietary Pattern</label>
              <select 
                value={preferences.diet}
                onChange={(e) => setPreferences({...preferences, diet: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              >
                <option>No preference</option>
                <option>Keto</option>
                <option>Paleo</option>
                <option>Vegan</option>
                <option>Vegetarian</option>
                <option>Mediterranean</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Primary Goal</label>
              <select 
                value={preferences.goal}
                onChange={(e) => setPreferences({...preferences, goal: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              >
                <option>Weight Loss</option>
                <option>Maintenance</option>
                <option>Muscle Gain</option>
                <option>Longevity</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Taste Profile</label>
              <input 
                type="text"
                placeholder="e.g., Spicy, Savory"
                value={preferences.tastePreferences}
                onChange={(e) => setPreferences({...preferences, tastePreferences: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Health Column */}
          <div className="space-y-6">
            <h3 className="text-sm font-black text-purple-600 uppercase tracking-widest border-b pb-2">Health Constraints</h3>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Conditions</label>
              <input 
                type="text"
                placeholder="e.g., Hypertension"
                value={preferences.healthConditions}
                onChange={(e) => setPreferences({...preferences, healthConditions: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Allergies</label>
              <input 
                type="text"
                placeholder="e.g., Gluten, Nuts"
                value={preferences.allergies}
                onChange={(e) => setPreferences({...preferences, allergies: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
          </div>
        </div>

        <button 
          onClick={handleGenerate}
          disabled={loading}
          className="w-full bg-slate-900 hover:bg-black text-white py-6 rounded-[2rem] font-black text-lg transition-all disabled:opacity-50 shadow-xl shadow-slate-200 flex items-center justify-center gap-3"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Calculating Metabolic Load...
            </>
          ) : 'Generate Clinical Meal Plan'}
        </button>
      </div>

      {mealPlan && !loading && (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="bg-emerald-900 rounded-[2.5rem] p-10 text-white shadow-2xl flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="space-y-2">
              <h3 className="text-2xl font-black mb-1">Weekly Performance Summary</h3>
              <p className="text-emerald-300 text-sm">Targeting <span className="text-white font-bold">{preferences.goal}</span> for a {preferences.age}yr old {preferences.gender.toLowerCase()}.</p>
            </div>
            <div className="text-center md:text-right bg-white/10 p-6 rounded-3xl backdrop-blur-md border border-white/10">
              <span className="text-[10px] uppercase font-black text-emerald-400 block mb-1">Metabolic Target</span>
              <span className="text-3xl font-black">{mealPlan.totalWeeklyCalories.toLocaleString()} <span className="text-sm font-normal text-emerald-300">kcal/week</span></span>
            </div>
          </div>

          <div className="grid lg:grid-cols-7 md:grid-cols-2 gap-4">
            {mealPlan.days.map((dayPlan, idx) => (
              <div key={idx} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 space-y-6 hover:border-emerald-500 transition-all group">
                <div className="text-center pb-4 border-b border-slate-50">
                  <span className="font-black text-slate-800 tracking-tight">{dayPlan.day}</span>
                </div>
                {(Object.entries(dayPlan.meals) as [string, Meal][]).map(([type, meal]) => (
                  <button 
                    key={type} 
                    onClick={() => handleMealClick(meal)}
                    className="w-full text-left group/meal block"
                  >
                    <span className="text-[10px] uppercase font-black text-slate-400 mb-1 block group-hover/meal:text-emerald-500 transition-colors">{type}</span>
                    <h5 className="text-sm font-bold text-slate-800 leading-tight mb-2 line-clamp-2">{meal.title}</h5>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-slate-400 font-bold">{meal.calories} kcal</span>
                      <div className="w-5 h-5 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover/meal:bg-emerald-500 group-hover/meal:text-white transition-all">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                        </svg>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recipe Modal */}
      {selectedMeal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedMeal(null)}></div>
          <div className="relative bg-white w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-[3rem] shadow-2xl flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-8 md:p-12 overflow-y-auto space-y-10">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <span className="text-xs font-black text-emerald-600 uppercase tracking-widest">Recipe Analysis</span>
                  <h2 className="text-4xl font-black text-slate-900">{selectedMeal.title}</h2>
                  <p className="text-slate-500 max-w-lg">{selectedMeal.description}</p>
                </div>
                <button 
                  onClick={() => setSelectedMeal(null)}
                  className="p-3 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {recipeLoading ? (
                <div className="flex flex-col items-center py-20 gap-4">
                  <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-slate-400 font-bold">Retrieving scientific instructions...</p>
                </div>
              ) : recipe ? (
                <div className="grid md:grid-cols-3 gap-12">
                  <div className="space-y-8">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-4 rounded-2xl text-center">
                        <div className="text-[10px] font-black text-slate-400 uppercase">Prep</div>
                        <div className="text-lg font-black text-slate-800">{recipe.prepTime}</div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl text-center">
                        <div className="text-[10px] font-black text-slate-400 uppercase">Cook</div>
                        <div className="text-lg font-black text-slate-800">{recipe.cookTime}</div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 mb-4 border-b pb-2">Ingredients</h4>
                      <ul className="space-y-3">
                        {recipe.ingredients.map((ing, i) => (
                          <li key={i} className="flex justify-between text-sm">
                            <span className="text-slate-600">{ing.item}</span>
                            <span className="font-bold text-slate-900">{ing.amount}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="md:col-span-2 space-y-6">
                    <h4 className="font-black text-slate-900 border-b pb-2">Preparation Steps</h4>
                    <div className="space-y-6">
                      {recipe.instructions.map((step, i) => (
                        <div key={i} className="flex gap-4">
                          <span className="flex-shrink-0 w-8 h-8 bg-emerald-100 text-emerald-700 rounded-lg flex items-center justify-center font-black text-xs">{i + 1}</span>
                          <p className="text-slate-600 leading-relaxed text-sm pt-1">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-20 text-slate-400 italic">Failed to load recipe. Please try again.</div>
              )}
            </div>
            
            <div className="p-8 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
              <button 
                className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-black transition-all"
                onClick={() => setSelectedMeal(null)}
              >
                Close Analysis
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MealPlanner;
