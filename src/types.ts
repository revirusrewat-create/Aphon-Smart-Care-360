/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  id: string; // e.g., ST001
  studentId: string; // Student code in school
  citizenId: string; // 13-digit ID
  title: 'เด็กชาย' | 'เด็กหญิง' | 'นาย' | 'นางสาว';
  firstName: string;
  lastName: string;
  gender: 'ชาย' | 'หญิง';
  classroom: string; // e.g., "ป.1/1", "ม.3/1"
  number: number; // class roster number
  phone: string;
  birthDate: string;
  academicYear: string; // e.g., "2569"
  status: 'ใช้งาน' | 'จำหน่าย' | 'พักการเรียน';
  
  // Parents Informtion
  parentName: string;
  parentRelationship: string; // บิดา, มารดา, ป้า, ยาย ฯลฯ
  parentPhone: string;
}

export type ScreeningGroup = 'ปกติ' | 'เสี่ยง' | 'มีปัญหา' | 'พิเศษ';

export interface StudentScreening {
  id: string;
  studentId: string;
  date: string;
  assessor: string;
  learningScore: number; // 0-10
  healthScore: number; // 0-10
  financialScore: number; // 0-10
  safetyScore: number; // 0-10
  behaviorScore: number; // 0-10
  specialTalent: string; // ความสามารถพิเศษ
  screeningGroup: ScreeningGroup;
  notes: string;
}

export interface HomeVisit {
  id: string;
  studentId: string;
  date: string;
  assessor: string;
  informant: string; // ผู้ให้ข้อมูล
  relationship: string;
  
  // 2. ครอบครัว
  familyStatus: 'อยู่ร่วมกัน' | 'แยกกันอยู่' | 'หย่าร้าง' | 'เสียชีวิต';
  fatherOccupation: string;
  motherOccupation: string;
  
  // 3. สมาชิก/รายได้
  familyMembersCount: number;
  familyIncome: number; // รายได้เฉลี่ยต่อเดือน
  incomeAdequacy: 'เพียงพอ' | 'ไม่เพียงพอ';
  
  // 4. สถานะครัวเรือน
  householdAssets: string[]; // เครื่องใช้ไฟฟ้า ยานพาหนะ
  internetAccess: 'มี' | 'ไม่มี';
  
  // 5. ที่อยู่อาศัย
  housingType: 'บ้านเดี่ยว' | 'ห้องแถว/ทาวน์เฮาส์' | 'ห้องเช่า' | 'เพิงชั่วคราว';
  housingOwnership: 'ของตนเอง' | 'เช่า' | 'อาศัยผู้อื่น';
  housingCondition: 'มั่นคงถาวร' | 'ชำรุดทรุดโทรม' | 'แออัด';
  
  // 6. เดินทาง/GPS
  travelMethod: 'เดินเท้า' | 'รถรับส่งนักเรียน' | 'รถจักรยานยนต์' | 'รถยนต์ส่วนตัว';
  travelDistance: number; // km
  gpsCoordinates: string; // lat, long
  
  // 7. รูปภาพ
  homeImage?: string; // Base64 or placeholder
  
  // Status group
  visitResultGroup: 'ปกติ' | 'ต้องการความช่วยเหลือเร่งด่วน' | 'กลุ่มเสี่ยง';
}

export interface SDQRecord {
  id: string;
  studentId: string;
  date: string;
  assessorType: 'ครู' | 'นักเรียน' | 'ผู้ปกครอง';
  assessorName: string;
  academicYear: string;
  term: string;
  
