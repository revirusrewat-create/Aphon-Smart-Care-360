/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ClipboardList, CheckCircle2, AlertCircle, Calendar, PlaySquare, ArrowRight, UserCheck } from 'lucide-react';
import { Student, StudentScreening, HomeVisit, SDQRecord, EQRecord } from '../types';

interface TaskQueueProps {
  students: Student[];
  screenings: StudentScreening[];
  homeVisits: HomeVisit[];
  sdqRecords: SDQRecord[];
  eqRecords: EQRecord[];
  onStartAction: (tab: any, studentId: string) => void;
}

export function TaskQueue({
  students,
  screenings,
  homeVisits,
  sdqRecords,
  eqRecords,
  onStartAction
}: TaskQueueProps) {
  // Let's build a clean list of tasks based on the current state of records
  const getTasksList = () => {
    const list: Array<{
      id: string;
      student: Student;
      taskType: 'screening' | 'home_visit' | 'sdq' | 'eq';
      taskLabel: string;
      status: 'pending' | 'completed';
      dueDate: string;
      priority: 'high' | 'medium' | 'low';
    }> = [];

    students.forEach((student) => {
      // 1. Screening Task
      const screeningDone = screenings.some((s) => s.studentId === student.id);
      list.push({
        id: `${student.id}-screening`,
        student,
        taskType: 'screening',
        taskLabel: 'แบบคัดกรองนักเรียนรายบุคคล',
        status: screeningDone ? 'completed' : 'pending',
        dueDate: '30 มิ.ย. 2569',
        priority: student.id === 'ST002' ? 'high' : 'medium'
      });

      // 2. Home Visit Task
      const visitDone = homeVisits.some((h) => h.studentId === student.id);
      list.push({
        id: `${student.id}-homevisit`,
        student,
        taskType: 'home_visit',
        taskLabel: 'แบบบันทึกการเยี่ยมบ้าน นร.01',
        status: visitDone ? 'completed' : 'pending',
        dueDate: '30 มิ.ย. 2569',
        priority: 'medium'
      });

      // 3. SDQ Assessment
      const sdqDone = sdqRecords.some((s) => s.studentId === student.id);
      list.push({
        id: `${student.id}-sdq`,
        student,
        taskType: 'sdq',
        taskLabel: 'พฤติกรรมนักเรียนแบบประเมิน SDQ (ฉบับครู)',
        status: sdqDone ? 'completed' : 'pending',
        dueDate: '15 ก.ค. 2569',
        priority: student.id === 'ST002' ? 'high' : 'low'
      });

      // 4. EQ Assessment
      const eqDone = eqRecords.some((e) => e.studentId === student.id);
      list.push({
        id: `${student.id}-eq`,
        student,
        taskType: 'eq',
        taskLabel: `แบบประเมินความฉลาดทางอารมณ์ EQ (${student.classroom.startsWith('ป.') ? 'ประถม' : 'มัธยม'})`,
        status: eqDone ? 'completed' : 'pending',
        dueDate: '30 ก.ค. 2569',
        priority: 'low'
      });
    });

    return list;
  };

  const tasks = getTasksList();
  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'completed'>('pending');

  const visibleTasks =
    activeFilter === 'all'
      ? tasks
      : activeFilter === 'pending'
      ? pendingTasks
      : completedTasks;

  return (
    <div className="space-y-6 font-sans">
      {/* Header Info */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">คิวงานประเมินสะสมของครู</h1>
          <p className="text-slate-500 text-sm mt-1">
            รายการงานเอกสารและแบบประเมินจิตวิทยาสรุปรายสัปดาห์ ของห้องเรียนจำลอง
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-amber-50 text-amber-700 font-semibold text-xs px-3 py-1.5 rounded-full border border-amber-100 flex items-center gap-1">
            <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
            ค้างอยู่ {pendingTasks.length} รายการ
          </div>
          <div className="bg-emerald-50 text-emerald-700 font-semibold text-xs px-3 py-1.5 rounded-full border border-emerald-100 flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            เสร็จแล้ว {completedTasks.length} รายการ
          </div>
        </div>
      </div>

      {/* Tabs list filter */}
      <div className="flex bg-slate-100 p-1 rounded-2xl max-w-sm">
        <button
          onClick={() => setActiveFilter('pending')}
          className={`flex-1 py-2 px-3 text-xs font-semibold rounded-xl text-center transition-all cursor-pointer ${
            activeFilter === 'pending' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          รอบันทึก ({pendingTasks.length})
        </button>
        <button
          onClick={() => setActiveFilter('completed')}
          className={`flex-1 py-2 px-3 text-xs font-semibold rounded-xl text-center transition-all cursor-pointer ${
            activeFilter === 'completed' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          เสร็จแล้ว ({completedTasks.length})
        </button>
        <button
          onClick={() => setActiveFilter('all')}
          className={`flex-1 py-2 px-3 text-xs font-semibold rounded-xl text-center transition-all cursor-pointer ${
            activeFilter === 'all' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          ทั้งหมด ({tasks.length})
        </button>
      </div>

      {/* Tasks Render List */}
      <div className="space-y-4">
        {visibleTasks.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-3">
            <span className="text-4xl">🎉</span>
            <h3 className="text-slate-700 font-bold text-lg">ไม่มีแบบประเมินค้างดำเนินการในกลุ่มนี้</h3>
            <p className="text-slate-400 text-sm">ข้อมูลนักเรียนทุกคนผ่านเกณฑ์ระบบบันทึก STAR Care ครบถ้วน</p>
          </div>
        ) : (
          visibleTasks.map((t) => {
            const isPending = t.status === 'pending';
            return (
              <div
                key={t.id}
                className={`bg-white p-5 rounded-3xl border shadow-sm transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-300 ${
                  isPending ? 'border-amber-100 bg-amber-50/10' : 'border-slate-100 bg-slate-50/30'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`p-3 rounded-2xl shrink-0 mt-0.5 ${
                      isPending ? 'bg-amber-100/60 text-amber-600' : 'bg-emerald-100/60 text-emerald-600'
                    }`}
                  >
                    <ClipboardList className="h-5 w-5" />
                  </div>
                  <div>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full inline-block mb-1.5 ${
                        t.priority === 'high'
                          ? 'bg-rose-50 text-rose-600'
                          : t.priority === 'medium'
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-slate-100 text-slate-550'
                      }`}
                    >
                      {t.priority === 'high' ? '⚠️ เร่งด่วน' : t.priority === 'medium' ? 'ปานกลาง' : 'ทั่วไป'}
                    </span>
                    <h3 className="text-base font-bold text-slate-800 leading-tight">
                      {t.taskLabel}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2 font-medium">
                      <span className="flex items-center gap-1 text-slate-700 bg-slate-100 px-2 py-0.5 rounded-lg">
                        <UserCheck className="h-3.5 w-3.5 text-indigo-500" />
                        {t.student.title}{t.student.firstName} {t.student.lastName} ({t.student.classroom}) เลขที่ {t.student.number}
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <Calendar className="h-3.5 w-3.5" />
                        กำหนดส่ง: {t.dueDate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="w-full sm:w-auto flex justify-end shrink-0">
                  {isPending ? (
                    <button
                      onClick={() => onStartAction(t.taskType, t.student.id)}
                      className="w-full sm:w-auto bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <PlaySquare className="h-4 w-4" />
                      เริ่มบันทึกแบบประเมินด่วน
                    </button>
                  ) : (
                    <button
                      onClick={() => onStartAction(t.taskType, t.student.id)}
                      className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-2xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>ทบทวน / พิมพ์เอกสาร</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Guide widget box */}
      <div className="bg-indigo-950 text-indigo-200 p-6 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl shadow-indigo-950/10 border border-indigo-900">
        <div className="space-y-1">
          <h3 className="text-white font-bold text-base flex items-center gap-1.5">
            💡 คำแนะนำการคัดกรองนักเรียนเบื้องต้น
          </h3>
          <p className="text-xs text-indigo-300">
            ระบบคัดกรองเบื้องต้นจะตรวจสอบข้อมูลพื้นฐาน สภาพครอบครัว รายได้ สุขภาพ และพฤติกรรม เพื่อประเมิน 4 กลุ่มจำแนก: ปกติ, เสี่ยง, มีปัญหา, หรือ พิเศษ
          </p>
        </div>
        <button
          onClick={() => onStartAction('screening', '')}
          className="bg-indigo-800 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap self-end md:self-auto"
        >
          ศึกษาคู่มือ & การคัดกรอง
        </button>
      </div>
    </div>
  );
}
