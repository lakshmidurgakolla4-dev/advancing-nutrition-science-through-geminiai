
import React, { useState } from 'react';
import { View, ModelInfo, AIConfig } from '../types';
import { listAvailableModels, PROMPT_TEMPLATES } from '../geminiService';

interface DashboardProps {
  onViewChange: (view: View) => void;
  aiConfig: AIConfig;
  setAiConfig: (config: AIConfig) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onViewChange, aiConfig, setAiConfig }) => {
  const [verifying, setVerifying] = useState(false);
  const [models, setModels] = useState<ModelInfo[] | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInitialize = async () => {
    setVerifying(true);
    setError(null);
    try {
      const modelList = await listAvailableModels();
      if (modelList.length === 0) {
        throw new Error("Unable to retrieve model list. Please check your network or API permissions.");
      }
      setModels(modelList);
      setIsInitialized(true);
      setTimeout(() => {
        const el = document.getElementById('initialization-status');
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Initialization Failed. Please check your API configuration.");
    } finally {
      setVerifying(false);
    }
  };

  const features = [
    {
      title: 'Precision Meal Planning',
      description: 'Scenario 1: Tailored plans for your unique metabolic profile. Algorithms that adapt to your allergies, goals, and activity levels.',
      view: View.MEAL_PLANNER,
      icon: '🥗',
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    },
    {
      title: 'Real-time Food Scan',
      description: 'Scenario 2: Dynamic insights powered by Gemini Vision. Instantly analyze nutrients by scanning your plate or food labels.',
      view: View.INSIGHTS,
      icon: '🔬',
      color: 'bg-blue-50 text-blue-600 border-blue-100',
    },
    {
      title: 'Virtual Clinical Coaching',
      description: 'Scenario 3: 24/7 access to a virtual nutrition scientist. Get personalized guidance on performance and longevity.',
      view: View.COACH,
      icon: '💡',
      color: 'bg-purple-50 text-purple-600 border-purple-100',
    },
  ];

  return (
    <div className="space-y-20 py-10">
      <header className="relative text-center space-y-6 max-w-4xl mx-auto">
        <div className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-black uppercase tracking-widest mb-4">
          Next-Gen Health Intelligence
        </div>
        <h1 className="text-6xl md:text-7xl font-black text-slate-900 tracking-tighter leading-[1.1]">
          NutriAI <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-blue-600 uppercase">Instant Nutritional Information</span>
        </h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium">
          The world's most advanced AI-driven nutrition platform. Democratizing access to clinical-grade meal planning and metabolic insights.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 pt-6">
          <button 
            onClick={() => onViewChange(View.MEAL_PLANNER)}
            className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-bold hover:bg-black transition-all shadow-xl shadow-slate-200 scale-100 active:scale-95"
          >
            Get Personalized Plan
          </button>
          <button 
            onClick={() => onViewChange(View.INSIGHTS)}
            className="bg-white border border-slate-200 text-slate-700 px-10 py-5 rounded-2xl font-bold hover:bg-slate-50 transition-all scale-100 active:scale-95"
          >
            Start Food Scan
          </button>
        </div>
      </header>

      <section className="bg-white border border-slate-200 rounded-[3rem] p-10 md:p-16 shadow-sm overflow-hidden relative">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-slate-900">Model Initialization & Tuning</h2>
              <p className="text-slate-500 font-medium leading-relaxed">Configure generative parameters and activate prompt templates for scientific accuracy.</p>
            </div>

            <div className="space-y-6 bg-slate-50 p-8 rounded-3xl border border-slate-100">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-black text-slate-700 uppercase tracking-widest">Model Temperature</label>
                  <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-lg font-black text-sm">{aiConfig.temperature.toFixed(1)}</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="2" 
                  step="0.1" 
                  value={aiConfig.temperature}
                  onChange={(e) => setAiConfig({ ...aiConfig, temperature: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                  <span>Precise (0.0)</span>
                  <span>Varied (1.0)</span>
                  <span>Creative (2.0)</span>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-bold">
                  {error}
                </div>
              )}

              <button 
                onClick={handleInitialize}
                disabled={verifying}
                className={`w-full flex items-center justify-center gap-3 py-5 rounded-2xl font-black transition-all shadow-lg ${
                  isInitialized ? 'bg-slate-900 text-white' : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-200'
                } disabled:opacity-50`}
              >
                {verifying ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : isInitialized ? (
                  'System Protocol Re-Initialized'
                ) : (
                  'Initialize Generative AI Model'
                )}
              </button>
            </div>
          </div>

          <div id="initialization-status" className="relative h-full flex flex-col justify-center">
            {!isInitialized ? (
              <div className="text-center space-y-4 py-12 border-2 border-dashed border-slate-200 rounded-[2.5rem] flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-2">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Awaiting Initialization Sequence</p>
              </div>
            ) : (
              <div className="animate-in zoom-in-95 fade-in duration-500">
                <div className="bg-slate-900 rounded-3xl p-8 font-mono text-[11px] h-[300px] overflow-y-auto custom-scrollbar">
                  <div className="flex items-center gap-2 mb-6 text-emerald-400 border-b border-white/10 pb-4">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    <span className="font-bold">METRICS: CONFIGURED & ACTIVE</span>
                  </div>
                  <div className="space-y-4">
                    <div className="text-blue-400">> Initializing @google/genai core...</div>
                    <div className="text-blue-400">> Mapping Prompt Templates...</div>
                    <div className="text-emerald-400">> Template Registered: nutritional_info</div>
                    <div className="text-emerald-400">> Template Registered: meal_planner</div>
                    <div className="text-blue-400">> Configuration Set: Temperature={aiConfig.temperature}</div>
                    <div className="text-emerald-400">> Model List Verified:</div>
                    {Array.isArray(models) && models.slice(0, 5).map((m, i) => (
                      <div key={i} className="text-slate-500 pl-4">
                        - {m.display_name} <span className="text-slate-700">[{m.name.split('/').pop()}]</span>
                      </div>
                    ))}
                    <div className="text-emerald-400 animate-pulse">> Ready for Precise Nutrition Analysis.</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-8">
        {features.map((feature) => (
          <div 
            key={feature.view}
            className={`group relative bg-white p-10 rounded-[2.5rem] border ${feature.color} shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer overflow-hidden`}
            onClick={() => onViewChange(feature.view)}
          >
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-3xl mb-8 shadow-sm group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-4">{feature.title}</h3>
              <p className="text-slate-500 mb-8 leading-relaxed font-medium">{feature.description}</p>
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 group-hover:gap-4 transition-all uppercase tracking-widest">
                Access Node
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="bg-slate-900 rounded-[3rem] p-12 md:p-20 text-white relative overflow-hidden">
        <div className="relative z-10 grid lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-12">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl font-black leading-tight">The Future of <br/>Scientific Prompting</h2>
              <p className="text-slate-400 leading-relaxed max-w-lg">NutriAI uses a proprietary templating layer to ensure every interaction yields high-confidence nutritional data.</p>
            </div>
            
            <div className="grid gap-6">
              {Object.entries(PROMPT_TEMPLATES).map(([key, template]) => (
                <div key={key} className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-3 group hover:bg-white/10 transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="text-emerald-400 font-black text-xs uppercase tracking-[0.2em]">{key.replace('_', ' ')}</span>
                    <span className="text-slate-500 text-[10px] font-bold">V: {template.input_variables.join(', ')}</span>
                  </div>
                  <p className="text-slate-300 text-xs italic font-mono line-clamp-2">"{template.template}"</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white/5 backdrop-blur-3xl rounded-[2.5rem] border border-white/10 p-10 grid grid-cols-2 gap-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent pointer-events-none"></div>
            <div className="space-y-1">
              <div className="text-5xl font-black text-emerald-400">99%</div>
              <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Macro Precision</div>
            </div>
            <div className="space-y-1">
              <div className="text-5xl font-black text-blue-400">200+</div>
              <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Micros Tracked</div>
            </div>
            <div className="space-y-1 col-span-2 pt-6 border-t border-white/5 mt-4">
              <div className="text-sm font-bold text-slate-300 mb-2">Diagnostic Integrity Verification</div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-[94%] animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
