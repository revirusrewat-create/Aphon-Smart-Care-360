<?php
require_once 'config.php';
check_login();

$user = get_current_user_info();
$is_teacher = ($user['role'] === 'teacher');
$user_classroom = $user['classroom'];

$success = '';
$error = '';

// 1. Handle adding student scoring
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'add_screening') {
    $student_id = $_POST['student_id'] ?? '';
    $date = $_POST['date'] ?? date('Y-m-d');
    $assessor = $user['name'];
    $learning = intval($_POST['learning_score'] ?? 0);
    $health = intval($_POST['health_score'] ?? 0);
    $financial = intval($_POST['financial_score'] ?? 0);
    $safety = intval($_POST['safety_score'] ?? 0);
    $behavior = intval($_POST['behavior_score'] ?? 0);
    $special_talent = trim($_POST['special_talent'] ?? '');
    $notes = trim($_POST['notes'] ?? '');

    // Determine screening group dynamically
    // If any scores reflect critical risk (e.g. key sub-scores < 5 indicates on-risk)
    $low_scores_count = 0;
    if ($learning < 5) $low_scores_count++;
    if ($health < 5) $low_scores_count++;
    if ($financial < 3) $low_scores_count++; // extreme low income context
    if ($safety < 5) $low_scores_count++;
    if ($behavior < 5) $low_scores_count++;

    $screening_group = 'ปกติ';
    if ($low_scores_count >= 3) {
        $screening_group = 'มีปัญหา';
    } elseif ($low_scores_count >= 1) {
        $screening_group = 'เสี่ยง';
    }

    if (!empty($special_talent)) {
        $screening_group = 'พิเศษ';
    }

    if (!empty($student_id)) {
        try {
            $ins = $db->prepare("INSERT INTO screenings (student_id, date, assessor, learning_score, health_score, financial_score, safety_score, behavior_score, special_talent, screening_group, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $ins->execute([
                $student_id, $date, $assessor, $learning, $health, $financial, $safety, $behavior, $special_talent, $screening_group, $notes
            ]);
            $success = 'บันทึกคะแนนการคัดกรอง 5 ด้านสำเร็จแล้ว';
        } catch (PDOException $e) {
            $error = 'ไม่สามารถบันทึกได้: ' . $e->getMessage();
        }
    }
}

// 2. Query students list for select dropdown
$students_query_sql = $is_teacher ? "SELECT * FROM students WHERE classroom = ? ORDER BY number" : "SELECT * FROM students ORDER BY classroom, number";
$stmt_stu = $db->prepare($students_query_sql);
if ($is_teacher) {
    $stmt_stu->execute([$user_classroom]);
} else {
    $stmt_stu->execute();
}
$available_students = $stmt_stu->fetchAll();

// 3. Search and classroom visits filters
$search = trim($_GET['search'] ?? '');
$active_class = $is_teacher ? $user_classroom : ($_GET['classroom'] ?? 'All');

$predicates = ["1=1"];
$params = [];

if ($active_class !== 'All') {
    $predicates[] = "s.classroom = ?";
    $params[] = $active_class;
}

if (!empty($search)) {
    $predicates[] = "(s.first_name LIKE ? OR s.last_name LIKE ? OR sc.screening_group LIKE ?)";
    $lk = "%$search%";
    $params[] = $lk;
    $params[] = $lk;
    $params[] = $lk;
}

$predicates_str = implode(" AND ", $predicates);
$visit_sql = "SELECT sc.*, s.first_name, s.last_name, s.classroom, s.number, s.title as student_title 
              FROM screenings sc 
              JOIN students s ON sc.student_id = s.student_id 
              WHERE $predicates_str 
              ORDER BY sc.date DESC";
$stmt_vis = $db->prepare($visit_sql);
$stmt_vis->execute($params);
$screenings = $stmt_vis->fetchAll();

