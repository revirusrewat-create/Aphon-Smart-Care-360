<?php
require_once 'config.php';
check_login();

$user = get_current_user_info();
$is_teacher = ($user['role'] === 'teacher');
$user_classroom = $user['classroom'];

// Notifications state
$success = '';
$error = '';

// 1. POST handler for adding a new student
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'add_student') {
    $student_id = trim($_POST['student_id'] ?? '');
    $citizen_id = trim($_POST['citizen_id'] ?? '');
    $title = $_POST['title'] ?? '';
    $first_name = trim($_POST['first_name'] ?? '');
    $last_name = trim($_POST['last_name'] ?? '');
    $gender = $_POST['gender'] ?? '';
    $classroom = $is_teacher ? $user_classroom : ($_POST['classroom'] ?? '');
    $number = intval($_POST['number'] ?? 0);
    $phone = trim($_POST['phone'] ?? '');
    $birth_date = $_POST['birth_date'] ?? '';
    $academic_year = $_POST['academic_year'] ?? '2569';
    $parent_name = trim($_POST['parent_name'] ?? '');
    $parent_relationship = $_POST['parent_relationship'] ?? '';
    $parent_phone = trim($_POST['parent_phone'] ?? '');

    if (!empty($student_id) && !empty($citizen_id) && !empty($first_name) && !empty($last_name)) {
        try {
            // Check major unique duplicates
            $chk = $db->prepare("SELECT COUNT(*) FROM students WHERE student_id = ? OR citizen_id = ?");
            $chk->execute([$student_id, $citizen_id]);
            if ($chk->fetchColumn() > 0) {
                $error = 'ตรวจพบรหัสนักเรียนหรือเลขบัตรประชาชนซ้ำในตารางระบบ';
            } else {
                $ins = $db->prepare("INSERT INTO students (student_id, citizen_id, title, first_name, last_name, gender, classroom, number, phone, birth_date, academic_year, parent_name, parent_relationship, parent_phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                $ins->execute([
                    $student_id, $citizen_id, $title, $first_name, $last_name, $gender, $classroom, $number, $phone, $birth_date, $academic_year, $parent_name, $parent_relationship, $parent_phone
                ]);
                $success = 'เพิ่มบัญชีประวัตินักเรียนสำเร็จเรียบร้อย';
            }
        } catch (PDOException $e) {
            $error = 'ล้มเหลวในการบันทึกข้อมูล: ' . $e->getMessage();
        }
    } else {
        $error = 'กรุณากรอกฟิลด์ข้อมูลที่สำคัญให้ครบถ้วน';
    }
}

// 2. GET handler for altering status (e.g. deactivate or suspend)
if (isset($_GET['status_change']) && isset($_GET['student_id'])) {
    $target_id = $_GET['student_id'];
    $new_status = $_GET['status_change'];

    // If teacher, they must own the student's classroom
    $allowed = true;
    if ($is_teacher) {
        $check_class = $db->prepare("SELECT classroom FROM students WHERE student_id = ?");
        $check_class->execute([$target_id]);
        $owner_classroom = $check_class->fetchColumn();
        if ($owner_classroom !== $user_classroom) {
            $allowed = false;
        }
    }

    if ($allowed && in_array($new_status, ['ใช้งาน', 'จำหน่าย', 'พักการเรียน'])) {
        try {
            $upd = $db->prepare("UPDATE students SET status = ? WHERE student_id = ?");
            $upd->execute([$new_status, $target_id]);
            $success = 'อัปเดตสถานะนักเรียนรหัส ' . htmlspecialchars($target_id) . ' เรียบร้อย';
        } catch (PDOException $e) {
            $error = 'ล้มเหลวในการแก้ไขสถานะ: ' . $e->getMessage();
        }
    } else {
        $error = 'คุณไม่มีสิทธิ์ในการจัดการข้อมูลนักเรียนนอกชั้นเรียน';
    }
}

// 3. Search term & classroom filters
$search = trim($_GET['search'] ?? '');
$active_class = $is_teacher ? $user_classroom : ($_GET['classroom'] ?? 'All');
$active_status = $_GET['status'] ?? 'All';

