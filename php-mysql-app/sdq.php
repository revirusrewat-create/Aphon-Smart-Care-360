<?php
require_once 'config.php';
check_login();

$user = get_current_user_info();
$is_teacher = ($user['role'] === 'teacher');
$user_classroom = $user['classroom'];

$success = '';
$error = '';

// 1. Handle adding SDQ record
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'add_sdq') {
    $student_id = $_POST['student_id'] ?? '';
    $date = $_POST['date'] ?? date('Y-m-d');
    $assessor_type = $_POST['assessor_type'] ?? 'ครู';
    $assessor_name = $user['name'];
    $academic_year = '2569';
    $term = '1';

    $emotional = intval($_POST['emotional_score'] ?? 0);
    $conduct = intval($_POST['conduct_score'] ?? 0);
    $hyperactive = intval($_POST['hyperactivity_score'] ?? 0);
    $peer = intval($_POST['peer_problems_score'] ?? 0);
    $prosocial = intval($_POST['prosocial_score'] ?? 0);

    // Calculate dynamic threshold interpretations based on standard Ministry requirements
    $int_emotional = $emotional >= 7 ? 'มีปัญหา' : ($emotional >= 5 ? 'เสี่ยง' : 'ปกติ');
    $int_conduct = $conduct >= 5 ? 'มีปัญหา' : ($conduct >= 4 ? 'เสี่ยง' : 'ปกติ');
    $int_hyperactivity = $hyperactive >= 7 ? 'มีปัญหา' : ($hyperactive >= 6 ? 'เสี่ยง' : 'ปกติ');
    $int_peer_problems = $peer >= 5 ? 'มีปัญหา' : ($peer >= 4 ? 'เสี่ยง' : 'ปกติ');
    
    // Prosocial scale is reversed (higher score is better)
    $int_prosocial = $prosocial <= 4 ? 'มีปัญหา' : ($prosocial <= 5 ? 'เสี่ยง' : 'ปกติ');

    // Total difficulties sum scale (Emotional + Conduct + Hyperactive + Peer)
    $total_difficulties = $emotional + $conduct + $hyperactive + $peer;
    $int_total_difficulties = $total_difficulties >= 17 ? 'มีปัญหา' : ($total_difficulties >= 14 ? 'เสี่ยง' : 'ปกติ');

    $notes = trim($_POST['notes'] ?? '');

    if (!empty($student_id)) {
        try {
            $ins = $db->prepare("INSERT INTO sdq_records (student_id, date, assessor_type, assessor_name, academic_year, term, emotional_score, conduct_score, hyperactivity_score, peer_problems_score, prosocial_score, int_emotional, int_conduct, int_hyperactivity, int_peer_problems, int_total_difficulties, int_prosocial, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $ins->execute([
                $student_id, $date, $assessor_type, $assessor_name, $academic_year, $term, $emotional, $conduct, $hyperactive, $peer, $prosocial, $int_emotional, $int_conduct, $int_hyperactivity, $int_peer_problems, $int_total_difficulties, $int_prosocial, $notes
            ]);
            $success = 'บันทึกแบบประเมินประเด็นกลุ่มวิเคราะห์จิตวิทยาเด็ก SDQ สำเร็จ';
        } catch (PDOException $e) {
            $error = 'ล้มเหลวในการบันทึกข้อมูล: ' . $e->getMessage();
        }
    }
}

// 2. Query students list
$students_query_sql = $is_teacher ? "SELECT * FROM students WHERE classroom = ? ORDER BY number" : "SELECT * FROM students ORDER BY classroom, number";
$stmt_stu = $db->prepare($students_query_sql);
if ($is_teacher) {
    $stmt_stu->execute([$user_classroom]);
} else {
    $stmt_stu->execute();
}
$available_students = $stmt_stu->fetchAll();

// 3. Search and filter variables
$search = trim($_GET['search'] ?? '');
$active_class = $is_teacher ? $user_classroom : ($_GET['classroom'] ?? 'All');

$predicates = ["1=1"];
$params = [];

if ($active_class !== 'All') {
    $predicates[] = "s.classroom = ?";
    $params[] = $active_class;
}

if (!empty($search)) {
    $predicates[] = "(s.first_name LIKE ? OR s.last_name LIKE ? OR sd.int_total_difficulties LIKE ?)";
    $lk = "%$search%";
    $params[] = $lk;
    $params[] = $lk;
    $params[] = $lk;
}

$predicates_str = implode(" AND ", $predicates);
$sdq_sql = "SELECT sd.*, s.first_name, s.last_name, s.classroom, s.number, s.title as student_title 
            FROM sdq_records sd 
            JOIN students s ON sd.student_id = s.student_id 
            WHERE $predicates_str 
            ORDER BY sd.date DESC";
