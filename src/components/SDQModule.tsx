/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  BrainCircuit,
  Plus,
  PlaySquare,
  Search,
  CheckCircle,
  X,
  FileText,
  AlertTriangle,
  Award,
  BookOpen,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { Student, SDQRecord, ScreeningGroup } from '../types';

interface SDQModuleProps {
  students: Student[];
  sdqRecords: SDQRecord[];
  onAddSDQRecord: (record: SDQRecord) => void;
  onOpenPassport: (studentId: string) => void;
}

export function SDQModule({
  students,
  sdqRecords,
  onAddSDQRecord,
  onOpenPassport
}: SDQModuleProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1); // 5 steps for 5 dimensions + 1 summary
  
  // Student selection
  const [studentId, setStudentId] = useState('');
  const [term, setTerm] = useState('1');
  const [notes, setNotes] = useState('');

  // 25 behavior items ratings states (0, 1, 2)
  const [scores, setScores] = useState<Record<string, number>>({
    q1: 0, q2: 0, q3: 0, q4: 0, q5: 0, q6: 0, q7: 0, q8: 0, q9: 0, q10: 0,
    q11: 0, q12: 0, q13: 0, q14: 0, q15: 0, q16: 0, q17: 0, q18: 0, q19: 0, q20: 0,
    q21: 0, q22: 0, q23: 0, q24: 0, q25: 0
  });

  const handleOpenForm = (initStudentId = '') => {
    setStudentId(initStudentId || students[0]?.id || '');
    setTerm('1');
    setNotes('');
    setScores({
      q1: 0, q2: 0, q3: 0, q4: 0, q5: 0, q6: 0, q7: 0, q8: 0, q9: 0, q10: 0,
      q11: 0, q12: 0, q13: 0, q14: 0, q15: 0, q16: 0, q17: 0, q18: 0, q19: 0, q20: 0,
      q21: 0, q22: 0, q23: 0, q24: 0, q25: 0
    });
    setCurrentStep(1);
    setIsFormOpen(true);
  };

  const handleScoreSelect = (qKey: string, val: number) => {
    setScores((prev) => ({ ...prev, [qKey]: val }));
  };

  const calculateSDQScores = () => {
    // 1. Emotional Symptoms Block: q3, q8, q13, q16, q24
    const emotional = scores.q3 + scores.q8 + scores.q13 + scores.q16 + scores.q24;
    
    // 2. Conduct Problems Block: q5, q7_inv (2-v), q12, q18, q22
    const conduct = scores.q5 + (2 - scores.q7) + scores.q12 + scores.q18 + scores.q22;
    
    // 3. Hyperactivity Block: q2, q10, q15, q21_inv (2-v), q25_inv (2-v)
    const hyperactivity = scores.q2 + scores.q10 + scores.q15 + (2 - scores.q21) + (2 - scores.q25);
    
    // 4. Peer Problems Block: q6, q11_inv (2-v), q14_inv (2-v), q19, q23
    const peerProblems = scores.q6 + (2 - scores.q11) + (2 - scores.q14) + scores.q19 + scores.q23;
    
    // 5. Prosocial Behavior Block: q1, q4, q9, q17, q20
    const prosocial = scores.q1 + scores.q4 + scores.q9 + scores.q17 + scores.q20;

    // Total difficulties sum
    const totalDifficulties = emotional + conduct + hyperactivity + peerProblems;

    // Simple SDQ standard interpretation
    const emotionalGroup = emotional >= 5 ? 'มีปัญหา' : emotional >= 4 ? 'เสี่ยง' : 'ปกติ';
    const conductGroup = conduct >= 4 ? 'มีปัญหา' : conduct >= 3 ? 'เสี่ยง' : 'ปกติ';
    const hyperactivityGroup = hyperactivity >= 7 ? 'มีปัญหา' : hyperactivity >= 6 ? 'เสี่ยง' : 'ปกติ';
    const peerProblemsGroup = peerProblems >= 4 ? 'มีปัญหา' : peerProblems >= 3 ? 'เสี่ยง' : 'ปกติ';
    const totalDifficultiesGroup = totalDifficulties >= 16 ? 'มีปัญหา' : totalDifficulties >= 12 ? 'เสี่ยง' : 'ปกติ';
    
    // Prosocial (higher is better!)
    const prosocialGroup = prosocial >= 6 ? 'ปกติ' : prosocial >= 5 ? 'เสี่ยง' : 'มีปัญหา';

    return {
      emotional,
      conduct,
      hyperactivity,
      peerProblems,
      prosocial,
      totalDifficulties,
      interpretations: {
        emotional: emotionalGroup as ScreeningGroup,
        conduct: conductGroup as ScreeningGroup,
        hyperactivity: hyperactivityGroup as ScreeningGroup,
        peerProblems: peerProblemsGroup as ScreeningGroup,
        totalDifficulties: totalDifficultiesGroup as ScreeningGroup,
        prosocial: prosocialGroup as ScreeningGroup
      }
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return;

    const computed = calculateSDQScores();

    const newRecord: SDQRecord = {
      id: `SDQ${(sdqRecords.length + 1).toString().padStart(3, '0')}`,
      studentId,
      date: new Date().toISOString().split('T')[0],
      assessorType: 'ครู',
      assessorName: localStorage.getItem('star_user_email') || 'ครูผู้ดูเเล',
      academicYear: '2569',
      term,
      
      q1_empathy: scores.q1,
      q2_hyperactive: scores.q2,
      q3_somatic: scores.q3,
      q4_sharing: scores.q4,
      q5_temper: scores.q5,
      q6_solitary: scores.q6,
      q7_obedient: scores.q7,
      q8_worries: scores.q8,
      q9_helpful: scores.q9,
      q10_fidgety: scores.q10,
      q11_friendships: scores.q11,
      q12_fights: scores.q12,
      q13_unhappy: scores.q13,
      q14_liked_by_others: scores.q14,
      q15_distracted: scores.q15,
      q16_nervous_new_situations: scores.q16,
      q17_kind_to_younger: scores.q17,
      q18_lies_cheats: scores.q18,
      q19_bullied: scores.q19,
      q20_volunteers: scores.q20,
      q21_thinks_before_acting: scores.q21,
      q22_steals: scores.q22,
      q23_good_with_adults: scores.q23,
      q24_fears: scores.q24,
      q25_completes_tasks: scores.q25,

      emotionalScore: computed.emotional,
      conductScore: computed.conduct,
      hyperactivityScore: computed.hyperactivity,
      peerProblemsScore: computed.peerProblems,
      prosocialScore: computed.prosocial,
      
      interpretation: computed.interpretations,
      notes
    };

    onAddSDQRecord(newRecord);
    setIsFormOpen(false);
  };

  const dimensions = [
    {
      id: 1,
      title: 'ด้านที่ 1: ด้านอารมณ์ (Emotional Symptoms)',
      questions: [
        { key: 'q3', text: 'มักมีอาการปวดหัว ปวดท้อง หรือไม่ค่อยสบายบ่อย ๆ' },
        { key: 'q8', text: 'มีเรื่องกังวลใจมากมาย หรือดูเหมือนมีเรื่องไม่สบายใจบ่อย ๆ' },
        { key: 'q13', text: 'มักไม่มีความสุข ดูเศร้าหมอง หรือร้องไห้บ่อย' },
        { key: 'q16', text: 'เมื่ออยู่ในสถานการณ์ใหม่ มักตื่นเต้น ประสบปัญหานอยด์ หรือขาดคนช่วยเหลือ' },
        { key: 'q24', text: 'ขี้กลัว ขี้กังวน ตกใจง่ายต่อเหตุการณ์ต่าง ๆ' }
      ]
    },
    {
      id: 2,
      title: 'ด้านที่ 2: ด้านพฤติกรรมเกเร (Conduct Problems)',
      questions: [
        { key: 'q5', text: 'มักอาละวาด หรืออารมณ์เสียบ่อย ๆ' },
        { key: 'q7', text: 'มักเชื่อฟังและยอมทำตามสิ่งที่คุณครูสั่งโดยง่าย (ให้คะแนนปกติแล้วระบบจะคิดคะแนนกลับหัว)' },
        { key: 'q12', text: 'มักทะเลาะวิวาทกับเด็กคนอื่น หรือกลั่นแกล้งเพื่อน' },
        { key: 'q18', text: 'มักพูดโกหก หรือชอบใช้ลัทธิการหลอกลวง' },
        { key: 'q22', text: 'ชอบลักขโมยสิ่งของจากที่บ้าน หรือที่โรงเรียนซ้ำๆ' }
      ]
    },
    {
      id: 3,
      title: 'ด้านที่ 3: พฤติกรรมไม่อยู่นิ่ง (Hyperactivity)',
      questions: [
        { key: 'q2', text: 'ไม่อยู่นิ่ง ยุกยิก ซุกซนมากเกินควร' },
        { key: 'q10', text: 'มักยุกยิก บิดมือบิดเท้า เคลื่อนไปมาไม่มีวัตถุประสงค์' },
        { key: 'q15', text: 'วอกแวกง่าย ไม่มีสมาธิติดต่อกันนานนัก' },
        { key: 'q21', text: 'คิดก่อนทำเสมอ (ให้คะแนนปกติแล้วระบบจะคิดคะแนนกลับหัว)' },
        { key: 'q25', text: 'มักทำจนเสร็จสิ้นกระบวนการ มีสมาธิถึงที่สุด (ให้คะแนนปกติ ย้อนกลับ)' }
      ]
    },
    {
      id: 4,
      title: 'ด้านที่ 4: ความสัมพันธ์กับเพื่อน (Peer Problems)',
      questions: [
        { key: 'q6', text: 'มักแยกตัว เล่นคนเดียว คล้ายเหงาหรอยหรอย' },
        { key: 'q11', text: 'มีเพื่อนสนิทในห้องเรียนอย่างน้อยหนึ่งคน (ให้คะแนนปกติ ย้อนกลับ)' },
        { key: 'q14', text: 'มีแต่คนชอบ เป็นที่นิยมชมชอบในกลุ่ม (ให้คะแนนปกติ ย้อนกลับ)' },
        { key: 'q19', text: 'มักถูกแกล้ง ถูกล้อเลียน หรือโดนคุกคาม' },
        { key: 'q23', text: 'พูดคุยเข้ากับผู้ใหญ่วัยอื่นได้ง่ายและคุ้นดี' }
      ]
    },
    {
      id: 5,
      title: 'ด้านที่ 5: พฤติกรรมทางสังคม (Prosocial Behavior)',
      questions: [
        { key: 'q1', text: 'ใส่ใจในความรู้สึกผู้อื่น และพร้อมช่วยเหลือคนลำบาก' },
        { key: 'q4', text: 'ชอบแบ่งปันสิ่งของ ขนม เครื่องเขียนให้ผู้อื่น' },
        { key: 'q9', text: 'มีจิตสาธารณะ ชอบช่วยเหลือเพื่อนและคุณครูจัดบอร์ด' },
        { key: 'q17', text: 'สุภาพ อ่อนโยน เข้าข้างผู้น้อยหรือเด็กเล็กกว่า' },
        { key: 'q20', text: 'มักอาสาช่วยเหลือโดยไม่ต้องรอสั่ง' }
      ]
    }
  ];

  return (
    <div className="space-y-6 font-sans">
      {/* Title */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <BrainCircuit className="h-7 w-7 text-indigo-600 animate-pulse" />
            แบบประเมินพฤติกรรมนักเรียน SDQ (ฉบับครู)
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            แบบประเมินวัดจุดแข็งและจุดอ่อน 5 มิติ เพื่อแนะแนวระดับจิตวิทยาคลินิกและการเรียนร่วม
          </p>
        </div>
        <button
          onClick={() => handleOpenForm()}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-lg border border-indigo-705/10 cursor-pointer flex items-center gap-2 transition-all justify-center sm:self-auto self-stretch"
        >
          <Plus className="h-4 w-4" />
          ทำแบบประเมิน SDQ ใหม่ (5-Dimensions)
        </button>
      </div>

      {/* History table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-6">
        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-indigo-500" />
          ประวัติผลแบบประเมินพฤติกรรมสะสม (SDQ Assessed List)
        </h3>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 font-semibold text-left">
              <tr>
                <th className="px-5 py-3">ข้อมูลผู้เรียน</th>
                <th className="px-5 py-3">ภาคเรียน</th>
                <th className="px-5 py-3">ระดับอารมณ์</th>
                <th className="px-5 py-3">พฤติกรรมเกเร</th>
                <th className="px-5 py-3">สมาธิสั้น/ไม่อยู่นิ่ง</th>
                <th className="px-5 py-3">สัมพันธภาพกลุ่มเพื่อน</th>
                <th className="px-5 py-3">คะแนนรวมความยากลำบาก</th>
                <th className="px-5 py-3">พฤติกรรมสังคมจุดแข็ง</th>
                <th className="px-5 py-3 text-right">รายละเอียด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {sdqRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-slate-400">
                    ไม่มีประวัติประเมินผล SDQ
                  </td>
                </tr>
              ) : (
                sdqRecords.map((rec) => {
                  const student = students.find((s) => s.id === rec.studentId);
                  if (!student) return null;

                  const totalDiff = rec.emotionalScore + rec.conductScore + rec.hyperactivityScore + rec.peerProblemsScore;

                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-800">
                          {student.title}{student.firstName} {student.lastName}
                        </div>
                        <div className="text-xs text-slate-400 font-mono">{student.classroom} • รหัส {student.studentId}</div>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs">ปี {rec.academicYear} • เทอม {rec.term}</td>
                      <td className="px-5 py-4 text-xs font-semibold">
                        <div className="font-mono">{rec.emotionalScore} คะแนน</div>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded ${rec.interpretation.emotional === 'ปกติ' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700 font-bold'}`}>
                          {rec.interpretation.emotional}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold">
                        <div className="font-mono">{rec.conductScore} คะแนน</div>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded ${rec.interpretation.conduct === 'ปกติ' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700 font-bold'}`}>
                          {rec.interpretation.conduct}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold">
                        <div className="font-mono">{rec.hyperactivityScore} คะแนน</div>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded ${rec.interpretation.hyperactivity === 'ปกติ' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700 font-bold'}`}>
                          {rec.interpretation.hyperactivity}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold">
                        <div className="font-mono">{rec.peerProblemsScore} คะแนน</div>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded ${rec.interpretation.peerProblems === 'ปกติ' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700 font-bold'}`}>
                          {rec.interpretation.peerProblems}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <span className={`px-2.5 py-1 rounded-xl font-bold font-mono text-sm inline-block ${totalDiff >= 16 ? 'bg-rose-100 text-rose-800' : totalDiff >= 12 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700'}`}>
                          {totalDiff} / 40 ({rec.interpretation.totalDifficulties})
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold">
                        <div className="font-mono">{rec.prosocialScore} คะแนน</div>
                        <span className="text-[10px] bg-violet-50 text-violet-700 px-1.5 rounded">{rec.interpretation.prosocial}</span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => onOpenPassport(rec.studentId)}
                          className="text-xs font-bold text-indigo-600 hover:text-indigo-505 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 rounded-xl cursor-pointer"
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

      {/* SDQ Wizard Form dialog */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative border border-slate-100 flex flex-col font-sans">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="border-b pb-4 mb-4">
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <BrainCircuit className="h-6 w-6 text-indigo-600 animate-pulse" />
                ประเมินผลพฤติกรรมสุขภาพจิต SDQ
              </h2>
              <p className="text-xs text-slate-400 mt-1">กรอกผลโดยครูแบบเรียลไทม์ ซิงค์ข้อมูลกับคลาวด์อัตโนมัติ</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 flex-1">
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="p-4 bg-indigo-50 text-indigo-800 rounded-2xl flex items-start gap-2.5 border border-indigo-150">
                    <BookOpen className="h-5 w-5 shrink-0 mt-0.5 text-indigo-600" />
                    <div className="text-xs">
                      <p className="font-bold">ข้อมูลการประเมินเบื้องต้น</p>
                      <p className="mt-1">แบบประเมิน SDQ มี 25 ข้อคำถาม โดยจะแบ่งคะแนนออกเป็นจุดดี-จุดด้อย และคำนวณด้านสัมพันธภาพอย่างเป็นระบบ</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                      เลือกนักเรียนเพื่อวินิจฉัยพฤติกรรม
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

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                        ภาคเรียน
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
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                        ปีการศึกษา
                      </label>
                      <input
                        type="text"
                        disabled
                        value="2569"
                        className="w-full bg-slate-150 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-550 text-sm font-mono cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Questions Render Group (Steps 2 to 6 represent dimensions 1 to 5) */}
              {currentStep > 1 && currentStep <= 6 && (
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-indigo-700 bg-indigo-50/50 p-3 rounded-2xl border">
                    {dimensions[currentStep - 2].title}
                  </h3>

                  <div className="space-y-4 max-h-[44vh] overflow-y-auto px-1">
                    {dimensions[currentStep - 2].questions.map((q) => (
                      <div key={q.key} className="p-4 bg-slate-50/80 rounded-2xl border border-slate-100 flex flex-col gap-3">
                        <p className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed">
                          - {q.text}
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { value: 0, label: 'ไม่จริง (Not True)' },
                            { value: 1, label: 'ค่อนข้างจริง' },
                            { value: 2, label: 'จริงแน่นอน (Certainly)' }
                          ].map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => handleScoreSelect(q.key, opt.value)}
                              className={`py-2 px-1 text-[10px] sm:text-xs font-semibold rounded-xl text-center border transition-all cursor-pointer ${
                                scores[q.key] === opt.value
                                  ? 'bg-indigo-600 border-indigo-600 text-white font-heavy'
                                  : 'bg-white border-slate-250 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 7: Notes and sync */}
              {currentStep === 7 && (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-150 flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-emerald-800">
                      <p className="font-bold text-slate-800">การคำนวณสเกล SDQ สำเร็จเป็นที่เรียบร้อย!</p>
                      <p className="mt-1">ระบบจิตแนะแนวได้ทำการวิเคราะห์ระดับความสุข การตื่นเต้น และความประพฤติพร้อมซิงค์ลง Google Sheet</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">
                      ความเห็นคุณครูแนะแนวสะสมเพิ่มเติม
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="เช่น เด็กอารมณ์บูดบ่อยครั้ง ขาดชั่วโมงเรียนบ่าย อยากให้ผู้ปกครองควบคุมเวลาเล่นแท็บเล็ต"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Navigation bars logic */}
              <div className="flex justify-between items-center pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  disabled={currentStep === 1}
                  className="px-4 py-2 border rounded-xl text-xs font-semibold hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                >
                  ย้อนกลับ
                </button>

                {currentStep < 7 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep(currentStep + 1)}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <span>ถัดไป</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-indigo-600 text-white font-bold text-xs rounded-xl shadow-lg cursor-pointer"
                  >
                    ยืนยันประเมิน SDQ ครบถ้วน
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
