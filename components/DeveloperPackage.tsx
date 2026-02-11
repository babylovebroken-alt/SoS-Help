
import React, { useState } from 'react';
import { FileCode, FileJson, Server, ClipboardCheck } from 'lucide-react';
import { ANDROID_KOTLIN_CODE, ANDROID_MANIFEST, FIRESTORE_SCHEMA, CLOUD_FUNCTIONS } from '../constants';

const DeveloperPackage: React.FC = () => {
  const [activeSnippet, setActiveSnippet] = useState('kotlin');

  const snippets = [
    { id: 'kotlin', label: 'SOSActivity.kt', icon: <FileCode size={18} />, content: ANDROID_KOTLIN_CODE },
    { id: 'manifest', label: 'AndroidManifest.xml', icon: <ClipboardCheck size={18} />, content: ANDROID_MANIFEST },
    { id: 'firestore', label: 'Firestore Schema', icon: <FileJson size={18} />, content: FIRESTORE_SCHEMA },
    { id: 'cloud', label: 'Cloud Functions', icon: <Server size={18} />, content: CLOUD_FUNCTIONS },
  ];

  const currentContent = snippets.find(s => s.id === activeSnippet)?.content || '';

  return (
    <div className="max-w-6xl mx-auto py-10 space-y-6">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-64 space-y-2">
          {snippets.map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSnippet(s.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeSnippet === s.id 
                  ? 'bg-slate-900 text-white shadow-lg' 
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {s.icon}
              <span className="font-medium text-sm">{s.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
          <div className="bg-slate-800/50 px-6 py-4 flex items-center justify-between border-b border-slate-700">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Source Viewer</span>
            <button 
              onClick={() => navigator.clipboard.writeText(currentContent)}
              className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded-lg transition-colors"
            >
              Copy Code
            </button>
          </div>
          <pre className="p-6 overflow-x-auto text-sm font-mono leading-relaxed text-indigo-200">
            <code>{currentContent}</code>
          </pre>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <h3 className="text-xl font-bold text-slate-900">Implementation Instructions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 bg-red-600 text-white flex items-center justify-center rounded-full text-xs">1</span>
              Environment Setup
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Create a new Android project in Android Studio (Kotlin/Compose). Add Google Services JSON from Firebase Console.
              Add dependencies for Firebase Auth, Firestore, and Play Services Location.
            </p>
          </div>
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 bg-red-600 text-white flex items-center justify-center rounded-full text-xs">2</span>
              Permission Handling
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Use the Jetpack Activity Result API to request <code>ACCESS_FINE_LOCATION</code> and <code>SEND_SMS</code>. 
              Ensure you show a rationale UI if permissions are denied.
            </p>
          </div>
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 bg-red-600 text-white flex items-center justify-center rounded-full text-xs">3</span>
              Firebase Integration
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Define the Firestore rules to ensure <code>request.auth != null</code>. Use Cloud Functions to log events for auditing purposes.
            </p>
          </div>
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 bg-red-600 text-white flex items-center justify-center rounded-full text-xs">4</span>
              Play Store Prep
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Enable ProGuard/R8 to obfuscate code. Prepare high-resolution screenshots highlighting the emergency disclosure screens.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeveloperPackage;
