/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Smile,
  Plus,
  PlaySquare,
  CheckCircle,
  X,
  FileText,
  AlertTriangle,
  Award,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Heart
} from 'lucide-react';
import { Student, EQRecord, ScreeningGroup } from '../types';

interface EQModuleProps {
  students: Student[];
  eqRecords: EQRecord[];
  onAddEQRecord: (record: EQRecord) => void;
  onOpenPassport: (studentId: string) => void;
}

export function EQModule({
  students,
  eqRecords,
  onAddEQRecord,
  onOpenPassport
}: EQModuleProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1); // 1 = details, 2 = scores table, 3 = summary

  // Form parameters
  const [studentId, setStudentId] = useState('');
  const [term, setTerm] = useState('1');
  const [groupType, setGroupType] = useState<'ประถม' | 'มัธยม'>('ประถม');
  
  // Three dimensions scores
  const [goodScore, setGoodScore] = useState(15);
  const [smartScore, setSmartScore] = useState(15);
  const [happyScore, setHappyScore] = useState(15);
  const [interpretation, setInterpretation] = useState<ScreeningGroup>('ปกติ');

  const handleOpenForm = (initStudentId = '') => {
    const student = students.find((s) => s.id === initStudentId) || students[0];
    setStudentId(student?.id || '');
    setTerm('1');
    setGroupType(student?.classroom.startsWith('ป.') ? 'ประถม' : 'มัธยม');
    setGoodScore(14);
    setSmartScore(15);
    setHappyScore(16);
    setInterpretation('ปกติ');
    setCurrentStep(1);
    setIsFormOpen(true);
  };

  const handlescoreChange = (type: 'good' | 'smart' | 'happy', val: number) => {
    const num = Math.max(0, Math.min(20, val));
    if (type === 'good') setGoodScore(num);
    if (type === 'smart') setSmartScore(num);
    if (type === 'happy') setHappyScore(num);

    const sum = (type === 'good' ? num : goodScore) + 
                (type === 'smart' ? num : smartScore) + 
                (type === 'happy' ? num : happyScore);

    // Standard Thai Ministry of Mental Health EQ index logic
    if (sum < 35) {
      setInterpretation('มีปัญหา');
    } else if (sum < 42) {
      setInterpretation('เสี่ยง');
    } else {
      setInterpretation('ปกติ');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return;

    const newRecord: EQRecord = {
      id: `EQ${(eqRecords.length + 1).toString().padStart(3, '0')}`,
      studentId,
      date: new Date().toISOString().split('T')[0],
      academicYear: '2569',
      term,
      assessorName: localStorage.getItem('star_user_email') || 'ครูผู้แนะแนวประจำห้อง',
      groupType,
      goodScore,
      smartScore,
      happyScore,
      totalScore: goodScore + smartScore + happyScore,
      interpretation
    };

    onAddEQRecord(newRecord);
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Title */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Smile className="h-7 w-7 text-indigo-600" />
            ระบบคัดกรองประเมินความฉลาดทางอารมณ์ EQ
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            ระเบียบคัดกรองวัดความฉลาดทางอารมณ์ประถมศึกษา (ป.1-ป.6) และมัธยมศึกษา (ม.1-ม.6)
          </p>
        </div>
        <button
          onClick={() => handleOpenForm()}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-lg border border-indigo-700/10 cursor-pointer flex items-center gap-2 transition-all justify-center sm:self-auto self-stretch"
        >
          <Plus className="h-4 w-4" />
          ทำแบบประเมิน EQ ใหม่
        </button>
      </div>

      {/* History table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-6">
        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Award className="h-5 w-5 text-indigo-500 animate-pulse" />
          ประวัติผลแบบประเมินระดับ EQ สะสม (EQ Records Grid)
        </h3>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 font-semibold text-left">
              <tr>
                <th className="px-5 py-3">ข้อมูลผู้เรียน</th>
                <th className="px-5 py-3">ช่วงวัยหลัก</th>
                <th className="px-5 py-3">ภาคเรียน</th>
                <th className="px-5 py-3">ด้านดี (ดี)</th>
                <th className="px-5 py-3">ด้านเก่ง (เก่ง)</th>
                <th className="px-5 py-3">ด้านสุข (สุข)</th>
                <th className="px-5 py-3">คะแนนรวมความฉลาด</th>
                <th className="px-5 py-3">ผลวิเคราะห์ระดับ</th>
                <th className="px-5 py-3 text-right">รายละเอียด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {eqRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-slate-400">
                    ไม่มีความประวัติประเมินผล EQ ย้อนหลัง
                  </td>
                </tr>
              ) : (
                eqRecords.map((rec) => {
                  const student = students.find((s) => s.id === rec.studentId);
                  if (!student) return null;

                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-800">
                          {student.title}{student.firstName} {student.lastName}
                        </div>
                        <div className="text-xs text-slate-400 font-mono">{student.classroom} • รหัส {student.studentId}</div>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs">
                        <span className="bg-slate-100 text-slate-650 px-2 py-0.5 rounded font-bold">{rec.groupType}</span>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs">ปี {rec.academicYear} • เทอม {rec.term}</td>
                      <td className="px-5 py-4 text-xs font-semibold text-emerald-600 font-mono">{rec.goodScore} / 20</td>
                      <td className="px-5 py-4 text-xs font-semibold text-blue-600 font-mono">{rec.smartScore} / 20</td>
                      <td className="px-5 py-4 text-xs font-semibold text-pink-600 font-mono">{rec.happyScore} / 20</td>
                      <td className="px-5 py-4">
                        <span className="font-extrabold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg text-xs font-mono">
                          {rec.totalScore} คะแนน
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-3 py-1 rounded-xl text-xs font-bold ${
                            rec.interpretation === 'ปกติ'
                              ? 'bg-emerald-50 text-emerald-700'
                              : rec.interpretation === 'เสี่ยง'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 border border-rose-100 text-rose-700 animate-pulse'
                          }`}
                        >
                          {rec.interpretation}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => onOpenPassport(rec.studentId)}
                          className="text-xs font-bold text-indigo-600 hover:text-indigo-500 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 rounded-xl cursor-pointer"
                        >
                          รายงาน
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

      {/* EQ entry Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative border border-slate-100 flex flex-col font-sans">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2 border-b pb-3">
              <Smile className="h-6 w-6 text-indigo-600" />
              กรอกข้อมูลคะแนนความฉลาดทางอารมณ์ EQ
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6 flex-1">
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                      เลือกนักเรียนเพื่อประเมิน EQ
                    </label>
                    <select
                      value={studentId}
                      onChange={(e) => {
                        const sid = e.target.value;
                        setStudentId(sid);
                        const s = students.find((st) => st.id === sid);
                        setGroupType(s?.classroom.startsWith('ป.') ? 'ประถม' : 'มัธยม');
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                    >
                      <option value="" disabled>--- เลือกนักเรียน ---</option>
                      {students.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.studentId} - {st.title}{st.firstName} {st.lastName} ({st.classroom})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                        แบบฝึกและชุดประเมินช่วงวัย
                      </label>
                      <select
                        value={groupType}
                        onChange={(e: any) => setGroupType(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm"
                      >
                        <option value="ประถม">แบบฝึกช่วงวัยประถมศึกษา (ป.1 - ป.6)</option>
                        <option value="มัธยม">แบบฝึกช่วงวัยมัธยมศึกษา (ม.1 - ม.6)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                        ภาคเรียนบันทึกสำรวจ
                      </label>
                      <select
                        value={term}
                        onChange={(e) => setTerm(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm"
                      >
                        <option value="1">ภาคเรียนที่ 1</option>
                        <option value="2">ภาคเรียนที่ 2</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-700 border-b border-slate-200 pb-2 mb-4">
                    📊 คะแนนความฉลาดทางอารมณ์ 3 มิติหลัก (สเกล 0 ถึง 20)
                  </p>

                  <div className="space-y-4">
                    {/* Good Score slider */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-semibold text-slate-605">
                        <span className="text-emerald-700 font-bold">1. ด้านดี (Good - พัฒนาเพื่อการพึ่งตนและสังคม)</span>
                        <span className="font-mono text-emerald-700 font-bold">{goodScore} / 20</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        value={goodScore}
                        onChange={(e) => handlescoreChange('good', parseInt(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                      />
                      <p className="text-[10px] text-slate-400">ควบคุมอารมณ์ ความมีคุณธรรม การเห็นใจตนเองและสังคมคนละด้าน</p>
                    </div>

                    {/* Smart Score slider */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-semibold text-slate-605">
                        <span className="text-indigo-700 font-bold">2. ด้านเก่ง (Smart - พัฒนาเพื่อการเรียนรู้รอบตัว)</span>
                        <span className="font-mono text-indigo-700 font-bold">{smartScore} / 20</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        value={smartScore}
                        onChange={(e) => handlescoreChange('smart', parseInt(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                      />
                      <p className="text-[10px] text-slate-400">กระตุ้นความสำเร็จ การตัดสินใจปัญหา สัมพันธภาพกว้างขวาง</p>
                    </div>

                    {/* Happy Score slider */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-semibold text-slate-605">
                        <span className="text-pink-750 font-bold text-pink-700">3. ด้านสุข (Happy - พัฒนาระดับความมั่นคงทางจิต)</span>
                        <span className="font-mono text-pink-750 font-bold text-pink-700">{happyScore} / 20</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        value={happyScore}
                        onChange={(e) => handlescoreChange('happy', parseInt(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-pink-500"
                      />
                      <p className="text-[10px] text-slate-400">ความสุขส่วนบุคคล ความภูมิใจในศักดิ์ตน และความปีติสุขในใจ</p>
                    </div>

                    {/* Auto calculation block */}
                    <div className="pt-3 border-t flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">ผลสรุปรวมสเกล EQ: {(goodScore + smartScore + happyScore)} คะแนน</span>
                      <span className={`px-2.5 py-1 rounded-lg font-bold ${interpretation === 'ปกติ' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        ระดับเกณฑ์: {interpretation}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Wizard navigation */}
              <div className="flex justify-between items-center border-t pt-4">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  disabled={currentStep === 1}
                  className="px-4 py-2 border rounded-xl text-xs font-semibold hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                >
                  ย้อนกลับ
                </button>

                {currentStep === 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl cursor-pointer"
                  >
                    ถัดไป
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg cursor-pointer"
                  >
                    ยืนยันการตั้งค่าผู้ประเมิน EQ
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
