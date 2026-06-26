/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Settings,
  School,
  Image,
  Send,
  BellRing,
  Users,
  UserPlus,
  Edit2,
  Trash2,
  Shield,
  Activity,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Lock,
  UserCheck,
  Eye,
  EyeOff,
  Plus,
  Paintbrush,
  Award
} from 'lucide-react';
import { SystemSettings, AppUser } from '../types';

interface SystemSettingsModuleProps {
  settings: SystemSettings;
  users: AppUser[];
  onSaveSettings: (settings: SystemSettings) => void;
  onSaveUsers: (users: AppUser[]) => void;
  onRefresh: () => void;
}

export function SystemSettingsModule({
  settings,
  users,
  onSaveSettings,
  onSaveUsers,
  onRefresh
}: SystemSettingsModuleProps) {
  // --- General & Settings State ---
  const [systemName, setSystemName] = useState(settings.systemName);
  const [schoolName, setSchoolName] = useState(settings.schoolName);
  const [logoBase64, setLogoBase64] = useState(settings.logoBase64 || '');
  const [telegramBotToken, setTelegramBotToken] = useState(settings.telegramBotToken || '');
  const [telegramChatId, setTelegramChatId] = useState(settings.telegramChatId || '');
  const [telegramEnabled, setTelegramEnabled] = useState(settings.telegramEnabled);
  const [academicYear, setAcademicYear] = useState(settings.academicYear);
  const [academicTerm, setAcademicTerm] = useState(settings.academicTerm);

  // --- Signature config state ---
  const [directorName, setDirectorName] = useState(settings.directorName || 'นายประสิทธิพล เสมอภาค');
  const [directorPosition, setDirectorPosition] = useState(settings.directorPosition || 'ผู้อำนวยการสถานศึกษามัธยมปลายก๊กเกียรติ');
  const [evaluatorName, setEvaluatorName] = useState(settings.evaluatorName || '');
  const [evaluatorPosition, setEvaluatorPosition] = useState(settings.evaluatorPosition || 'ครูแนะแนววิทยาศาสตร์สามัญ');

  // --- Theme customization config state ---
  const [themePresetName, setThemePresetName] = useState(settings.themePresetName || 'indigo-space');
  const [themeAccent, setThemeAccent] = useState(settings.themeAccent || '#6366f1');
  const [themeBgColor, setThemeBgColor] = useState(settings.themeBgColor || '#090B11');

  // --- UI Notification Stats ---
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [testingTelegram, setTestingTelegram] = useState(false);
  const [telegramTestResult, setTelegramTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [showToken, setShowToken] = useState(false);

  // --- Users Manager State ---
  const [userList, setUserList] = useState<AppUser[]>(users);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  
  // User Form states
  const [usernameForm, setUsernameForm] = useState('');
  const [nameForm, setNameForm] = useState('');
  const [roleForm, setRoleForm] = useState<'admin' | 'teacher'>('teacher');
  const [passwordForm, setPasswordForm] = useState('');
  const [classroomForm, setClassroomForm] = useState('');
  const [formError, setFormError] = useState('');

  // --- Photo Logo base64 uploader ---
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1.5 * 1024 * 1024) {
        alert('รูปภาพมีขนาดใหญ่เกินไป (จำกัดไม่เกิน 1.5 MB)');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setLogoBase64(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearLogo = () => {
    setLogoBase64('');
  };

  // --- Save General Settings ---
  const handleSaveAllGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: SystemSettings = {
      systemName: systemName.trim(),
      schoolName: schoolName.trim(),
      logoBase64,
      telegramBotToken: telegramBotToken.trim(),
      telegramChatId: telegramChatId.trim(),
      telegramEnabled,
      academicYear,
      academicTerm,
      directorName: directorName.trim(),
      directorPosition: directorPosition.trim(),
      evaluatorName: evaluatorName.trim(),
      evaluatorPosition: evaluatorPosition.trim(),
      themePresetName,
      themeAccent,
      themeBgColor
    };
    onSaveSettings(updated);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  // --- Test Telegram Send Alert ---
  const handleTestTelegramAlert = async () => {
    if (!telegramBotToken.trim() || !telegramChatId.trim()) {
      setTelegramTestResult({
        success: false,
        message: 'กรุณากรอกทั้ง Telegram Bot Token และ Chat ID ก่อนที่จะเชื่อมเครือข่ายเพื่อทดสอบ'
      });
      return;
    }
    setTestingTelegram(true);
    setTelegramTestResult(null);

    try {
      const textMessage = `🛎 *แจ้งเตือนจากระบบแอปทดสอบการเชื่อมต่อ*\n\n🏫 *สถาบัน:* ${schoolName}\n🖥 *ระบบ:* ${systemName}\n📅 *ปีการศึกษา:* ${academicTerm}/${academicYear}\n\n✅ *ผลการทดสอบ:* เชื่อมต่อกับระบบความปลอดภัยระบบดูแลช่วยเหลือผู้ลี้ภัยทางการเรียนรู้นักเรียนสำเร็จ 100%`;
      const url = `https://api.telegram.org/bot${telegramBotToken.trim()}/sendMessage`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: telegramChatId.trim(),
          text: textMessage,
          parse_mode: 'Markdown'
        })
      });

      if (res.ok) {
        setTelegramTestResult({
          success: true,
          message: 'การส่งข้อความทดสอบสำเร็จเรียบร้อย! โปรดตรวจทานระบบแจ้งเตือนทางกลุ่ม Telegram ของท่าน'
        });
      } else {
        const errData = await res.json();
        setTelegramTestResult({
          success: false,
          message: `ล้มเหลว: โค้ดส่งกลับทางเทคนิค (${errData.description || 'กรุณาตรวจสอบ Token และ Chat ID ที่ระบุ'})`
        });
      }
    } catch (err: any) {
      setTelegramTestResult({
        success: false,
        message: `ล้มเหลวทางเครือข่าย: ไม่ว่าจะเป็น API บล็อกหรือไฟร์วอลล์กรุณาทดลองอีกครั้ง (${err.message})`
      });
    } finally {
      setTestingTelegram(false);
    }
  };

  // --- Reset Form Helper ---
  const resetUserForm = () => {
    setEditingUserId(null);
    setUsernameForm('');
    setNameForm('');
    setRoleForm('teacher');
    setPasswordForm('');
    setClassroomForm('');
    setFormError('');
  };

  // --- User Operation Saves ---
  const handleSaveUserForm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!usernameForm.trim() || !nameForm.trim() || !passwordForm.trim()) {
      setFormError('กรุณากรอกข้อมูลหลักให้ครบถ้วน (ชื่อผู้ใช้, ชื่อ-นามสกุล และรหัสผ่าน)');
      return;
    }

    // Classroom validation for teacher
    if (roleForm === 'teacher' && !classroomForm.trim()) {
      setFormError('กรุณาระบุชั้นเรียนสำหรับครูผู้ประเมิน เช่น ป.1/1');
      return;
    }

    // Check duplicating username (excluding currently edit user)
    const exists = userList.some(
      u => u.username.toLowerCase() === usernameForm.trim().toLowerCase() && u.id !== editingUserId
    );
    if (exists) {
      setFormError('ชื่อผู้ใช้ (Username) นี้ถูกใช้งานแล้วในระบบหลัก');
      return;
    }

    let updatedUsers: AppUser[] = [];
    if (editingUserId) {
      // Edit mode
      updatedUsers = userList.map(u =>
        u.id === editingUserId
          ? {
              ...u,
              username: usernameForm.trim(),
              name: nameForm.trim(),
              role: roleForm,
              password: passwordForm,
              classroom: roleForm === 'teacher' ? classroomForm.trim() : undefined
            }
          : u
      );
    } else {
      // Add mode
      const newUserId = 'U' + (userList.length + 1).toString().padStart(3, '0');
      const newUser: AppUser = {
        id: newUserId,
        username: usernameForm.trim(),
        name: nameForm.trim(),
        role: roleForm,
        password: passwordForm,
        classroom: roleForm === 'teacher' ? classroomForm.trim() : undefined
      };
      updatedUsers = [...userList, newUser];
    }

    setUserList(updatedUsers);
    onSaveUsers(updatedUsers);
    resetUserForm();
  };

  // --- Edit User Form Fill ---
  const handleStartEditUser = (user: AppUser) => {
    setEditingUserId(user.id);
    setUsernameForm(user.username);
    setNameForm(user.name);
    setRoleForm(user.role);
    setPasswordForm(user.password || '');
    setClassroomForm(user.classroom || '');
    setFormError('');
  };

  // --- Delete User Action ---
  const handleDeleteUser = (userId: string, usernameToDelete: string) => {
    if (usernameToDelete === 'admin') {
      alert('ไม่สามารถลบผู้ดูแลระบบหลัก (admin) ออกจากฐานระบบความปลอดภัยสูงสุดได้');
      return;
    }

    if (confirm(`คุณต้องการลบบัญชีผู้ใช้งานระบบ "${usernameToDelete}" ใช่หรือไม่? หลังจากลบข้อมูลประวัติจะหายไปด่วน`)) {
      const updated = userList.filter(u => u.id !== userId);
      setUserList(updated);
      onSaveUsers(updated);
      if (editingUserId === userId) {
        resetUserForm();
      }
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Banner Alert System Settings */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-elegant-card p-6 rounded-3xl border border-elegant-border shadow-lg">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Settings className="h-7 w-7 text-indigo-400" />
            เมนูตั้งค่าระบบ (System Preferences)
          </h1>
          <p className="text-elegant-muted text-sm mt-1">
            ปรับเปลี่ยนโครงสร้างชื่อระบบ ชื่อโรงเรียน โลโก้ และความปลอดภัยสิทธิแอดมินการเข้าประเมินผล
          </p>
        </div>
        <div className="bg-cyan-500/10 text-cyan-400 px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border border-cyan-500/20 font-mono">
          <Shield className="h-4 w-4 text-cyan-400" />
          ADMIN MASTER CONSOLE
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: GENERAL SETTINGS & LOGO & TELEGRAM */}
        <div className="lg:col-span-7 space-y-8">
          <form onSubmit={handleSaveAllGeneral} className="bg-elegant-card rounded-3xl border border-elegant-border shadow-xl overflow-hidden">
            {/* Form Section Header */}
            <div className="p-6 border-b border-elegant-border bg-[#0A0C10]/20 flex items-center gap-3">
              <School className="h-5 w-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">ตั้งค่าระบบทั่วไปและข้อมูลประจำสถาบัน</h2>
            </div>

            <div className="p-6 md:p-8 space-y-6">
              {/* Settings Saved Notification Toast */}
              {saveSuccess && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-2xl text-xs flex items-center gap-2.5 animate-bounce">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-bold">บันทึกสำเร็จเรียบร้อย!</p>
                    <p className="text-[10px] text-emerald-400/80 mt-0.5">การตั้งค่าสถาบันและภาพรวมได้รับการปรับใช้กับเมนูและแถบค้นหาเรียลไทม์</p>
                  </div>
                </div>
              )}

              {/* Grid 2 Column Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    ชื่อของระบบงานหลัก
                  </label>
                  <input
                    type="text"
                    required
                    value={systemName}
                    onChange={(e) => setSystemName(e.target.value)}
                    className="mt-2 block w-full px-4 py-3 bg-[#0A0C10]/60 border border-elegant-border rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs font-medium transition-all"
                    placeholder="เช่น STAR Care 360"
                  />
                  <p className="text-[10px] text-elegant-muted mt-1.5">แสดงบนหน้าจอล็อกอินและส่วนหัวรายการ</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    ชื่อสถาบัน / โรงเรียนศึกษา
                  </label>
                  <input
                    type="text"
                    required
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="mt-2 block w-full px-4 py-3 bg-[#0A0C10]/60 border border-elegant-border rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs font-medium transition-all"
                    placeholder="เช่น โรงเรียนบ้านนาโพน"
                  />
                  <p className="text-[10px] text-elegant-muted mt-1.5">ใช้เป็นชื่อหลักเพื่อแสดงหัวหนังสือราชการและผลประเมิน</p>
                </div>
              </div>

              {/* Term & Year Config */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" /> ภาคเรียนปัจจุบัน
                  </label>
                  <select
                    value={academicTerm}
                    onChange={(e) => setAcademicTerm(e.target.value)}
                    className="mt-2 block w-full px-4 py-3 bg-[#0A0C10]/60 border border-elegant-border rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs font-medium transition-all cursor-pointer"
                  >
                    <option value="1">ภาคเรียนที่ 1</option>
                    <option value="2">ภาคเรียนที่ 2</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    ปีการศึกษา (พ.ศ.)
                  </label>
                  <input
                    type="text"
                    required
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="mt-2 block w-full px-4 py-3 bg-[#0A0C10]/60 border border-elegant-border rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs font-medium transition-all"
                    placeholder="เช่น 2569"
                  />
                </div>
              </div>

              {/* School Logo Base64 Uploader Container */}
              <div className="p-5 bg-[#0A0C10]/40 rounded-2xl border border-elegant-border/50 space-y-4">
                <div className="flex items-center gap-2">
                  <Image className="h-4.5 w-4.5 text-indigo-400" />
                  <span className="text-xs font-bold text-white">ตราสัญลักษณ์สถาบัน (School Logo - Base64)</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-5 items-center">
                  {/* Photo Display View */}
                  <div className="h-20 w-20 bg-elegant-highlight rounded-2xl border border-elegant-border flex items-center justify-center shrink-0 overflow-hidden relative group">
                    {logoBase64 ? (
                      <img
                        src={logoBase64}
                        alt="School Logo"
                        className="h-full w-full object-contain p-1"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="text-2xl">🏫</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2 text-center sm:text-left w-full">
                    <p className="text-[11px] text-elegant-muted">
                      อัปโหลดเพื่อใส่ลงในบัตรประจำตัวช่วยเหลือ รายงานผลลัพธ์ SDQ / EQ รายวัน และหัวระบบแผงช่วยเหลือ
                    </p>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <label className="bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 text-white font-semibold text-xs py-2 px-4 rounded-lg cursor-pointer transition-colors shadow-sm inline-flex items-center gap-1.5 select-none">
                        <Plus className="h-4 w-4" />
                        เลือกไฟล์เพื่ออัปโหลด
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                      {logoBase64 && (
                        <button
                          type="button"
                          onClick={handleClearLogo}
                          className="text-rose-400 hover:text-white bg-rose-500/10 border border-rose-500/25 hover:bg-rose-600/35 font-semibold text-xs py-2 px-3.5 rounded-lg transition-colors cursor-pointer"
                        >
                          ล้างรูปภาพ
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Telegram Alerts Notifications Container */}
              <div className="p-5 bg-indigo-950/10 rounded-2xl border border-indigo-500/20 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BellRing className="h-4.5 w-4.5 text-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold text-white">การแจ้งเตือนงานผ่าน Telegram Alerts (ครูประเมินส่งข้อมูล)</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={telegramEnabled}
                      onChange={(e) => setTelegramEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-elegant-highlight peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-650 peer-checked:after:bg-emerald-400" />
                  </label>
                </div>

                <div className={`space-y-4 transition-all duration-300 ${telegramEnabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-indigo-300 uppercase tracking-wider">
                        Telegram Bot Token
                      </label>
                      <div className="mt-2 relative">
                        <input
                          type={showToken ? 'text' : 'password'}
                          value={telegramBotToken}
                          onChange={(e) => setTelegramBotToken(e.target.value)}
                          className="block w-full px-3.5 py-2.5 bg-[#0A0C10]/65 border border-elegant-border rounded-lg text-white text-xs font-mono placeholder-slate-700 focus:outline-none"
                          placeholder="บ็อตโทเก้น (เช่น 123456:ABC...)"
                        />
                        <button
                          type="button"
                          onClick={() => setShowToken(!showToken)}
                          className="absolute right-2.5 top-2.5 text-slate-500 hover:text-white transition-colors"
                        >
                          {showToken ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-indigo-300 uppercase tracking-wider">
                        Telegram Chat ID (กลุ่ม/ช่องสนทนา)
                      </label>
                      <input
                        type="text"
                        value={telegramChatId}
                        onChange={(e) => setTelegramChatId(e.target.value)}
                        className="mt-2 block w-full px-3.5 py-2.5 bg-[#0A0C10]/65 border border-elegant-border rounded-lg text-white text-xs font-mono placeholder-slate-700 focus:outline-none"
                        placeholder="เช่น -100123456789 หรือ ID ของคุณ"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      disabled={testingTelegram}
                      onClick={handleTestTelegramAlert}
                      className="bg-indigo-650 hover:bg-indigo-500 text-white text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-1.5 shadow"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {testingTelegram ? 'กำลังเชื่อมต่อและยิงทดสอบ...' : 'รันเชื่อมต่อทดสอบส่งแจ้งเตือน'}
                    </button>
                    <p className="text-[10px] text-elegant-muted">
                      ระบบจะส่งสัญญาณสดเข้าพอร์ท Telegram ทันที เพื่อให้เห็นจำลองการรายงานคัดกรอง
                    </p>
                  </div>

                  {telegramTestResult && (
                    <div className={`p-3.5 rounded-xl text-xs border flex gap-2.5 items-start ${
                      telegramTestResult.success
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                        : 'bg-rose-500/10 border-rose-500/25 text-rose-400'
                    }`}>
                      {telegramTestResult.success ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0" />
                      ) : (
                        <AlertCircle className="h-5 w-5 shrink-0" />
                      )}
                      <div>
                        <p className="font-bold">{telegramTestResult.success ? 'สถานะ: สมบูรณ์' : 'สถานะ: มีข้อผิดพลาดการแจ้งเตือน'}</p>
                        <p className="text-[10px] opacity-85 mt-0.5">{telegramTestResult.message}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Signature Settings Section */}
              <div id="school_signatures_settings_box" className="p-5 bg-[#0A0C10]/40 rounded-2xl border border-elegant-border/50 space-y-4">
                <div className="flex items-center gap-2">
                  <Award className="h-4.5 w-4.5 text-amber-400" />
                  <span className="text-xs font-bold text-white">ข้อมูลลายเซ็นและชื่อสำหรับลงนามในเอกสารรายงาน/คัดกรอง</span>
                </div>
                <p className="text-[11px] text-elegant-muted">
                  กำหนดข้อมูลชื่อและตำแหน่งที่จะแสดงตรงบริเวณลายเซ็นส่วนล่างของการพิมพ์เอกสารสรุปคดีประเมินในระบบ
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="directorName_input" className="block text-[10px] font-semibold text-amber-300 uppercase tracking-wider">
                      ชื่อ-สกุล ผู้อำนวยการ/ผู้บริหาร
                    </label>
                    <input
                      type="text"
                      id="directorName_input"
                      value={directorName}
                      onChange={(e) => setDirectorName(e.target.value)}
                      className="mt-2 block w-full px-3.5 py-2.5 bg-[#0A0C10]/65 border border-elegant-border rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                      placeholder="เช่น นายประสิทธิพล เสมอภาค"
                    />
                  </div>

                  <div>
                    <label htmlFor="directorPosition_input" className="block text-[10px] font-semibold text-amber-300 uppercase tracking-wider">
                      ตำแหน่งผู้บริหาร
                    </label>
                    <input
                      type="text"
                      id="directorPosition_input"
                      value={directorPosition}
                      onChange={(e) => setDirectorPosition(e.target.value)}
                      className="mt-2 block w-full px-3.5 py-2.5 bg-[#0A0C10]/65 border border-elegant-border rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                      placeholder="เช่น ผู้อำนวยการโรงเรียนบ้านนาโพน"
                    />
                  </div>

                  <div>
                    <label htmlFor="evaluatorName_input" className="block text-[10px] font-semibold text-amber-300 uppercase tracking-wider">
                      ชื่อครูผู้ทำคัดกรองเริ่มต้น
                    </label>
                    <input
                      type="text"
                      id="evaluatorName_input"
                      value={evaluatorName}
                      onChange={(e) => setEvaluatorName(e.target.value)}
                      className="mt-2 block w-full px-3.5 py-2.5 bg-[#0A0C10]/65 border border-elegant-border rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                      placeholder="เช่น ครูสมจิตร วินัยดี (เว้นว่างเพื่ออิงครูผู้ล็อกอิน)"
                    />
                  </div>

                  <div>
                    <label htmlFor="evaluatorPosition_input" className="block text-[10px] font-semibold text-amber-300 uppercase tracking-wider">
                      ตำแหน่งคุณครู / ผู้ประเมิน
                    </label>
                    <input
                      type="text"
                      id="evaluatorPosition_input"
                      value={evaluatorPosition}
                      onChange={(e) => setEvaluatorPosition(e.target.value)}
                      className="mt-2 block w-full px-3.5 py-2.5 bg-[#0A0C10]/65 border border-elegant-border rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                      placeholder="เช่น ครูแนะแนววิทยาศาสตร์สามัญ"
                    />
                  </div>
                </div>
              </div>

              {/* Color Theme Customization Section */}
              <div id="system_theme_customization_box" className="p-5 bg-gradient-to-br from-indigo-950/15 to-purple-950/5 rounded-2xl border border-indigo-500/20 space-y-5">
                <div className="flex items-center gap-2">
                  <Paintbrush className="h-4.5 w-4.5 text-cyan-400" />
                  <span className="text-xs font-bold text-white">ตั้งค่าโทนสีผิวของระบบ (Branding & Dynamic Themes)</span>
                </div>
                <p className="text-[11px] text-elegant-muted">
                  เลือกจานกลุ่มสีหลักที่คุณชื่นชอบเพื่อแต่งเติมระบบแผงช่วยเหลือ STAR Care 360 ให้สวยงามตระการตา ปรับความเด่นสีสรรตามความชอบ
                </p>

                <div>
                  <label htmlFor="theme_preset_dropdown" className="block text-[10px] font-semibold text-indigo-300 uppercase tracking-wider">
                    เลือกเท็มเปลตธีมสีระบบสำเร็จรูป
                  </label>
                  <select
                    id="theme_preset_dropdown"
                    value={themePresetName}
                    onChange={(e) => {
                      const sel = e.target.value;
                      setThemePresetName(sel);
                      if (sel === 'indigo-space') {
                        setThemeAccent('#6366f1');
                        setThemeBgColor('#090B11');
                      } else if (sel === 'emerald-ocean') {
                        setThemeAccent('#10b981');
                        setThemeBgColor('#040907');
                      } else if (sel === 'rose-sunset') {
                        setThemeAccent('#f43f5e');
                        setThemeBgColor('#0B0506');
                      } else if (sel === 'royal-gold') {
                        setThemeAccent('#fbbf24');
                        setThemeBgColor('#090704');
                      } else if (sel === 'nordic-sky') {
                        setThemeAccent('#38bdf8');
                        setThemeBgColor('#030712');
                      }
                    }}
                    className="mt-2 block w-full px-4 py-3 bg-[#0A0C10]/60 border border-elegant-border rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium cursor-pointer transition-all"
                  >
                    <option value="indigo-space">ครามราตรีดาราราย (Classic Space Indigo)</option>
                    <option value="emerald-ocean">ป่าสมุทรมรกตสดชื่น (Vibrant Emerald Forest)</option>
                    <option value="rose-sunset">อัสสุริยาเพลิงกุหลาบอบอุ่น (Energetic Pink-Orange Sunset)</option>
                    <option value="royal-gold">ทองจักรพรรดิและสีแดงชาด (Imperial Royal Gold)</option>
                    <option value="nordic-sky">ฟ้านอร์ธเทิร์น ไลท์ระยิบระยับ (Arctic Northern Sky)</option>
                    <option value="custom">กำหนดสีเองด้วยตนเอง (Custom HEX Palette Picker)</option>
                  </select>
                </div>

                {/* Show custom color box input only if theme is custom */}
                {themePresetName === 'custom' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 animate-fadeIn">
                    <div>
                      <label htmlFor="themeAccent_picker" className="block text-[10px] font-semibold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: themeAccent }} />
                        ป้อนรหัสสีเน้น (System Accent HEX)
                      </label>
                      <div className="flex gap-2.5 mt-2">
                        <input
                          type="color"
                          id="themeAccent_picker"
                          value={themeAccent}
                          onChange={(e) => setThemeAccent(e.target.value)}
                          className="w-10 h-10 bg-transparent border border-elegant-border rounded-lg cursor-pointer p-0.5"
                        />
                        <input
                          type="text"
                          id="themeAccent_text"
                          value={themeAccent}
                          onChange={(e) => setThemeAccent(e.target.value)}
                          className="flex-1 px-3.5 py-1.5 bg-[#0A0C10]/65 border border-elegant-border rounded-lg text-white text-xs font-mono focus:outline-none"
                          placeholder="#6366f1"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="themeBgColor_picker" className="block text-[10px] font-semibold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: themeBgColor }} />
                        รหัสสีพื้นหลังหม่นสุด (Dark Background HEX)
                      </label>
                      <div className="flex gap-2.5 mt-2">
                        <input
                          type="color"
                          id="themeBgColor_picker"
                          value={themeBgColor}
                          onChange={(e) => setThemeBgColor(e.target.value)}
                          className="w-10 h-10 bg-transparent border border-elegant-border rounded-lg cursor-pointer p-0.5"
                        />
                        <input
                          type="text"
                          id="themeBgColor_text"
                          value={themeBgColor}
                          onChange={(e) => setThemeBgColor(e.target.value)}
                          className="flex-1 px-3.5 py-1.5 bg-[#0A0C10]/65 border border-elegant-border rounded-lg text-white text-xs font-mono focus:outline-none"
                          placeholder="#090B11"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Live color presets preview panel */}
                <div role="status" className="p-3 bg-black/40 rounded-xl border border-white/5 flex gap-3.5 items-center justify-between text-[11px] text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-4 h-4 rounded-full border border-white/10 animate-pulse" style={{ backgroundColor: themeAccent }} />
                    <span>สีเน้นแผง: <strong className="font-mono">{themeAccent}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-4 h-4 rounded-full border border-white/10" style={{ backgroundColor: themeBgColor }} />
                    <span>สีรันพื้น: <strong className="font-mono">{themeBgColor}</strong></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Action ButtonsFooter */}
            <div className="p-6 border-t border-elegant-border bg-[#0A0C10]/40 flex justify-end gap-3.5">
              <button
                type="submit"
                className="bg-gradient-to-r from-indigo-600 to-indigo-750 hover:from-indigo-500 hover:to-indigo-650 text-white font-bold text-xs py-3 px-6 rounded-xl cursor-pointer shadow-lg shadow-indigo-600/10 transition-all"
              >
                บันทึกการตั้งค่าระบบและโลโก้ทั้งหมด
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: USER DIRECTORY AND ACCOUNT MANAGEMENT */}
        <div className="lg:col-span-5 space-y-8">
          {/* User addition/edition form card */}
          <div className="bg-elegant-card rounded-3xl border border-elegant-border shadow-xl overflow-hidden">
            <div className="p-6 border-b border-elegant-border bg-[#0A0C10]/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <UserAddIcon isEdit={!!editingUserId} />
                <h2 className="text-base font-bold text-white">
                  {editingUserId ? 'ฟอร์มแก้ไขบัญชีผู้ใช้' : 'เพิ่มบัญชีผู้ใช้ใหม่เข้าสู่ระบบ'}
                </h2>
              </div>
              {editingUserId && (
                <button
                  onClick={resetUserForm}
                  className="text-slate-400 hover:text-white text-xs font-semibold hover:underline cursor-pointer"
                >
                  ยกเลิกแก้ไข
                </button>
              )}
            </div>

            <form onSubmit={handleSaveUserForm} className="p-6 space-y-4">
              {formError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 animate-pulse" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                  ชื่อผู้ใช้งานในระบบ (Username หรือ Email)
                </label>
                <input
                  type="text"
                  required
                  value={usernameForm}
                  onChange={(e) => setUsernameForm(e.target.value)}
                  className="mt-2 block w-full px-3.5 py-2.5 bg-[#0A0C10]/60 border border-elegant-border rounded-xl text-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="เช่น preeda.y หรือ preeda@school.go.th"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                  ชื่อ-นามสกุล ของบุคคล
                </label>
                <input
                  type="text"
                  required
                  value={nameForm}
                  onChange={(e) => setNameForm(e.target.value)}
                  className="mt-2 block w-full px-3.5 py-2.5 bg-[#0A0C10]/60 border border-elegant-border rounded-xl text-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="เช่น ครูปรีดา ยิ้มแย้ม"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                    บทบาทสิทธิการใช้งาน
                  </label>
                  <select
                    value={roleForm}
                    onChange={(e) => {
                      const sel = e.target.value as 'admin' | 'teacher';
                      setRoleForm(sel);
                      if (sel === 'admin') setClassroomForm('');
                    }}
                    className="mt-2 block w-full px-3.5 py-2.5 bg-[#0A0C10]/60 border border-elegant-border rounded-xl text-white text-xs focus:outline-none"
                  >
                    <option value="teacher">คุณครูประเมิน (Teacher)</option>
                    <option value="admin">ผู้ดูแลระบบคลัง (Admin)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                    ระบุห้องเรียนหลักสิทธิ์ดูแล
                  </label>
                  <input
                    type="text"
                    disabled={roleForm === 'admin'}
                    value={classroomForm}
                    onChange={(e) => setClassroomForm(e.target.value)}
                    className="mt-2 block w-full px-3.5 py-2.5 bg-[#0A0C10]/60 border border-elegant-border rounded-xl text-white disabled:opacity-30 disabled:cursor-not-allowed text-xs focus:outline-none"
                    placeholder="เช่น ป.1/1 หรือ ม.3/2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                  รหัสเข้าใช้งานของผู้นี้ (Password)
                </label>
                <div className="relative mt-2">
                  <span className="absolute left-3.5 top-3 text-slate-500">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={passwordForm}
                    onChange={(e) => setPasswordForm(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2.5 bg-[#0A0C10]/60 border border-elegant-border rounded-xl text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="ความยาวอย่างน้อย 6 หลักจะมีความปลอดภัย"
                  />
                </div>
                <p className="text-[9px] text-elegant-muted mt-1">รหัสรักษาความปลอดภัยสามารถมองเห็นและปรับแก้ร่วมกันผ่านตรงหน้านี้ได้ทันที</p>
              </div>

              <button
                type="submit"
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl cursor-pointer transition-colors mt-2"
              >
                {editingUserId ? 'บันทึกการปรับปรุงบัญชีผู้ใช้' : 'เพิ่มบัญชีผู้ใช้งานระบบ'}
              </button>
            </form>
          </div>

          {/* User management directory lists */}
          <div className="bg-elegant-card rounded-3xl border border-elegant-border shadow-xl overflow-hidden">
            <div className="p-6 border-b border-elegant-border bg-[#0A0C10]/20 flex items-center gap-3">
              <Users className="h-5 w-5 text-indigo-400" />
              <div className="flex-1">
                <h3 className="text-sm font-bold text-white">รายชื่อผู้ใช้งานระบบในเครื่องหลัก</h3>
                <p className="text-[10px] text-elegant-muted">รวมทั้งหมด {userList.length} บัญชีผู้ระบุ</p>
              </div>
            </div>

            <div className="divide-y divide-elegant-border max-h-[360px] overflow-y-auto scrollbar-thin scrollbar-thumb-elegant-highlight">
              {userList.map((user) => {
                const isSystemAdmin = user.username === 'admin';
                return (
                  <div key={user.id} className="p-4 flex items-center justify-between gap-3 text-xs hover:bg-elegant-highlight/50 transition-colors">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-white truncate max-w-[160px]" title={user.name}>{user.name}</span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${
                          user.role === 'admin'
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                        }`}>
                          {user.role === 'admin' ? 'แอดมิน' : 'คุณครู'}
                        </span>
                        {user.classroom && (
                          <span className="text-[9px] bg-slate-800 text-slate-300 border border-slate-700 font-mono px-1.5 py-0.5 rounded">
                            {user.classroom}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-elegant-muted font-mono truncate" title={user.username}>
                        Username: <span className="text-white font-medium">{user.username}</span> | Pass: <span className="text-cyan-400 font-medium">{user.password}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleStartEditUser(user)}
                        className="p-2 rounded-lg bg-elegant-highlight/50 text-[#FAFAFA] hover:bg-indigo-500/20 hover:text-indigo-400 cursor-pointer border border-elegant-border transition-all"
                        title="แก้ไขข้อมูลผู้ใช้"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id, user.username)}
                        disabled={isSystemAdmin}
                        className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/10 hover:bg-rose-500/20 disabled:opacity-20 disabled:cursor-not-allowed transition-all cursor-pointer"
                        title={isSystemAdmin ? "ไม่สามารถลบผู้ดูแลหลักระบบได้" : "ลบสมาชิกนี้ออก"}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function UserAddIcon({ isEdit }: { isEdit: boolean }) {
  if (isEdit) {
    return <Edit2 className="h-5 w-5 text-cyan-400 animate-pulse" />;
  }
  return <UserPlus className="h-5 w-5 text-cyan-400" />;
}
