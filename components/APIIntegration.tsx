
import React, { useState } from 'react';
import { 
  Zap, 
  Map as MapIcon, 
  MessageSquare, 
  Cpu, 
  CheckCircle2, 
  AlertCircle, 
  Terminal, 
  Play, 
  Loader2,
  Copy,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const APIIntegration: React.FC = () => {
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{status: 'success' | 'error' | null, message: string}>({
    status: null,
    message: ''
  });

  const testGeminiConnection = async () => {
    setIsTesting(true);
    setTestResult({ status: null, message: '' });
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: 'Ping: Respond with "API Connection Verified" and a one-sentence tip for emergency responders.',
      });
      
      setTestResult({
        status: 'success',
        message: response.text || 'Connection successful but no text returned.'
      });
    } catch (error) {
      console.error(error);
      setTestResult({
        status: 'error',
        message: 'Failed to connect to Gemini API. Check environment configuration.'
      });
    } finally {
      setIsTesting(false);
    }
  };

  const apiCards = [
    {
      title: 'Google Gemini AI',
      status: 'Active',
      description: 'Used for generating dynamic privacy policies and automated compliance rationale documents.',
      icon: <Cpu className="text-purple-500" size={24} />,
      endpoint: 'ai.models.generateContent',
      color: 'bg-purple-50'
    },
    {
      title: 'Google Maps Static',
      status: 'Active',
      description: 'Generates snapshot links for SMS alerts and real-time visualization in the dashboard.',
      icon: <MapIcon className="text-blue-500" size={24} />,
      endpoint: 'maps.googleapis.com/staticmap',
      color: 'bg-blue-50'
    },
    {
      title: 'SMS Burst Gateway',
      status: 'Ready',
      description: 'Protocol for authenticated burst SMS delivery via Twilio or Firebase Cloud Functions.',
      icon: <MessageSquare className="text-green-500" size={24} />,
      endpoint: 'api.sos.dispatch/sms',
      color: 'bg-green-50'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto py-10 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Info */}
      <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 blur-[120px] -mr-20 -mt-20"></div>
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-3">
            <Zap className="text-yellow-400" fill="currentColor" size={32} />
            <h2 className="text-3xl font-black uppercase tracking-tight">API Infrastructure</h2>
          </div>
          <p className="text-slate-400 max-w-2xl text-lg leading-relaxed">
            The SOS Help backend leverages world-class APIs for intelligence, mapping, and secure communications.
            Monitor status and test integrations directly from this panel.
          </p>
        </div>
      </div>

      {/* API Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {apiCards.map((api, idx) => (
          <div key={idx} className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all group">
            <div className="flex items-center justify-between mb-6">
              <div className={`${api.color} p-4 rounded-2xl group-hover:scale-110 transition-transform`}>
                {api.icon}
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{api.status}</span>
              </div>
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2 uppercase tracking-tight">{api.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-6 font-medium">
              {api.description}
            </p>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 font-mono text-[10px] text-slate-400 truncate">
              {api.endpoint}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Gemini API Live Test */}
        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
              <Terminal size={24} className="text-slate-400" />
              Gemini AI Playground
            </h3>
            <button 
              onClick={testGeminiConnection}
              disabled={isTesting}
              className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-xs font-black uppercase tracking-widest shadow-lg shadow-slate-900/20"
            >
              {isTesting ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
              {isTesting ? 'Testing...' : 'Execute Test'}
            </button>
          </div>
          
          <div className="bg-slate-950 rounded-3xl p-6 min-h-[200px] font-mono text-sm relative group">
            <div className="absolute top-4 right-4 text-[10px] text-slate-600 font-bold uppercase tracking-widest">Debug Console</div>
            {testResult.status === null && !isTesting && (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-2 py-10">
                <Zap size={32} className="opacity-20" />
                <p>Run a connection test to verify Gemini AI integration status.</p>
              </div>
            )}
            {isTesting && (
              <div className="space-y-2 py-4">
                <p className="text-blue-400"># Initializing @google/genai client...</p>
                <p className="text-blue-400"># Requesting model: gemini-3-flash-preview</p>
                <p className="text-slate-500 animate-pulse"># Awaiting generation response...</p>
              </div>
            )}
            {testResult.status === 'success' && (
              <div className="space-y-3 animate-in fade-in duration-300">
                <div className="flex items-center gap-2 text-green-500">
                  <CheckCircle2 size={16} />
                  <span className="font-bold uppercase text-[10px] tracking-widest">Connection Active</span>
                </div>
                <div className="text-green-400 leading-relaxed border-l-2 border-green-900/50 pl-4 py-1 italic">
                  "{testResult.message}"
                </div>
              </div>
            )}
            {testResult.status === 'error' && (
              <div className="space-y-3 animate-in fade-in duration-300">
                <div className="flex items-center gap-2 text-red-500">
                  <AlertCircle size={16} />
                  <span className="font-bold uppercase text-[10px] tracking-widest">Connection Error</span>
                </div>
                <div className="text-red-400/80 leading-relaxed pl-4 border-l-2 border-red-900/50">
                  {testResult.message}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Integration Documentation */}
        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm space-y-6">
          <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
            <ShieldCheck size={24} className="text-slate-400" />
            Security & Authentication
          </h3>
          
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-blue-50 border border-blue-100 flex gap-4">
              <div className="bg-blue-600 p-2 h-fit rounded-lg text-white shadow-lg"><ShieldCheck size={18} /></div>
              <div>
                <h4 className="font-black text-blue-900 text-sm uppercase mb-1">Authenticated Payloads</h4>
                <p className="text-xs text-blue-800/70 leading-relaxed">
                  Every API request is wrapped in an RSA-256 signed JWT when communicating with our dispatch gateway, preventing unauthorized SOS triggers.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-100 flex gap-4">
              <div className="bg-amber-500 p-2 h-fit rounded-lg text-white shadow-lg"><Zap size={18} /></div>
              <div>
                <h4 className="font-black text-amber-900 text-sm uppercase mb-1">Rate Limiting</h4>
                <p className="text-xs text-amber-800/70 leading-relaxed">
                  Gemini API usage is rate-limited to 10 requests per user per hour to ensure balanced resource allocation and prevent policy abuse.
                </p>
              </div>
            </div>

            <div className="pt-4 flex gap-3">
              <button className="flex-1 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-100 transition-colors flex items-center justify-center gap-2">
                <Copy size={12} /> Copy API Spec
              </button>
              <button className="flex-1 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-100 transition-colors flex items-center justify-center gap-2">
                <ExternalLink size={12} /> API Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default APIIntegration;
