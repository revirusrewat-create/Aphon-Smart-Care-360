<?php
require_once 'config.php';
check_login();

$user = get_current_user_info();
$is_teacher = ($user['role'] === 'teacher');
$user_classroom = $user['classroom'];

$success = '';
$error = '';

// 1. Handle creating a new student alert case
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'add_case') {
    $student_id = $_POST['student_id'] ?? '';
    $issue_category = $_POST['issue_category'] ?? 'การเรียน';
    $severity_level = $_POST['severity_level'] ?? 'เฝ้าระวัง';
    $description = trim($_POST['description'] ?? '');
    $support_strategy = trim($_POST['support_strategy'] ?? '');
    $referral_type = $_POST['referral_type'] ?? 'ไม่มี';
    $status = 'เปิดเคส';

    if (!empty($student_id) && !empty($description)) {
        try {
            $ins = $db->prepare("INSERT INTO student_cases (student_id, issue_category, severity_level, description, support_strategy, referral_type, status) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $ins->execute([
                $student_id, $issue_category, $severity_level, $description, $support_strategy, $referral_type, $status
            ]);
            $success = 'เปิดเคสส่งต่อช่วยเหลือดูแลผู้เปราะบางนักเรียนรายกรณีสำเร็จ';
        } catch (PDOException $e) {
            $error = 'ไม่สามารถเปิดเคสได้: ' . $e->getMessage();
        }
    } else {
        $error = 'กรุณากรอกประเด็นปัญหาและเหตุผลแวดล้อมเพื่อเปิดระบบคัดกรอง';
    }
}

// 2. Handle updating case status (e.g. refer or complete closure)
if (isset($_GET['update_status']) && isset($_GET['case_id'])) {
    $case_id = intval($_GET['case_id']);
    $new_status = $_GET['update_status'];

    if (in_array($new_status, ['เปิดเคส', 'ดำเนินการช่วยเหลือ', 'ติดตามผล', 'ปิดเคส'])) {
        try {
            $upd = $db->prepare("UPDATE student_cases SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?");
            $upd->execute([$new_status, $case_id]);
            $success = 'อัปเดตสถานะกรณีศึกษาสำเร็จ';
        } catch (PDOException $e) {
            $error = 'ล้มเหลวในการแก้ไขสถานะ: ' . $e->getMessage();
        }
    }
}

// 3. Query academic pupils lists
$students_query_sql = $is_teacher ? "SELECT * FROM students WHERE classroom = ? ORDER BY number" : "SELECT * FROM students ORDER BY classroom, number";
$stmt_stu = $db->prepare($students_query_sql);
if ($is_teacher) {
    $stmt_stu->execute([$user_classroom]);
} else {
    $stmt_stu->execute();
}
$available_students = $stmt_stu->fetchAll();

// 4. Search and filters variables
$search = trim($_GET['search'] ?? '');
$active_class = $is_teacher ? $user_classroom : ($_GET['classroom'] ?? 'All');

$predicates = ["1=1"];
$params = [];

if ($active_class !== 'All') {
    $predicates[] = "s.classroom = ?";
    $params[] = $active_class;
}

if (!empty($search)) {
    $predicates[] = "(s.first_name LIKE ? OR s.last_name LIKE ? OR c.issue_category LIKE ?)";
    $lk = "%$search%";
    $params[] = $lk;
    $params[] = $lk;
    $params[] = $lk;
}

$predicates_str = implode(" AND ", $predicates);
$cases_sql = "SELECT c.*, s.first_name, s.last_name, s.classroom, s.number, s.title as student_title 
              FROM student_cases c 
              JOIN students s ON c.student_id = s.student_id 
              WHERE $predicates_str 
              ORDER BY c.created_at DESC";
$stmt_cases = $db->prepare($cases_sql);
$stmt_cases->execute($params);
$cases_records = $stmt_cases->fetchAll();

