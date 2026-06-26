/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import {
  Star,
  Printer,
  ChevronLeft,
  Users,
  SearchCode,
  Home,
  BrainCircuit,
  Smile,
  ShieldAlert,
  ClipboardCheck,
  Award
} from 'lucide-react';
import { Student, StudentScreening, HomeVisit, SDQRecord, EQRecord, StudentCase } from '../types';
import { AppDB } from '../lib/db';

interface PrintPreviewModuleProps {
  students: Student[];
  screenings: StudentScreening[];
  homeVisits: HomeVisit[];
  sdqRecords: SDQRecord[];
  eqRecords: EQRecord[];
  cases: StudentCase[];
  initialStudentId?: string;
  onClose: () => void;
}

export function PrintPreviewModule({
  students,
  screenings,
  homeVisits,
  sdqRecords,
  eqRecords,
  cases,
  initialStudentId,
  onClose
}: PrintPreviewModuleProps) {
  const [selectedId, setSelectedId] = useState(initialStudentId || students[0]?.id || '');

  const settings = AppDB.getSystemSettings();
  const directorName = settings.directorName || 'นายประสิทธิพล เสมอภาค';
  const directorPosition = settings.directorPosition || 'ผู้อำนวยการสถานศึกษามัธยมปลายก๊กเกียรติ';
  const evaluatorName = settings.evaluatorName || localStorage.getItem('star_user_email') || 'ครูแนะแนวประจำกลุ่มศึกษา';
  const evaluatorPosition = settings.evaluatorPosition || 'ครูแนะแนววิทยาศาสตร์สามัญ';

  const student = students.find((s) => s.id === selectedId);
  if (!student) {
    return <div className="p-8 text-center bg-white rounded-3xl">โปรดระบุหรือเลือกรายชื่อผู้เรียน</div>;
  }

  // Gather individual summaries
  const screening = screenings.find((s) => s.studentId === student.id);
  const homeVisit = homeVisits.find((h) => h.studentId === student.id);
  const sdq = sdqRecords.find((r) => r.studentId === student.id);
  const eq = eqRecords.find((e) => e.studentId === student.id);
  const studentCases = cases.filter((c) => c.studentId === student.id);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Title Controls Bar (Hidden in prints) */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <button
            onClick={onClose}
            className="text-xs font-bold text-slate-550 hover:text-indigo-600 flex items-center gap-1 mb-2 bg-slate-100 px-2 py-1 rounded"
          >
            <ChevronLeft className="h-4.5 w-4.5" /> ย้อนกลับ
          </button>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Star className="h-6 w-6 text-indigo-600 fill-current" />
            หนังสือเดินทางแบบประเมินผู้เรียน STAR Care Passport
          </h1>
          <p className="text-slate-500 text-sm mt-1">ใบพจนานุกรมและสรุปประเมินรายบุคคล สามารถสั่งพิมพ์ส่งอำเภอได้ทันที</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Quick select dropdown */}
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none"
          >
            {students.map((st) => (
              <option key={st.id} value={st.id}>
                {st.studentId} - {st.title}{st.firstName} {st.lastName}
              </option>
            ))}
          </select>

          <button
            onClick={handlePrint}
            className="bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-lg border cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
          >
            <Printer className="h-4.5 w-4.5 shrink-0" />
            สั่งพิมพ์แบบรายงานราชการ (PDF/Print)
          </button>
        </div>
      </div>

      {/* Actual Printable Passport layout (Configured to render pristine in prints!) */}
      <div id="print_passport_content" className="bg-white p-8 md:p-12 rounded-3xl border border-slate-200 shadow-lg relative max-w-4xl mx-auto print:border-none print:shadow-none print:p-0 print:m-0 font-sans">
        
        {/* Government Style Header inside prints */}
        <div className="text-center space-y-2 border-b-2 border-slate-850 pb-6 mb-8 relative">
          <div className="absolute top-0 right-0 border border-slate-400 p-2 text-[9px] font-bold uppercase tracking-wider font-mono text-slate-400 print:border-slate-800">
            เอกสาร นร.01 / SDQ / EQ
          </div>
          <div className="mx-auto w-16 h-16 bg-gradient-to-tr from-indigo-600 to-cyan-500 rounded-2xl flex items-center justify-center shadow-md print:bg-slate-900 print:text-white print:border">
            <Star className="h-10 w-10 text-white fill-current" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight mt-3">ระบบบันทึกภาพสรุปดูแลช่วยเหลือนักเรียนครบวงจร</h2>
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">STAR Care 360 Passport • เอกสารราชการสำหรับพนักงานครูแนะแนว</p>
          <p className="text-xs text-slate-400 font-mono">ID CODE REFERENCE: {student.studentId} • CITIZEN NO: {student.citizenId}</p>
        </div>

        {/* Section 1: Student Demographics */}
        <div className="space-y-5">
          <h3 className="text-sm font-black text-slate-800 bg-slate-100 px-4 py-2 rounded-xl flex items-center gap-2 border-l-4 border-indigo-600 print:bg-slate-100 print:text-black">
            <Users className="h-4 w-4 text-indigo-600 shrink-0" />
            1. ข้อมูลประวัติและผู้ปกครองทั่วไป
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm pt-1">
            <div className="space-y-1">
              <span className="text-slate-450 block font-bold text-[11px] uppercase tracking-wider">ชื่อ - นามสกุล นักเรียน</span>
              <p className="font-bold text-slate-800">{student.title}{student.firstName} {student.lastName}</p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-450 block font-bold text-[11px] uppercase tracking-wider">ห้องเรียน / เลขประจำห้อง</span>
              <p className="font-bold text-slate-800">ชั้นเรียนมัธยม {student.classroom} • เลขที่ {student.number}</p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-450 block font-bold text-[11px] uppercase tracking-wider">ปีการศึกษา / ปีรายงาน</span>
              <p className="font-bold text-slate-800">ปีการศึกษา {student.academicYear}</p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-450 block font-bold text-[11px] uppercase tracking-wider">ชื่อ - นามสกุล บิดา/มารดา</span>
              <p className="font-bold text-slate-800">{student.parentName} ({student.parentRelationship})</p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-450 block font-bold text-[11px] uppercase tracking-wider">เบอร์โทรศัพท์ผู้ปกครอง</span>
              <p className="font-bold text-indigo-700 font-mono text-sm">{student.parentPhone || '-'}</p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-450 block font-bold text-[11px] uppercase tracking-wider">สถานภาพนักเรียน</span>
              <p className="font-bold text-emerald-700">✓ {student.status}</p>
            </div>
          </div>
        </div>

        {/* Section 2: Screening Result Summary */}
        <div className="space-y-5 mt-8 border-t pt-6">
          <h3 className="text-sm font-black text-slate-800 bg-slate-100 px-4 py-2 rounded-xl flex items-center gap-2 border-l-4 border-indigo-600 print:bg-slate-100">
            <SearchCode className="h-4 w-4 text-indigo-600 shrink-0" />
            2. สรุปผลสัมฤทธิ์แบบคัดกรองเบื้องต้น
          </h3>
          {screening ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs sm:text-sm">
              <div className="space-y-1 bg-slate-50 p-3.5 rounded-2xl text-center border border-slate-100">
                <span className="text-slate-450 block font-bold text-[10px]">กลุ่มวิเคราะห์คัดกรอง</span>
                <span className={`inline-block mt-1 px-3 py-1.5 rounded-full font-black text-xs ${screening.screeningGroup === 'ปกติ' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800 animate-pulse'}`}>
                  {screening.screeningGroup}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-450 block font-bold text-[11px] uppercase">วันคัดกรอง</span>
                <p className="font-bold text-slate-800 font-mono">{screening.date}</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-450 block font-bold text-[11px] uppercase">ความสามารถเด่นชัด</span>
                <p className="font-bold text-violet-700">{screening.specialTalent || 'ไม่มีระบุ'}</p>
              </div>
              <div className="space-y-1 col-span-1 md:col-span-2">
                <span className="text-slate-450 block font-bold text-[11px] uppercase">หมายเหตุบันทึกและพฤติกรรมเสี่ยง</span>
                <p className="text-slate-600 italic">“ {screening.notes || 'ไม่มีหมายเหตุความกังวล' } ”</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">⚠️ คุณครูยังค้างบันทึกแบบคัดกรองตามมาตรฐานของวิชาศึกษาผู้เรียน</p>
          )}
        </div>

        {/* Section 3: Visit Summary นร.01 */}
        <div className="space-y-5 mt-8 border-t pt-6">
          <h3 className="text-sm font-black text-slate-800 bg-slate-100 px-4 py-2 rounded-xl flex items-center gap-2 border-l-4 border-indigo-600 print:bg-slate-100">
            <Home className="h-4 w-4 text-indigo-600 shrink-0" />
            3. ระเบียนบันทึกการเยี่ยมบ้าน นร.01
          </h3>
          {homeVisit ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm">
              <div className="space-y-1">
                <span className="text-slate-450 block font-bold text-[11px] uppercase">ระดับความปลอดภัยที่อยู่อาศัย</span>
                <p className="font-bold text-slate-800">{homeVisit.housingType} ({homeVisit.housingCondition})</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-450 block font-bold text-[11px] uppercase">สิทธิ์ครอบครองบ้าน</span>
                <p className="font-bold text-slate-800">{homeVisit.housingOwnership}</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-450 block font-bold text-[11px] uppercase">พิกัด GPS ตรวจโดยดาวเทียม</span>
                <p className="font-bold text-rose-600 font-mono flex items-center gap-1">📍 {homeVisit.gpsCoordinates}</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-450 block font-bold text-[11px] uppercase">รายได้ครัวเรือนเฉลี่ยและเกณฑ์</span>
                <p className="font-bold text-slate-800">{homeVisit.familyIncome.toLocaleString()} บาท/เดือน • {homeVisit.incomeAdequacy}</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-450 block font-bold text-[11px] uppercase">สินทรัพย์และเครื่องใช้ในบ้าน</span>
                <p className="font-semibold text-slate-600">{homeVisit.householdAssets.join(', ') || 'ไม่มีระบุ'}</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-450 block font-bold text-[11px] uppercase">กลุ่มกองทุนปัจจัยช่วยเหลือ</span>
                <span className={`inline-block mt-1 px-3 py-1.5 rounded-full font-black text-xs ${homeVisit.visitResultGroup === 'ปกติ' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {homeVisit.visitResultGroup}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">⚠️ ครูยังค้างบันทึกแบบฟอร์ม นร.01 สำหรับพิกัดดาวเทียม</p>
          )}
        </div>

        {/* Section 4: SDQ Assessment Details */}
        <div className="space-y-5 mt-8 border-t pt-6">
          <h3 className="text-sm font-black text-slate-800 bg-slate-100 px-4 py-2 rounded-xl flex items-center gap-2 border-l-4 border-indigo-600 print:bg-slate-100">
            <BrainCircuit className="h-4 w-4 text-indigo-600 shrink-0" />
            4. ผลวินิจฉัยสุขภาพจิตพฤติกรรมความกังวล SDQ
          </h3>
          {sdq ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs sm:text-sm">
              <div className="space-y-1 bg-indigo-50/50 p-3 rounded-2xl border border-indigo-100 text-center">
                <span className="text-slate-450 block font-bold text-[10px]">ความยากลำบากของชีวิตโดยสรุป</span>
                <p className="font-extrabold text-slate-900 mt-1">
                  {(sdq.emotionalScore + sdq.conductScore + sdq.hyperactivityScore + sdq.peerProblemsScore)} / 40 คะแนน
                </p>
                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100/50 px-2 py-0.5 rounded inline-block mt-1">
                  {sdq.interpretation.totalDifficulties}
                </span>
              </div>
              <div className="space-y-2">
                <p className="font-bold text-slate-705">อารมณ์/ความกังวล: <span className="text-indigo-600">{sdq.emotionalScore} ({sdq.interpretation.emotional})</span></p>
                <p className="font-bold text-slate-705">เกเร/ความคึกคะนอง: <span className="text-indigo-600">{sdq.conductScore} ({sdq.interpretation.conduct})</span></p>
              </div>
              <div className="space-y-2">
                <p className="font-bold text-slate-705">สมาธิสั้น/ไฮเปอร์: <span className="text-indigo-600">{sdq.hyperactivityScore} ({sdq.interpretation.hyperactivity})</span></p>
                <p className="font-bold text-slate-705">เพื่อนฝูง/สังคมเพื่อน: <span className="text-indigo-600">{sdq.peerProblemsScore} ({sdq.interpretation.peerProblems})</span></p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-450 block font-bold text-[11px] uppercase">พฤติกรรมบวกทางสังคม</span>
                <p className="font-bold text-violet-700">{sdq.prosocialScore} คะแนน ({sdq.interpretation.prosocial})</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">⚠️ คุณครูยังไม่บันทึกประเมินข้อสอบวัดพฤติกรรม SDQ (ค้างประเมิน)</p>
          )}
        </div>

        {/* Section 5: EQ Summary */}
        <div className="space-y-5 mt-8 border-t pt-6">
          <h3 className="text-sm font-black text-slate-800 bg-slate-100 px-4 py-2 rounded-xl flex items-center gap-2 border-l-4 border-indigo-600 print:bg-slate-100">
            <Smile className="h-4 w-4 text-indigo-600 shrink-0" />
            5. คะแนนดัชนีระดับ EQ (Emotional Quotient)
          </h3>
          {eq ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs sm:text-sm">
              <div className="space-y-1 bg-emerald-50 text-center p-3 rounded-2xl border border-emerald-100">
                <span className="text-slate-450 block font-bold text-[10px]">ความฉลาดทางอารมณ์รวม</span>
                <p className="font-extrabold text-slate-800 text-lg mt-1">{eq.totalScore} คะแนน</p>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/50 px-2 py-0.5 rounded">
                  {eq.interpretation}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-[#107c41] block font-bold text-[11px] uppercase">ด้านดี (Good)</span>
                <p className="font-extrabold text-slate-800">{eq.goodScore} / 20 คะแนน</p>
              </div>
              <div className="space-y-1">
                <span className="text-blue-600 block font-bold text-[11px] uppercase">ด้านเก่ง (Smart)</span>
                <p className="font-extrabold text-slate-800">{eq.smartScore} / 20 คะแนน</p>
              </div>
              <div className="space-y-1">
                <span className="text-pink-650 block font-bold text-[11px] uppercase text-pink-700">ด้านสุข (Happy)</span>
                <p className="font-extrabold text-slate-800">{eq.happyScore} / 20 คะแนน</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">⚠️ คุณครูยังไม่บันทึกประเมินข้อสอบ EQ</p>
          )}
        </div>

        {/* Section 6: Open Cases follow up */}
        {studentCases.length > 0 && (
          <div className="space-y-5 mt-8 border-t pt-6">
            <h3 className="text-sm font-black text-slate-800 bg-rose-50 px-4 py-2 rounded-xl flex items-center gap-2 border-l-4 border-rose-600 print:bg-slate-100 print:text-black">
              <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0" />
              6. ข้อมูลความช่วยเหลือติดตามแบบกรณีพิเศษ (Active Cases Log)
            </h3>
            <div className="space-y-4">
              {studentCases.map((cs) => (
                <div key={cs.id} className="p-4 bg-rose-50/20 border border-slate-100 rounded-2xl text-xs sm:text-sm space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-450 border-b pb-1.5">
                    <span>เคสรหัส: {cs.id} • หมวด: {cs.issueType}</span>
                    <span className="text-rose-600 font-extrabold">ระดับเสี่ยง: {cs.severity}</span>
                  </div>
                  <p className="font-bold text-slate-800">รายละเอียดปัญหาที่คัดกรองพิจารณา:</p>
                  <p className="text-slate-600 text-xs italic">{cs.details}</p>
                  <p className="font-bold text-slate-800 pt-1">ข้อตกลงและมาตราการฟื้นฟูเยียวยา:</p>
                  <p className="text-slate-600 text-xs italic">{cs.actionPlan}</p>
                  <div className="text-[10px] text-slate-400 pt-2 border-t mt-2 flex justify-between">
                    <span>ผู้ดำเนินการเปิดแฟ้ม: ผู้ใช้ระบบ STAR Care</span>
                    <span>สถานะปัจจุบัน: {cs.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Government Style signature on bottom for printout pages */}
        <div className="mt-12 pt-8 border-t border-slate-400 grid grid-cols-2 text-center text-xs text-slate-600 gap-6 font-sans">
          <div className="space-y-10">
            <p>ลงชื่อ.............................................................. ผู้ประเมิน</p>
            <p>( {evaluatorName} )</p>
            <p>ตำแหน่ง {evaluatorPosition}</p>
          </div>
          <div className="space-y-10">
            <p>ลงชื่อ.............................................................. ผู้บริหารรับทราบ</p>
            <p>( {directorName} )</p>
            <p>{directorPosition}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
