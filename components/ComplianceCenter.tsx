
import React, { useState, useEffect } from 'react';
import { generatePrivacyPolicy, generateComplianceExplanation } from '../services/geminiService';
import { COMPLIANCE_CHECKLIST } from '../constants';
import { CheckCircle2, ShieldCheck, AlertCircle, FileText, Loader2 } from 'lucide-react';

const ComplianceCenter: React.FC = () => {
  const [policy, setPolicy] = useState<string>('');
  const [explanation, setExplanation] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [pol, expl] = await Promise.all([
        generatePrivacyPolicy('SOS Emergency Help'),
        generateComplianceExplanation('Real-time GPS tracking, SMS-based emergency alerts, Contact Management, Live Sharing')
      ]);
      setPolicy(pol || '');
      setExplanation(expl || '');
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="animate-spin text-red-600" size={40} />
        <p className="text-slate-500 font-medium animate-pulse">Generating Policy Documents with Gemini...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-10 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Checklist */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <ShieldCheck className="text-green-600" />
              Policy Checklist
            </h3>
            <ul className="space-y-4">
              {COMPLIANCE_CHECKLIST.map((item, idx) => (
                <li key={idx} className="flex gap-3 text-sm text-slate-600 leading-relaxed">
                  <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-red-50 p-6 rounded-3xl border border-red-100 space-y-3">
            <h4 className="font-bold text-red-900 flex items-center gap-2">
              <AlertCircle size={20} />
              Critical Note
            </h4>
            <p className="text-xs text-red-800 leading-relaxed">
              Google Play strictly audits apps using the <code>SEND_SMS</code> permission. 
              You must complete the <strong>Permissions Declaration Form</strong> in the Play Console 
              before release, clearly explaining that this is an emergency safety application.
            </p>
          </div>
        </div>

        {/* Content Tabs */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm prose prose-slate max-w-none">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b">
              <FileText className="text-slate-400" />
              <h3 className="text-xl font-bold m-0 text-slate-900">Google Play Compliance Explanation</h3>
            </div>
            <div className="text-slate-700 whitespace-pre-wrap text-sm leading-7">
              {explanation}
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm prose prose-slate max-w-none">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b">
              <ShieldCheck className="text-slate-400" />
              <h3 className="text-xl font-bold m-0 text-slate-900">Privacy Policy (AI-Generated)</h3>
            </div>
            <div className="text-slate-700 whitespace-pre-wrap text-sm leading-7">
              {policy}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ComplianceCenter;
