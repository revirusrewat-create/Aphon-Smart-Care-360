/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  SlidersHorizontal,
  Edit,
  Trash2,
  FileSpreadsheet,
  X,
  Phone,
  User,
  Activity,
  UserCheck,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Student, AppUser } from '../types';

interface StudentModuleProps {
  students: Student[];
  onAddStudent: (student: Student) => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onOpenPassport: (studentId: string) => void;
  currentUser?: AppUser;
}

export function StudentModule({
  students,
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
  onOpenPassport,
  currentUser
}: StudentModuleProps) {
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
  
  // Add/Edit Modals states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Form states
  const [formData, setFormData] = useState<Omit<Student, 'id'>>({
    studentId: '',
    citizenId: '',
    title: 'เด็กชาย',
    firstName: '',
    lastName: '',
    gender: 'ชาย',
    classroom: 'ป.1/1',
    number: 1,
    phone: '',
    birthDate: '2562-01-01',
    academicYear: '2569',
    status: 'ใช้งาน',
    parentName: '',
    parentRelationship: 'มารดา',
    parentPhone: ''
  });

  // Unique Levels & Rooms derived dynamically
  const uniqueLevels = Array.from(new Set(students.map((s) => parseClassroom(s.classroom).level).filter(Boolean))).sort();
  const uniqueRooms = Array.from(new Set(students.map((s) => parseClassroom(s.classroom).room).filter(Boolean))).sort();

  const handleOpenAdd = () => {
    const defaultCls = currentUser?.role === 'teacher' ? (currentUser.classroom || 'ป.1/1') : 'ป.1/1';
    setFormData({
      studentId: `ST${(students.length + 1).toString().padStart(3, '0')}`,
      citizenId: '',
      title: 'เด็กชาย',
      firstName: '',
      lastName: '',
      gender: 'ชาย',
      classroom: defaultCls,
      number: students.filter((s) => s.classroom === defaultCls).length + 1,
      phone: '',
      birthDate: '2562-01-01',
      academicYear: '2569',
      status: 'ใช้งาน',
      parentName: '',
      parentRelationship: 'มารดา',
      parentPhone: ''
    });
    setIsAddOpen(true);
  };

  const handleOpenEdit = (student: Student) => {
    setSelectedId(student.id);
    setFormData({ ...student });
    setIsEditOpen(true);
  };

  const handleOpenDelete = (id: string) => {
    setSelectedId(id);
    setIsDeleteConfirmOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newStudent: Student = {
      id: formData.studentId || `ST${Math.floor(100 + Math.random() * 900)}`,
      ...formData
    };
    onAddStudent(newStudent);
    setIsAddOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedId) {
      onEditStudent({
        id: selectedId,
        ...formData
      });
      setIsEditOpen(false);
    }
  };

  const handleDeleteConfirm = () => {
    if (selectedId) {
      onDeleteStudent(selectedId);
      setIsDeleteConfirmOpen(false);
    }
  };

  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.citizenId.includes(searchTerm);

    const { level, room } = parseClassroom(student.classroom);
    
    // Detailed level & room filter checks
    const matchesLevel = levelFilter === 'All' || level === levelFilter;
    const matchesRoom = roomFilter === 'All' || room === roomFilter;

    // Strict security check: If the logged-in user is a teacher, double-enforce that they can only access their classroom's students
    if (currentUser?.role === 'teacher') {
      return matchesSearch && student.classroom === currentUser.classroom;
    }

    return matchesSearch && matchesLevel && matchesRoom;
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Module Title Section */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Users className="h-7 w-7 text-indigo-600" />
            ข้อมูลประวัติส่วนตัวนักเรียน
          </h1>
          <p className="text-slate-500 text-sm mt-1">ประวัตินักเรียน ผู้ปกครอง เบอร์โทรศัพท์ และชั้นเรียน</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-lg shadow-indigo-600/10 flex items-center gap-2 cursor-pointer transition-all self-stretch sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          เพิ่มนักเรียนใหม่ (Add New Student)
        </button>
      </div>

      {/* Roster filter & search menu row */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="h-5 w-5" />
          </span>
          <input
            type="text"
            placeholder="ค้นหาชื่อ, รหัสนักเรียน, เลขบัตรประชาชน หรือผู้ปกครอง..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-sm transition-all"
          />
        </div>

        {/* Split Level and Room Dropdowns Filter Section */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-indigo-500 shrink-0" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">ตัวกรองระบบละเอียด:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {/* Level Selector */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus-within:ring-2 focus-within:ring-indigo-500/20">
              <span className="text-[10px] font-bold text-slate-400">ชั้น:</span>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                disabled={isTeacher}
                className="bg-transparent border-0 text-slate-700 font-semibold text-xs focus:outline-none disabled:opacity-80 disabled:cursor-not-allowed"
              >
                <option value="All">ทั้งหมด (All Levels)</option>
                {uniqueLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            {/* Room Selector */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus-within:ring-2 focus-within:ring-indigo-500/20">
              <span className="text-[10px] font-bold text-slate-400">ห้อง:</span>
              <select
                value={roomFilter}
                onChange={(e) => setRoomFilter(e.target.value)}
                disabled={isTeacher}
                className="bg-transparent border-0 text-slate-700 font-semibold text-xs focus:outline-none disabled:opacity-80 disabled:cursor-not-allowed"
              >
                <option value="All">ทั้งหมด (All Rooms)</option>
                {uniqueRooms.map((rm) => (
                  <option key={rm} value={rm}>
                    ห้อง {rm}
                  </option>
                ))}
              </select>
            </div>

            {isTeacher && (
              <span className="text-[10px] bg-indigo-50 text-indigo-650 border border-indigo-100 font-bold px-2.5 py-1.5 rounded-xl">
                🔒 โหมดครูห้อง {currentUser?.classroom}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Student Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto min-w-full">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 font-semibold tracking-wider text-left">
              <tr>
                <th className="px-6 py-4">เลขประจำตัว/เลขที่</th>
                <th className="px-6 py-4">ชื่อ - นามสกุล</th>
                <th className="px-6 py-4">ห้องเรียน</th>
                <th className="px-6 py-4">ผู้ปกครองบิดา/มารดา</th>
                <th className="px-6 py-4">เบอร์โทรศัพท์</th>
                <th className="px-6 py-4">สถานะแบบฟอร์ม (Passport)</th>
                <th className="px-6 py-4 text-right">ดำเนินการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <span className="text-3xl">📭</span>
                      <p className="font-semibold text-slate-600">ไม่พบรายชื่อในระบบตรวจสอบ</p>
                      <p className="text-xs">กรอกรหัสใหม่หรือลบตัวกรองที่เลือกไว้</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs font-bold text-indigo-600">{student.studentId}</div>
                      <div className="text-xs text-slate-400 font-medium font-mono">เลขที่ {student.number}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800">
                        {student.title}
                        {student.firstName} {student.lastName}
                      </div>
                      <div className="text-xs text-slate-400 font-mono">ID: {student.citizenId}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-lg text-xs">
                        {student.classroom}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{student.parentName}</div>
                      <div className="text-[10px] text-slate-400 font-medium">ความสัมพันธ์: {student.parentRelationship}</div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">
                      {student.parentPhone || student.phone || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => onOpenPassport(student.id)}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-xl border border-emerald-100 flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <Activity className="h-3.5 w-3.5" />
                        เปิดหนังสือเดินทาง STAR ➜
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(student)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all cursor-pointer"
                          title="แก้ไขประวัติ"
                        >
                          <Edit className="h-4.5 w-4.5" />
                        </button>
                        <button
                          onClick={() => handleOpenDelete(student.id)}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                          title="ลบนักเรียน"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dialog Modals */}
      {/* 1. Add Student Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative border border-slate-100">
            <button
              onClick={() => setIsAddOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Users className="h-6 w-6 text-indigo-600" />
              เพิ่มนักเรียนลงในระบบฐานข้อมูล
            </h2>

            <form onSubmit={handleAddSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    รหัสประจําตัวนักเรียน
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    เลขบัตรประจําตัวประชาชน (13 หลัก)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={13}
                    placeholder="1100200xxxxxxxx"
                    value={formData.citizenId}
                    onChange={(e) => setFormData({ ...formData, citizenId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    คำนำหน้า
                  </label>
                  <select
                    value={formData.title}
                    onChange={(e: any) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  >
                    <option value="เด็กชาย">เด็กชาย</option>
                    <option value="เด็กหญิง">เด็กหญิง</option>
                    <option value="นาย">นาย</option>
                    <option value="นางสาว">นางสาว</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    ชื่อจริง
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    นามสกุล
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    เพศ
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e: any) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  >
                    <option value="ชาย">ชาย</option>
                    <option value="หญิง">หญิง</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    ห้องเรียน
                  </label>
                  <select
                    value={formData.classroom}
                    onChange={(e: any) => setFormData({ ...formData, classroom: e.target.value })}
                    disabled={isTeacher}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none disabled:bg-slate-100 disabled:cursor-not-allowed"
                  >
                    {isTeacher ? (
                      <option value={currentUser?.classroom}>{currentUser?.classroom}</option>
                    ) : (
                      <>
                        <option value="ป.1/1">ป.1/1</option>
                        <option value="ป.1/2">ป.1/2</option>
                        <option value="ม.3/1">ม.3/1</option>
                        <option value="ม.3/2">ม.3/2</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    เลขที่บันทึก
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.number}
                    onChange={(e) => setFormData({ ...formData, number: parseInt(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    วันเกิด
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.birthDate}
                    onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-sm focus:outline-none"
                  />
                </div>
              </div>

              {/* Parents details */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
                <p className="text-xs font-bold text-slate-700 border-b border-slate-200 pb-2 flex items-center gap-1">
                  👪 ข้อมูลผู้ปกครอง (ซิงค์เรียลไทม์)
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      ชื่อ-สกุล ผู้ปกครอง
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="นางสนใจ ใจดี"
                      value={formData.parentName}
                      onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      ความสัมพันธ์
                    </label>
                    <select
                      value={formData.parentRelationship}
                      onChange={(e: any) => setFormData({ ...formData, parentRelationship: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-sm focus:outline-none"
                    >
                      <option value="บิดา">บิดา</option>
                      <option value="มารดา">มารดา</option>
                      <option value="ป้า">ป้า</option>
                      <option value="ลุง">ลุง</option>
                      <option value="ยาย">ยาย</option>
                      <option value="ตา">ตา</option>
                      <option value="ผู้ดูแล">ผู้ปกครองท่านอื่น</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      เบอร์โทรผู้ปกครอง
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="0891234576"
                      value={formData.parentPhone}
                      onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-sm focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
                >
                  บันทึกแบบข้อมูล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Edit Student Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative border border-slate-100">
            <button
              onClick={() => setIsEditOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Users className="h-6 w-6 text-indigo-600" />
              แก้ไขข้อมูลโปรไฟล์คุณลักษณะนักเรียน
            </h2>

            <form onSubmit={handleEditSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    รหัสประจําตัวนักเรียน
                  </label>
                  <input
                    type="text"
                    disabled
                    value={formData.studentId}
                    className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-500 text-sm cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    เลขบัตรประจําตัวประชาชน
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={13}
                    value={formData.citizenId}
                    onChange={(e) => setFormData({ ...formData, citizenId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    คำนำหน้า
                  </label>
                  <select
                    value={formData.title}
                    onChange={(e: any) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  >
                    <option value="เด็กชาย">เด็กชาย</option>
                    <option value="เด็กหญิง">เด็กหญิง</option>
                    <option value="นาย">นาย</option>
                    <option value="นางสาว">นางสาว</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    ชื่อจริง
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    นามสกุล
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    เพศ
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e: any) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  >
                    <option value="ชาย">ชาย</option>
                    <option value="หญิง">หญิง</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    ห้องเรียน
                  </label>
                  <select
                    value={formData.classroom}
                    onChange={(e: any) => setFormData({ ...formData, classroom: e.target.value })}
                    disabled={isTeacher}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none disabled:bg-slate-100 disabled:cursor-not-allowed"
                  >
                    {isTeacher ? (
                      <option value={currentUser?.classroom}>{currentUser?.classroom}</option>
                    ) : (
                      <>
                        <option value="ป.1/1">ป.1/1</option>
                        <option value="ป.1/2">ป.1/2</option>
                        <option value="ม.3/1">ม.3/1</option>
                        <option value="ม.3/2">ม.3/2</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    เลขที่บันทึก
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.number}
                    onChange={(e) => setFormData({ ...formData, number: parseInt(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    วันเกิด
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.birthDate}
                    onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-sm focus:outline-none"
                  />
                </div>
              </div>

              {/* Parents details edit */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
                <p className="text-xs font-bold text-slate-700 border-b border-slate-200 pb-2">
                  👪 ปรับปรุงข้อมูลบิดา/มารดา หรือผู้ปกครอง
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      ชื่อ-สกุล ผู้ปกครอง
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.parentName}
                      onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      ความสัมพันธ์
                    </label>
                    <select
                      value={formData.parentRelationship}
                      onChange={(e: any) => setFormData({ ...formData, parentRelationship: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-sm focus:outline-none"
                    >
                      <option value="บิดา">บิดา</option>
                      <option value="มารดา">มารดา</option>
                      <option value="ป้า">ป้า</option>
                      <option value="ลุง">ลุง</option>
                      <option value="ยาย">ยาย</option>
                      <option value="ตา">ตา</option>
                      <option value="ผู้ดูแล">ผู้ปกครองท่านอื่น</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      เบอร์โทรผู้ปกครอง
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.parentPhone}
                      onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-sm focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
                >
                  อัปเดตข้อมูลนักเรียน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Delete Confirmation Dialog */}
      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-slate-100 space-y-6">
            <div className="flex items-start gap-4">
              <div className="bg-rose-50 p-3 rounded-2xl text-rose-600 shrink-0">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">ยืนยันการลบรายชื่อนักเรียน?</h3>
                <p className="text-slate-500 text-sm mt-1">
                  การดำเนินการนี้จะยุติประวัติ และบันทึกคัดกรอง, เยี่ยมบ้าน นร.01, SDQ, EQ ทั้งหมดของนักเรียนรายนี้ทันทีและไม่สามารถกู้คืนได้
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
              >
                ยืนยันการลบข้อมูลถาวร
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
