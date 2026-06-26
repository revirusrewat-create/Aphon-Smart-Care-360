/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  Plus,
  X,
  FileText,
  AlertCircle,
  Clock,
  Sparkles,
  Award
} from 'lucide-react';
import { Student, StudentCase } from '../types';

interface CasesModuleProps {
  students: Student[];
  cases: StudentCase[];
  onAddCase: (c: StudentCase) => void;
  onUpdateCaseStatus: (id: string, status: any) => void;
  onOpenPassport: (studentId: string) => void;
}

export function CasesModule({
  students,
  cases,
  onAddCase,
  onUpdateCaseStatus,
  onOpenPassport
}: CasesModuleProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // New Case States
  const [studentId, setStudentId] = useState('');
  const [issueType, setIssueType] = useState<'การเรียน' | 'พฤติกรรม' | 'เศรษฐกิจ/ครอบครัว' | 'สุขภาพ' | 'ความรุนแรง/สารเสพติด'>('การเรียน');
  const [severity, setSeverity] = useState<'เฝ้าระวัง' | 'ส่งต่อภายใน' | 'ส่งต่อภายนอก'>('เฝ้าระวัง');
  const [details, setDetails] = useState('');
  const [actionPlan, setActionPlan] = useState('');

  const handleOpenForm = (initStudentId = '') => {
    setStudentId(initStudentId || students[0]?.id || '');
    setIssueType('การเรียน');
    setSeverity('เฝ้าระวัง');
    setDetails('');
    setActionPlan('');
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return;

    const newCase: StudentCase = {
      id: `CASE${(cases.length + 1).toString().padStart(3, '0')}`,
      studentId,
      issueType,
      severity,
      status: 'เปิดเคส',
      details,
      actionPlan,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onAddCase(newCase);
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Title */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <ShieldAlert className="h-7 w-7 text-indigo-600" />
            ระบบคัดกรองช่วยเหลือและติดตามกรณีพิเศษ (Cases)
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            ระเบียนบันทึกการเปิดเคสพฤติกรรม สุขภาพ เฝ้าระวัง ติดตา และส่งต่อไปยังนักจิตวิทยาภายนอก
          </p>
        </div>
        <button
          onClick={() => handleOpenForm()}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-lg border border-indigo-700/10 cursor-pointer flex items-center gap-2 transition-all justify-center sm:self-auto self-stretch"
        >
          <Plus className="h-4 w-4" />
          เปิดเคสเพิ่มความช่วยเหลือรายใหม่
        </button>
      </div>

      {/* Grid count list of cases */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-center">
          <p className="text-xs text-slate-400 font-bold uppercase">เคสช่วยเหลือทั้งหมด</p>
          <p className="text-2xl font-extrabold text-indigo-600 mt-1 font-mono">{cases.length} รายการ</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-center">
          <p className="text-xs text-slate-400 font-bold uppercase">กำลังดำเนินการตรวจ</p>
          <p className="text-2xl font-extrabold text-amber-500 mt-1 font-mono">
            {cases.filter((c) => c.status === 'เปิดเคส' || c.status === 'กำลังติดตาม').length} เคส
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-center">
          <p className="text-xs text-slate-400 font-bold uppercase">แก้ไขบรรลุสำเร็จแล้ว</p>
          <p className="text-2xl font-extrabold text-emerald-500 mt-1 font-mono">
            {cases.filter((c) => c.status === 'แก้ไขสำเร็จ' || c.status === 'ปิดเคส').length} เคส
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-rose-100 bg-rose-50/10 shadow-sm text-center">
          <p className="text-xs text-rose-500 font-bold uppercase">วิกฤต/ส่งต่อภายนอก</p>
          <p className="text-2xl font-extrabold text-rose-600 mt-1 font-mono">
            {cases.filter((c) => c.severity === 'ส่งต่อภายนอก').length} เคส
          </p>
        </div>
      </div>

      {/* List cases in a beautiful timeline card */}
      <div className="space-y-4">
        {cases.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-3xl border border-slate-100 shadow-sm text-slate-450 font-bold">
            ไม่มีนักเรียนที่ติดเคสเฝ้าระวังหรือส่งต่อใด ๆ
          </div>
        ) : (
          cases.map((cs) => {
            const student = students.find((s) => s.id === cs.studentId);
            if (!student) return null;

            return (
              <div
                key={cs.id}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-6 hover:border-slate-300 transition-all"
              >
                {/* Visual Status Indicator */}
                <div className="flex flex-col items-center justify-between shrink-0 border-r border-indigo-50/80 pr-5">
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">เคสลำดับ</span>
                    <p className="font-mono text-base font-black text-slate-800 mt-1">{cs.id}</p>
                  </div>
                  <div className="mt-4">
                    <span
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold ${
                        cs.status === 'เปิดเคส'
                          ? 'bg-blue-50 text-blue-700'
                          : cs.status === 'กำลังติดตาม'
                          ? 'bg-amber-50 text-amber-700 animate-pulse'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {cs.status}
                    </span>
                  </div>
                  <div className="mt-4">
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded font-black ${
                        cs.severity === 'เฝ้าระวัง'
                          ? 'bg-slate-100 text-slate-650'
                          : cs.severity === 'ส่งต่อภายใน'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800 animate-ping'
                      }`}
                    >
                      {cs.severity}
                    </span>
                  </div>
                </div>

                {/* Case details body */}
                <div className="flex-1 space-y-3">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <h3 className="text-lg font-black text-slate-800">
                        {student.title}{student.firstName} {student.lastName} ({student.classroom})
                      </h3>
                      <p className="text-xs text-indigo-600 font-mono font-bold mt-1">ประเภทดัชนีเสี่ยง: {cs.issueType}</p>
                    </div>
                    <button
                      onClick={() => onOpenPassport(cs.studentId)}
                      className="text-xs text-indigo-600 font-bold bg-indigo-50 hover:bg-slate-100 px-3 py-1.5 rounded-xl cursor-pointer shrink-0 transition-all"
                    >
                      Passport ช่วยเหลือ ➜
                    </button>
                  </div>

                  <div className="text-slate-650 text-xs sm:text-sm bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                    <p className="font-bold text-slate-800 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4 text-rose-500" />
                      1. พฤติกรรมและปัญหาสัมภาษณ์
                    </p>
                    <p className="text-slate-600 leading-relaxed">{cs.details}</p>

                    <p className="font-bold text-slate-800 flex items-center gap-1 pt-2 border-t mt-3">
                      <Sparkles className="h-4 w-4 text-indigo-500" />
                      2. แผนการฟื้นฟู/ดูแลเร่งด่วน
                    </p>
                    <p className="text-slate-600 leading-relaxed">{cs.actionPlan}</p>
                  </div>

                  {/* Date and actions */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-2 text-[11px] text-slate-400 font-medium">
                    <p className="flex items-center gap-1 font-mono">
                      <Clock className="h-3.5 w-3.5" />
                      อัปเดตครั้งล่าสุดเมื่อ: {new Date(cs.updatedAt).toLocaleString('th-TH')}
                    </p>

                    <div className="flex items-center gap-1.5 w-full sm:w-auto">
                      <span className="text-[10px] text-slate-550 mr-1 shrink-0">ปรับสถานะเคส:</span>
                      {['กำลังติดตาม', 'แก้ไขสำเร็จ', 'ปิดเคส'].map((st: any) => {
                        const active = cs.status === st;
                        return (
                          <button
                            key={st}
                            onClick={() => onUpdateCaseStatus(cs.id, st)}
                            className={`px-3 py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                              active
                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                : 'bg-slate-5 w-auto hover:bg-slate-100 text-slate-600'
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Dialog Form for New Case */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative border border-slate-100 flex flex-col font-sans">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-650 rounded-lg cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="border-b pb-4 mb-4">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <ShieldAlert className="h-6 w-6 text-indigo-600" />
                เปิดแฟ้มประวัติความช่วยเหลือรายบุคคล
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                การเปิดเคสใช้สำหรับการคัดกรองดัชนีระดับ พฤติกรรม ทรัพย์สิน หรือสุขภาพจิตที่น่าวิตกอย่างรวดเร็ว
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 flex-1">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                  1. เลือกสัญญานักเรียนที่ทำแบบประเมิน
                </label>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                    ประเภทความบกพร่อง/ผลพฤติกรรม
                  </label>
                  <select
                    value={issueType}
                    onChange={(e: any) => setIssueType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  >
                    <option value="การเรียน">ความอ่อนแอด้านการเรียน / เกรดต่ำ</option>
                    <option value="พฤติกรรม">พฤติกรรมก้าวร้าว / ซึมเศร้า</option>
                    <option value="เศรษฐกิจ/ครอบครัว">ปัญหาการเงินรุนแรง / สุขภาพครอบครัว</option>
                    <option value="สุขภาพ">โรคประจำตัวร้ายแรง / บกพร่องสภาพร่าง</option>
                    <option value="ความรุนแรง/สารเสพติด">สารเสพติด / โดนทำร้ายร่างกาย</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                    ความเร่งด่วนของมาตราการ
                  </label>
                  <select
                    value={severity}
                    onChange={(e: any) => setSeverity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  >
                    <option value="เฝ้าระวัง">เฝ้าระวังประจำชั้น (Low risk)</option>
                    <option value="ส่งต่อภายใน">ส่งต่อแนะแนวโรงเรียน (Medium risk)</option>
                    <option value="ส่งต่อภายนอก">สัญจรส่งต่อคลินิก/โรงพยาบาล (High risk)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                  ระบุรายละเอียดพฤติกรรม/ปัญหาที่พบประจักษ์ครรลอง
                </label>
                <textarea
                  required
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="เช่น นักเรียนโดนหัวหน้าบ้านตี หรือ มักแอบออกห้องเรียนไปกดโทรศัพท์ติดเกมส์อย่างหนัก"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                  แผนแนวทางหรือผลลัพธ์ความช่วยเหลือที่วางแผน
                </label>
                <textarea
                  required
                  rows={2}
                  value={actionPlan}
                  onChange={(e) => setActionPlan(e.target.value)}
                  placeholder="เช่น ร่วมมือกับคุณย่าช่วยกักตุนเวลาอินทรา และเสนอรับมอบทุนปัจจัยพื้นฐาน 1,500 บาทต่อเดือน"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-2 hover:bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  ย้อนกลับ
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
                >
                  บันทึกประวัติการเปิดเคส
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
