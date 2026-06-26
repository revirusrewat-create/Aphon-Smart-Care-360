/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, StudentScreening, HomeVisit, SDQRecord, EQRecord, StudentCase, GoogleSheetSyncLog, GoogleSheetsConfig, SystemSettings, AppUser } from '../types';
import { db, auth } from './firebase';
import { collection, doc, getDocs, setDoc, deleteDoc, onSnapshot, query, where, getDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from './firestore-utils';

// Let's create seed data matching the UI screenshots perfectly
const initialStudents: Student[] = [
  {
    id: 'ST001',
    studentId: 'ST001',
    citizenId: '1100200876543',
    title: 'เด็กชาย',
    firstName: 'รัก',
    lastName: 'การเรียน',
    gender: 'ชาย',
    classroom: 'ป.1/1',
    number: 12,
    phone: '0912345678',
    birthDate: '2562-05-15',
    academicYear: '2569',
    status: 'ใช้งาน',
    parentName: 'นางสนใจ ใจดี',
    parentRelationship: 'มารดา',
    parentPhone: '0891234576'
  },
  {
    id: 'ST002',
    studentId: 'ST002',
    citizenId: '1100200876544',
    title: 'เด็กชาย',
    firstName: 'ทอง',
    lastName: 'ทดสอบ',
    gender: 'ชาย',
    classroom: 'ป.1/1',
    number: 12,
    phone: '0891234576',
    birthDate: '2562-11-20',
    academicYear: '2569',
    status: 'ใช้งาน',
    parentName: 'นางสนใจ ใจดี',
    parentRelationship: 'มารดา',
    parentPhone: '0891234576'
  },
  {
    id: 'ST003',
    studentId: 'ST003',
    citizenId: '1100200876545',
    title: 'นาย',
    firstName: 'ลองดู',
    lastName: 'ทดสอบครับ',
    gender: 'ชาย',
    classroom: 'ม.3/1',
    number: 1,
    phone: '0852351694',
    birthDate: '2554-08-05',
    academicYear: '2569',
    status: 'ใช้งาน',
    parentName: 'สมชาย ใจรัก',
    parentRelationship: 'พ่อ',
    parentPhone: '0852351694'
  }
];

const initialScreenings: StudentScreening[] = [
  {
    id: 'SCR001',
    studentId: 'ST001',
    date: '2569-05-30',
    assessor: 'ครูออย รักเด็ก',
    learningScore: 0,
    healthScore: 0,
    financialScore: 0,
    safetyScore: 0,
    behaviorScore: 0,
    specialTalent: 'ดนตรี',
    screeningGroup: 'พิเศษ',
    notes: 'ขาดอุปกรณ์การเรียน / เสนอทุน'
  },
  {
    id: 'SCR002',
    studentId: 'ST003',
    date: '2569-06-03',
    assessor: 'ผู้ดูแลระบบ',
    learningScore: 8,
    healthScore: 0,
    financialScore: 0,
    safetyScore: 0,
    behaviorScore: 0,
    specialTalent: 'ฟุตบอล',
    screeningGroup: 'มีปัญหา',
    notes: 'ขาดเรียนบ่อย'
  }
];

const initialHomeVisits: HomeVisit[] = [
  {
    id: 'VIS001',
    studentId: 'ST001',
    date: '2569-05-28',
    assessor: 'ครูออย รักเด็ก',
    informant: 'นางสนใจ ใจดี',
    relationship: 'มารดา',
    familyStatus: 'อยู่ร่วมกัน',
    fatherOccupation: 'ค้าขาย',
    motherOccupation: 'รับจ้างทั่วไป',
    familyMembersCount: 4,
    familyIncome: 12000,
    incomeAdequacy: 'ไม่เพียงพอ',
    householdAssets: ['พัดลม', 'โทรทัศน์', 'ตู้เย็น'],
    internetAccess: 'มี',
    housingType: 'บ้านเดี่ยว',
    housingOwnership: 'เช่า',
    housingCondition: 'มั่นคงถาวร',
    travelMethod: 'เดินเท้า',
    travelDistance: 1.2,
    gpsCoordinates: '13.7563, 100.5018',
    visitResultGroup: 'ปกติ'
  },
  {
    id: 'VIS002',
    studentId: 'ST002',
    date: '2569-05-29',
    assessor: 'ครูออย รักเด็ก',
    informant: 'นางสนใจ ใจดี',
    relationship: 'มารดา',
    familyStatus: 'อยู่ร่วมกัน',
    fatherOccupation: 'รับจ้าง',
    motherOccupation: 'รับจ้างทั่วไป',
    familyMembersCount: 4,
    familyIncome: 12000,
    incomeAdequacy: 'ไม่เพียงพอ',
    householdAssets: ['พัดลม', 'ตู้เย็น'],
    internetAccess: 'ไม่มี',
    housingType: 'ห้องแถว/ทาวน์เฮาส์',
    housingOwnership: 'เช่า',
    housingCondition: 'ชำรุดทรุดโทรม',
    travelMethod: 'รถจักรยานยนต์',
    travelDistance: 2.5,
    gpsCoordinates: '13.7580, 100.5042',
    visitResultGroup: 'กลุ่มเสี่ยง'
  },
  {
    id: 'VIS003',
    studentId: 'ST003',
    date: '2569-06-03',
    assessor: 'ผู้ดูแลระบบ',
    informant: 'สมชาย ใจรัก',
    relationship: 'พ่อ',
    familyStatus: 'แยกกันอยู่',
    fatherOccupation: 'ขับรถรับจ้าง',
    motherOccupation: 'ไม่ได้ทำงาน/ไม่มีข้อมูล',
    familyMembersCount: 3,
    familyIncome: 9500,
    incomeAdequacy: 'ไม่เพียงพอ',
    householdAssets: ['พัดลม', 'โทรทัศน์'],
    internetAccess: 'มี',
    housingType: 'ห้องแถว/ทาวน์เฮาส์',
    housingOwnership: 'เช่า',
    housingCondition: 'มั่นคงถาวร',
    travelMethod: 'รถจักรยานยนต์',
    travelDistance: 5.0,
    gpsCoordinates: '13.7712, 100.5212',
    visitResultGroup: 'กลุ่มเสี่ยง'
  }
];

const initialSDQRecords: SDQRecord[] = [
  {
    id: 'SDQ001',
    studentId: 'ST001',
    date: '2569-05-31',
    assessorType: 'ครู',
    assessorName: 'ครูออย รักเด็ก',
    academicYear: '2569',
    term: '1',
    q1_empathy: 2, q2_hyperactive: 0, q3_somatic: 0, q4_sharing: 2, q5_temper: 0,
    q6_solitary: 0, q7_obedient: 2, q8_worries: 0, q9_helpful: 2, q10_fidgety: 0,
    q11_friendships: 2, q12_fights: 0, q13_unhappy: 0, q14_liked_by_others: 2, q15_distracted: 0,
    q16_nervous_new_situations: 0, q17_kind_to_younger: 2, q18_lies_cheats: 0, q19_bullied: 0, q20_volunteers: 2,
    q21_thinks_before_acting: 2, q22_steals: 0, q23_good_with_adults: 2, q24_fears: 0, q25_completes_tasks: 2,
    emotionalScore: 0,
    conductScore: 0,
    hyperactivityScore: 0,
    peerProblemsScore: 0,
    prosocialScore: 10,
    interpretation: {
      emotional: 'ปกติ',
      conduct: 'ปกติ',
      hyperactivity: 'ปกติ',
      peerProblems: 'ปกติ',
      totalDifficulties: 'ปกติ',
      prosocial: 'พิเศษ'
    },
    notes: 'เด็กเรียนรู้ไว มีมนุษยสัมพันธ์ดี มั่นใจในตัวเอง'
  },
  {
    id: 'SDQ002',
    studentId: 'ST003',
    date: '2569-06-03',
    assessorType: 'ครู',
    assessorName: 'ผู้ดูแลระบบ',
    academicYear: '2569',
    term: '1',
    q1_empathy: 1, q2_hyperactive: 1, q3_somatic: 1, q4_sharing: 1, q5_temper: 1,
    q6_solitary: 2, q7_obedient: 1, q8_worries: 2, q9_helpful: 1, q10_fidgety: 1,
    q11_friendships: 1, q12_fights: 1, q13_unhappy: 1, q14_liked_by_others: 1, q15_distracted: 2,
    q16_nervous_new_situations: 1, q17_kind_to_younger: 1, q18_lies_cheats: 1, q19_bullied: 0, q20_volunteers: 1,
    q21_thinks_before_acting: 1, q22_steals: 1, q23_good_with_adults: 1, q24_fears: 1, q25_completes_tasks: 1,
    emotionalScore: 6,
    conductScore: 5,
    hyperactivityScore: 6,
    peerProblemsScore: 5,
    prosocialScore: 5,
    interpretation: {
      emotional: 'เสี่ยง',
      conduct: 'เสี่ยง',
      hyperactivity: 'เสี่ยง',
      peerProblems: 'เสี่ยง',
      totalDifficulties: 'เสี่ยง',
      prosocial: 'ปกติ'
    },
    notes: 'ขาดสมาธิบางชั่วโมง เรียนไม่ค่อยทัน สับสนและมีพฤติกรรมแยกตัว'
  }
];

const initialEQRecords: EQRecord[] = [
  {
    id: 'EQ001',
    studentId: 'ST001',
    date: '2569-05-31',
    academicYear: '2569',
    term: '1',
    assessorName: 'ครูออย รักเด็ก',
    groupType: 'ประถม',
    goodScore: 16,
    smartScore: 15,
    happyScore: 17,
    totalScore: 48,
    interpretation: 'ปกติ'
  }
];

const initialCases: StudentCase[] = [
  {
    id: 'CASE001',
    studentId: 'ST003',
    issueType: 'การเรียน',
    severity: 'เฝ้าระวัง',
    status: 'กำลังติดตาม',
    details: 'ขาดเรียนวิชาวิทยาศาสตร์บ่อยครั้งเนื่องจากติดเกมส์ออนไลน์ คลาดเคลื่อนจากการทำกิจกรรมหมู่คณะในห้องเรียน',
    actionPlan: 'พูดคุยกับผู้ปกครองอย่างใกล้ชิด ให้ส่งยอดการเล่นและสรุปเวลาการนอนทุกวัน พร้อมชวนเด็กทำนวัตกรรมการทดลองชิ้นงานขนาดเล็กเพื่อกระตุ้นความสนใจในชั้นเรียน',
    createdAt: '2569-06-03T08:30:00Z',
    updatedAt: '2569-06-03T14:45:00Z'
  }
];

const initialSyncLogs: GoogleSheetSyncLog[] = [
  {
    id: 'LOG001',
    timestamp: '2569-06-10 15:30:12',
    action: 'ซิงค์ข้อมูลนักเรียนเรียลไทม์สำเร็จ',
    sheetName: 'Students_DB',
    recordsSynced: 3,
    status: 'success',
    userEmail: 'trikiree@srn3.go.th',
    details: 'ซิงค์ข้อมูล นักเรียน 3 รายการ ไปยัง Google Sheet อัตโนมัติ'
  },
  {
    id: 'LOG002',
    timestamp: '2569-06-10 15:31:05',
    action: 'ส่งออกรายงานคัดกรองนักเรียนสำเร็จ',
    sheetName: 'Screening_Reports',
    recordsSynced: 2,
    status: 'success',
    userEmail: 'trikiree@srn3.go.th',
    details: 'บันทึกประวัติการคัดกรอง 2 รายการเรียบร้อย'
  }
];

const defaultSheetsConfig: GoogleSheetsConfig = {
  sheetId: '1BxiMVs0XRA5nFMdKv1a39y05LYUtuSREaOWSL8deJg0',
  spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKv1a39y05LYUtuSREaOWSL8deJg0/edit',
  webAppUrl: '',
  autoSync: true,
  apiKey: '',
  clientEmail: '',
  mapping: {
    students: 'รายชื่อนักเรียน',
    screening: 'แบบคัดกรอง',
    homeVisit: 'การเยี่ยมบ้าน',
    sdq: 'ผลประเมิน_SDQ',
    eq: 'ผลประเมิน_EQ'
  }
};

// Simple Reactive local DB logic equipped for real-time Sync
export class AppDB {
  static async syncFromFirestore(collectionName: string, setter: (data: any[]) => void) {
    if (!auth.currentUser) return;
    const path = collectionName;
    try {
      const q = query(collection(db, path));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setter(data);
        // Also update localStorage for offline-first support
        localStorage.setItem(`star_${collectionName}`, JSON.stringify(data));
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      });
      return unsubscribe;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  static async saveToFirestore(collectionName: string, id: string, data: any) {
    if (!auth.currentUser) return;
    const path = `${collectionName}/${id}`;
    try {
      await setDoc(doc(db, collectionName, id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  static async deleteFromFirestore(collectionName: string, id: string) {
    if (!auth.currentUser) return;
    const path = `${collectionName}/${id}`;
    try {
      await deleteDoc(doc(db, collectionName, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  static async syncSingletonFromFirestore(collectionName: string, docId: string, setter: (data: any) => void) {
    if (!auth.currentUser) return;
    const path = `${collectionName}/${docId}`;
    try {
      const docRef = doc(db, collectionName, docId);
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setter(data);
          // Update local
          localStorage.setItem(`star_${collectionName}_${docId}`, JSON.stringify(data));
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      });
      return unsubscribe;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  static getStudents(): Student[] {
    const val = localStorage.getItem('star_students');
    if (!val) {
      localStorage.setItem('star_students', JSON.stringify(initialStudents));
      return initialStudents;
    }
    return JSON.parse(val);
  }

  static saveStudents(data: Student[]) {
    localStorage.setItem('star_students', JSON.stringify(data));
    this.addSyncLog('อัปเดตฐานข้อมูลนักเรียนแบบเรียลไทม์', 'Students_DB', data.length);
    
    // Cloud Sync
    if (auth.currentUser) {
      data.forEach(item => {
        this.saveToFirestore('students', item.id, item);
      });
    }
  }

  static getScreenings(): StudentScreening[] {
    const val = localStorage.getItem('star_screenings');
    if (!val) {
      localStorage.setItem('star_screenings', JSON.stringify(initialScreenings));
      return initialScreenings;
    }
    return JSON.parse(val);
  }

  static saveScreenings(data: StudentScreening[]) {
    localStorage.setItem('star_screenings', JSON.stringify(data));
    this.addSyncLog('อัปเดตผลคัดกรองแบบเรียลไทม์', 'Screening_Reports', data.length);

    // Cloud Sync
    if (auth.currentUser) {
      data.forEach(item => {
        this.saveToFirestore('screenings', item.id, item);
      });
    }
  }

  static getHomeVisits(): HomeVisit[] {
    const val = localStorage.getItem('star_homevisits');
    if (!val) {
      localStorage.setItem('star_homevisits', JSON.stringify(initialHomeVisits));
      return initialHomeVisits;
    }
    return JSON.parse(val);
  }

  static saveHomeVisits(data: HomeVisit[]) {
    localStorage.setItem('star_homevisits', JSON.stringify(data));
    this.addSyncLog('อัปเดตแบบบันทึกเยี่ยมบ้านเรียลไทม์', 'HomeVisits', data.length);

    // Cloud Sync
    if (auth.currentUser) {
      data.forEach(item => {
        this.saveToFirestore('homevisits', item.id, item);
      });
    }
  }

  static getSDQRecords(): SDQRecord[] {
    const val = localStorage.getItem('star_sdq');
    if (!val) {
      localStorage.setItem('star_sdq', JSON.stringify(initialSDQRecords));
      return initialSDQRecords;
    }
    return JSON.parse(val);
  }

  static saveSDQRecords(data: SDQRecord[]) {
    localStorage.setItem('star_sdq', JSON.stringify(data));
    this.addSyncLog('อัปเดตผลผู้ประเมิน SDQ เรียลไทม์', 'SDQ_Reports', data.length);

    // Cloud Sync
    if (auth.currentUser) {
      data.forEach(item => {
        this.saveToFirestore('sdq', item.id, item);
      });
    }
  }

  static getEQRecords(): EQRecord[] {
    const val = localStorage.getItem('star_eq');
    if (!val) {
      localStorage.setItem('star_eq', JSON.stringify(initialEQRecords));
      return initialEQRecords;
    }
    return JSON.parse(val);
  }

  static saveEQRecords(data: EQRecord[]) {
    localStorage.setItem('star_eq', JSON.stringify(data));
    this.addSyncLog('อัปเดตผลผู้ประเมิน EQ เรียลไทม์', 'EQ_Reports', data.length);

    // Cloud Sync
    if (auth.currentUser) {
      data.forEach(item => {
        this.saveToFirestore('eq', item.id, item);
      });
    }
  }

  static getCases(): StudentCase[] {
    const val = localStorage.getItem('star_cases');
    if (!val) {
      localStorage.setItem('star_cases', JSON.stringify(initialCases));
      return initialCases;
    }
    return JSON.parse(val);
  }

  static saveCases(data: StudentCase[]) {
    localStorage.setItem('star_cases', JSON.stringify(data));
    this.addSyncLog('อัปเดตเคสความช่วยเหลือ', 'Cases_FollowUp', data.length);

    // Cloud Sync
    if (auth.currentUser) {
      data.forEach(item => {
        this.saveToFirestore('cases', item.id, item);
      });
    }
  }

  static getSyncLogs(): GoogleSheetSyncLog[] {
    const val = localStorage.getItem('star_synclogs');
    if (!val) {
      localStorage.setItem('star_synclogs', JSON.stringify(initialSyncLogs));
      return initialSyncLogs;
    }
    return JSON.parse(val);
  }

  static saveSyncLogs(data: GoogleSheetSyncLog[]) {
    localStorage.setItem('star_synclogs', JSON.stringify(data));
    // Cloud Sync (Sync first log entry only to save bandwidth)
    if (auth.currentUser && data.length > 0) {
      const latest = data[0];
      this.saveToFirestore('logs', latest.id, latest);
    }
  }

  static addSyncLog(action: string, sheetName: string, count: number, status: 'success' | 'error' = 'success', details?: string) {
    const currentLogs = this.getSyncLogs();
    const timeStr = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateStr = new Date().toLocaleDateString('th-TH', { year: '2-digit', month: 'short', day: 'numeric' });
    
    const newLog: GoogleSheetSyncLog = {
      id: 'LOG' + (currentLogs.length + 1).toString().padStart(3, '0'),
      timestamp: `${dateStr} ${timeStr}`,
      action,
      sheetName,
      recordsSynced: count,
      status,
      userEmail: localStorage.getItem('star_user_email') || 'trikiree@srn3.go.th',
      details: details || `บันทึกข้อมูลเรียบร้อยจำนวน ${count} แถว`
    };
    
    this.saveSyncLogs([newLog, ...currentLogs].slice(0, 50)); // limit 50 logs
  }

  static getSheetsConfig(): GoogleSheetsConfig {
    const val = localStorage.getItem('star_sheets_config');
    if (!val) {
      localStorage.setItem('star_sheets_config', JSON.stringify(defaultSheetsConfig));
      return defaultSheetsConfig;
    }
    return JSON.parse(val);
  }

  static saveSheetsConfig(config: GoogleSheetsConfig) {
    localStorage.setItem('star_sheets_config', JSON.stringify(config));
    this.addSyncLog('อัปเดตการตั้งค่า Google Sheets', 'Config', 1, 'success', `เซฟสเปรดชีตลิงก์สำเร็จ`);
    
    // Cloud Sync
    if (auth.currentUser) {
      this.saveToFirestore('config', 'sheets_config', config);
    }
  }

  static getSystemSettings(): SystemSettings {
    const defaultSettings: SystemSettings = {
      systemName: 'STAR Care 360',
      schoolName: 'โรงเรียนบ้านนาโพน',
      logoBase64: '',
      telegramBotToken: '',
      telegramChatId: '',
      telegramEnabled: false,
      academicYear: '2569',
      academicTerm: '1',
      directorName: 'นายประสิทธิพล เสมอภาค',
      directorPosition: 'ผู้อำนวยการสถานศึกษามัธยมปลายก๊กเกียรติ',
      evaluatorName: '',
      evaluatorPosition: 'ครูแนะแนววิทยาศาสตร์สามัญ',
      themePresetName: 'indigo-space',
      themeAccent: '#6366f1',
      themeBgColor: '#090B11'
    };
    const val = localStorage.getItem('star_system_settings');
    if (!val) {
      localStorage.setItem('star_system_settings', JSON.stringify(defaultSettings));
      return defaultSettings;
    }
    try {
      const parsed = JSON.parse(val);
      if (parsed.schoolName === 'โรงเรียนสุรวิทยาคาร' || !parsed.schoolName) {
        parsed.schoolName = 'โรงเรียนบ้านนาโพน';
        localStorage.setItem('star_system_settings', JSON.stringify(parsed));
      }
      return parsed;
    } catch {
      return defaultSettings;
    }
  }

  static saveSystemSettings(settings: SystemSettings) {
    localStorage.setItem('star_system_settings', JSON.stringify(settings));
    this.addSyncLog('อัปเดตการตั้งค่าระบบและโรงเรียน', 'SystemSettings', 1, 'success', `เซฟการตั้งค่า ${settings.systemName} สำเร็จ`);

    // Cloud Sync
    if (auth.currentUser) {
      this.saveToFirestore('config', 'system_settings', settings);
    }
  }

  static getAppUsers(): AppUser[] {
    const defaultUsers: AppUser[] = [
      {
        id: 'U001',
        username: 'admin',
        password: '1234',
        role: 'admin',
        name: 'ผู้ดูแลระบบหลัก (Admin Master)'
      },
      {
        id: 'U002',
        username: 'trikiree@srn3.go.th',
        password: 'password123',
        role: 'teacher',
        name: 'ครูประจำชั้น (ครูออย)',
        classroom: 'ป.1/1'
      }
    ];
    const val = localStorage.getItem('star_app_users');
    if (!val) {
      localStorage.setItem('star_app_users', JSON.stringify(defaultUsers));
      return defaultUsers;
    }
    try {
      return JSON.parse(val);
    } catch {
      return defaultUsers;
    }
  }

  static saveAppUsers(users: AppUser[]) {
    localStorage.setItem('star_app_users', JSON.stringify(users));
  }
}
