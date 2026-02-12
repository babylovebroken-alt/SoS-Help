
import React from 'react';
import { 
  LayoutDashboard, 
  ShieldAlert, 
  Users, 
  Code2, 
  Gavel, 
  Bell,
  Lock,
  Zap
} from 'lucide-react';
import { AppTab } from '../types';

interface SidebarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: AppTab.DASHBOARD, label: 'Overview', icon: <LayoutDashboard size={20} /> },
    { id: AppTab.SOS_INTERFACE, label: 'SOS Interface', icon: <ShieldAlert size={20} /> },
    { id: AppTab.CONTACTS, label: 'Emergency Contacts', icon: <Users size={20} /> },
    { id: AppTab.DEVELOPER_DOCS, label: 'Developer Package', icon: <Code2 size={20} /> },
    { id: AppTab.API_INTEGRATION, label: 'API Integration', icon: <Zap size={20} /> },
    { id: AppTab.COMPLIANCE, label: 'Policy & Compliance', icon: <Gavel size={20} /> },
    { id: AppTab.PRIVACY, label: 'Privacy Policy', icon: <Lock size={20} /> },
  ];

  return (
    <div className="w-64 bg-slate-900 text-slate-300 min-h-screen p-4 flex flex-col sticky top-0 h-screen">
      <div className="flex items-center gap-3 px-2 mb-10">
        <div className="bg-red-600 p-2 rounded-lg">
          <ShieldAlert className="text-white" size={24} />
        </div>
        <h1 className="text-xl font-bold text-white">SOS Help</h1>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto pr-2 custom-scrollbar">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === item.id 
                ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' 
                : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            {item.icon}
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-800">
        <div className="flex items-center gap-3 px-4 py-2 opacity-60">
          <Bell size={18} />
          <span className="text-sm">V1.1.0 Release</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
