/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  LayoutDashboard,
  ClipboardList,
  Users,
  SearchCode,
  Home,
  UserCheck,
  BrainCircuit,
  Smile,
  ShieldAlert,
  FileSpreadsheet,
  FileBarChart2,
  FolderLock,
  LogOut,
  User,
  Star,
  X,
  Settings
} from 'lucide-react';
import { AppDB } from '../lib/db';

export type SidebarTab =
  | 'dashboard'
  | 'task_queue'
  | 'student_info'
  | 'screening'
  | 'home_visit'
  | 'student_knowledge'
  | 'sdq'
  | 'eq'
  | 'cases'
  | 'passport'
  | 'google_sheet'
  | 'gas_export'
  | 'report'
  | 'system_settings';

interface SidebarProps {
  activeTab: SidebarTab;
  setActiveTab: (tab: SidebarTab) => void;
  userEmail: string;
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ activeTab, setActiveTab, userEmail, onLogout, isOpen, onClose }: SidebarProps) {
  const users = AppDB.getAppUsers();
  const settings = AppDB.getSystemSettings();
  
  const currentUser = users.find(u => u.username.toLowerCase() === userEmail.toLowerCase());
  const isAdmin = currentUser?.role === 'admin' || userEmail.toLowerCase() === 'admin';
  const roleName = currentUser ? currentUser.name : (isAdmin ? 'ผู้ดูแลระบบหลัก' : 'คุณครูประจำชั้น');
  const roleTitle = isAdmin ? 'แอดมินระบบหลัก / Admin' : `ครูประจำชั้น ${currentUser?.classroom || ''}`;

  interface MenuItem {
    id: SidebarTab;
    label: string;
    icon: any;
    highlighted?: boolean;
  }

  const menuItems: MenuItem[] = [
    { id: 'dashboard', label: 'แดชบอร์ดผู้บริหาร', icon: LayoutDashboard },
    { id: 'task_queue', label: 'คิวงานของครู', icon: ClipboardList },
    { id: 'student_info', label: 'ข้อมูลนักเรียน', icon: Users },
    { id: 'screening', label: 'คัดกรองนักเรียน', icon: SearchCode },
    { id: 'home_visit', label: 'เยี่ยมบ้าน นร.01', icon: Home },
    { id: 'student_knowledge', label: 'รู้จักนักเรียนรายบุคคล', icon: UserCheck },
    { id: 'sdq', label: 'แบบประเมิน SDQ', icon: BrainCircuit },
    { id: 'eq', label: 'แบบประเมิน EQ', icon: Smile },
    { id: 'cases', label: 'เคสช่วยเหลือ/ติดตาม', icon: ShieldAlert },
    { id: 'passport', label: 'STAR Care Passport', icon: Star },
    { id: 'google_sheet', label: 'เชื่อมต่อ Google Sheets', icon: FileSpreadsheet, highlighted: true },
    { id: 'gas_export', label: 'ส่งออกไฟล์โรงเรียน', icon: FolderLock },
    { id: 'report', label: 'รายงานและบันทึก', icon: FileBarChart2 }
  ];

  // Only append system settings for Admin role
  if (isAdmin) {
    menuItems.push({ id: 'system_settings', label: 'ตั้งค่าระบบและผู้ใช้', icon: Settings, highlighted: false });
  }

  return (
    <>
      {/* Backdrop overlay for mobile/tablet */}
      {isOpen && (
        <div
          id="sidebar_backdrop"
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      <div
        id="app_sidebar"
        className={`fixed inset-y-0 left-0 z-50 lg:relative lg:flex w-80 bg-elegant-surface border-r border-elegant-border text-elegant-text flex flex-col h-full shrink-0 select-none font-sans transform transition-transform duration-350 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-6 border-b border-elegant-border flex items-center justify-between bg-elegant-bg/40">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-gradient-to-tr from-indigo-650 to-cyan-600 p-2 rounded-xl shadow-md flex items-center justify-center shrink-0">
              {settings.logoBase64 ? (
                <img src={settings.logoBase64} alt="Star Logo" className="h-6 w-6 object-contain rounded" referrerPolicy="no-referrer" />
              ) : (
                <Star className="h-6 w-6 text-white fill-current animate-pulse" />
              )}
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight leading-none bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-200 bg-clip-text text-transparent truncate" title={settings.systemName || 'STAR Care 360'}>
                {settings.systemName || 'STAR Care 360'}
              </h1>
              <p className="text-xs text-elegant-muted mt-1 font-normal truncate" title={settings.schoolName || 'โรงเรียนบ้านนาโพน'}>
                {settings.schoolName || 'โรงเรียนบ้านนาโพน'}
              </p>
            </div>
          </div>
          {/* Close button on mobile size */}
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-elegant-highlight cursor-pointer transition-colors"
            title="ปิดเมนู"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5 scrollbar-thin scrollbar-thumb-elegant-highlight">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-750 text-white shadow-lg shadow-indigo-650/10'
                    : item.highlighted
                    ? 'text-cyan-600 dark:text-cyan-400 hover:bg-elegant-highlight hover:text-cyan-500 dark:hover:text-cyan-300 bg-cyan-500/10 dark:bg-cyan-950/20 border border-cyan-500/20'
                    : 'text-elegant-muted hover:bg-elegant-highlight hover:text-elegant-text'
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-white' : item.highlighted ? 'text-cyan-400' : 'text-elegant-muted'}`} />
                <span className="truncate">{item.label}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white ml-auto" />
                )}
              </button>
            );
          })}
        </nav>

        {/* User Information & Logout */}
        <div className="p-4 border-t border-elegant-border bg-elegant-bg/30">
          <div className="glass-panel rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="bg-elegant-highlight p-2 rounded-xl border border-elegant-border shrink-0">
                <User className="h-5 w-5 text-indigo-500" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-elegant-text truncate font-mono">{userEmail}</p>
                <p className="text-[10px] text-elegant-muted mt-0.5 font-medium truncate" title={`${roleName} - ${roleTitle}`}>
                  {roleName} ({roleTitle})
                </p>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="w-full bg-elegant-highlight border border-elegant-border hover:bg-elegant-bg text-elegant-text rounded-xl py-2 px-3 text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 text-rose-400" />
              ออกจากระบบ
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