$stmt_sdq = $db->prepare($sdq_sql);
$stmt_sdq->execute($params);
$sdq_records = $stmt_sdq->fetchAll();

$all_classrooms = $db->query("SELECT DISTINCT classroom FROM students ORDER BY classroom")->fetchAll(PDO::FETCH_COLUMN);
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>แบบประเมินพฤติกรรม SDQ - STAR Care 360 (PHP Version)</title>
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
            <a href="sdq.php" class="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl transition-all">📝 แบบประเมิน SDQ</a>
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

        <!-- Form trigger header -->
        <div class="bg-white p-6 rounded-3xl border border-slate-150 shadow-sm space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 class="text-base font-bold text-slate-800">เครื่องมือวิเคราะห์จิตพฤติกรรมเด็กและเยาวชน (SDQ 3 ด้านปัญหา 1 ด้านบวก)</h2>
                    <p class="text-xs text-slate-400">ประเมินปัจจัยอารมณ์ เกเร ซน/สมาธิสั้น ปัญหาสัมพันธภาพเพื่อน และพฤติกรรมสังคมเชิงบวก</p>
                </div>
                <button
                    onclick="document.getElementById('addSDQModal').classList.remove('hidden')"
                    class="bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs py-3 px-5 rounded-2xl shadow-md cursor-pointer self-start sm:self-auto"
                >
                    <span>➕</span> ทำแบบประเมิน SDQ ใหม่
                </button>
            </div>
        </div>

        <!-- Directory Table list -->
        <div class="bg-white rounded-3xl border border-slate-150 shadow-sm overflow-hidden p-6">
            <h3 class="text-sm font-bold text-slate-800 mb-4">📝 ทะเบียนผลลัพธ์ประเมิน SDQ สะสมล่าสุด</h3>
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-slate-100 text-sm">
                    <thead class="bg-slate-50 text-xs text-slate-500 font-bold text-left">
                        <tr>
                            <th class="px-5 py-3">ข้อมูลนักเรียน</th>
                            <th class="px-5 py-3">วันที่ประเมิน</th>
                            <th class="px-5 py-3">คะแนนรายด้านหลัก (คำนวณสเกลมาตรฐาน)</th>
                            <th class="px-5 py-3">ผลลัพธ์พฤติกรรมรวม</th>
                            <th class="px-5 py-3 text-right">ผู้บันทึกรายงาน</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 text-slate-700">
                        <?php if (count($sdq_records) === 0): ?>
                            <tr>
                                <td colspan="5" class="px-5 py-12 text-center text-slate-400">ยังไม่มีข้อมูลรายงานการทดสอบวัดผลพฤติกรรมพึ่งประสงค์ SDQ</td>
                            </tr>
                        <?php else: ?>
                            <?php foreach ($sdq_records as $sdq): ?>
                                <tr class="hover:bg-slate-50/50 transition-colors">
                                    <td class="px-5 py-4">
                                        <div class="font-bold text-slate-800"><?php echo htmlspecialchars($sdq['student_title'].$sdq['first_name'].' '.$sdq['last_name']); ?></div>
                                        <div class="text-[10px] text-slate-400 font-mono"><?php echo htmlspecialchars($sdq['classroom']); ?> • รหัส <?php echo htmlspecialchars($sdq['student_id']); ?></div>
                                    </td>
                                    <td class="px-5 py-4 font-mono text-xs"><?php echo htmlspecialchars($sdq['date']); ?></td>
                                    <td class="px-5 py-4 text-xs font-mono">
                                        <div class="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] font-bold">
                                            <span>อารมณ์: <span class="text-slate-500"><?php echo $sdq['emotional_score']; ?> (<?php echo $sdq['int_emotional']; ?>)</span></span>
                                            <span>ความประพฤติ: <span class="text-slate-500"><?php echo $sdq['conduct_score']; ?> (<?php echo $sdq['int_conduct']; ?>)</span></span>
                                            <span>อยู่ไม่นิ่ง/สมาธิสั้น: <span class="text-slate-500"><?php echo $sdq['hyperactivity_score']; ?> (<?php echo $sdq['int_hyperactivity']; ?>)</span></span>
                                            <span>สัมพันธ์เพื่อน: <span class="text-slate-500"><?php echo $sdq['peer_problems_score']; ?> (<?php echo $sdq['int_peer_problems']; ?>)</span></span>
                                            <span class="col-span-2 border-t border-slate-100 pt-0.5 mt-0.5 text-emerald-600">พฤติกรรมทางสังคมเชิงบวก: <?php echo $sdq['prosocial_score']; ?> (<?php echo $sdq['int_prosocial']; ?>)</span>
                                        </div>
                                    </td>
                                    <td class="px-5 py-4">
                                        <span class="px-2.5 py-0.5 text-xs font-bold rounded <?php
                                            if ($sdq['int_total_difficulties'] === 'ปกติ') echo 'bg-emerald-50 text-emerald-700';
                                            elseif ($sdq['int_total_difficulties'] === 'เสี่ยง') echo 'bg-amber-50 text-amber-700';
                                            else echo 'bg-rose-50 text-rose-700 border border-rose-100 font-extrabold';
                                        ?>">
                                            <?php echo htmlspecialchars($sdq['int_total_difficulties']); ?>
                                        </span>
                                    </td>
                                    <td class="px-5 py-4 text-right text-xs text-slate-400 font-bold"><?php echo htmlspecialchars($sdq['assessor_name']); ?> (<?php echo htmlspecialchars($sdq['assessor_type']); ?>)</td>
                                </tr>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
        </div>

    </main>

    <!-- Popup SDQ Addition Modal -->
    <div id="addSDQModal" class="hidden fixed inset-y-0 inset-x-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl w-full max-w-xl border border-slate-100 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div class="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 class="font-bold text-base text-slate-800">📝 ทำแบบบันทึกผลคะแนนประเมิน SDQ รายบุคคล</h3>
                <button onclick="document.getElementById('addSDQModal').classList.add('hidden')" class="text-slate-400 hover:text-slate-600 font-extrabold text-lg cursor-pointer">✕</button>
            </div>

            <form method="POST" action="sdq.php" class="space-y-4 text-xs font-bold text-slate-705">
                <input type="hidden" name="action" value="add_sdq">

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">เลือกนักเรียนที่ประเมิน*</label>
                        <select name="student_id" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <?php foreach ($available_students as $st): ?>
                                <option value="<?php echo htmlspecialchars($st['student_id']); ?>">
                                    [<?php echo htmlspecialchars($st['classroom']); ?>] <?php echo htmlspecialchars($st['title'].$st['first_name'].' '.$st['last_name']); ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>

                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">ประเภทผู้ให้ข้อมูล*</label>
                        <select name="assessor_type" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <option value="ครู">ครูประเมินผู้ใช้หลัก</option>
                            <option value="ผู้ปกครอง">ผู้ปกครองของนักเรียน</option>
                            <option value="นักเรียน">นักเรียนประเมินตนเอง</option>
                        </select>
                    </div>
                </div>

                <div class="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-150">
                    <p class="text-indigo-850 pb-1.5 border-b border-slate-200">📊 ผลรวมคะแนนแต่ละมิติพฤติกรรม (Emotional / Behavior Indexes):</p>
                    
                    <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        <div>
                            <label class="block text-[9px] text-slate-500 mb-1">ด้านอารมณ์ (0-10)</label>
                            <input type="number" min="0" max="10" name="emotional_score" value="3" required class="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none text-center font-mono">
                        </div>
                        <div>
                            <label class="block text-[9px] text-slate-500 mb-1">ด้านเกเรเกตุ๊ด (0-10)</label>
                            <input type="number" min="0" max="10" name="conduct_score" value="2" required class="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none text-center font-mono">
                        </div>
                        <div>
                            <label class="block text-[9px] text-slate-500 mb-1">ซน/สมาธิสั้น (0-10)</label>
                            <input type="number" min="0" max="10" name="hyperactivity_score" value="4" required class="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none text-center font-mono">
                        </div>
                        <div>
                            <label class="block text-[9px] text-slate-500 mb-1">สัมพันธภาพเพื่อน (0-10)</label>
                            <input type="number" min="0" max="10" name="peer_problems_score" value="2" required class="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none text-center font-mono">
                        </div>
                        <div>
                            <label class="block text-[9px] text-slate-500 mb-1">ช่วยเหลือตนอื่น (0-10)</label>
                            <input type="number" min="0" max="10" name="prosocial_score" value="8" required class="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none text-center font-mono">
                        </div>
                    </div>
                </div>

                <div>
                    <label class="block text-[10px] text-slate-400 mb-1.5">บันทึกข้อสังเกตเพิ่มเติมความคุ้มครองความกังวล</label>
                    <textarea name="notes" placeholder="ป้อนรายละเอียดสภาพแวดล้อมปัญหาสังคม..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none h-20"></textarea>
                </div>

                <div class="pt-4 border-t border-slate-100 flex justify-end gap-2 text-xs">
                    <button type="button" onclick="document.getElementById('addSDQModal').classList.add('hidden')" class="bg-slate-100 text-slate-600 px-5 py-3 rounded-2xl cursor-pointer">ยกเลิก</button>
                    <button type="submit" class="bg-indigo-650 text-white px-5 py-3 rounded-2xl cursor-pointer">บันทึกผลงานประเมิน SDQ</button>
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