$all_classrooms = $db->query("SELECT DISTINCT classroom FROM students ORDER BY classroom")->fetchAll(PDO::FETCH_COLUMN);
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>บันทึกประเมินคัดกรอง 5 ด้าน - STAR Care 360 (PHP Version)</title>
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
            <a href="screening.php" class="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl transition-all">🔍 แบบคัดกรอง</a>
            <a href="sdq.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">📝 แบบประเมิน SDQ</a>
            <a href="eq.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🧠 แบบประเมิน EQ</a>
            <a href="cases.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🚨 ระบบดูแลรายกรณี</a>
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

        <!-- Form activation block header -->
        <div class="bg-white p-6 rounded-3xl border border-slate-150 shadow-sm space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 class="text-base font-bold text-slate-800">เครื่องมือคัดกรองนักเรียนครอบคลุม 5 ด้านสังคมและพฤติกรรม</h2>
                    <p class="text-xs text-slate-400">ประเมินและคัดแยกกลุ่มเพื่อมอบทุนการศึกษา ส่งเสริม หรือฟื้นฟูตามกรณี</p>
                </div>
                <button
                    onclick="document.getElementById('addScreeningModal').classList.remove('hidden')"
                    class="bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs py-3 px-5 rounded-2xl shadow-md cursor-pointer self-start sm:self-auto"
                >
                    <span>➕</span> แบบคัดกรองนักเรียนใหม่
                </button>
            </div>
        </div>

        <!-- Directory records table -->
        <div class="bg-white rounded-3xl border border-slate-150 shadow-sm overflow-hidden p-6">
            <h3 class="text-sm font-bold text-slate-800 mb-4">📓 ทะเบียนผลลัพธ์ประเมิน 5 ด้านสังคมล่าสุด</h3>
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-slate-100 text-sm">
                    <thead class="bg-slate-50 text-xs text-slate-500 font-bold text-left">
                        <tr>
                            <th class="px-5 py-3">ข้อมูลนักเรียน</th>
                            <th class="px-5 py-3">วันที่สแกน</th>
                            <th class="px-5 py-3">รายละเอียด 5 ด้านหลัก (เฉลี่ย 10 คะแนน)</th>
                            <th class="px-5 py-3">การจัดกลุ่มคัดคัดกรอง</th>
                            <th class="px-5 py-3 text-right">ผู้ประเมิน</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 text-slate-700">
                        <?php if (count($screenings) === 0): ?>
                            <tr>
                                <td colspan="5" class="px-5 py-12 text-center text-slate-400">ไม่มีข้อมูลบันทึกประวัติการคัดกรองในรอบประเมินนี้</td>
                            </tr>
                        <?php else: ?>
                            <?php foreach ($screenings as $sc): ?>
                                <tr class="hover:bg-slate-50/50 transition-colors">
                                    <td class="px-5 py-4">
                                        <div class="font-bold text-slate-800"><?php echo htmlspecialchars($sc['student_title'].$sc['first_name'].' '.$sc['last_name']); ?></div>
                                        <div class="text-[10px] text-slate-400 font-mono"><?php echo htmlspecialchars($sc['classroom']); ?> • รหัส <?php echo htmlspecialchars($sc['student_id']); ?></div>
                                    </td>
                                    <td class="px-5 py-4 font-mono text-xs"><?php echo htmlspecialchars($sc['date']); ?></td>
                                    <td class="px-5 py-4 text-xs font-mono">
                                        <div class="flex flex-wrap gap-2 text-[10px] font-bold">
                                            <span class="bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">เรียน: <?php echo $sc['learning_score']; ?>/10</span>
                                            <span class="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded">กาย: <?php echo $sc['health_score']; ?>/10</span>
                                            <span class="bg-cyan-50 text-cyan-700 px-1.5 py-0.5 rounded">เงิน: <?php echo $sc['financial_score']; ?>/10</span>
                                            <span class="bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded">ปลอดภัย: <?php echo $sc['safety_score']; ?>/10</span>
                                            <span class="bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded">เกม: <?php echo $sc['behavior_score']; ?>/10</span>
                                        </div>
                                    </td>
                                    <td class="px-5 py-4">
                                        <span class="px-2.5 py-0.5 text-xs font-bold rounded <?php
                                            if ($sc['screening_group'] === 'ปกติ') echo 'bg-emerald-50 text-emerald-700';
                                            elseif ($sc['screening_group'] === 'เสี่ยง') echo 'bg-amber-50 text-amber-700';
                                            elseif ($sc['screening_group'] === 'มีปัญหา') echo 'bg-rose-50 text-rose-700 border border-rose-100 font-extrabold';
                                            else echo 'bg-indigo-100 text-indigo-700';
                                        ?>">
                                            <?php echo htmlspecialchars($sc['screening_group']); ?>
                                        </span>
                                    </td>
                                    <td class="px-5 py-4 text-right text-xs text-slate-400 font-bold"><?php echo htmlspecialchars($sc['assessor']); ?></td>
                                </tr>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
        </div>

    </main>

    <!-- Popup Modal Form to Entry screening score -->
    <div id="addScreeningModal" class="hidden fixed inset-y-0 inset-x-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl w-full max-w-xl border border-slate-100 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div class="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 class="font-bold text-base text-slate-800">📝 กรอกบันทึกคะแนนการประเมิน 5 ด้านหลัก</h3>
                <button onclick="document.getElementById('addScreeningModal').classList.add('hidden')" class="text-slate-400 hover:text-slate-600 font-extrabold text-lg cursor-pointer">✕</button>
            </div>

            <form method="POST" action="screening.php" class="space-y-4 text-xs font-bold text-slate-705">
                <input type="hidden" name="action" value="add_screening">

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">เลือกนักเรียนเป้าหมาย*</label>
                        <select name="student_id" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <?php foreach ($available_students as $st): ?>
                                <option value="<?php echo htmlspecialchars($st['student_id']); ?>">
                                    [<?php echo htmlspecialchars($st['classroom']); ?>] <?php echo htmlspecialchars($st['title'].$st['first_name'].' '.$st['last_name']); ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>

                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">วันที่ประเมินคัดกรอง*</label>
                        <input type="date" name="date" required value="<?php echo date('Y-m-d'); ?>" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                </div>

                <!-- Scores parameters -->
                <div class="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-150">
                    <p class="text-indigo-800 pb-1.5 border-b border-slate-200">📊 ระดับคะแนนแต่ละด้าน (คำนวณสเกลเต็ม 10 คะแนน):</p>
                    
                    <div class="grid grid-cols-5 gap-3">
                        <div>
                            <label class="block text-[9px] text-slate-500 mb-1">การเรียน</label>
                            <input type="number" min="0" max="10" name="learning_score" value="8" required class="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none font-mono text-center">
                        </div>
                        <div>
                            <label class="block text-[9px] text-slate-500 mb-1">สุขภาพกาย</label>
                            <input type="number" min="0" max="10" name="health_score" value="9" required class="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none font-mono text-center">
                        </div>
                        <div>
                            <label class="block text-[9px] text-slate-500 mb-1">เศรษฐกิจ</label>
                            <input type="number" min="0" max="10" name="financial_score" value="7" required class="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none font-mono text-center">
                        </div>
                        <div>
                            <label class="block text-[9px] text-slate-500 mb-1">ความมั่นคง</label>
                            <input type="number" min="0" max="10" name="safety_score" value="8" required class="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none font-mono text-center">
                        </div>
                        <div>
                            <label class="block text-[9px] text-slate-500 mb-1">พฤติกรรม</label>
                            <input type="number" min="0" max="10" name="behavior_score" value="8" required class="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none font-mono text-center">
                        </div>
                    </div>
                </div>

                <div class="space-y-3">
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">ความสามารถพิเศษ / ทักษะเด่นของนักเรียน (ระบุเพื่อจัดกลุ่มพิเศษ)</label>
                        <input type="text" name="special_talent" placeholder="เช่น เล่นกีตาร์คลาสสิค, วิ่งมาราธอนเยาวชน" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>

                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">หมายเหตุสรุปของครูประจำชั้น</label>
                        <textarea name="notes" placeholder="ป้อนความคิดเห็นเพิ่มเติมพฤติกรรม..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none h-20 font-sans"></textarea>
                    </div>
                </div>

                <div class="pt-4 border-t border-slate-100 flex justify-end gap-2 text-xs">
                    <button type="button" onclick="document.getElementById('addScreeningModal').classList.add('hidden')" class="bg-slate-100 text-slate-600 px-5 py-3 rounded-2xl cursor-pointer">ยกเลิก</button>
                    <button type="submit" class="bg-indigo-650 text-white px-5 py-3 rounded-2xl cursor-pointer">ลงบันทึก 5 ด้านทันที</button>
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