  // 25 behavior items (0 = ไม่จริง, 1 = ค่อนข้างจริง, 2 = จริง)
  q1_empathy: number;
  q2_hyperactive: number;
  q3_somatic: number;
  q4_sharing: number;
  q5_temper: number;
  q6_solitary: number;
  q7_obedient: number;
  q8_worries: number;
  q9_helpful: number;
  q10_fidgety: number;
  q11_friendships: number;
  q12_fights: number;
  q13_unhappy: number;
  q14_liked_by_others: number;
  q15_distracted: number;
  q16_nervous_new_situations: number;
  q17_kind_to_younger: number;
  q18_lies_cheats: number;
  q19_bullied: number;
  q20_volunteers: number;
  q21_thinks_before_acting: number;
  q22_steals: number;
  q23_good_with_adults: number;
  q24_fears: number;
  q25_completes_tasks: number;

  // Scores
  emotionalScore: number; // q3 + q8 + q13 + q16 + q24
  conductScore: number; // q5 + q7(inv) + q12 + q18 + q22
  hyperactivityScore: number; // q2 + q10 + q15 + q21(inv) + q25(inv)
  peerProblemsScore: number; // q6 + q11(inv) + q14(inv) + q19 + q23
  prosocialScore: number; // q1 + q4 + q9 + q17 + q20
  
  interpretation: {
    emotional: ScreeningGroup;
    conduct: ScreeningGroup;
    hyperactivity: ScreeningGroup;
    peerProblems: ScreeningGroup;
    totalDifficulties: ScreeningGroup; // sum of emotional + conduct + hyperactivity + peerProblems
    prosocial: ScreeningGroup;
  };
  
  notes: string;
}

export interface EQRecord {
  id: string;
  studentId: string;
  date: string;
  academicYear: string;
  term: string;
  assessorName: string;
  groupType: 'ประถม' | 'มัธยม';
  
  // Scores
  goodScore: number; // ด้านดี
  smartScore: number; // ด้านเก่ง
  happyScore: number; // ด้านสุข
  totalScore: number;
  interpretation: ScreeningGroup;
}

export interface TeacherTask {
  id: string;
  studentId: string;
  taskType: 'SDQ' | 'EQ' | 'คัดกรอง' | 'เยี่ยมบ้าน';
  status: 'ยังไม่ทำ' | 'เสร็จแล้ว';
  dueDate: string;
}

export interface StudentCase {
  id: string;
  studentId: string;
  issueType: 'การเรียน' | 'พฤติกรรม' | 'เศรษฐกิจ/ครอบครัว' | 'สุขภาพ' | 'ความรุนแรง/สารเสพติด';
  severity: 'เฝ้าระวัง' | 'ส่งต่อภายใน' | 'ส่งต่อภายนอก';
  status: 'เปิดเคส' | 'กำลังติดตาม' | 'แก้ไขสำเร็จ' | 'ปิดเคส';
  details: string;
  actionPlan: string;
  createdAt: string;
  updatedAt: string;
}

export interface GoogleSheetSyncLog {
  id: string;
  timestamp: string;
  action: string; // e.g. "ส่งออกข้อมูลนักเรียนสำเร็จ"
  sheetName: string;
  recordsSynced: number;
  status: 'success' | 'error';
  userEmail: string;
  details?: string;
}

export interface GoogleSheetsConfig {
  sheetId: string;
  spreadsheetUrl: string;
  webAppUrl?: string;
  autoSync: boolean;
  apiKey: string;
  clientEmail: string;
  mapping: {
    students: string;
    screening: string;
    homeVisit: string;
    sdq: string;
    eq: string;
  };
}

export interface SystemSettings {
  systemName: string;
  schoolName: string;
  logoBase64?: string;
  telegramBotToken?: string;
  telegramChatId?: string;
  telegramEnabled: boolean;
  academicYear: string;
  academicTerm: string;
  directorName?: string;
  directorPosition?: string;
  evaluatorName?: string;
  evaluatorPosition?: string;
  themePresetName?: string;
  themeAccent?: string;
  themeBgColor?: string;
}

export interface AppUser {
  id: string;
  username: string;
  password?: string;
  role: 'admin' | 'teacher';
  name: string;
  classroom?: string;
}