$all_classrooms = $db->query("SELECT DISTINCT classroom FROM students ORDER BY classroom")->fetchAll(PDO::FETCH_COLUMN);
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ระบบดูแลช่วยเหลือนักเรียนส่งต่อรายกรณี - STAR Care 360 (PHP Version)</title>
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
            <a href="students.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">👨‍🎓 ทะเบียนนักเรียน</a>
            <a href="homevisit.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">📍 เยี่ยมบ้าน นร.01</a>
            <a href="screening.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🔍 แบบคัดกรอง</a>
            <a href="sdq.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">📝 แบบประเมิน SDQ</a>
            <a href="eq.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🧠 แบบประเมิน EQ</a>
            <a href="cases.php" class="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl transition-all">🚨 ระบบดูแลรายกรณี</a>
        </div>
    </nav>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        <!-- Alerts -->
        <?php if (!empty($success)): ?>
            <div class="bg-emerald-50 text-emerald-800 border-2 border-emerald-100 p-4 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm">
                <span>✅</span>
                <span><?php echo htmlspecialchars($success); ?></span>
            </div>
        <?php endif; ?>

        <!-- Form trigger header area -->
        <div class="bg-white p-6 rounded-3xl border border-slate-150 shadow-sm space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 class="text-base font-bold text-slate-800">ข่ายการส่งต่อความคุ้มครองรายกรณีและฟื้นฟูเสรีภาพเยาวชน</h2>
                    <p class="text-xs text-slate-400">บริหารคอร์สการรักษาเยียวยา ป้องกันการทอดทิ้ง ปัญหาด้านครอบครัวและเศรษฐกิจเร่งด่วน</p>
                </div>
                <button
                    onclick="document.getElementById('addCaseModal').classList.remove('hidden')"
                    class="bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs py-3 px-5 rounded-2xl shadow-md cursor-pointer self-start sm:self-auto"
                >
                    <span>🚨</span> เปิดเคสคัดกรองกรณีฉุกเฉิน
                </button>
            </div>
        </div>

        <!-- Cases Listings Directory -->
        <div class="bg-white rounded-3xl border border-slate-150 shadow-sm p-6 space-y-4">
            <h3 class="text-sm font-bold text-slate-800">🚨 รายงานกรณีคุ้มครองความปลอดภัยเด็กปัจจุบัน (<?php echo count($cases_records); ?> เคส)</h3>
            
            <div class="space-y-4">
                <?php if (count($cases_records) === 0): ?>
                    <p class="text-xs text-slate-400 text-center py-12">ไม่มีกรณีเปราะบางติดพฤติกรรมในตารางสรุปรายงานขณะนี้</p>
                <?php else: ?>
                    <?php foreach ($cases_records as $c): ?>
                        <div class="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 text-xs flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div class="space-y-2">
                                <div class="flex items-center gap-2">
                                    <span class="px-2 py-0.5 text-[10px] bg-red-100 text-red-700 rounded font-black"><?php echo htmlspecialchars($c['severity_level']); ?></span>
                                    <span class="px-2 py-0.5 text-[10px] bg-indigo-150 text-indigo-700 rounded font-black">ประเด็น: <?php echo htmlspecialchars($c['issue_category']); ?></span>
                                    <span class="text-[11px] text-slate-405 font-mono">ส่งต่อ: <?php echo htmlspecialchars($c['referral_type']); ?></span>
                                </div>
                                
                                <h4 class="font-bold text-sm text-slate-800">
                                    <?php echo htmlspecialchars($c['student_title'].$c['first_name'].' '.$c['last_name']); ?>
                                    <span class="text-xs text-slate-400 font-mono">(ห้อง <?php echo htmlspecialchars($c['classroom']); ?> • เลขที่ <?php echo $c['number']; ?>)</span>
                                </h4>

                                <p class="text-slate-655 max-w-3xl leading-relaxed"><strong>คำอธิบายเหตุการณ์:</strong> <?php echo htmlspecialchars($c['description']); ?></p>
                                <p class="text-indigo-700"><strong>แผนเผชิญเหตุฟื้นฟู:</strong> <?php echo htmlspecialchars($c['support_strategy']); ?></p>
                                <p class="text-[10px] text-slate-400">อัปเดตสถานะล่าสุด: <?php echo htmlspecialchars($c['updated_at']); ?></p>
                            </div>

                            <div class="flex flex-row md:flex-col items-start gap-2 self-start">
                                <span class="px-3 py-1 font-bold text-[11px] rounded-full <?php
                                    if ($c['status'] === 'เปิดเคส') echo 'bg-indigo-50 text-indigo-700';
                                    elseif ($c['status'] === 'ปิดเคส') echo 'bg-emerald-50 text-emerald-700 border border-emerald-100';
                                    else echo 'bg-amber-50 text-amber-700';
                                ?>">
                                    🟣 <?php echo htmlspecialchars($c['status']); ?>
                                </span>

                                <div class="flex flex-wrap gap-1 mt-2">
                                    <?php if ($c['status'] !== 'ดำเนินการช่วยเหลือ'): ?>
                                        <a href="cases.php?case_id=<?php echo $c['id']; ?>&update_status=ดำเนินการช่วยเหลือ" class="bg-indigo-50 hover:bg-indigo-100/70 border border-indigo-200 text-indigo-700 py-1 px-2.5 rounded text-[10px]">เร่งช่วยเหลือ</a>
                                    <?php endif; ?>
                                    <?php if ($c['status'] !== 'ติดตามผล'): ?>
                                        <a href="cases.php?case_id=<?php echo $c['id']; ?>&update_status=ติดตามผล" class="bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 py-1 px-2.5 rounded text-[10px]">ติดตาม</a>
                                    <?php endif; ?>
                                    <?php if ($c['status'] !== 'ปิดเคส'): ?>
                                        <a href="cases.php?case_id=<?php echo $c['id']; ?>&update_status=ปิดเคส" class="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 py-1 px-2.5 rounded text-[10px] font-bold">🎯 ปิดเคสปกติ</a>
                                    <?php endif; ?>
                                </div>
                            </div>
                        </div>
                    <?php endforeach; ?>
                <?php endif; ?>
            </div>
        </div>

    </main>

    <!-- Popup form addition for case tracking -->
    <div id="addCaseModal" class="hidden fixed inset-y-0 inset-x-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl w-full max-w-xl border border-slate-100 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div class="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 class="font-bold text-base text-slate-800">✍️ เปิดระบบดูแลช่วยเหลือส่งต่อรายกรณีศึกษา</h3>
                <button onclick="document.getElementById('addCaseModal').classList.add('hidden')" class="text-slate-400 hover:text-slate-600 font-extrabold text-lg cursor-pointer">✕</button>
            </div>

            <form method="POST" action="cases.php" class="space-y-4 text-xs font-bold text-slate-705">
                <input type="hidden" name="action" value="add_case">

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">เลือกนักเรียนที่เปิดเคส*</label>
                        <select name="student_id" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <?php foreach ($available_students as $st): ?>
                                <option value="<?php echo htmlspecialchars($st['student_id']); ?>">
                                    [<?php echo htmlspecialchars($st['classroom']); ?>] <?php echo htmlspecialchars($st['title'].$st['first_name'].' '.$st['last_name']); ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>

                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">ประเภทประเด็นปัญหาหลัก*</label>
                        <select name="issue_category" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <option value="การเรียน">ความสามารถด้านการเรียนรู้บกพร่อง</option>
                            <option value="พฤติกรรม">ความประพฤติ/เล่นเกม/ติดเกมออนไลน์</option>
                            <option value="เศรษฐกิจ">ความยากจนขั้นวิกฤต/เครื่องนุ่งห่ม</option>
                            <option value="สุขภาพ">โรคประจำตัวร้ายแรง/ความสามารถสมรรถนะ</option>
                            <option value="ครอบครัว">ผู้ปกครองละทิ้ง/ทารุณกรรมในบ้าน</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">ความรุนแรงระดับคัดแยก*</label>
                        <select name="severity_level" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <option value="เฝ้าระวัง">เฝ้าระวังทั่วไป (ระดับสีเขียว)</option>
                            <option value="กลุ่มเสี่ยง">กลุ่มเสี่ยงสูง (ระดับสีเหลือง)</option>
                            <option value="ต้องการความช่วยเหลือเร่งด่วน">ต้องการความช่วยเหลือเร่งด่วน (ระดับสีแดง)</option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">ส่งต่อประเภทคุ้มครอง</label>
                        <select name="referral_type" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <option value="ไม่มี">ไม่มี (ดำเนินกลุ่มช่วยภายในพฤติกรรม)</option>
                            <option value="ส่งต่อภายใน">ส่งต่อครูแนะแนว/งานปกครองภายใน</option>
                            <option value="ส่งต่อภายนอก">ส่งต่อโรงพยาบาล/นักกฎหมายภายนอก</option>
                        </select>
                    </div>
                </div>

                <div class="space-y-3">
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">รายละเอียดพฤติการณ์/ประเด็นความเปราะบางของนักเรียนอย่างละเอียด*</label>
                        <textarea name="description" required placeholder="ป้อนสาเหตุความกังวลหรือปัญหาเร่งด่วนที่จำเป็น..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none h-20"></textarea>
                    </div>

                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">ยุทธศาสตร์/ทิศทางแก้ไขเยียวยาวางแผนโดยครูประจำชั้น</label>
                        <textarea name="support_strategy" placeholder="เช่น การตรวจเยี่ยมบ้านรายสัปดาห์, สนับสนุนทุนสังคมสงเคราะห์..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none h-16"></textarea>
                    </div>
                </div>

                <div class="pt-4 border-t border-slate-100 flex justify-end gap-2 text-xs">
                    <button type="button" onclick="document.getElementById('addCaseModal').classList.add('hidden')" class="bg-slate-100 text-slate-600 px-5 py-3 rounded-2xl cursor-pointer">ยกเลิก</button>
                    <button type="submit" class="bg-indigo-650 text-white px-5 py-3 rounded-2xl cursor-pointer">บันทึกส่งรายงานเปิดเคส</button>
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
