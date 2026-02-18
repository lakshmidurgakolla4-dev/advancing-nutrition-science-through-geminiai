
import React, { useState, useRef } from 'react';
import { getNutritionalInfoResponse, PROMPT_TEMPLATES, analyzeFood } from '../geminiService';
import { FoodAnalysis, Nutrient, AIConfig } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface NutritionInsightsProps {
  config: AIConfig;
}

const NutritionInsights: React.FC<NutritionInsightsProps> = ({ config }) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<FoodAnalysis | null>(null);
  const [inputText, setInputText] = useState('');
  const [showTemplate, setShowTemplate] = useState(false);
  const [collectedData, setCollectedData] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setErrorMessage("Please select a valid image file.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setAnalysis(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        try {
          const result = await analyzeFood({ data: base64Data, mimeType: file.type }, config);
          setAnalysis(result);
        } catch (error) {
          console.error(error);
          setErrorMessage('Failed to analyze the uploaded image.');
        } finally {
          setLoading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("File reading error:", err);
      setErrorMessage("Error reading the image file.");
      setLoading(false);
    }
    
    // Clear the input so the same file can be uploaded again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const dataDict = { "food_items": inputText };
    setCollectedData(dataDict);
    setLoading(true);
    try {
      const result = await getNutritionalInfoResponse(dataDict, config);
      if (typeof result === 'string') {
        setErrorMessage(result);
        setAnalysis(null);
      } else {
        setAnalysis(result);
      }
    } catch (error) {
      console.error(error);
      setErrorMessage('Critical error in generating AI response.');
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#10b981', '#f59e0b', '#3b82f6'];
  const macroData = analysis ? [
    { name: 'Protein', value: analysis.macros.protein.amount },
    { name: 'Fat', value: analysis.macros.fat.amount },
    { name: 'Carbs', value: analysis.macros.carbs.amount },
  ] : [];

  const renderedPrompt = PROMPT_TEMPLATES.nutritional_info.template.replace('{food_items}', inputText || '[FOOD_ITEMS]');

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-8 md:p-16 text-center max-w-3xl mx-auto space-y-10">
          <div className="space-y-4">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Dynamic Nutritional Insights</h2>
            <p className="text-slate-500 leading-relaxed font-medium">
              Upload a photo or enter ingredients to receive clinical-grade macronutrient and micronutrient analysis.
            </p>
          </div>

          <div className="flex flex-col gap-10">
            <div className="flex justify-center">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
                id="food-image-upload"
              />
              <label
                htmlFor="food-image-upload"
                className="group flex items-center justify-center gap-3 bg-white border-2 border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 px-10 py-5 rounded-[2rem] font-black transition-all shadow-sm cursor-pointer"
              >
                <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                Upload Image
              </label>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-slate-100"></div>
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-4 text-xs font-black text-slate-300 uppercase tracking-widest">or formal text input</span>
              </div>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-6 text-left">
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-2">
                  Enter Food Items (separate by commas):
                </label>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="e.g. 2 Large Eggs, 1 Avocado, 100g Grilled Chicken Breast..."
                  className={`w-full min-h-[140px] px-8 py-6 bg-slate-50 border ${errorMessage ? 'border-red-300 ring-2 ring-red-50' : 'border-slate-200'} rounded-[2rem] focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all text-lg font-medium resize-none placeholder:text-slate-300`}
                />
                {errorMessage && (
                  <p className="text-red-500 text-xs font-bold uppercase tracking-widest ml-4 mt-2">
                    {errorMessage}
                  </p>
                )}
              </div>
              <button 
                type="submit"
                disabled={loading || !inputText.trim()}
                className="w-full bg-slate-900 hover:bg-black text-white py-6 rounded-[2rem] font-black text-lg transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : 'Analyze Text Input'}
              </button>
            </form>
          </div>

          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button 
              onClick={() => setShowTemplate(!showTemplate)}
              className="text-[10px] font-black text-slate-400 hover:text-emerald-500 uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
            >
              <svg className={`w-3 h-3 transform transition-transform ${showTemplate ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
              {showTemplate ? 'Hide Generation Trace' : 'View AI Context Logs'}
            </button>
          </div>
          
          {showTemplate && (
            <div className="bg-slate-900 text-left p-8 rounded-[2rem] font-mono text-[11px] animate-in zoom-in-95 duration-300">
              <div className="text-emerald-400 mb-4 font-bold uppercase tracking-widest border-b border-white/10 pb-2">Generation Protocol</div>
              <div className="text-slate-300 leading-relaxed whitespace-pre-wrap italic mb-4">"{renderedPrompt}"</div>
              {collectedData && (
                <div className="mt-6 pt-6 border-t border-white/10 space-y-2">
                  <div className="text-blue-400 font-bold uppercase tracking-widest">Input Data Bundle:</div>
                  <pre className="text-slate-500 bg-white/5 p-4 rounded-xl">
                    {JSON.stringify(collectedData, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center py-20 gap-6">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-emerald-100 rounded-full"></div>
            <div className="absolute top-0 w-20 h-20 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <div className="text-center space-y-2">
            <p className="text-slate-900 font-black uppercase tracking-widest text-sm">Synthesizing Nutritional Profile</p>
            <p className="text-slate-400 font-medium text-xs">Analyzing Image via Gemini Vision Core...</p>
          </div>
        </div>
      )}

      {analysis && !loading && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="text-center md:text-left px-8">
            <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Nutritional Profile:</h3>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white rounded-[3rem] p-10 md:p-14 border border-slate-100 shadow-sm flex flex-col md:flex-row gap-16 items-center">
                <div className="w-full md:w-1/2 h-80 relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                     <div className="text-center">
                       <div className="text-4xl font-black text-slate-900">{analysis.calories}</div>
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Kcal</div>
                     </div>
                  </div>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={macroData}
                        cx="50%"
                        cy="50%"
                        innerRadius={85}
                        outerRadius={115}
                        paddingAngle={10}
                        dataKey="value"
                        stroke="none"
                      >
                        {macroData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-full md:w-1/2 space-y-10">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                      <div className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em]">Scientific Report Ready</div>
                    </div>
                    <h3 className="text-5xl font-black text-slate-900 leading-tight mb-4">{analysis.name}</h3>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    {(Object.entries(analysis.macros) as [string, Nutrient][]).map(([key, m]) => (
                      <div key={key} className="bg-slate-50 p-6 rounded-[2rem] text-center border border-slate-100 group hover:border-emerald-500/30 transition-all">
                        <div className="text-[10px] uppercase font-black text-slate-400 mb-2 tracking-widest">{key}</div>
                        <div className="text-2xl font-black text-slate-900">{m.amount}<span className="text-sm font-normal text-slate-400 ml-0.5">{m.unit}</span></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm space-y-10">
                <div>
                  <h4 className="font-black text-slate-900 border-b border-slate-50 pb-6 mb-8 uppercase tracking-widest text-sm">Micronutrient Profile</h4>
                  <div className="space-y-5">
                    {analysis.micros.map((micro, i) => (
                      <div key={i} className="flex justify-between items-center group">
                        <span className="text-slate-500 font-bold group-hover:text-slate-900 transition-colors">{micro.name}</span>
                        <div className="flex items-center gap-3">
                          <div className="w-20 bg-slate-50 h-1 rounded-full overflow-hidden">
                            <div className="bg-blue-400 h-full w-[60%]"></div>
                          </div>
                          <span className="font-black text-slate-900 text-sm">{micro.amount}{micro.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="pt-8 border-t border-slate-50">
                  <h4 className="font-black text-slate-900 mb-6 uppercase tracking-widest text-sm">Dietary Insights</h4>
                  <div className="space-y-4">
                    {analysis.tips.map((tip, i) => (
                      <div key={i} className="flex gap-4 p-4 bg-emerald-50/50 rounded-2xl group hover:bg-emerald-50 transition-colors">
                        <span className="flex-shrink-0 w-8 h-8 bg-emerald-100 text-emerald-700 rounded-lg flex items-center justify-center font-black text-xs">{i + 1}</span>
                        <p className="text-slate-600 leading-relaxed text-[13px] font-medium pt-1">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NutritionInsights;
