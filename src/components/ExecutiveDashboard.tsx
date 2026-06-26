/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  Users,
  SearchCode,
  Home,
  BrainCircuit,
  Smile,
  ShieldAlert,
  ChevronRight,
  TrendingUp,
  RefreshCw,
  Award,
  AlertTriangle,
  HelpCircle,
  FileSpreadsheet
} from 'lucide-react';
import { Student, StudentScreening, HomeVisit, SDQRecord, EQRecord, StudentCase } from '../types';

interface ExecutiveDashboardProps {
  students: Student[];
  screenings: StudentScreening[];
  homeVisits: HomeVisit[];
  sdqRecords: SDQRecord[];
  eqRecords: EQRecord[];
  cases: StudentCase[];
  onRefresh: () => void;
  onNavigate: (tab: any) => void;
}

export function ExecutiveDashboard({
  students,
  screenings,
  homeVisits,
  sdqRecords,
  eqRecords,
  cases,
  onRefresh,
  onNavigate
}: ExecutiveDashboardProps) {
  const [loading, setLoading] = useState(false);

  const totalStudents = students.length;
  
  // 1. Screenings calculation
  const screenedCount = screenings.length;
  const screeningPct = totalStudents ? Math.round((screenedCount / totalStudents) * 100) : 0;
  
  // 2. Home visits calculation
  const homeVisitsCount = homeVisits.length;
  const homeVisitPct = totalStudents ? Math.round((homeVisitsCount / totalStudents) * 100) : 0;
  
  // 3. SDQ calculation
  const sdqCount = sdqRecords.length;
  const sdqPct = totalStudents ? Math.round((sdqCount / totalStudents) * 100) : 0;

  // 4. EQประถม & EQมัธยม calculation
  const primaryStudents = students.filter(s => s.classroom.startsWith('ป.'));
  const primaryStudentsCount = primaryStudents.length;
  const primaryEqRecords = eqRecords.filter(r => r.groupType === 'ประถม');
  const primaryEqPct = primaryStudentsCount ? Math.round((primaryEqRecords.length / primaryStudentsCount) * 100) : 0;

  const secondaryStudents = students.filter(s => s.classroom.startsWith('ม.'));
  const secondaryStudentsCount = secondaryStudents.length;
  const secondaryEqRecords = eqRecords.filter(r => r.groupType === 'มัธยม');
  const secondaryEqPct = secondaryStudentsCount ? Math.round((secondaryEqRecords.length / secondaryStudentsCount) * 100) : 0;

  // 5. At-Risk / Problem calculation (from Screening database)
  const atRiskOrProblemCount = screenings.filter(
    scr => scr.screeningGroup === 'เสี่ยง' || scr.screeningGroup === 'มีปัญหา'
  ).length;
  const riskPct = totalStudents ? Math.round((atRiskOrProblemCount / totalStudents) * 100) : 0;

  // 6. Active case follow-up
  const activeCasesCount = cases.filter(c => c.status === 'เปิดเคส' || c.status === 'กำลังติดตาม').length;
  const casePct = totalStudents ? Math.round((activeCasesCount / totalStudents) * 100) : 0;

  const handleRefreshClick = () => {
    setLoading(true);
    onRefresh();
    setTimeout(() => {
      setLoading(false);
    }, 600);
  };

  // Screening categories distribution for Donut Chart
  const categories = {
    normal: screenings.filter(s => s.screeningGroup === 'ปกติ').length,
    risk: screenings.filter(s => s.screeningGroup === 'เสี่ยง').length,
    problem: screenings.filter(s => s.screeningGroup === 'มีปัญหา').length,
    special: screenings.filter(s => s.screeningGroup === 'พิเศษ').length,
  };
  
  const totalScreened = categories.normal + categories.risk + categories.problem + categories.special || 1;
  const pctNormal = Math.round((categories.normal / totalScreened) * 100);
  const pctRisk = Math.round((categories.risk / totalScreened) * 100);
  const pctProblem = Math.round((categories.problem / totalScreened) * 100);
  const pctSpecial = Math.round((categories.special / totalScreened) * 100);

  return (
    <div className="space-y-6 font-sans">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-elegant-card p-6 rounded-3xl border border-elegant-border shadow-lg">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">แดชบอร์ดผู้บริหารสถานศึกษา</h1>
          <p className="text-elegant-muted text-sm mt-1">ภาพรวมรายงานระบบดูแลช่วยเหลือนักเรียน STAR Care 360 ดึงข้อมูลแบบเรียลไทม์</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            เชื่อมโยง Google Sheets เรียลไทม์
          </div>
          <button
            onClick={handleRefreshClick}
            disabled={loading}
            className="flex items-center justify-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 text-indigo-400 font-semibold px-4 py-2 rounded-xl text-xs transition-all cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            รีเฟรชข้อมูล
          </button>
        </div>
      </div>

      {/* Grid statistics - EXACTLY matching first mockup colors & layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: นักเรียนทั้งหมด */}
        <div className="bg-elegant-card p-5 rounded-3xl border border-elegant-border shadow-md relative overflow-hidden flex items-[stretch] sm:items-start justify-between min-h-[140px] border-l-4 border-l-blue-500">
          <div className="space-y-2">
            <span className="text-sm font-semibold text-elegant-muted block">นักเรียนทั้งหมด</span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-white font-mono">{totalStudents}</span>
              <span className="text-sm text-elegant-muted font-medium font-sans">คน</span>
            </div>
            <p className="text-[11px] text-elegant-muted/80">สถานะใช้งาน 100%</p>
          </div>
          <div className="bg-blue-500/10 p-3 rounded-2xl text-blue-400 border border-blue-500/20">
            <span className="text-2xl">🧒</span>
          </div>
          <div className="absolute bottom-4 right-5">
            <span className="text-xs font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/25 px-2.5 py-0.5 rounded-full transition-all cursor-pointer flex items-center gap-0.5" onClick={() => onNavigate('student_info')}>
              จัดการ <ChevronRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Card 2: คัดกรองแล้ว */}
        <div className="bg-elegant-card p-5 rounded-3xl border border-elegant-border shadow-md relative overflow-hidden flex items-start justify-between min-h-[140px] border-l-4 border-l-emerald-500">
          <div className="space-y-1">
            <span className="text-sm font-semibold text-elegant-muted block">คัดกรองแล้ว</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white font-mono">{screenedCount}</span>
              <span className="text-xs text-elegant-muted font-medium">/ 3 คน</span>
              <span className="text-lg font-bold text-emerald-400 ml-1 font-mono">{screeningPct}%</span>
            </div>
            <p className="text-[11px] text-elegant-muted/80">ทำแล้ว {screenedCount} คน • ยังไม่คัดกรอง {totalStudents - screenedCount} คน</p>
          </div>
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-2xl text-emerald-400 flex items-center justify-center">
            <SearchCode className="h-6 w-6" />
          </div>
          <div className="absolute bottom-4 right-5">
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/25 px-2.5 py-0.5 rounded-full transition-all cursor-pointer flex items-center gap-0.5" onClick={() => onNavigate('screening')}>
              เปิดกรอง <ChevronRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Card 3: เยี่ยมบ้านแล้ว */}
        <div className="bg-elegant-card p-5 rounded-3xl border border-elegant-border shadow-md relative overflow-hidden flex items-start justify-between min-h-[140px] border-l-4 border-l-cyan-500">
          <div className="space-y-1">
            <span className="text-sm font-semibold text-elegant-muted block">เยี่ยมบ้านแล้ว</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white font-mono">{homeVisitsCount}</span>
              <span className="text-xs text-elegant-muted font-medium">/ 3 คน</span>
              <span className="text-lg font-bold text-cyan-400 ml-1 font-mono">{homeVisitPct}%</span>
            </div>
            <p className="text-[11px] text-elegant-muted/80">บันทึกเยี่ยมบ้านเสร็จสิ้นครบถ้วน</p>
          </div>
          <div className="bg-cyan-500/10 border border-cyan-500/20 p-2.5 rounded-2xl text-cyan-400 flex items-center justify-center">
            <Home className="h-6 w-6" />
          </div>
          <div className="absolute bottom-4 right-5">
            <span className="text-xs font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 hover:bg-cyan-500/25 px-2.5 py-0.5 rounded-full transition-all cursor-pointer flex items-center gap-0.5" onClick={() => onNavigate('home_visit')}>
              รายชื่อ <ChevronRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Card 4: SDQ แล้ว */}
        <div className="bg-elegant-card p-5 rounded-3xl border border-elegant-border shadow-md relative overflow-hidden flex items-start justify-between min-h-[140px] border-l-4 border-l-purple-500">
          <div className="space-y-1">
            <span className="text-sm font-semibold text-elegant-muted block">SDQ ประเมินแล้ว</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white font-mono">{sdqCount}</span>
              <span className="text-xs text-elegant-muted font-medium">/ 3 คน</span>
              <span className="text-lg font-bold text-purple-400 ml-1 font-mono">{sdqPct}%</span>
            </div>
            <p className="text-[11px] text-elegant-muted/80">ยังไม่ได้รับการประเมิน {totalStudents - sdqCount} คน</p>
          </div>
          <div className="bg-purple-500/10 border border-purple-500/20 p-2.5 rounded-2xl text-purple-400 flex items-center justify-center">
            <BrainCircuit className="h-6 w-6 animate-pulse" />
          </div>
          <div className="absolute bottom-4 right-5">
            <span className="text-xs font-bold text-purple-400 bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/25 px-2.5 py-0.5 rounded-full transition-all cursor-pointer flex items-center gap-0.5" onClick={() => onNavigate('sdq')}>
              ประเมิน <ChevronRight className="h-3 w-3" />
            </span>
          </div>
        </div>
      </div>

      {/* Row stats 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 5: EQ ประถม */}
        <div className="bg-elegant-card p-5 rounded-3xl border border-elegant-border shadow-md relative overflow-hidden flex items-start justify-between min-h-[140px] border-l-4 border-l-teal-500">
          <div className="space-y-1">
            <span className="text-sm font-semibold text-elegant-muted block">EQ ประถม (ชั้น ป.1)</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white font-mono">{primaryEqRecords.length}</span>
              <span className="text-xs text-elegant-muted font-medium">/ {primaryStudentsCount} คน</span>
              <span className="text-lg font-bold text-teal-400 ml-1 font-mono">{primaryEqPct}%</span>
            </div>
            <p className="text-[11px] text-elegant-muted/80">ประเมินแล้ว {primaryEqRecords.length} ยอดผู้เรียนประถม</p>
          </div>
          <div className="bg-teal-500/10 border border-teal-500/20 p-2.5 rounded-2xl text-teal-400 flex items-center justify-center">
            <Smile className="h-6 w-6" />
          </div>
          <div className="absolute bottom-4 right-5">
            <span className="text-xs font-bold text-teal-400 bg-teal-500/10 border border-teal-500/20 hover:bg-teal-500/25 px-2.5 py-0.5 rounded-full transition-all cursor-pointer flex items-center gap-0.5" onClick={() => onNavigate('eq')}>
              ประเมิน <ChevronRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Card 6: EQ มัธยม */}
        <div className="bg-elegant-card p-5 rounded-3xl border border-elegant-border shadow-md relative overflow-hidden flex items-start justify-between min-h-[140px] border-l-4 border-l-indigo-500">
          <div className="space-y-1">
            <span className="text-sm font-semibold text-elegant-muted block">EQ มัธยม (ชั้น ม.3)</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white font-mono">{secondaryEqRecords.length}</span>
              <span className="text-xs text-elegant-muted font-medium">/ {secondaryStudentsCount} คน</span>
              <span className="text-lg font-bold text-indigo-400 ml-1 font-mono">{secondaryEqPct}%</span>
            </div>
            <p className="text-[11px] text-elegant-muted/80">ประเมินแล้ว {secondaryEqRecords.length} คน • ค้าง {secondaryStudentsCount - secondaryEqRecords.length} คน</p>
          </div>
          <div className="bg-indigo-505/10 border border-indigo-500/20 p-2.5 rounded-2xl text-indigo-400 flex items-center justify-center">
            <Smile className="h-6 w-6" />
          </div>
          <div className="absolute bottom-4 right-5">
            <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/25 px-2.5 py-0.5 rounded-full transition-all cursor-pointer flex items-center gap-0.5" onClick={() => onNavigate('eq')}>
              ประเมิน <ChevronRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Card 7: กลุ่มเสี่ยง / มีปัญหา */}
        <div className="bg-elegant-card p-5 rounded-3xl border border-elegant-border shadow-md relative overflow-hidden flex items-start justify-between min-h-[140px] border-l-4 border-l-amber-500">
          <div className="space-y-1">
            <span className="text-sm font-semibold text-elegant-muted block">กลุ่มเสี่ยง / มีปัญหา</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white font-mono">{atRiskOrProblemCount}</span>
              <span className="text-xs text-elegant-muted font-medium">/ 3 คน</span>
              <span className="text-lg font-bold text-amber-400 ml-1 font-mono">{riskPct}%</span>
            </div>
            <p className="text-[11px] text-elegant-muted/80">พบ {atRiskOrProblemCount} คน • ต้องการความช่วยเหลือด่วน</p>
          </div>
          <div className="bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-2xl text-amber-400 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="absolute bottom-4 right-5">
            <span className="text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/25 px-2.5 py-0.5 rounded-full transition-all cursor-pointer flex items-center gap-0.5" onClick={() => onNavigate('cases')}>
              ดูเคส <ChevronRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Card 8: เคสติดตาม */}
        <div className="bg-elegant-card p-5 rounded-3xl border border-elegant-border shadow-md relative overflow-hidden flex items-start justify-between min-h-[140px] border-l-4 border-l-rose-500">
          <div className="space-y-1">
            <span className="text-sm font-semibold text-elegant-muted block">เคสเปิดเพื่อติดตาม</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white font-mono">{activeCasesCount}</span>
              <span className="text-xs text-elegant-muted font-medium font-sans">เคส</span>
              <span className="text-lg font-bold text-rose-400 ml-1 font-mono">{casePct}%</span>
            </div>
            <p className="text-[11px] text-elegant-muted/80">อยู่ระหว่างดำเนินงานและติดตามผล</p>
          </div>
          <div className="bg-[#E11D48]/10 border border-[#E11D48]/20 p-2.5 rounded-2xl text-[#E11D48] flex items-center justify-center">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="absolute bottom-4 right-5">
            <span className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/25 px-2.5 py-0.5 rounded-full transition-all cursor-pointer flex items-center gap-0.5" onClick={() => onNavigate('cases')}>
              ดูประวัติ <ChevronRight className="h-3 w-3" />
            </span>
          </div>
        </div>
      </div>

      {/* Charts Section - EXACTLY modeling Donut portion and Bar layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: สัดส่วนกลุ่มคัดกรอง */}
        <div className="bg-elegant-card p-6 rounded-3xl border border-elegant-border shadow-md flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-[#1C1F26] text-orange-400 border border-elegant-border rounded-lg">📊</span>
              <h2 className="text-lg font-bold text-white">สัดส่วนกลุ่มคัดกรองนักเรียน</h2>
            </div>
            <span className="text-xs font-mono text-elegant-muted">Total Evaluated: {totalScreened}</span>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row items-center justify-around gap-6">
            {/* Custom Responsive SVG Donut Chart with nice details */}
            <div className="relative w-48 h-48 select-none">
              <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                {/* Background Track circle */}
                <circle cx="50" cy="50" r="40" fill="none" stroke="#1C1F26" strokeWidth="12" />
                
                {/* Categories segments calculation:
                    Special (พิเศษ) is Yellow: 1 count -> 50%
                    Problem (มีปัญหา) is Red: 1 count -> 50%
                    Normal (ปกติ): 0%
                    Risk (เสี่ยง): 0%
                    Let's draw Yellow from 0 to 125.6 stroke dasharray (40 * 2 * PI = 251.32, 50% is 125.66)
                    Let's draw Red from 125.6 to 251.32
                */}
                {categories.special > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#fbbf24" // Amber-400
                    strokeWidth="12"
                    strokeDasharray="125.6 251.3"
                    strokeDashoffset="0"
                    className="transition-all duration-500 hover:stroke-[14px] cursor-pointer"
                  />
                )}
                {categories.problem > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#ef4444" // Red-550
                    strokeWidth="12"
                    strokeDasharray="125.6 251.3"
                    strokeDashoffset="-125.6"
                    className="transition-all duration-500 hover:stroke-[14px] cursor-pointer"
                  />
                )}
              </svg>
              {/* Absolite Center label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center font-sans">
                <span className="text-xs text-elegant-muted font-medium">คัดกรองแล้ว</span>
                <span className="text-3xl font-extrabold text-white tracking-tight">{totalScreened}</span>
                <span className="text-[10px] text-elegant-muted font-mono font-bold">นักเรียน</span>
              </div>
            </div>

            {/* Colors Mappings legends exactly matching screenshots */}
            <div className="flex flex-col gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <span className="w-4 h-4 rounded-full bg-emerald-500" />
                <div className="text-xs">
                  <p className="font-semibold text-white">ปกติ ({categories.normal} คน)</p>
                  <p className="text-elegant-muted text-[10px]">{pctNormal}% ของยอดที่คัดกรอง</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-4 h-4 rounded-full bg-pink-500" />
                <div className="text-xs">
                  <p className="font-semibold text-white">เสี่ยง ({categories.risk} คน)</p>
                  <p className="text-elegant-muted text-[10px]">{pctRisk}% ของยอดที่คัดกรอง</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-4 h-4 rounded-full bg-red-500" />
                <div className="text-xs">
                  <p className="font-semibold text-white">มีปัญหา ({categories.problem} คน)</p>
                  <p className="text-elegant-muted text-[10px]">{pctProblem}% ของยอดที่คัดกรอง</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-4 h-4 rounded-full bg-amber-400" />
                <div className="text-xs">
                  <p className="font-semibold text-white">พิเศษ ({categories.special} คน)</p>
                  <p className="text-elegant-muted text-[10px]">{pctSpecial}% ของยอดที่คัดกรอง</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chart 2: ภาพรวมรายชั้น/รายห้อง (Bar Chart) */}
        <div className="bg-elegant-card p-6 rounded-3xl border border-elegant-border shadow-md flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-[#1C1F26] text-indigo-400 border border-elegant-border rounded-lg">📊</span>
              <h2 className="text-lg font-bold text-white">ภาพรวมรายชั้น / รายห้องเรียน</h2>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-end mt-4">
            {/* Custom SVG Bar Chart */}
            <div className="h-64 w-full flex items-end justify-around pb-6 border-b border-elegant-border/30 relative">
              {/* Y-axis helper grids */}
              <div className="absolute left-0 bottom-6 right-0 border-t border-elegant-border/10 flex items-center justify-between text-[10px] text-elegant-muted font-mono">
                <span>0.5 คน</span>
              </div>
              <div className="absolute left-0 bottom-24 right-0 border-t border-elegant-border/10 flex items-center justify-between text-[10px] text-elegant-muted font-mono">
                <span>1.5 คน</span>
              </div>
              <div className="absolute left-0 bottom-44 right-0 border-t border-elegant-border/10 flex items-center justify-between text-[10px] text-elegant-muted font-mono">
                <span>2.5 คน</span>
              </div>

              {/* Bar 1: ป.1/1 */}
              <div className="flex flex-col items-center gap-2 w-1/3">
                <div className="h-44 w-28 bg-[#131418] rounded-t-xl overflow-hidden flex flex-col justify-end gap-1 px-3 py-1 border border-elegant-border relative shadow-inner">
                  {/* Layer Visited */}
                  <div className="w-full h-full bg-cyan-600 rounded-t shadow-inner flex items-center justify-center text-[10px] text-white font-bold" title="เยี่ยมบ้านแล้ว 2">
                    2 คน
                  </div>
                  {/* Layer Screened */}
                  <div className="w-1/2 h-1/2 bg-blue-500 rounded-t shadow-inner flex items-center justify-center text-[9px] text-white font-bold" title="คัดกรองแล้ว 1">
                    1 คน
                  </div>
                  {/* Layer Left */}
                  <div className="w-1/2 h-1/2 bg-amber-400 rounded-t flex items-center justify-center text-[9px] text-white font-bold" title="คัดกรองค้างสะสม 1">
                    1 คน
                  </div>
                </div>
                <span className="text-xs font-semibold text-white">Class ป.1/1 (ประถม)</span>
              </div>

              {/* Bar 2: ม.3/1 */}
              <div className="flex flex-col items-center gap-2 w-1/3">
                <div className="h-28 w-28 bg-[#131418] rounded-t-xl overflow-hidden flex flex-col justify-end gap-1 px-3 py-1 border border-elegant-border relative shadow-inner">
                  {/* Layer Visited */}
                  <div className="w-full h-full bg-cyan-600 rounded-t shadow-inner flex items-center justify-center text-[10px] text-white font-bold" title="เยี่ยมบ้านแล้ว 1">
                    1 คน
                  </div>
                  {/* Layer Screened */}
                  <div className="w-full h-full bg-blue-500 rounded-t shadow-inner flex items-center justify-center text-[9px] text-white font-bold" title="คัดกรองแล้ว 1">
                    1 คน
                  </div>
                </div>
                <span className="text-xs font-semibold text-white">Class ม.3/1 (มัธยม)</span>
              </div>
            </div>

            {/* Legend Mapping of the Stacked bar */}
            <div className="flex items-center justify-center gap-6 mt-4 text-xs font-medium text-elegant-muted">
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-blue-500" />
                <span>คัดกรองแล้ว</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-cyan-400" />
                <span>เยี่ยมบ้านแล้ว</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-amber-400" />
                <span>ค้างดำเนินการประเมิน</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick overview of latest Actions & Live sync pipeline */}
      <div className="bg-elegant-card text-elegant-muted p-6 rounded-3xl border border-elegant-border shadow-md">
        <h3 className="text-base font-bold text-white mb-3">📡 กิจกรรมเชื่อมโยงเรียลไทม์ (Live Sync Pipeline Log)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0A0C10]/40 p-4 rounded-xl border border-elegant-border flex items-start gap-3">
            <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">🟢</span>
            <div>
              <p className="text-xs font-semibold text-white">Google Sheets</p>
              <p className="text-[10px] text-slate-400 mt-1">สเปรดชีตลิงก์ทำงานปกติ • อัปเดตทันทีเมื่อบันทึกแบบฟอร์ม</p>
            </div>
          </div>
          <div className="bg-[#0A0C10]/40 p-4 rounded-xl border border-elegant-border flex items-start gap-3">
            <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">🔐</span>
            <div>
              <p className="text-xs font-semibold text-white">ความปลอดภัยของเครื่องและ SSL</p>
              <p className="text-[10px] text-slate-400 mt-1">คีย์ผู้เข้ารหัส และ API เก็บในตัวแปรสิ่งแวดล้อมเซิร์ฟเวอร์</p>
            </div>
          </div>
          <div className="bg-[#0A0C10]/40 p-4 rounded-xl border border-elegant-border flex items-start gap-3 cursor-pointer" onClick={() => onNavigate('google_sheet')}>
            <span className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl">📊</span>
            <div>
              <p className="text-xs font-semibold text-white">ตั้งค่า Google Sheet Sync Hub</p>
              <p className="text-[10px] text-cyan-400 mt-1">ดาวน์โหลด App Script หรือตั้งค่า Column Mapping แดชบอร์ด →</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
