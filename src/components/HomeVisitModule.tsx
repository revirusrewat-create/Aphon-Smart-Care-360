/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Home,
  Plus,
  PlaySquare,
  Search,
  CheckCircle,
  X,
  FileText,
  Bookmark,
  MapPin,
  Camera,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { Student, HomeVisit, AppUser } from '../types';

interface HomeVisitModuleProps {
  students: Student[];
  homeVisits: HomeVisit[];
  onAddHomeVisit: (visit: HomeVisit) => void;
  onOpenPassport: (studentId: string) => void;
  currentUser?: AppUser;
}

export function HomeVisitModule({
  students,
  homeVisits,
  onAddHomeVisit,
  onOpenPassport,
  currentUser
}: HomeVisitModuleProps) {
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 8;

  // Wizard form state
  const [studentId, setStudentId] = useState('');
  const [informant, setInformant] = useState('');
  const [relationship, setRelationship] = useState('มารดา');
  const [familyStatus, setFamilyStatus] = useState<'อยู่ร่วมกัน' | 'แยกกันอยู่' | 'หย่าร้าง' | 'เสียชีวิต'>('อยู่ร่วมกัน');
  const [fatherOccupation, setFatherOccupation] = useState('');
  const [motherOccupation, setMotherOccupation] = useState('');
  const [familyMembersCount, setFamilyMembersCount] = useState(3);
  const [familyIncome, setFamilyIncome] = useState(15000);
  const [incomeAdequacy, setIncomeAdequacy] = useState<'เพียงพอ' | 'ไม่เพียงพอ'>('เพียงพอ');
  const [housingType, setHousingType] = useState<'บ้านเดี่ยว' | 'ห้องแถว/ทาวน์เฮาส์' | 'ห้องเช่า' | 'เพิงชั่วคราว'>('บ้านเดี่ยว');
  const [housingOwnership, setHousingOwnership] = useState<'ของตนเอง' | 'เช่า' | 'อาศัยผู้อื่น'>('ของตนเอง');
  const [housingCondition, setHousingCondition] = useState<'มั่นคงถาวร' | 'ชำรุดทรุดโทรม' | 'แออัด'>('มั่นคงถาวร');
  const [householdAssets, setHouseholdAssets] = useState<string[]>([]);
  const [internetAccess, setInternetAccess] = useState<'มี' | 'ไม่มี'>('มี');
  const [travelMethod, setTravelMethod] = useState<'เดินเท้า' | 'รถรับส่งนักเรียน' | 'รถจักรยานยนต์' | 'รถยนต์ส่วนตัว'>('รถรับส่งนักเรียน');
  const [travelDistance, setTravelDistance] = useState(2.0);
  const [gpsCoordinates, setGpsCoordinates] = useState('14.8879, 103.4936');
  const [homeImage, setHomeImage] = useState<string>('');
  const [visitResultGroup, setVisitResultGroup] = useState<'ปกติ' | 'ต้องการความช่วยเหลือเร่งด่วน' | 'กลุ่มเสี่ยง'>('ปกติ');

  // State managers for filters and tabs
  const [subTab, setSubTab] = useState<'records' | 'travel_map'>('records');
  const [searchTerm, setSearchTerm] = useState('');

  // Extract level and room helper
  const parseClassroom = (classroomStr: string) => {
    if (!classroomStr) return { level: '', room: '' };
    const parts = classroomStr.split('/');
    return {
      level: parts[0] || '',
      room: parts[1] || ''
    };
  };

  const isTeacher = currentUser?.role === 'teacher';
  const teacherClassroom = isTeacher ? currentUser?.classroom : undefined;
  const teacherInfo = teacherClassroom ? parseClassroom(teacherClassroom) : null;

  const [levelFilter, setLevelFilter] = useState(() => teacherInfo ? teacherInfo.level : 'All');
  const [roomFilter, setRoomFilter] = useState(() => teacherInfo ? teacherInfo.room : 'All');

  // Track map visit cursor selection
  const [selectedVisitId, setSelectedVisitId] = useState<string | null>(null);

  // Derive levels & rooms
  const uniqueLevels = Array.from(new Set(students.map((s) => parseClassroom(s.classroom).level).filter(Boolean))).sort();
  const uniqueRooms = Array.from(new Set(students.map((s) => parseClassroom(s.classroom).room).filter(Boolean))).sort();

  const assetOptions = ['พัดลม', 'โทรทัศน์', 'ตู้เย็น', 'เครื่องซักผ้า', 'คอมพิวเตอร์', 'รถจักรยานยนต์', 'รถยนต์'];

  const toggleAsset = (asset: string) => {
    if (householdAssets.includes(asset)) {
      setHouseholdAssets(householdAssets.filter((a) => a !== asset));
    } else {
      setHouseholdAssets([...householdAssets, asset]);
    }
  };

  const handleOpenWizard = (initStudentId = '') => {
    setStudentId(initStudentId || students[0]?.id || '');
    setInformant('');
    setRelationship('มารดา');
    setFamilyStatus('อยู่ร่วมกัน');
    setFatherOccupation('');
    setMotherOccupation('');
    setFamilyMembersCount(3);
    setFamilyIncome(12000);
    setIncomeAdequacy('ไม่เพียงพอ');
    setHousingType('บ้านเดี่ยว');
    setHousingOwnership('ของตนเอง');
    setHousingCondition('มั่นคงถาวร');
    setHouseholdAssets(['พัดลม', 'โทรทัศน์']);
    setInternetAccess('มี');
    setTravelMethod('รถจักรยานยนต์');
    setTravelDistance(3.0);
    setGpsCoordinates('13.7563, 100.5018');
    setHomeImage('');
    setVisitResultGroup('ปกติ');
    setCurrentStep(1);
    setIsWizardOpen(true);
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const generateMockGPS = () => {
    // Center of Surin, Thailand: 14.8879, 103.4936
    const lat = (14.85 + Math.random() * 0.08).toFixed(5);
    const lng = (103.45 + Math.random() * 0.08).toFixed(5);
    setGpsCoordinates(`${lat}, ${lng}`);
  };

  const handleUploadMockPhoto = () => {
    // Generate lovely visual house pixel art base64 or mockup path
    setHomeImage('https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=85');
  };

  const handleWizardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return;

    const newVisit: HomeVisit = {
      id: `VIS${(homeVisits.length + 1).toString().padStart(3, '0')}`,
      studentId,
      date: new Date().toISOString().split('T')[0],
      assessor: localStorage.getItem('star_user_email') || 'ครูผู้แนะแนว',
      informant,
      relationship,
      familyStatus,
      fatherOccupation,
      motherOccupation,
      familyMembersCount,
      familyIncome,
      incomeAdequacy,
      householdAssets,
      internetAccess,
      housingType,
      housingOwnership,
      housingCondition,
      travelMethod,
      travelDistance,
      gpsCoordinates,
      homeImage,
      visitResultGroup
    };

    onAddHomeVisit(newVisit);
    setIsWizardOpen(false);
  };

  const filteredHomeVisits = homeVisits.filter((visit) => {
    const student = students.find((s) => s.id === visit.studentId);
    if (!student) return false;

    const matchesSearch =
      `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (visit.informant || '').toLowerCase().includes(searchTerm.toLowerCase());

    const { level, room } = parseClassroom(student.classroom);

    // Filter checks
    const matchesLevel = levelFilter === 'All' || level === levelFilter;
    const matchesRoom = roomFilter === 'All' || room === roomFilter;

    // Direct role check
    if (isTeacher) {
      return matchesSearch && student.classroom === currentUser?.classroom;
    }

    return matchesSearch && matchesLevel && matchesRoom;
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Title block */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Home className="h-7 w-7 text-indigo-600" />
            ระบบบันทึกเยี่ยมบ้าน นร.01
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            ระเบียนบันทึกผลการเยี่ยมบ้านของครู ผ่านพิกัดแผนที่ GPS และเกณฑ์คลังสภาพแวดล้อม
          </p>
        </div>
        <button
          onClick={() => handleOpenWizard()}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-lg border border-indigo-700/10 cursor-pointer flex items-center gap-2 transition-all self-stretch sm:self-auto justify-center"
        >
          <Plus className="h-4 w-4" />
          เยี่ยมบ้านและบันทึก นร.01 (8-step)
        </button>
      </div>

      {/* Role and Filter Indicators */}
      {isTeacher && (
        <div className="bg-amber-50/70 text-amber-800 border border-amber-100 rounded-2xl p-4 flex items-center gap-3 text-xs font-bold shadow-sm">
          <ShieldCheck className="h-5 w-5 text-amber-600 shrink-0" />
          <div className="flex-1">
            <span className="font-extrabold uppercase bg-amber-200/65 px-2 py-0.5 rounded mr-2">Teacher Mode</span>
            คุณรับผิดชอบเฉพาะห้องเรียน <span className="underline font-extrabold text-[#D97706]">{currentUser?.classroom}</span> ตามนโยบายสิทธิ์การเข้าถึงข้อมูลรายบุคคล
          </div>
        </div>
      )}

      {/* Advanced search and filters */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-3">
          <span>🔍</span> พัฒนาระบบการกรองข้อมูล นร.01 แผนที่เดินทาง (Detailed Selectors)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* SEARCH BAR */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาชื่อนักเรียน หรือรหัส..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* LEVEL SELECTOR */}
          <div>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              disabled={isTeacher}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-slate-700 text-xs focus:outline-none disabled:bg-slate-100 disabled:cursor-not-allowed"
            >
              <option value="All">เลือกทุกระดับชั้น (All Levels)</option>
              {uniqueLevels.map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>

          {/* ROOM SELECTOR */}
          <div>
            <select
              value={roomFilter}
              onChange={(e) => setRoomFilter(e.target.value)}
              disabled={isTeacher}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-slate-700 text-xs focus:outline-none disabled:bg-slate-100 disabled:cursor-not-allowed"
            >
              <option value="All">เลือกทุกห้อง (All Rooms)</option>
              {uniqueRooms.map((rm) => (
                <option key={rm} value={rm}>ห้อง {rm}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary box metrics based on filteredHomeVisits */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="bg-indigo-50 text-indigo-600 p-3 rounded-2xl font-mono text-xl font-bold">
            🏡
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold font-sans uppercase">เยี่ยมบ้านแล้ว (กรองแล้ว)</p>
            <p className="text-xl font-extrabold text-slate-800 font-mono">{filteredHomeVisits.length} รายการ</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="bg-rose-50 text-rose-600 p-3 rounded-2xl font-mono text-xl font-bold">
            🚨
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold font-sans uppercase">ช่วยเหลือเร่งด่วน</p>
            <p className="text-xl font-extrabold text-slate-800 font-mono">
              {filteredHomeVisits.filter((h) => h.visitResultGroup === 'ต้องการความช่วยเหลือเร่งด่วน').length} รายการ
            </p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="bg-amber-50 text-amber-600 p-3 rounded-2xl font-mono text-xl font-bold">
            ⚠️
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold font-sans uppercase">เยี่ยมกลุ่มเสี่ยง/รอดูแล</p>
            <p className="text-xl font-extrabold text-slate-800 font-mono">
              {filteredHomeVisits.filter((h) => h.visitResultGroup === 'กลุ่มเสี่ยง').length} รายการ
            </p>
          </div>
        </div>
      </div>

      {/* Sub-tab selection: Records Table vs Interactive Travel Map */}
      <div className="bg-slate-105 p-1 rounded-2xl flex max-w-sm border border-slate-200/80">
        <button
          onClick={() => setSubTab('records')}
          className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'records'
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="h-4 w-4" />
          สมุดบันทึก นร.01 ({filteredHomeVisits.length})
        </button>
        <button
          onClick={() => {
            setSubTab('travel_map');
            // Select first visit by default if none selected
            if (!selectedVisitId && filteredHomeVisits.length > 0) {
              setSelectedVisitId(filteredHomeVisits[0].id);
            }
          }}
          className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'travel_map'
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <MapPin className="h-4 w-4 text-rose-500" />
          แผนที่และระบบเดินทางครู
        </button>
      </div>

      {/* RENDER ACTIVE VIEW */}
      {subTab === 'records' ? (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-6">
          <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5 text-indigo-500" />
            สมุดลงบันทึกการเยี่ยมบ้านรายบุคคล นร.01 รวม
          </h3>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 font-semibold text-left">
                <tr>
                  <th className="px-5 py-3">ข้อมูลนักเรียน</th>
                  <th className="px-5 py-3">ผู้ให้ข้อมูล/ความสัมพันธ์</th>
                  <th className="px-5 py-3">รายได้ครอบครัวเฉลี่ย</th>
                  <th className="px-5 py-3">ประเภทที่อยู่และสภาพ</th>
                  <th className="px-5 py-3">พิกัด GPS บันทึก</th>
                  <th className="px-5 py-3">กลุ่มผลการประเมิน</th>
                  <th className="px-5 py-3 text-right">รายละเอียด</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredHomeVisits.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                      ไม่มีประวัติบันทึกเยี่ยมบ้านที่ตรงตามการกรอง
                    </td>
                  </tr>
                ) : (
                  filteredHomeVisits.map((visit) => {
                    const student = students.find((s) => s.id === visit.studentId);
                    if (!student) return null;

                    return (
                      <tr key={visit.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-800">
                            {student.title}{student.firstName} {student.lastName}
                          </div>
                          <div className="text-xs text-slate-400 font-mono">{student.classroom} • รหัส {student.studentId}</div>
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold">
                          <div>{visit.informant || '-'}</div>
                          <div className="text-[10px] text-indigo-600">({visit.relationship})</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-mono text-xs font-bold text-slate-800">{visit.familyIncome?.toLocaleString()} บาท</div>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              visit.incomeAdequacy === 'เพียงพอ'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700 font-black'
                            }`}
                          >
                            {visit.incomeAdequacy === 'เพียงพอ' ? 'เพียงพอรายเดือน' : 'ไม่เพียงพอต่อเดือน'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="text-xs font-semibold text-slate-800">{visit.housingType}</div>
                          <div className="text-[10px] text-slate-400">สภาพ: {visit.housingCondition} ({visit.housingOwnership})</div>
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-indigo-600 font-bold">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                            <span>{visit.gpsCoordinates}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-3 py-1 rounded-xl text-xs font-bold ${
                              visit.visitResultGroup === 'ปกติ'
                                ? 'bg-emerald-50 text-emerald-700'
                                : visit.visitResultGroup === 'กลุ่มเสี่ยง'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700 border border-rose-100 font-black'
                            }`}
                          >
                            {visit.visitResultGroup}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => onOpenPassport(visit.studentId)}
                            className="text-xs font-bold text-indigo-600 hover:text-indigo-500 bg-indigo-50 hover:bg-slate-100 px-3 py-1.5 rounded-xl cursor-pointer"
                          >
                            ใบรายงาน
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
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT: Student Visits Directory */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-150 pb-2.5 flex items-center gap-1">
              <span>📌</span> เลือกสถานที่ปลายทาง
            </h3>
            <div className="space-y-2.5 max-h-[460px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
              {filteredHomeVisits.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">ไม่มีข้อมูลพิกัดในชั้นเรียนนี้</p>
              ) : (
                filteredHomeVisits.map((visit) => {
                  const student = students.find((s) => s.id === visit.studentId);
                  if (!student) return null;
                  const isSelected = visit.id === selectedVisitId;

                  return (
                    <div
                      key={visit.id}
                      onClick={() => setSelectedVisitId(visit.id)}
                      className={`p-3.5 rounded-2xl border text-xs cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-rose-500 text-white border-rose-200 shadow-md'
                          : 'bg-slate-50 border-slate-150 text-slate-600 hover:bg-slate-100/70'
                      }`}
                    >
                      <div className={`font-bold flex items-center gap-1.5 truncate ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                        <span className={`w-2.5 h-2.5 rounded-full ${isSelected ? 'bg-white' : 'bg-rose-500'}`} />
                        {student.title}{student.firstName} {student.lastName}
                      </div>
                      <div className={`font-mono text-[10px] mt-1 ${isSelected ? 'text-rose-150' : 'text-slate-400'}`}>
                        รหัส: {student.studentId} • {student.classroom} • เลขที่ {student.number}
                      </div>
                      <div className={`mt-2 flex items-center justify-between font-mono text-[10px] rounded-lg p-1.5 px-2 border select-none ${
                        isSelected ? 'bg-rose-600 border-rose-455 text-white' : 'bg-white border-slate-100'
                      }`}>
                        <span className="font-bold uppercase">{visit.travelMethod}</span>
                        <span className="font-bold">{visit.travelDistance} กม.</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT: Visual Interactive Canvas Map Board */}
          <div className="lg:col-span-2 bg-[#0C1017] rounded-3xl border-2 border-slate-850 shadow-2xl overflow-hidden relative flex flex-col min-h-[520px] text-white">
            {/* Map Ambient UI Header overlay */}
            <div className="absolute top-4 left-4 z-10 bg-slate-950/85 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-800 flex items-center gap-2 select-none">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-350">
                BAN_NA_PHON_BASE GPS v2.2
              </span>
            </div>

            {/* Simulated Radar Map Space */}
            <div className="flex-1 w-full relative overflow-hidden bg-[radial-gradient(#1e293b_1.2px,transparent_1.2px)] [background-size:24px_24px] flex items-center justify-center p-6 bg-[#0B0F19]">
              {/* School Base (โรงเรียนบ้านนาโพน) at center */}
              <div
                className="absolute z-20 flex flex-col items-center select-none"
                style={{
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)'
                }}
              >
                <div className="bg-gradient-to-tr from-indigo-750 to-indigo-600 p-3.5 rounded-2xl shadow-2xl shadow-indigo-650/40 border-2 border-indigo-400 flex items-center justify-center relative">
                  <span className="text-xl">🏫</span>
                  {/* Radar Wave effect */}
                  <span className="absolute inset-x-0 inset-y-0 rounded-2xl border border-indigo-500 animate-ping opacity-60 scale-150" />
                </div>
                <div className="bg-slate-950/90 text-[10px] font-bold px-2 py-0.5 mt-2 rounded border border-slate-800 text-center whitespace-nowrap">
                  <div>โรงเรียนบ้านนาโพน (S_Base)</div>
                  <div className="text-[8px] font-mono text-indigo-400 pt-0.5">14.88790, 103.49360</div>
                </div>
              </div>

              {/* Render households as mapping pins dynamically mapped to CSS percentages! */}
              {filteredHomeVisits.map((visit) => {
                const student = students.find((s) => s.id === visit.studentId);
                if (!student) return null;

                // Absolute relative GPS distance from center
                const coords = (visit.gpsCoordinates || '14.8879, 103.4936').split(',').map(c => parseFloat(c.trim()));
                const lat = coords[0] || 14.88790;
                const lng = coords[1] || 103.49360;

                // Scale values with offsets for beautiful canvas distribution
                // School is centered at 50% Lat = 14.8879, Lng = 103.4936
                const deltaLat = lat - 14.88790;
                const deltaLng = lng - 103.49360;

                // Clamp positioning to -40% to 40% so they stay in bounds
                const yOffset = Math.max(-42, Math.min(42, deltaLat * 1400)) * -1; // invert for Map Top down
                const xOffset = Math.max(-42, Math.min(42, deltaLng * 1400));

                const isSelected = visit.id === selectedVisitId;

                return (
                  <div
                    key={visit.id}
                    onClick={() => setSelectedVisitId(visit.id)}
                    className="absolute z-10 transition-all duration-350 hover:scale-110 cursor-pointer flex flex-col items-center"
                    style={{
                      top: `calc(50% + ${yOffset}%)`,
                      left: `calc(50% + ${xOffset}%)`,
                      transform: 'translate(-50%, -100%)'
                    }}
                  >
                    {/* SVG route line linking school center to pin */}
                    {isSelected && (
                      <svg className="absolute overflow-visible pointer-events-none" style={{ top: '15px', left: '10px', width: '250px', height: '250px', transform: 'translate(-50%, -50%)' }}>
                        <line
                          x1="125px"
                          y1="125px"
                          x2={`calc(125px - ${xOffset * 2.5}px)`}
                          y2={`calc(125px + ${yOffset * 2.5}px)`}
                          stroke="#F43F5E"
                          strokeWidth="2"
                          strokeDasharray="4,4"
                        />
                      </svg>
                    )}

                    <div className={`p-2 rounded-xl transition-all shadow-lg flex items-center justify-center relative ${
                      isSelected ? 'bg-rose-500 text-white border-2 border-rose-300 scale-125 z-30 ring-4 ring-rose-500/20 shadow-rose-500/50' : 'bg-slate-800 hover:bg-slate-755 text-slate-100 border border-slate-700'
                    }`}>
                      <span className="text-xs">📍</span>
                    </div>

                    <div className={`bg-slate-950/90 text-[9px] font-bold px-1.5 py-0.5 mt-1 rounded border border-slate-800 whitespace-nowrap z-20 ${
                      isSelected ? 'border-rose-400 text-rose-300 font-extrabold' : 'text-slate-350'
                    }`}>
                      {student.firstName} ({visit.travelDistance} กม.)
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Travel Directions and Navigation Details Footer */}
            {selectedVisitId && (() => {
              const activeVisit = homeVisits.find(h => h.id === selectedVisitId);
              const student = activeVisit ? students.find(s => s.id === activeVisit.studentId) : null;
              if (!activeVisit || !student) return null;

              return (
                <div className="bg-[#090C12] border-t border-slate-800 p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                    <div>
                      <div className="text-xs text-rose-450 font-mono font-bold tracking-wider uppercase">
                        Active Navigation Guide (เส้นทางเยี่ยมบ้าน นร.01)
                      </div>
                      <h4 className="text-base font-bold text-white mt-1">
                        ปลายทาง: {student.title}{student.firstName} {student.lastName} ({student.classroom})
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1 flex-wrap">
                        <span>พิกัดเพื่อจัดเตรียมแผนที่เดินทาง:</span>
                        <span className="font-mono text-cyan-400 font-bold bg-slate-900 border border-slate-800 p-0.5 px-1.5 rounded">
                          {activeVisit.gpsCoordinates}
                        </span>
                        <span className="px-1 text-slate-650">|</span>
                        <span>เดินทางด้วย: {activeVisit.travelMethod}</span>
                        <span className="px-1 text-slate-650">|</span>
                        <span>ระยะทาง: {activeVisit.travelDistance} กม.</span>
                      </p>
                    </div>

                    <a
                      href={`https://www.google.com/maps/dir/?api=1&origin=14.8879,103.4936&destination=${activeVisit.gpsCoordinates}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 text-white font-bold text-xs py-3 px-5 rounded-xl border border-rose-650 flex items-center justify-center gap-1.5 transition-all shadow-lg cursor-pointer self-stretch sm:self-auto text-center"
                    >
                      <MapPin className="h-4.5 w-4.5 shrink-0" />
                      นำทางระบบจริงผ่าน Google Maps
                    </a>
                  </div>

                  {/* Text-based Directions Guide step by step */}
                  <div className="p-3.5 bg-slate-900/40 rounded-2xl border border-slate-800/80 text-[11px] text-slate-300 space-y-2 font-sans select-none">
                    <p className="font-bold text-slate-405 uppercase tracking-widest text-[9px] border-b border-slate-800/50 pb-1.5 flex items-center gap-1">
                      <span>🧭</span> สรุปแผนการเดินทาง (Directions Instruction)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="flex items-start gap-2">
                        <span className="bg-slate-850 p-1 px-1.5 rounded-lg text-slate-400 font-mono">1</span>
                        <div>
                          <p className="font-bold text-slate-200">เริ่มต้นที่ โรงเรียนบ้านนาโพน</p>
                          <p className="text-slate-400 mt-0.5">ออกจากจุดพิกัดหลัก 14.88790, 103.49360 มุ่งตรงไปยังพิกัดเป้าหมาย</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="bg-slate-850 p-1 px-1.5 rounded-lg text-slate-400 font-mono">2</span>
                        <div>
                          <p className="font-bold text-slate-200">เข้าสู่เส้นทาง {activeVisit.travelDistance} กม.</p>
                          <p className="text-slate-400 mt-0.5">เดินทางด้วย{activeVisit.travelMethod} เพื่อประหยัดเวลาและพลังงาน</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="bg-slate-850 p-1 px-1.5 rounded-lg text-rose-455 font-mono">3</span>
                        <div>
                          <p className="font-bold text-rose-300">สัมภาษณ์คัดกรอง {activeVisit.informant}</p>
                          <p className="text-slate-400 mt-0.5">ตรวจสอบเอกสารสภาพความเป็นอยู่ ดำเนินการตอบแบบ นร.01 ส่งสถานศึกษา</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* 8-Step Wizard Modal for Home Visit */}
      {isWizardOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative border border-slate-100 flex flex-col font-sans">
            <button
              onClick={() => setIsWizardOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Stepper Wizard indicators */}
            <div className="mb-6">
              <div className="flex justify-between items-center text-xs font-bold text-slate-400 mb-2">
                <span className="text-indigo-600 uppercase font-mono">Step {currentStep} of {totalSteps}</span>
                <span>{Math.round((currentStep / totalSteps) * 100)}% Complete</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                <div
                  className="bg-gradient-to-r from-indigo-600 to-cyan-500 h-full transition-all duration-300"
                  style={{ width: `${(currentStep / totalSteps) * 100}%` }}
                />
              </div>
            </div>

            <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b">
              {currentStep === 1 && 'Step 1: ข้อมูลผู้เรียนและผู้ให้ข้อมูล'}
              {currentStep === 2 && 'Step 2: สถานภาพสมรสของบิดา/มารดา'}
              {currentStep === 3 && 'Step 3: สมาชิกครอบครัวและรายได้เฉลี่ย'}
              {currentStep === 4 && 'Step 4: ลักษณะที่อยู่อย่างละเอียด'}
              {currentStep === 5 && 'Step 5: สินทรัพย์ในครัวเรือน'}
              {currentStep === 6 && 'Step 6: การเดินทางและระยะทางมาโรงเรียน'}
              {currentStep === 7 && 'Step 7: ภาพถ่ายสภาพแวดล้อมที่อาศัย'}
              {currentStep === 8 && 'Step 8: ผลสรุปเกณฑ์ความช่วยเหลือ นร.01'}
            </h2>

            {/* Wizard Sheets Form block */}
            <form onSubmit={handleWizardSubmit} className="space-y-6 flex-1">
              {/* STEP 1 */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                      เลือกนักเรียนที่มีประวัติเยี่ยมบ้าน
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
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                      ชื่อ-สกุล ผู้ให้ข้อมูลสภาพบ้านสัมภาษณ์
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="นางสนใจ ใจดี"
                      value={informant}
                      onChange={(e) => setInformant(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                      ความสัมพันธ์กับนักเรียน
                    </label>
                    <select
                      value={relationship}
                      onChange={(e) => setRelationship(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                    >
                      <option value="บิดา">บิดา</option>
                      <option value="มารดา">มารดา</option>
                      <option value="ลุง">ลุง</option>
                      <option value="ป้า">ป้า</option>
                      <option value="ยาย">ยาย</option>
                      <option value="ตา">ตา</option>
                      <option value="พี่หญิง/พี่ชาย">พี่หญิง/พี่ชาย</option>
                    </select>
                  </div>
                </div>
              )}

              {/* STEP 2 */}
              {currentStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                      สถานภาพของบิดา-มารดา
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {['อยู่ร่วมกัน', 'แยกกันอยู่', 'หย่าร้าง', 'เสียชีวิต'].map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setFamilyStatus(status as any)}
                          className={`py-3 px-4 rounded-xl text-xs font-semibold border text-center transition-all ${
                            familyStatus === status
                              ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-bold'
                              : 'bg-white border-slate-250 hover:bg-slate-50 text-slate-600'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                        อาชีพบิดา
                      </label>
                      <input
                        type="text"
                        placeholder="ค้าขาย / รับจ้าง"
                        value={fatherOccupation}
                        onChange={(e) => setFatherOccupation(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                        อาชีพมารดา
                      </label>
                      <input
                        type="text"
                        placeholder="แม่บ้าน / รับจ้างทั่วไป"
                        value={motherOccupation}
                        onChange={(e) => setMotherOccupation(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                        จำนวนสมาชิกภายในบ้าน (รวมนร. ด้วย)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={familyMembersCount}
                        onChange={(e) => setFamilyMembersCount(parseInt(e.target.value) || 1)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                        รายได้รวมของครอบครัวเฉลี่ยต่อเดือน (บาท)
                      </label>
                      <input
                        type="number"
                        step={500}
                        value={familyIncome}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 0;
                          setFamilyIncome(val);
                          setIncomeAdequacy(val < 10000 ? 'ไม่เพียงพอ' : 'เพียงพอ');
                        }}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2">
                      ความเพียงพอของรายได้ต่อสมาชิก
                    </label>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setIncomeAdequacy('เพียงพอ')}
                        className={`flex-1 py-3 border rounded-xl text-xs font-bold text-center transition-all ${
                          incomeAdequacy === 'เพียงพอ'
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                            : 'bg-white text-slate-600'
                        }`}
                      >
                        เพียงพอต่อความต้องการ
                      </button>
                      <button
                        type="button"
                        onClick={() => setIncomeAdequacy('ไม่เพียงพอ')}
                        className={`flex-1 py-3 border rounded-xl text-xs font-bold text-center transition-all ${
                          incomeAdequacy === 'ไม่เพียงพอ'
                            ? 'bg-rose-50 border-rose-500 text-rose-700'
                            : 'bg-white text-slate-600'
                        }`}
                      >
                        ไม่เพียงพอ ค้างชำระเยอะ
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4 */}
              {currentStep === 4 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">
                        รูปแบบสิ่งก่อสร้างของบ้าน
                      </label>
                      <select
                        value={housingType}
                        onChange={(e: any) => setHousingType(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                      >
                        <option value="บ้านเดี่ยว">บ้านเดี่ยว (Detached House)</option>
                        <option value="ห้องแถว/ทาวน์เฮาส์">ห้องแถว/ทาวน์เฮาส์</option>
                        <option value="ห้องเช่า">ห้องเช่าหอพัก</option>
                        <option value="เพิงชั่วคราว">เพิงชั่วคราวยิปซี</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">
                        กรรมสิทธิ์ที่อยู่อาศัย
                      </label>
                      <select
                        value={housingOwnership}
                        onChange={(e: any) => setHousingOwnership(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                      >
                        <option value="ของตนเอง">ของตนเอง/ผ่อนธนาคาร</option>
                        <option value="เช่า">ที่เช่ารายเดือน</option>
                        <option value="อาศัยผู้อื่น">อาศัยผู้อื่น/บ้านพักข้าราชการ</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2">
                      สภาพความทรุดโทรมทางกายภาพ
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['มั่นคงถาวร', 'ชำรุดทรุดโทรม', 'แออัด'].map((cond) => (
                        <button
                          key={cond}
                          type="button"
                          onClick={() => setHousingCondition(cond as any)}
                          className={`py-2 px-3 border rounded-xl text-xs font-semibold text-center transition-all ${
                            housingCondition === cond
                              ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                              : 'bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {cond}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5 */}
              {currentStep === 5 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2">
                      สินทรัพย์ที่มีและใช้งานได้จริง (เลือกหลายข้อได้)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {assetOptions.map((asset) => {
                        const active = householdAssets.includes(asset);
                        return (
                          <button
                            key={asset}
                            type="button"
                            onClick={() => toggleAsset(asset)}
                            className={`p-2.5 rounded-xl border text-xs text-left transition-all flex items-center gap-2 ${
                              active
                                ? 'bg-indigo-100/70 text-indigo-700 border-indigo-500 font-bold'
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            <span className="font-mono text-sm">{active ? '✅' : '⬜'}</span>
                            {asset}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2">
                      การเชื่อมต่อเครือข่ายอินเทอร์เน็ตที่บ้าน
                    </label>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setInternetAccess('มี')}
                        className={`flex-1 py-3 border rounded-xl text-xs font-bold text-center transition-all ${
                          internetAccess === 'มี'
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                            : 'bg-white text-slate-600'
                        }`}
                      >
                        มีสัญญาณ WiFi / 4G
                      </button>
                      <button
                        type="button"
                        onClick={() => setInternetAccess('ไม่มี')}
                        className={`flex-1 py-3 border rounded-xl text-xs font-bold text-center transition-all ${
                          internetAccess === 'ไม่มี'
                            ? 'bg-rose-50 border-rose-500 text-rose-700'
                            : 'bg-white text-slate-600'
                        }`}
                      >
                        ไม่มีการเชื่อมต่อใด ๆ
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6 */}
              {currentStep === 6 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">
                        วิธีการหลักในการเดินทางมาโรงเรียน
                      </label>
                      <select
                        value={travelMethod}
                        onChange={(e: any) => setTravelMethod(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                      >
                        <option value="เดินเท้า">เดินเท้ามาเรียน</option>
                        <option value="รถรับส่งนักเรียน">รถรับส่งโรงเรียน</option>
                        <option value="รถจักรยานยนต์">ซ้อนท้ายรถจักรยานยนต์</option>
                        <option value="รถยนต์ส่วนตัว">รถยนต์ส่วนตัวผู้ปกครอง</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">
                        ระยะทางสัมพัทธ์จากบ้านถึงโรงเรียน (กิโลเมตร)
                      </label>
                      <input
                        type="number"
                        step={0.1}
                        value={travelDistance}
                        onChange={(e) => setTravelDistance(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="bg-rose-50/40 p-4 rounded-2xl border border-rose-150 relative space-y-2">
                    <p className="text-xs font-bold text-slate-700 flex items-center gap-1">
                      📍 ปักพิกัดแผนที่ GPS นร.01 นำเหนอส่งกระทรวง
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={gpsCoordinates}
                        onChange={(e) => setGpsCoordinates(e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-xs font-mono focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={generateMockGPS}
                        className="bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <MapPin className="h-4.5 w-4.5 shrink-0" />
                        สุ่มพิกัดสมาร์ทโฟน
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 7 */}
              {currentStep === 7 && (
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-slate-350 p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 bg-slate-50/50">
                    {homeImage ? (
                      <div className="space-y-2">
                        <img
                          src={homeImage}
                          alt="Home preview"
                          className="w-48 h-32 object-cover rounded-xl border shadow-sm mx-auto referrerPolicy='no-referrer'"
                        />
                        <button
                          type="button"
                          onClick={() => setHomeImage('')}
                          className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                        >
                          ลบรูปและเลือกใหม่
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="bg-indigo-50 p-3 rounded-full text-indigo-500">
                          <Camera className="h-6 w-6" />
                        </div>
                        <div className="text-xs space-y-1">
                          <p className="font-bold text-slate-700">แนบรูปถ่ายการจำทัศนศึกษาบ้านผู้เรียน</p>
                          <p className="text-slate-400">รูปภาพใช้ในการยืนยันตัวตนและการขอรับมอบกองทุนความเสมอภาค</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleUploadMockPhoto}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
                          >
                            จำลองถ่ายรูปหน้าบ้าน (Capture)
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 8 */}
              {currentStep === 8 && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                    <p className="text-xs font-bold text-slate-700 border-b pb-2 mb-3">
                      🏁 สรุปวิเคราะห์ผลการเยี่ยมบ้าน (จำแนกตามดัชนีกระทรวงศึกษาธิการ)
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { id: 'ปกติ', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'ปกติทั่วไป' },
                        { id: 'กลุ่มเสี่ยง', bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'กลุ่มเฝ้าระวัง/มีปัจจัยเสี่ยง' },
                        { id: 'ต้องการความช่วยเหลือเร่งด่วน', bg: 'bg-rose-50 text-rose-700 border-rose-200', label: 'วิกฤต/ต้องการเงินเสมอภาคเร่งด่วน' }
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setVisitResultGroup(item.id as any)}
                          className={`p-3 border rounded-xl text-xs font-bold text-center transition-all ${
                            visitResultGroup === item.id
                              ? item.bg + ' ring-2 ring-indigo-500 ring-offset-2'
                              : 'bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-emerald-950 text-emerald-200 p-4 rounded-2xl flex items-start gap-2 border border-emerald-850">
                    <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-bold text-white">ข้อมูลผ่านเกณฑ์ความปลอดภัยมาตรฐาน นร.01</p>
                      <p className="text-emerald-300 mt-1">
                        ระบบ STAR Care จะทำการคำนวณตัวชี้นำ และส่งรายงานไปยัง Google Sheet แบบเรียลไทม์เมื่อท่านกดยืนยันสำเร็จ
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Wizard navigation bar */}
              <div className="flex justify-between items-center pt-6 border-t mt-6">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentStep === 1}
                  className="px-4 py-2 border rounded-xl text-xs font-semibold hover:bg-slate-50 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                  ย้อนกลับ
                </button>

                {currentStep < totalSteps ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                  >
                    ถัดไป
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckCircle className="h-4 w-4" />
                    ยืนยันการเยี่ยมบ้าน นร.01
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
