/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  SearchCode,
  Plus,
  PlaySquare,
  Award,
  Search,
  CheckCircle,
  X,
  FileText,
  TrendingUp,
  AlertTriangle,
  Heart
} from 'lucide-react';
import { Student, StudentScreening, ScreeningGroup } from '../types';

interface ScreeningModuleProps {
  students: Student[];
  screenings: StudentScreening[];
  onAddScreening: (scr: StudentScreening) => void;
  onOpenPassport: (studentId: string) => void;
}

export function ScreeningModule({
  students,
  screenings,
  onAddScreening,
  onOpenPassport
}: ScreeningModuleProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  
  // Scoring parameters
  const [learningScore, setLearningScore] = useState(0);
  const [healthScore, setHealthScore] = useState(0);
  const [financialScore, setFinancialScore] = useState(0);
  const [safetyScore, setSafetyScore] = useState(0);
  const [behaviorScore, setBehaviorScore] = useState(0);
  const [specialTalent, setSpecialTalent] = useState('');
  const [screeningGroup, setScreeningGroup] = useState<ScreeningGroup>('ปกติ');
  const [notes, setNotes] = useState('');

  const [searchTerm, setSearchTerm] = useState('');

  const handleOpenForm = (studentId = '') => {
    setSelectedStudentId(studentId || students[0]?.id || '');
    setLearningScore(0);
    setHealthScore(0);
    setFinancialScore(0);
    setSafetyScore(0);
    setBehaviorScore(0);
    setSpecialTalent('');
    setScreeningGroup('ปกติ');
    setNotes('');
    setIsFormOpen(true);
  };

  const handleScoreChange = (type: 'learning' | 'health' | 'financial' | 'safety' | 'behavior', val: number) => {
    const score = Math.max(0, Math.min(10, val));
    if (type === 'learning') setLearningScore(score);
    if (type === 'health') setHealthScore(score);
    if (type === 'financial') setFinancialScore(score);
    if (type === 'safety') setSafetyScore(score);
    if (type === 'behavior') setBehaviorScore(score);

    // Auto interpret category group based on maximum score
    const maxScore = Math.max(
      type === 'learning' ? score : learningScore,
      type === 'health' ? score : healthScore,
      type === 'financial' ? score : financialScore,
      type === 'safety' ? score : safetyScore,
      type === 'behavior' ? score : behaviorScore
    );

    if (maxScore >= 8) {
      setScreeningGroup('มีปัญหา');
    } else if (maxScore >= 4) {
      setScreeningGroup('เสี่ยง');
    } else {
      setScreeningGroup('ปกติ');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;

    const newScreening: StudentScreening = {
      id: `SCR${(screenings.length + 1).toString().padStart(3, '0')}`,
      studentId: selectedStudentId,
      date: new Date().toISOString().split('T')[0],
      assessor: localStorage.getItem('star_user_email') || 'ครูแนะแนว',
      learningScore,
      healthScore,
      financialScore,
      safetyScore,
      behaviorScore,
      specialTalent,
      screeningGroup,
      notes
    };

    onAddScreening(newScreening);
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Module Title */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <SearchCode className="h-7 w-7 text-indigo-600" />
            ระบบคัดกรองนักเรียนรายบุคคล
          </h1>
          <p className="text-slate-500 text-sm mt-1">ประเมินเพื่อช่วยเหลือกลุ่มพิเศษ กลุ่มปกติ และหักธงกลุ่มเสี่ยง/มีปัญหา</p>
        </div>
        <button
          onClick={() => handleOpenForm()}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-lg border border-indigo-700/10 cursor-pointer flex items-center gap-2 transition-all self-stretch sm:self-auto justify-center"
        >
          <Plus className="h-4 w-4" />
          ทำแบบคัดกรองใหม่ (New screening)
        </button>
      </div>

      {/* Grid of details of screenings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-2xl">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold font-sans uppercase">กลุ่มคัดกรอง ปกติ</p>
            <p className="text-xl font-extrabold text-slate-800 font-mono">
              {screenings.filter((s) => s.screeningGroup === 'ปกติ').length} คน
            </p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="bg-amber-50 text-amber-600 p-3 rounded-2xl animate-pulse">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold font-sans uppercase">กลุ่มเสี่ยง / มีปัญหา</p>
            <p className="text-xl font-extrabold text-slate-800 font-mono">
              {screenings.filter((s) => s.screeningGroup === 'เสี่ยง' || s.screeningGroup === 'มีปัญหา').length} คน
            </p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="bg-purple-50 text-purple-600 p-3 rounded-2xl">
            <Award className="h-6 w-6 animate-bounce" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold font-sans uppercase">กลุ่มพัฒนาพิเศษ</p>
            <p className="text-xl font-extrabold text-slate-800 font-mono">
              {screenings.filter((s) => s.screeningGroup === 'พิเศษ').length} คน
            </p>
          </div>
        </div>
      </div>

      {/* Filter and list table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden space-y-4 p-5">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
          🕒 ประวัติคัดกรองสะสม (Screening Records)
        </h3>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 font-semibold text-left">
              <tr>
                <th className="px-5 py-3">รหัสนักเรียน/ข้อมูล</th>
                <th className="px-5 py-3">วันที่ประเมิน</th>
                <th className="px-5 py-3">ครูผู้ประเมิน</th>
                <th className="px-5 py-3">กลุ่มคัดกรองผล</th>
                <th className="px-5 py-3">คะแนน/ทงคะแนนพฤติกรรม</th>
                <th className="px-5 py-3">ความสามารถพิเศษ</th>
                <th className="px-5 py-3 text-right">Passport</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {screenings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                    ยังไม่มีข้อมูลประวัติคัดกรองในระบบ จำลองข้อมูลหรือรับข้อมูลจาก API
                  </td>
                </tr>
              ) : (
                screenings.map((scr) => {
                  const student = students.find((s) => s.id === scr.studentId);
                  if (!student) return null;

                  return (
                    <tr key={scr.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-800">
                          {student.title}{student.firstName} {student.lastName}
                        </div>
                        <div className="text-xs text-slate-400 font-mono">{student.classroom} • รหัส {student.studentId}</div>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs">{scr.date}</td>
                      <td className="px-5 py-4 text-xs font-medium text-slate-600">{scr.assessor}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-3 py-1 rounded-xl text-xs font-bold ${
                            scr.screeningGroup === 'ปกติ'
                              ? 'bg-emerald-50 text-emerald-700'
                              : scr.screeningGroup === 'เสี่ยง'
                              ? 'bg-pink-50 text-pink-700 font-black'
                              : scr.screeningGroup === 'มีปัญหา'
                              ? 'bg-rose-50 border border-rose-100 text-rose-700 animate-pulse'
                              : 'bg-indigo-50 text-indigo-700'
                          }`}
                        >
                          {scr.screeningGroup}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-1.5 flex-wrap">
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold" title="การเรียน">
                            เรียน: {scr.learningScore}
                          </span>
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold" title="สุขภาพ">
                            สุขภาพ: {scr.healthScore}
                          </span>
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold" title="การเงิน">
                            เงิน: {scr.financialScore}
                          </span>
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold" title="ความปลอดภัย">
                            ภัย: {scr.safetyScore}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="bg-violet-50 text-violet-700 px-2 py-0.5 rounded-lg text-xs font-semibold">
                          {scr.specialTalent || 'ไม่มี'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => onOpenPassport(scr.studentId)}
                          className="text-xs font-bold text-indigo-600 hover:text-indigo-500 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition-all cursor-pointer"
                        >
                          เปิดดู
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Screening Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative border border-slate-100">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <SearchCode className="h-6 w-6 text-indigo-600" />
              บันทึกแบบคัดกรองคุณลักษณะรายบุคคล
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Select Student */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  1. เลือกสัญญานักเรียนที่ทำแบบประเมิน
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                >
                  <option value="" disabled>--- กรุณาเลือกนักเรียน ---</option>
                  {students.map((st) => {
                    const hasScr = screenings.some((sc) => sc.studentId === st.id);
                    return (
                      <option key={st.id} value={st.id}>
                        {st.studentId} - {st.title}{st.firstName} {st.lastName} ({st.classroom}) {hasScr ? '[คัดกรองแล้ว]' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* 5-Dimensional scoring parameters */}
              <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                <p className="text-xs font-bold text-slate-700 border-b border-slate-200 pb-2 flex items-center gap-1">
                  📊 2. คะแนนอ้างอิงรายด้าน (ระดับวิกฤต 0 - 10 คะแนน)
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Item 1 */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
                      <span>ด้านการเรียนรู้ / ผลการเรียน</span>
                      <span className="font-mono text-indigo-600 font-bold">{learningScore} / 10</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      value={learningScore}
                      onChange={(e) => handleScoreChange('learning', parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                    />
                  </div>

                  {/* Item 2 */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
                      <span>ด้านสุขภาพทางร่างกาย</span>
                      <span className="font-mono text-indigo-600 font-bold">{healthScore} / 10</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      value={healthScore}
                      onChange={(e) => handleScoreChange('health', parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                    />
                  </div>

                  {/* Item 3 */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
                      <span>สถานะทางการเงินครอบครัว / ค่าอาหาร</span>
                      <span className="font-mono text-indigo-600 font-bold">{financialScore} / 10</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      value={financialScore}
                      onChange={(e) => handleScoreChange('financial', parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                    />
                  </div>

                  {/* Item 4 */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
                      <span>ด้านความปลอดภัย / ป้องกันอันตราย</span>
                      <span className="font-mono text-indigo-600 font-bold">{safetyScore} / 10</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      value={safetyScore}
                      onChange={(e) => handleScoreChange('safety', parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                    />
                  </div>

                  {/* Item 5 */}
                  <div className="space-y-1.5 sm:col-span-2">
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
                      <span>พฤติกรรมเสี่ยงอื่น ๆ (ติดสุรา, ขาดแคลน, เกเร)</span>
                      <span className="font-mono text-indigo-600 font-bold">{behaviorScore} / 10</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      value={behaviorScore}
                      onChange={(e) => handleScoreChange('behavior', parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Auto interpretation result badge */}
                <div className="mt-4 p-3 bg-white rounded-xl border border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-semibold uppercase">กลุ่มประเมินอัจฉริยะกูเกิลคัดกรองเบื้องต้น</span>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={screeningGroup}
                      onChange={(e: any) => setScreeningGroup(e.target.value)}
                      className="bg-indigo-50 text-indigo-700 font-bold text-xs px-2.5 py-1 rounded-lg border border-indigo-100"
                    >
                      <option value="ปกติ">ปกติ (Normal)</option>
                      <option value="เสี่ยง">เสี่ยง (At-Risk)</option>
                      <option value="มีปัญหา">มีปัญหา (Problematic)</option>
                      <option value="พิเศษ">พิเศษ (Special Need)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Special talent & details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                    ความสามารถพิเศษ / พรสวรรค์เด่นชัด
                  </label>
                  <input
                    type="text"
                    placeholder="ดนตรีสากล, ฟุตบอลเยาวชน, ศิลปะวาดเขียน"
                    value={specialTalent}
                    onChange={(e) => setSpecialTalent(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                    หมายเหตุ / ดัชนีความเสี่ยงเพิ่มเติม
                  </label>
                  <input
                    type="text"
                    placeholder="เรียนช้า, พักบ้านญาติห่างไกล, ขาดทุนปัจจัยพื้นฐาน"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  />
                </div>
              </div>

              {/* Sync confirmation notice */}
              <div className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5 bg-slate-100 p-3 rounded-lg border">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span>เมื่อบันทึก แผนกข้อมูลจะซิงค์ข้อมูลกับ Google Sheet อัตโนมัติ</span>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  ย้อนกลับ
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
                >
                  บันทึกแบบคัดกรอง
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
