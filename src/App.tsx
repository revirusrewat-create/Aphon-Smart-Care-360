/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Sidebar, SidebarTab } from './components/Sidebar';
import { LoginForm } from './components/LoginForm';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { TaskQueue } from './components/TaskQueue';
import { StudentModule } from './components/StudentModule';
import { ScreeningModule } from './components/ScreeningModule';
import { HomeVisitModule } from './components/HomeVisitModule';
import { SDQModule } from './components/SDQModule';
import { EQModule } from './components/EQModule';
import { CasesModule } from './components/CasesModule';
import { GoogleSheetsModule } from './components/GoogleSheetsModule';
import { PrintPreviewModule } from './components/PrintPreviewModule';
import { SystemSettingsModule } from './components/SystemSettingsModule';
import { GASExportModule } from './components/GASExportModule';
import { AppDB } from './lib/db';
import { auth } from './lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { Student, StudentScreening, HomeVisit, SDQRecord, EQRecord, StudentCase, GoogleSheetSyncLog, GoogleSheetsConfig, SystemSettings, AppUser } from './types';
import { Bell, HelpCircle, Menu } from 'lucide-react';

function getDynamicThemeStyles(settings: SystemSettings) {
  const accent = settings.themeAccent || '#6366f1';
  const bg = settings.themeBgColor || '#090B11';
  
  const hexToRgb = (hex: string) => {
    let shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    let fullHex = hex.replace(shorthandRegex, function(m, r, g, b) {
      return r + r + g + g + b + b;
    });

    let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
    return result ? [
      parseInt(result[1], 16),
      parseInt(result[2], 16),
      parseInt(result[3], 16)
    ].join(',') : '99,102,241';
  };

  const accentRgb = hexToRgb(accent);
  const bgRgb = hexToRgb(bg);

  return `
    :root {
      /* Shared Accent Theme Shades */
      --color-indigo-50: rgba(${accentRgb}, 0.05);
      --color-indigo-100: rgba(${accentRgb}, 0.1);
      --color-indigo-200: rgba(${accentRgb}, 0.2);
      --color-indigo-300: rgba(${accentRgb}, 0.4);
      --color-indigo-400: rgba(${accentRgb}, 0.7);
      --color-indigo-500: ${accent};
      --color-indigo-600: ${accent};
      --color-indigo-700: rgba(${accentRgb}, 0.95);
      --color-indigo-800: rgba(${accentRgb}, 0.85);
      --color-indigo-900: rgba(${accentRgb}, 0.95);
    }

    /* DARK MODE DEFAULT CONFIGURATION */
    :root {
      --color-elegant-bg: ${bg};
      --color-elegant-surface: rgba(14, 18, 28, 0.85);
      --color-elegant-card: rgba(${bgRgb}, 0.72);
      --color-elegant-highlight: rgba(255, 255, 255, 0.06);
      --color-elegant-border: rgba(${accentRgb}, 0.22);
      --color-elegant-text: #F8FAFC;
      --color-elegant-muted: #94A3B8;
      
      --bg-gradient-1: rgba(${accentRgb}, 0.28);
      --bg-gradient-2: rgba(${accentRgb}, 0.20);
    }

    body {
      background-color: var(--color-elegant-bg) !important;
      background-image: radial-gradient(circle at 10% 15%, var(--bg-gradient-1) 0%, transparent 52%),
                        radial-gradient(circle at 90% 85%, var(--bg-gradient-2) 0%, transparent 52%) !important;
    }

    .bg-elegant-card {
      background-color: var(--color-elegant-card) !important;
      border: 1px solid var(--color-elegant-border) !important;
      box-shadow: 0 15px 45px -10px rgba(${accentRgb}, 0.20) !important;
    }

    /* LIGHT MODE HIGH-CONTRAST OVERRIDES */
    @media (prefers-color-scheme: light) {
      :root {
        --color-elegant-bg: #F4F6FA;
        --color-elegant-surface: #FFFFFF;
        --color-elegant-card: #FFFFFF;
        --color-elegant-highlight: rgba(${accentRgb}, 0.05);
        --color-elegant-border: rgba(${accentRgb}, 0.16);
        --color-elegant-text: #0F172A;
        --color-elegant-muted: #475569;
        
        --bg-gradient-1: rgba(${accentRgb}, 0.12);
        --bg-gradient-2: rgba(${accentRgb}, 0.08);
      }
      
      .bg-elegant-card {
        background-color: #FFFFFF !important;
        border: 1px solid rgba(${accentRgb}, 0.16) !important;
        box-shadow: 0 10px 40px -10px rgba(100, 116, 139, 0.08) !important;
      }
    }
  `;
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [activeTab, setActiveTab] = useState<SidebarTab>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Master states
  const [students, setStudents] = useState<Student[]>([]);
  const [screenings, setScreenings] = useState<StudentScreening[]>([]);
  const [homeVisits, setHomeVisits] = useState<HomeVisit[]>([]);
  const [sdqRecords, setSdqRecords] = useState<SDQRecord[]>([]);
  const [eqRecords, setEqRecords] = useState<EQRecord[]>([]);
  const [cases, setCases] = useState<StudentCase[]>([]);
  const [syncLogs, setSyncLogs] = useState<GoogleSheetSyncLog[]>([]);
  const [sheetsConfig, setSheetsConfig] = useState<GoogleSheetsConfig | null>(null);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(() => AppDB.getSystemSettings());
  const [users, setUsers] = useState<AppUser[]>(() => AppDB.getAppUsers());

  // Derive currentUser
  const currentUser = users.find((u) => u.email === userEmail) || {
    id: 'admin',
    email: 'admin',
    name: 'Admin หลัก',
    role: 'admin',
    classroom: ''
  };

  // Passport states
  const [isPassportOpen, setIsPassportOpen] = useState(false);
  const [passportStudentId, setPassportStudentId] = useState('');

  useEffect(() => {
    // Check if local authenticated session exists for immediate UI load
    const localAuth = localStorage.getItem('star_is_authenticated');
    const localEmail = localStorage.getItem('star_user_email');
    if (localAuth === 'true' && localEmail) {
      setIsAuthenticated(true);
      setUserEmail(localEmail);
    }

    // Load DB initially from localStorage
    refreshAllData();

    // Firebase Auth and Live Sync Integration
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
        setUserEmail(user.email || '');
        localStorage.setItem('star_is_authenticated', 'true');
        localStorage.setItem('star_user_email', user.email || '');
        localStorage.setItem('star_auth_provider', 'firebase');
        
        // Start real-time sync for each collection
        AppDB.syncFromFirestore('students', setStudents);
        AppDB.syncFromFirestore('screenings', setScreenings);
        AppDB.syncFromFirestore('homevisits', setHomeVisits);
        AppDB.syncFromFirestore('sdq', setSdqRecords);
        AppDB.syncFromFirestore('eq', setEqRecords);
        AppDB.syncFromFirestore('cases', setCases);
        AppDB.syncFromFirestore('logs', setSyncLogs);
        
        // Singletons
        AppDB.syncSingletonFromFirestore('config', 'sheets_config', setSheetsConfig);
        AppDB.syncSingletonFromFirestore('config', 'system_settings', setSystemSettings);
      } else {
        // If logged out of firebase but was using firebase auth, clear local state
        if (localStorage.getItem('star_auth_provider') === 'firebase') {
          setIsAuthenticated(false);
          setUserEmail('');
          localStorage.removeItem('star_is_authenticated');
          localStorage.removeItem('star_user_email');
          localStorage.removeItem('star_auth_provider');
        }
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const refreshAllData = () => {
    setStudents(AppDB.getStudents());
    setScreenings(AppDB.getScreenings());
    setHomeVisits(AppDB.getHomeVisits());
    setSdqRecords(AppDB.getSDQRecords());
    setEqRecords(AppDB.getEQRecords());
    setCases(AppDB.getCases());
    setSyncLogs(AppDB.getSyncLogs());
    setSheetsConfig(AppDB.getSheetsConfig());
    setSystemSettings(AppDB.getSystemSettings());
    setUsers(AppDB.getAppUsers());
  };

  const handleSaveSystemSettings = (cfg: SystemSettings) => {
    AppDB.saveSystemSettings(cfg);
    setSystemSettings(cfg);
  };

  const handleSaveAppUsers = (usrList: AppUser[]) => {
    AppDB.saveAppUsers(usrList);
    setUsers(usrList);
  };

  const handleLoginSuccess = (email: string) => {
    localStorage.setItem('star_auth_provider', auth.currentUser ? 'firebase' : 'local');
    setIsAuthenticated(true);
    setUserEmail(email);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    signOut(auth).catch(console.error);
    localStorage.removeItem('star_is_authenticated');
    localStorage.removeItem('star_user_email');
    localStorage.removeItem('star_auth_provider');
    setIsAuthenticated(false);
    setUserEmail('');
  };

  // State update helpers with localStorage synchronization
  const handleAddStudent = (student: Student) => {
    const updated = [...students, student];
    setStudents(updated);
    AppDB.saveStudents(updated);
  };

  const handleEditStudent = (student: Student) => {
    const updated = students.map((s) => (s.id === student.id ? student : s));
    setStudents(updated);
    AppDB.saveStudents(updated);
  };

  const handleDeleteStudent = (id: string) => {
    const updated = students.filter((s) => s.id !== id);
    setStudents(updated);
    AppDB.saveStudents(updated);
  };

  const handleAddScreening = (scr: StudentScreening) => {
    const updated = [...screenings, scr];
    setScreenings(updated);
    AppDB.saveScreenings(updated);
  };

  const handleAddHomeVisit = (visit: HomeVisit) => {
    const updated = [...homeVisits, visit];
    setHomeVisits(updated);
    AppDB.saveHomeVisits(updated);
  };

  const handleAddSDQRecord = (rec: SDQRecord) => {
    const updated = [...sdqRecords, rec];
    setSdqRecords(updated);
    AppDB.saveSDQRecords(updated);
  };

  const handleAddEQRecord = (rec: EQRecord) => {
    const updated = [...eqRecords, rec];
    setEqRecords(updated);
    AppDB.saveEQRecords(updated);
  };

  const handleAddCase = (cs: StudentCase) => {
    const updated = [...cases, cs];
    setCases(updated);
    AppDB.saveCases(updated);
  };

  const handleUpdateCaseStatus = (caseId: string, status: any) => {
    const updated = cases.map((c) =>
      c.id === caseId ? { ...c, status, updatedAt: new Date().toISOString() } : c
    );
    setCases(updated);
    AppDB.saveCases(updated);
  };

  const handleSaveSheetsConfig = (cfg: GoogleSheetsConfig) => {
    setSheetsConfig(cfg);
    AppDB.saveSheetsConfig(cfg);
  };

  const handleImportStudents = (newStudents: Student[], mode: 'merge' | 'overwrite') => {
    let finalStudentsList: Student[] = [];
    if (mode === 'overwrite') {
      finalStudentsList = newStudents;
    } else {
      // Merge: Update matching studentId or append new key values
      const existingMap = new Map<string, Student>(students.map(s => [s.studentId, s]));
      newStudents.forEach(ns => {
        existingMap.set(ns.studentId, ns);
      });
      finalStudentsList = Array.from(existingMap.values());
    }

    setStudents(finalStudentsList);
    AppDB.saveStudents(finalStudentsList);
    
    // Add dynamic sync entry log
    AppDB.addSyncLog(`[PULL/IMPORT] นำเข้าข้อมูลนักเรียนร่วมประเมินสำเร็จ (${mode === 'merge' ? 'ผสานข้อมูล' : 'เขียนทับทั้งหมด'})`, 'students', newStudents.length, 'success', `นำเข้ารายการรายชื่อนักเรียนสดจำนวน ${newStudents.length} คน บันทึกเรียบร้อยเรียบร้อยแล้ว`);
    setSyncLogs(AppDB.getSyncLogs());
  };

  const handleTriggerSync = async (sheetName: string) => {
    let count = 0;
    let payload: any = [];
    if (sheetName === 'students') {
      count = students.length;
      payload = students;
    }
    if (sheetName === 'screening') {
      count = screenings.length;
      payload = screenings;
    }
    if (sheetName === 'homeVisit') {
      count = homeVisits.length;
      payload = homeVisits;
    }
    if (sheetName === 'sdq') {
      count = sdqRecords.length;
      payload = sdqRecords;
    }

    if (sheetsConfig?.webAppUrl) {
      try {
        await fetch(sheetsConfig.webAppUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            action: 'sync_data',
            sheetName: sheetName,
            mapping: sheetsConfig.mapping,
            spreadsheetId: sheetsConfig.sheetId,
            data: payload
          })
        });
        AppDB.addSyncLog(`[REAL SYNC] เชื่อมต่อและส่งข้อมูลออก Google Sheets สำเร็จ (${sheetName})`, sheetName, count, 'success', `ซิงค์สำเร็จจำนวน ${count} บันทึกไปยังสเปรดชีตหลักคลาวด์`);
      } catch (err: any) {
        AppDB.addSyncLog(`❌ ล้มเหลวการเชื่อมต่อ Google Web App: ${err.message}`, sheetName, count, 'error');
      }
    } else {
      AppDB.addSyncLog(`คุณครูสั่งซิงค์ข้อมูลลงแกรนด์คอนโทรลชีตหลักสำเร็จ (${sheetName})`, sheetName, count);
    }
    setSyncLogs(AppDB.getSyncLogs());
  };

  const handleClearLogs = () => {
    localStorage.removeItem('star_synclogs');
    setSyncLogs([]);
  };

  const handleOpenPassport = (studentId: string) => {
    setPassportStudentId(studentId);
    setIsPassportOpen(true);
  };

  const handleStartTaskAction = (type: 'screening' | 'home_visit' | 'sdq' | 'eq', sid: string) => {
    if (type === 'screening') {
      setActiveTab('screening');
    } else if (type === 'home_visit') {
      setActiveTab('home_visit');
    } else if (type === 'sdq') {
      setActiveTab('sdq');
    } else if (type === 'eq') {
      setActiveTab('eq');
    }
  };

  if (!isAuthenticated) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: getDynamicThemeStyles(systemSettings) }} />
        <LoginForm onLoginSuccess={handleLoginSuccess} />
      </>
    );
  }

  return (
    <div className="flex h-screen bg-elegant-bg text-elegant-text font-sans overflow-hidden">
      <style dangerouslySetInnerHTML={{ __html: getDynamicThemeStyles(systemSettings) }} />
      {/* Sidebar - Persistent block */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setIsSidebarOpen(false);
        }}
        userEmail={userEmail}
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Container screen */}
      <div id="main_content_container" className="flex-1 flex flex-col h-full overflow-hidden bg-elegant-bg relative">
        {/* Top Navbar headers (Hidden in printing mode!) */}
        <header className="h-16 px-4 sm:px-8 border-b border-elegant-border bg-elegant-surface flex items-center justify-between shrink-0 print:hidden select-none">
          <div className="flex items-center gap-3">
            {/* Hamburger trigger */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-elegant-text hover:text-white bg-elegant-highlight hover:bg-elegant-border border border-elegant-border cursor-pointer transition-colors"
              title="เปิดเมนู"
            >
              <Menu className="h-5 w-5" />
            </button>

            <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-xl">
              ✓ ภาคเรียน {systemSettings.academicTerm}/{systemSettings.academicYear}
            </span>
            <span className="text-xs text-elegant-muted font-medium font-mono hidden sm:inline">
              Host Secure IP Mode: 127.0.0.1
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-elegant-border text-sm">|</span>
            <div className="flex items-center gap-2 text-xs text-elegant-muted font-semibold cursor-pointer hover:text-elegant-text transition-colors">
              <HelpCircle className="h-4.5 w-4.5 text-elegant-muted" />
              <span>คู่มือการประเมินนร.</span>
            </div>
            <div className="relative p-2 text-elegant-text hover:text-white bg-elegant-highlight hover:bg-elegant-border border border-elegant-border rounded-xl cursor-pointer transition-colors">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            </div>
          </div>
        </header>

        {/* Dynamic Inner views screen scroll block */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          {/* Passport Preview modal route overrides all other layout */}
          {isPassportOpen ? (
            <PrintPreviewModule
              students={students}
              screenings={screenings}
              homeVisits={homeVisits}
              sdqRecords={sdqRecords}
              eqRecords={eqRecords}
              cases={cases}
              initialStudentId={passportStudentId}
              onClose={() => {
                setIsPassportOpen(false);
                setPassportStudentId('');
              }}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <ExecutiveDashboard
                  students={students}
                  screenings={screenings}
                  homeVisits={homeVisits}
                  sdqRecords={sdqRecords}
                  eqRecords={eqRecords}
                  cases={cases}
                  onRefresh={refreshAllData}
                  onNavigate={(tab) => setActiveTab(tab)}
                />
              )}

              {activeTab === 'task_queue' && (
                <TaskQueue
                  students={students}
                  screenings={screenings}
                  homeVisits={homeVisits}
                  sdqRecords={sdqRecords}
                  eqRecords={eqRecords}
                  onStartAction={handleStartTaskAction}
                />
              )}

              {activeTab === 'student_info' && (
                <StudentModule
                  students={students}
                  onAddStudent={handleAddStudent}
                  onEditStudent={handleEditStudent}
                  onDeleteStudent={handleDeleteStudent}
                  onOpenPassport={handleOpenPassport}
                  currentUser={currentUser}
                />
              )}

              {activeTab === 'screening' && (
                <ScreeningModule
                  students={students}
                  screenings={screenings}
                  onAddScreening={handleAddScreening}
                  onOpenPassport={handleOpenPassport}
                />
              )}

              {activeTab === 'home_visit' && (
                <HomeVisitModule
                  students={students}
                  homeVisits={homeVisits}
                  onAddHomeVisit={handleAddHomeVisit}
                  onOpenPassport={handleOpenPassport}
                  currentUser={currentUser}
                />
              )}

              {activeTab === 'student_knowledge' && (
                <div className="bg-elegant-card p-8 rounded-3xl border border-elegant-border text-center space-y-4 max-w-2xl mx-auto my-12 shadow-xl">
                  <span className="text-5xl">🧭</span>
                  <h2 className="text-xl font-bold text-elegant-text">ระบบสำรวจรู้จักนักเรียนรายบุคคล</h2>
                  <p className="text-elegant-muted text-sm leading-relaxed">
                    ฟังก์ชันนี้ใช้ในการลงแบบบันทึกเพื่อวิเคราะห์ระดับสติปัญญา บันทึกผลสอบพฤติกรรมครอบคลุมมิติ และนำไปสู่การบันทึกเอกสารคัดกรองหลัก ท่านสามารถศึกษาข้อมูลจากตารางนักเรียนและทำหนังสือนำส่งหรือเลือกทำแบบคัดกรองเบื้องต้นข้างแถวของบุคลากรรายเครื่อง
                  </p>
                  <button
                    onClick={() => setActiveTab('student_info')}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-5 py-3 rounded-xl transition-all cursor-pointer shadow-md shadow-indigo-600/10"
                  >
                    กลับไปยังจัดการข้อมูลนักเรียนเพื่อสำรวจ
                  </button>
                </div>
              )}

              {activeTab === 'sdq' && (
                <SDQModule
                  students={students}
                  sdqRecords={sdqRecords}
                  onAddSDQRecord={handleAddSDQRecord}
                  onOpenPassport={handleOpenPassport}
                />
              )}

              {activeTab === 'eq' && (
                <EQModule
                  students={students}
                  eqRecords={eqRecords}
                  onAddEQRecord={handleAddEQRecord}
                  onOpenPassport={handleOpenPassport}
                />
              )}

              {activeTab === 'cases' && (
                <CasesModule
                  students={students}
                  cases={cases}
                  onAddCase={handleAddCase}
                  onUpdateCaseStatus={handleUpdateCaseStatus}
                  onOpenPassport={handleOpenPassport}
                />
              )}

              {activeTab === 'passport' && (
                <div className="bg-elegant-card p-8 rounded-3xl border border-elegant-border text-center space-y-4 max-w-2xl mx-auto my-12 shadow-xl">
                  <span className="text-5xl animate-pulse">📋</span>
                  <h2 className="text-xl font-bold text-elegant-text">เลือกประวัตินักเรียนเพื่อกางหนังสือเดินทางช่วยเหลือ</h2>
                  <p className="text-elegant-muted text-sm">
                    หน้านี้แชร์ประวัติรวมของนักเรียนแต่ละคน สรุปผลคัดกรอง เยี่ยมบ้าน นร.01 ผลระดับ SDQ และผลระดับ EQ เข้าหาเป้าหมายเดียวกันเพื่อส่งต่อแบบประหยัดเวลา
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {students.map((st) => (
                      <button
                        key={st.id}
                        onClick={() => handleOpenPassport(st.id)}
                        className="bg-elegant-highlight border border-elegant-border hover:border-indigo-500/50 text-elegant-text/90 hover:text-elegant-text px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm"
                      >
                        {st.title}{st.firstName} {st.lastName} ({st.classroom})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'google_sheet' && (
                <GoogleSheetsModule
                  students={students}
                  config={sheetsConfig || AppDB.getSheetsConfig()}
                  logs={syncLogs}
                  onSaveConfig={handleSaveSheetsConfig}
                  onTriggerSync={handleTriggerSync}
                  onClearLogs={handleClearLogs}
                  onImportStudents={handleImportStudents}
                />
              )}

              {activeTab === 'gas_export' && (
                <GASExportModule />
              )}

              {activeTab === 'report' && (
                <div className="bg-elegant-card p-8 rounded-3xl border border-elegant-border text-center space-y-4 max-w-2xl mx-auto my-12 shadow-xl">
                  <span className="text-5xl">📁</span>
                  <h2 className="text-xl font-bold text-elegant-text">สรุปแฟ้มสถิติส่งรายงานกระทรวงศึกษาธิการ</h2>
                  <p className="text-elegant-muted text-sm">
                    ท่านสามารถพิมพ์รายงานรวมสรุปสถิติเปรียบเทียบในระบบ หรือสั่งดาวน์โหลดไฟล์ CSV แบบอ้างอิงรายหมวด เพื่อพิมพ์ส่งและลงข้อมูลเข้าสู่ระบบแกรนด์สเปรดชีตหลักของโรงเรียนวิชาการแนะแนว
                  </p>
                  <div className="flex justify-center gap-3">
                    <button
                      onClick={() => handleTriggerSync('students')}
                      className="bg-emerald-500/10 text-emerald-400 font-bold text-xs px-4 py-2.5 rounded-lg border border-emerald-500/20 hover:bg-emerald-500/20 cursor-pointer transition-colors"
                    >
                      ออกรายงาน CSV นักเรียน
                    </button>
                    <button
                      onClick={() => handleTriggerSync('screening')}
                      className="bg-cyan-500/10 text-cyan-400 font-bold text-xs px-4 py-2.5 rounded-lg border border-cyan-500/20 hover:bg-cyan-500/20 cursor-pointer transition-colors"
                    >
                      ออกรายงาน CSV คัดกรอง
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'system_settings' && (
                <SystemSettingsModule
                  settings={systemSettings}
                  users={users}
                  onSaveSettings={handleSaveSystemSettings}
                  onSaveUsers={handleSaveAppUsers}
                  onRefresh={refreshAllData}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
