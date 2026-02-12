
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import { SOSInterface } from './components/SOSInterface';
import DeveloperPackage from './components/DeveloperPackage';
import ComplianceCenter from './components/ComplianceCenter';
import APIIntegration from './components/APIIntegration';
import { AppTab, Contact } from './types';
import { Users, Phone, Trash2, Plus, Info, Activity, ShieldCheck, X } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { generatePrivacyPolicy } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newContact, setNewContact] = useState<Omit<Contact, 'id'>>({ name: '', phone: '', relationship: 'Other', priority: 3 });
  
  const [contacts, setContacts] = useState<Contact[]>([
    { id: '1', name: 'John Doe', phone: '+1 555-0101', relationship: 'Father', priority: 1 },
    { id: '2', name: 'Sarah Smith', phone: '+1 555-0102', relationship: 'Wife', priority: 2 },
  ]);

  const [privacyText, setPrivacyText] = useState<string>('');
  const [isLoadingPrivacy, setIsLoadingPrivacy] = useState(false);

  useEffect(() => {
    if (activeTab === AppTab.PRIVACY && !privacyText) {
      const loadPrivacy = async () => {
        setIsLoadingPrivacy(true);
        const text = await generatePrivacyPolicy('SOS Emergency Help');
        setPrivacyText(text || '');
        setIsLoadingPrivacy(false);
      };
      loadPrivacy();
    }
  }, [activeTab, privacyText]);

  const stats = [
    { name: 'Mon', count: 2 },
    { name: 'Tue', count: 0 },
    { name: 'Wed', count: 1 },
    { name: 'Thu', count: 4 },
    { name: 'Fri', count: 1 },
    { name: 'Sat', count: 0 },
    { name: 'Sun', count: 1 },
  ];

  const handleAddContact = () => {
    if (newContact.name && newContact.phone) {
      const contact: Contact = { ...newContact, id: Date.now().toString() };
      setContacts([...contacts, contact]);
      setNewContact({ name: '', phone: '', relationship: 'Other', priority: 3 });
      setIsModalOpen(false);
    }
  };

  const removeContact = (id: string) => {
    setContacts(contacts.filter(c => c.id !== id));
  };

  const renderDashboard = () => (
    <div className="space-y-8 py-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-50 p-2 rounded-lg text-blue-600"><Users size={20} /></div>
            <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">+2 this mo</span>
          </div>
          <p className="text-slate-500 text-sm font-medium">Saved Contacts</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{contacts.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-red-50 p-2 rounded-lg text-red-600"><Activity size={20} /></div>
            <span className="text-xs font-bold text-slate-400">Total</span>
          </div>
          <p className="text-slate-500 text-sm font-medium">SOS Events Logged</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">14</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-50 p-2 rounded-lg text-green-600"><Phone size={20} /></div>
            <span className="text-xs font-bold text-green-600">Active</span>
          </div>
          <p className="text-slate-500 text-sm font-medium">Fallback SMS Service</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">Online</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">Weekly Activity <Info size={14} className="text-slate-400" /></h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis hide />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={32}>
                  {stats.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.count > 0 ? '#ef4444' : '#e2e8f0'} />))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Recent Emergency Logs</h3>
          <div className="space-y-4">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 group hover:bg-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold group-hover:scale-110 transition-transform">!</div>
                  <div><p className="text-sm font-bold text-slate-800">SOS Triggered</p><p className="text-xs text-slate-500">24 Oct, 2024 • {14 + i}:22 PM</p></div>
                </div>
                <button className="text-xs font-bold text-blue-600 hover:underline">View Map</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderContacts = () => (
    <div className="max-w-4xl mx-auto py-10">
      <div className="flex items-center justify-between mb-8">
        <div><h2 className="text-2xl font-bold text-slate-900">Emergency Contacts</h2><p className="text-slate-500 text-sm">People who will be notified when you trigger an SOS</p></div>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"><Plus size={20} />Add Contact</button>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr><th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Name</th><th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Phone</th><th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Relationship</th><th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {contacts.map(c => (
              <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-bold text-slate-800">{c.name}</td>
                <td className="px-6 py-4 text-slate-600 font-mono text-sm">{c.phone}</td>
                <td className="px-6 py-4"><span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tight">{c.relationship}</span></td>
                <td className="px-6 py-4"><button onClick={() => removeContact(c.id)} className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"><Trash2 size={18} /></button></td>
              </tr>
            ))}
            {contacts.length === 0 && (<tr><td colSpan={4} className="px-6 py-10 text-center text-slate-400 italic">No contacts added yet.</td></tr>)}
          </tbody>
        </table>
      </div>
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between"><h3 className="text-xl font-bold text-slate-900">Add New Contact</h3><button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1"><X size={20} /></button></div>
            <div className="p-6 space-y-4">
              <div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label><input type="text" value={newContact.name} onChange={e => setNewContact({...newContact, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all" placeholder="e.g. Jane Doe" /></div>
              <div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Phone Number</label><input type="text" value={newContact.phone} onChange={e => setNewContact({...newContact, phone: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all" placeholder="+1 234 567 8900" /></div>
              <div className="space-y-1"><label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Relationship</label><select value={newContact.relationship} onChange={e => setNewContact({...newContact, relationship: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"><option>Family</option><option>Friend</option><option>Medical</option><option>Colleague</option><option>Other</option></select></div>
            </div>
            <div className="p-6 bg-slate-50 flex gap-3"><button onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-100 transition-colors">Cancel</button><button onClick={handleAddContact} className="flex-1 px-4 py-2.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors shadow-lg">Save Contact</button></div>
          </div>
        </div>
      )}
    </div>
  );

  const renderPrivacy = () => (
    <div className="max-w-4xl mx-auto py-10">
      <div className="bg-white p-10 rounded-3xl border border-slate-200 shadow-sm min-h-[60vh] relative">
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100"><ShieldCheck className="text-green-600" size={32} /><div><h2 className="text-2xl font-bold text-slate-900">Privacy Policy</h2><p className="text-slate-500 text-sm italic">Standard Play Store Compliance Text</p></div></div>
        {isLoadingPrivacy ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white/80 backdrop-blur-sm z-10 rounded-3xl"><div className="w-10 h-10 border-4 border-slate-200 border-t-red-600 rounded-full animate-spin"></div><p className="text-slate-500 font-medium">Generating policy documents...</p></div>
        ) : (
          <div className="prose prose-slate max-w-none prose-sm leading-7 text-slate-700 whitespace-pre-wrap">{privacyText || "No privacy text generated. Please check your network or API key."}</div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 px-8 py-6 max-h-screen overflow-y-auto scroll-smooth">
        <header className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200 sticky top-0 bg-slate-50/90 backdrop-blur-md z-40">
          <h2 className="text-2xl font-bold text-slate-800 capitalize">{activeTab.replace('_', ' ')}</h2>
          <div className="flex items-center gap-4"><div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white text-xs font-bold">AD</div><span className="text-sm font-medium text-slate-700">Admin Dashboard</span></div></div>
        </header>
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          {activeTab === AppTab.DASHBOARD && renderDashboard()}
          {activeTab === AppTab.SOS_INTERFACE && <SOSInterface contacts={contacts} />}
          {activeTab === AppTab.CONTACTS && renderContacts()}
          {activeTab === AppTab.DEVELOPER_DOCS && <DeveloperPackage />}
          {activeTab === AppTab.API_INTEGRATION && <APIIntegration />}
          {activeTab === AppTab.COMPLIANCE && <ComplianceCenter />}
          {activeTab === AppTab.PRIVACY && renderPrivacy()}
        </div>
      </main>
    </div>
  );
};

export default App;