// Assemble database query predicate
$predicates = ["1=1"];
$params = [];

if ($active_class !== 'All') {
    $predicates[] = "classroom = ?";
    $params[] = $active_class;
}

if ($active_status !== 'All') {
    $predicates[] = "status = ?";
    $params[] = $active_status;
}

if (!empty($search)) {
    $predicates[] = "(student_id LIKE ? OR first_name LIKE ? OR last_name LIKE ?)";
    $lk = "%$search%";
    $params[] = $lk;
    $params[] = $lk;
    $params[] = $lk;
}

$predicates_str = implode(" AND ", $predicates);
$sql = "SELECT * FROM students WHERE $predicates_str ORDER BY classroom ASC, number ASC";
$stmt = $db->prepare($sql);
$stmt->execute($params);
$students = $stmt->fetchAll();

// Get unique list of classrooms of students to build filter
$all_classrooms = $db->query("SELECT DISTINCT classroom FROM students ORDER BY classroom")->fetchAll(PDO::FETCH_COLUMN);
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ทะเบียนนักเรียน - STAR Care 360 (PHP Version)</title>
    <?php render_glass_styles(); ?>
</head>
<body class="bg-elegant-bg text-elegant-text min-h-screen flex flex-col">

    <!-- Header Navigation -->
    <header class="bg-[#0C1017] text-white border-b border-slate-900 sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="flex items-center gap-3">
                <span class="text-3xl bg-indigo-500/10 p-2 rounded-2xl border border-indigo-505/20">🏫</span>
                <div>
                    <h1 class="text-lg font-extrabold tracking-tight">STAR Care 360 <span class="text-xs text-indigo-400 font-mono">PHP Version</span></h1>
                    <p class="text-[10px] text-slate-400 font-semibold uppercase">ระบบฐานข้อมูลคัดกรองและประเมินพฤติกรรม นร.01 / SDQ / EQ</p>
                </div>
            </div>

            <!-- Profile Widget -->
            <div class="flex items-center gap-3.5 bg-slate-900 border border-slate-800 p-2 px-4 rounded-2xl">
                <div class="text-right">
                    <p class="text-xs font-bold text-slate-100"><?php echo htmlspecialchars($user['name']); ?></p>
                    <p class="text-[9px] font-mono text-emerald-400">สิทธิ์: <?php echo strtoupper($user['role']); ?> <?php echo $is_teacher ? '('.$user_classroom.')' : ''; ?></p>
                </div>
                <a href="logout.php" class="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer">
                    ออกจากระบบ
                </a>
            </div>
        </div>
    </header>

    <!-- Sub Navigation menu -->
    <nav class="bg-white border-b border-slate-150 py-3 sticky top-[73px] z-40 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto text-xs font-bold">
            <a href="index.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🏠 หน้าหลัก / ภาพรวม</a>
            <a href="students.php" class="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl transition-all">👨‍🎓 ทะเบียนนักเรียน</a>
            <a href="homevisit.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">📍 เยี่ยมบ้าน นร.01</a>
            <a href="screening.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🔍 แบบคัดกรอง</a>
            <a href="sdq.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">📝 แบบประเมิน SDQ</a>
            <a href="eq.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🧠 แบบประเมิน EQ</a>
            <a href="cases.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🚨 ระบบดูแลรายกรณี</a>
        </div>
    </nav>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        <!-- Status & Success Alerts -->
        <?php if (!empty($success)): ?>
            <div class="bg-emerald-50 text-emerald-800 border-2 border-emerald-100 p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
                <span>✅</span>
                <span><?php echo htmlspecialchars($success); ?></span>
            </div>
        <?php endif; ?>
        <?php if (!empty($error)): ?>
            <div class="bg-rose-50 text-rose-800 border-2 border-rose-100 p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
                <span>⚠️</span>
                <span><?php echo htmlspecialchars($error); ?></span>
            </div>
        <?php endif; ?>

        <!-- Search & Filter Area + Registration Action Button -->
        <div class="bg-white p-6 rounded-3xl border border-slate-150 shadow-sm space-y-4">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 class="text-base font-bold text-slate-800">ค้นหาประวัติดูและแก้ไขนักเรียนรายบุคคล</h2>
                    <p class="text-xs text-slate-400">กรองและแก้ไขสถานะทะเบียน จัดสรรกิจกรรมประเมินตนเองครบวงจร</p>
                </div>
                <button
                    onclick="document.getElementById('addStudentModal').classList.remove('hidden')"
                    class="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3 px-5 rounded-2xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer self-start md:self-auto"
                >
                    <span>➕</span> ลงทะเบียนนักเรียนใหม่
                </button>
            </div>

            <form method="GET" action="students.php" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <!-- Name Search -->
                <div>
                    <input
                        type="text"
                        name="search"
                        placeholder="ค้นหาชื่อ รหัสนักเรียน..."
                        value="<?php echo htmlspecialchars($search); ?>"
                        class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-slate-700 text-xs focus:outline-none"
                    >
                </div>

                <!-- Classroom Filter -->
                <div>
                    <select
                        name="classroom"
                        <?php echo $is_teacher ? 'disabled' : ''; ?>
                        class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-slate-700 text-xs focus:outline-none disabled:bg-slate-100 disabled:cursor-not-allowed"
                    >
                        <option value="All">--- ค้นหาทุุกห้องชั้นเรียน ---</option>
                        <?php foreach ($all_classrooms as $cls): ?>
                            <option value="<?php echo htmlspecialchars($cls); ?>" <?php echo $active_class === $cls ? 'selected' : ''; ?>>
                                ห้อง <?php echo htmlspecialchars($cls); ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                </div>

                <!-- Status Filter -->
                <div>
                    <select
                        name="status"
                        class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-slate-700 text-xs focus:outline-none"
                    >
                        <option value="All">--- ค้นหาทุกสถานะ ---</option>
                        <option value="ใช้งาน" <?php echo $active_status === 'ใช้งาน' ? 'selected' : ''; ?>>ใช้งาน (ปกติ)</option>
                        <option value="จำหน่าย" <?php echo $active_status === 'จำหน่าย' ? 'selected' : ''; ?>>จำหน่ายออก</option>
                        <option value="พักการเรียน" <?php echo $active_status === 'พักการเรียน' ? 'selected' : ''; ?>>พักการเรียน</option>
                    </select>
                </div>

                <div>
                    <button type="submit" class="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 px-4 rounded-2xl transition-all cursor-pointer">
                        🔎 ค้นหาข้อมูลคัดกรอง
                    </button>
                </div>
            </form>
        </div>

        <!-- Student Listing Table Card -->
        <div class="bg-white rounded-3xl border border-slate-150 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-slate-100 text-sm">
                    <thead class="bg-slate-50 text-xs text-slate-500 font-bold text-left">
                        <tr>
                            <th class="px-6 py-4">ห้องเรียน/เลขที่</th>
                            <th class="px-6 py-4">ข้อมูลนักเรียน</th>
                            <th class="px-6 py-4">เลขบัตรประชาชน</th>
                            <th class="px-6 py-4">ผู้ปกครอง/เบอร์โทร</th>
                            <th class="px-6 py-4">สถานะ</th>
                            <th class="px-6 py-4 text-right">การจัดการสถานะ</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 text-slate-700">
                        <?php if (count($students) === 0): ?>
                            <tr>
                                <td colspan="6" class="px-6 py-12 text-center text-slate-400">
                                    ไม่มีนักเรียนที่ตรงตามเกณฑ์การค้นหา
                                </td>
                            </tr>
                        <?php else: ?>
                            <?php foreach ($students as $student): ?>
                                <tr class="hover:bg-slate-50/50 transition-colors">
                                    <td class="px-6 py-4">
                                        <div class="font-bold text-indigo-700 font-mono"><?php echo htmlspecialchars($student['classroom']); ?></div>
                                        <div class="text-[11px] text-slate-400 font-mono">เลขที่ <?php echo htmlspecialchars($student['number']); ?></div>
                                    </td>
                                    <td class="px-6 py-4">
                                        <div class="font-bold text-slate-850">
                                            <?php echo htmlspecialchars($student['title'] . $student['first_name'] . ' ' . $student['last_name']); ?>
                                        </div>
                                        <div class="text-[10px] text-slate-450 font-mono">รหัสตัวตน: <?php echo htmlspecialchars($student['student_id']); ?></div>
                                    </td>
                                    <td class="px-6 py-4 font-mono text-xs text-slate-600">
                                        <?php echo htmlspecialchars($student['citizen_id']); ?>
                                    </td>
                                    <td class="px-6 py-4 text-xs">
                                        <div class="font-bold"><?php echo htmlspecialchars($student['parent_name']); ?></div>
                                        <div class="text-[10px] text-slate-450">(ความสัมพันธ์: <?php echo htmlspecialchars($student['parent_relationship']); ?>) • โทร <?php echo htmlspecialchars($student['parent_phone']); ?></div>
                                    </td>
                                    <td class="px-6 py-4">
                                        <span class="px-3 py-1 text-xs font-bold rounded-full <?php
                                            if ($student['status'] === 'ใช้งาน') echo 'bg-emerald-50 text-emerald-700';
                                            elseif ($student['status'] === 'จำหน่าย') echo 'bg-rose-50 text-rose-700';
                                            else echo 'bg-amber-50 text-amber-700';
                                        ?>">
                                            <?php echo htmlspecialchars($student['status']); ?>
                                        </span>
                                    </td>
                                    <td class="px-6 py-4 text-right space-x-1 whitespace-nowrap">
                                        <?php if ($student['status'] !== 'ใช้งาน'): ?>
                                            <a href="students.php?student_id=<?php echo urlencode($student['student_id']); ?>&status_change=ใช้งาน" class="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-1 rounded-lg font-bold">เปิดใช้งานอีกครั้ง</a>
                                        <?php endif; ?>
                                        <?php if ($student['status'] !== 'จำหน่าย'): ?>
                                            <a href="students.php?student_id=<?php echo urlencode($student['student_id']); ?>&status_change=จำหน่าย" class="text-[10px] bg-rose-50 text-rose-700 border border-rose-100 px-2 py-1 rounded-lg font-bold">จำหน่ายออก</a>
                                        <?php endif; ?>
                                        <?php if ($student['status'] !== 'พักการเรียน'): ?>
                                            <a href="students.php?student_id=<?php echo urlencode($student['student_id']); ?>&status_change=พักการเรียน" class="text-[10px] bg-amber-50 text-amber-700 border border-amber-100 px-2 py-1 rounded-lg font-bold">พักเรียน</a>
                                        <?php endif; ?>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
        </div>

    </main>

    <!-- Modal Form to Create Student -->
    <div id="addStudentModal" class="hidden fixed inset-y-0 inset-x-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl w-full max-w-2xl border border-slate-100 max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div class="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 class="font-bold text-base text-slate-800">✍️ ลงทะเบียนสรุปประวัตินักเรียนประถม/มัธยม</h3>
                <button onclick="document.getElementById('addStudentModal').classList.add('hidden')" class="text-slate-400 hover:text-slate-600 font-extrabold text-lg cursor-pointer">✕</button>
            </div>

            <form method="POST" action="students.php" class="space-y-4 text-xs font-bold text-slate-700">
                <input type="hidden" name="action" value="add_student">

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-[10px] uppercase text-slate-400 mb-1.5">รหัสนักเรียน (STxxx)*</label>
                        <input type="text" name="student_id" required placeholder="เช่น ST005" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase text-slate-400 mb-1.5">เลขบัตรประจำตัวประชาชน (13 หลัก)*</label>
                        <input type="text" name="citizen_id" maxlength="13" required placeholder="ตัวเลข 13 หลัก" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                        <label class="block text-[10px] uppercase text-slate-400 mb-1.5">คำนำหน้าชื่อ</label>
                        <select name="title" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <option value="เด็กชาย">เด็กชาย</option>
                            <option value="เด็กหญิง">เด็กหญิง</option>
                            <option value="นาย">นาย</option>
                            <option value="นางสาว">นางสาว</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase text-slate-400 mb-1.5">ชื่อจริง*</label>
                        <input type="text" name="first_name" required placeholder="ชื่อภาษาไทย" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase text-slate-400 mb-1.5">นามสกุล*</label>
                        <input type="text" name="last_name" required placeholder="นามสกุลภาษาไทย" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase text-slate-400 mb-1.5">เพศ</label>
                        <select name="gender" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <option value="ชาย">ชาย</option>
                            <option value="หญิง">หญิง</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                        <label class="block text-[10px] uppercase text-slate-400 mb-1.5">ห้องเรียน</label>
                        <input
                            type="text"
                            name="classroom"
                            value="<?php echo $is_teacher ? htmlspecialchars($user_classroom) : 'ป.1/1'; ?>"
                            <?php echo $is_teacher ? 'readonly' : ''; ?>
                            required
                            class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none readonly:bg-slate-100"
                        >
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase text-slate-400 mb-1.5">เลขที่วิชาการ</label>
                        <input type="number" name="number" required placeholder="เลขที่ห้อง" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase text-slate-400 mb-1.5">เบอร์โทรศัพท์นักเรียน</label>
                        <input type="text" name="phone" placeholder="เช่น 088xxxxxxx" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase text-slate-400 mb-1.5">วัน/เดือน/ปีเกิด</label>
                        <input type="date" name="birth_date" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                </div>

                <div class="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100 space-y-3">
                    <p class="text-indigo-800 text-xs font-bold border-b border-indigo-100 pb-2">📂 ข้อมูลผู้ปกครอง (Parental Details)</p>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label class="block text-[9px] uppercase text-slate-500 mb-1">ชื่อ-นามสกุลผู้ปกครอง*</label>
                            <input type="text" name="parent_name" required placeholder="ชื่อเต็ม" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none">
                        </div>
                        <div>
                            <label class="block text-[9px] uppercase text-slate-500 mb-1">ความสัมพันธ์*</label>
                            <select name="parent_relationship" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none">
                                <option value="บิดา">บิดา</option>
                                <option value="มารดา">มารดา</option>
                                <option value="ปู่">ปู่</option>
                                <option value="ย่า">ย่า</option>
                                <option value="ตา">ตา</option>
                                <option value="ยาย">ยาย</option>
                                <option value="ป้า">ป้า</option>
                                <option value="น้า">น้า</option>
                                <option value="อา">อา</option>
                                <option value="ผู้ปกครองอื่น">ผู้ปกครองอื่น</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-[9px] uppercase text-slate-500 mb-1">เบอร์โทรติดต่อผู้ปกครอง*</label>
                            <input type="text" name="parent_phone" required placeholder="หมายเลขโทรศัพท์ 10 หลัก" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none">
                        </div>
                    </div>
                </div>

                <div class="pt-4 border-t border-slate-100 flex justify-end gap-2">
                    <button type="button" onclick="document.getElementById('addStudentModal').classList.add('hidden')" class="bg-slate-100 text-slate-600 px-5 py-3 rounded-2xl cursor-pointer">ยกเลิก</button>
                    <button type="submit" class="bg-indigo-650 hover:bg-indigo-600 text-white px-5 py-3 rounded-2xl cursor-pointer">ยืนยันบันทึกประวัติ</button>
                </div>
            </form>
        </div>
    </div>

    <footer class="bg-[#0C1017] border-t border-slate-900 py-6 text-center text-xs text-slate-500 mt-12">
        <div class="max-w-7xl mx-auto px-4">
            <p>© 2026/2569 STAR Care 360 Full PHP Version. ระบบเพื่อพัฒนาคุณภาพชีวิตนักเรียนชายหญิงไทยอย่างยั่งยืน</p>
        </div>
    </footer>

</body>
</html>
