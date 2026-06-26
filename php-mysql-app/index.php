<?php
require_once 'config.php';
check_login();

$user = get_current_user_info();
$is_teacher = ($user['role'] === 'teacher');
$user_classroom = $user['classroom'];

// Get unique classrooms for filter
$classrooms_sql = "SELECT DISTINCT classroom FROM students ORDER BY classroom";
$classrooms_stmt = $db->query($classrooms_sql);
$all_classrooms = $classrooms_stmt->fetchAll(PDO::FETCH_COLUMN);

// Handle active classroom filter
$active_class = isset($_GET['classroom']) ? $_GET['classroom'] : 'All';
if ($is_teacher) {
    $active_class = $user_classroom;
}

// Build query predicates
$where_clause = "1=1";
$params = [];
if ($active_class !== 'All') {
    $where_clause .= " AND classroom = ?";
    $params[] = $active_class;
}

// 1. Fetch Students count
$sql_students = "SELECT COUNT(*) FROM students WHERE $where_clause";
$stmt = $db->prepare($sql_students);
$stmt->execute($params);
$total_students = $stmt->fetchColumn();

// 2. Fetch Home Visit counts
$sql_home_visits_total = "SELECT COUNT(*) FROM home_visits hv JOIN students s ON hv.student_id = s.student_id WHERE $where_clause";
$stmt_hv = $db->prepare($sql_home_visits_total);
$stmt_hv->execute($params);
$total_home_visits = $stmt_hv->fetchColumn();

// Need Urgent help counter (ต้องการความช่วยเหลือเร่งด่วน)
$sql_urgent = "SELECT COUNT(*) FROM home_visits hv JOIN students s ON hv.student_id = s.student_id WHERE $where_clause AND hv.visit_result_group = 'ต้องการความช่วยเหลือเร่งด่วน'";
$stmt_urg = $db->prepare($sql_urgent);
$stmt_urg->execute($params);
$urgent_visits = $stmt_urg->fetchColumn();

// Risk Group (กลุ่มเสี่ยง)
$sql_risk = "SELECT COUNT(*) FROM home_visits hv JOIN students s ON hv.student_id = s.student_id WHERE $where_clause AND hv.visit_result_group = 'กลุ่มเสี่ยง'";
$stmt_rsk = $db->prepare($sql_risk);
$stmt_rsk->execute($params);
$risk_visits = $stmt_rsk->fetchColumn();

// 3. Screening Metrics average (Learning, Health, Finance, Safety, behavior)
$sql_screening_avg = "SELECT AVG(learning_score) as l_avg, AVG(health_score) as h_avg, AVG(financial_score) as f_avg, AVG(safety_score) as s_avg, AVG(behavior_score) as b_avg FROM screenings sc JOIN students s ON sc.student_id = s.student_id WHERE $where_clause";
$stmt_sc = $db->prepare($sql_screening_avg);
$stmt_sc->execute($params);
$sc_avgs = $stmt_sc->fetch();

$learning_avg = round($sc_avgs['l_avg'] ?? 0, 1);
$health_avg = round($sc_avgs['h_avg'] ?? 0, 1);
$financial_avg = round($sc_avgs['f_avg'] ?? 0, 1);
$safety_avg = round($sc_avgs['s_avg'] ?? 0, 1);
$behavior_avg = round($sc_avgs['b_avg'] ?? 0, 1);

// Active Cases
$sql_active_cases = "SELECT COUNT(*) FROM student_cases c JOIN students s ON c.student_id = s.student_id WHERE $where_clause AND c.status != 'ปิดเคส'";
$stmt_cases = $db->prepare($sql_active_cases);
$stmt_cases->execute($params);
$active_cases = $stmt_cases->fetchColumn();
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>STAR Care 360 - แดชบอร์ดระบบช่วยเหลือนักเรียน (PHP Version)</title>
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
            <a href="index.php" class="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl transition-all">🏠 หน้าหลัก / ภาพรวม</a>
            <a href="students.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">👨‍🎓 ทะเบียนนักเรียน</a>
            <a href="homevisit.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">📍 เยี่ยมบ้าน นร.01</a>
            <a href="screening.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🔍 แบบคัดกรอง</a>
            <a href="sdq.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">📝 แบบประเมิน SDQ</a>
            <a href="eq.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🧠 แบบประเมิน EQ</a>
            <a href="cases.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🚨 ระบบดูแลรายกรณี</a>
        </div>
    </nav>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        <!-- Role Indicator banners -->
        <?php if ($is_teacher): ?>
            <div class="bg-indigo-50 border border-indigo-100 p-4 rounded-3xl flex items-center gap-3.5 shadow-sm text-xs">
                <span class="text-2xl">🛡️</span>
                <div>
                    <span class="font-extrabold uppercase bg-indigo-200/70 text-indigo-800 px-2 py-0.5 rounded mr-2">Teacher Active</span>
                    ยินดีต้อนรับเข้าสู่อินเตอร์เฟส ครูประจำชั้นห้อง <strong class="text-indigo-700 underline"><?php echo htmlspecialchars($user_classroom); ?></strong> คุณจะเห็นเฉพาะนักเรียนในความรับผิดชอบของตนเองเพื่อความเป็นส่วนตัวของข้อมูลตามข้อตกลงสถานศึกษา
                </div>
            </div>
        <?php else: ?>
            <!-- Admin Global selector for classroom -->
            <div class="bg-white p-5 rounded-3xl border border-slate-150 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h3 class="text-sm font-bold text-slate-800">กรองข้อมูลในระบบ (Global Filter)</h3>
                    <p class="text-xs text-slate-400">เลือกห้องเรียนที่ต้องการตรวจสอบเพื่อซิงก์สถิติครอบคลุม นร.01 / SDQ / EQ รายชั้น</p>
                </div>
                <form method="GET" action="index.php" class="flex gap-2">
                    <select
                        name="classroom"
                        onchange="this.form.submit()"
                        class="bg-slate-50 border border-slate-200 text-xs font-bold rounded-2xl px-4 py-3 text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-550"
                    >
                        <option value="All" <?php echo $active_class === 'All' ? 'selected' : ''; ?>>--- ข้อมูลทุกห้องเรียน ---</option>
                        <?php foreach ($all_classrooms as $cls): ?>
                            <option value="<?php echo htmlspecialchars($cls); ?>" <?php echo $active_class === $cls ? 'selected' : ''; ?>>
                                ห้อง <?php echo htmlspecialchars($cls); ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                </form>
            </div>
        <?php endif; ?>

        <!-- Statistics Widget Blocks -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <!-- Total Students -->
            <div class="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div class="bg-indigo-50 text-indigo-600 p-3.5 rounded-2xl font-mono text-xl font-extrabold">
                    <?php echo $total_students; ?>
                </div>
                <div>
                    <p class="text-xs text-slate-400 font-bold uppercase">จำนวนนักเรียนทั้งหมด</p>
                    <p class="text-sm font-bold text-slate-800">รายชื่อในชั้นเรียน</p>
                </div>
            </div>

            <!-- Home visit completed -->
            <div class="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div class="bg-emerald-50 text-emerald-600 p-3.5 rounded-2xl font-mono text-xl font-extrabold">
                    <?php echo $total_home_visits; ?>
                </div>
                <div>
                    <p class="text-xs text-slate-400 font-bold uppercase">เยี่ยมบ้าน นร.01 แล้ว</p>
                    <p class="text-sm font-bold text-slate-800">บันทึกส่งสถานศึกษา</p>
                </div>
            </div>

            <!-- Urgent help -->
            <div class="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div class="bg-rose-50 text-rose-600 p-3.5 rounded-2xl font-mono text-xl font-extrabold">
                    <?php echo $urgent_visits; ?>
                </div>
                <div>
                    <p class="text-xs text-rose-500 font-bold uppercase">ต้องการช่วยเหลือเร่งด่วน</p>
                    <p class="text-sm font-bold text-slate-800">กลุ่มช่วยเหลือเร่งด่วน นร.01</p>
                </div>
            </div>

            <!-- On-risk tracker -->
            <div class="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div class="bg-amber-50 text-amber-600 p-3.5 rounded-2xl font-mono text-xl font-extrabold">
                    <?php echo $active_cases; ?>
                </div>
                <div>
                    <p class="text-xs text-amber-500 font-bold uppercase">เคสที่อยู่ระหว่างเฝ้าระวัง/ติดตาม</p>
                    <p class="text-sm font-bold text-slate-800">เปิดระบบช่วยเหลือรายกรณี</p>
                </div>
            </div>
        </div>

        <!-- Screening Score Averages (Bento grid style representation) -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <!-- Core screening scores averages -->
            <div class="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-5 lg:col-span-2">
                <h3 class="font-bold text-base text-slate-800 flex items-center gap-2">
                    <span>🔍</span> ผลคะแนนประเมินคัดกรองเฉลี่ยรายด้าน (Screening Performance)
                </h3>
                <div class="space-y-4">
                    <!-- Learning Score component -->
                    <div>
                        <div class="flex justify-between items-center text-xs mb-1">
                            <span class="font-bold text-slate-600">ด้านการเรียนรู้ด้านวิชาการ (Learning Scale)</span>
                            <span class="font-mono font-bold text-indigo-650"><?php echo $learning_avg; ?> / 10</span>
                        </div>
                        <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div class="bg-indigo-500 h-full rounded-full" style="width: <?php echo $learning_avg * 10; ?>%"></div>
                        </div>
                    </div>

                    <!-- Health Score component -->
                    <div>
                        <div class="flex justify-between items-center text-xs mb-1">
                            <span class="font-bold text-slate-600">สุขภาพกาย พลานามัย และการใช้ยา (Health Index)</span>
                            <span class="font-mono font-bold text-emerald-650"><?php echo $health_avg; ?> / 10</span>
                        </div>
                        <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div class="bg-emerald-500 h-full rounded-full" style="width: <?php echo $health_avg * 10; ?>%"></div>
                        </div>
                    </div>

                    <!-- Financial Score component -->
                    <div>
                        <div class="flex justify-between items-center text-xs mb-1">
                            <span class="font-bold text-slate-600">สถานะทางเศรษฐกิจ ทุนการศึกษา (Financial Resource)</span>
                            <span class="font-mono font-bold text-cyan-550"><?php echo $financial_avg; ?> / 10</span>
                        </div>
                        <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div class="bg-cyan-500 h-full rounded-full" style="width: <?php echo $financial_avg * 10; ?>%"></div>
                        </div>
                    </div>

                    <!-- Safety Score component -->
                    <div>
                        <div class="flex justify-between items-center text-xs mb-1">
                            <span class="font-bold text-slate-600">ความปลอดภัยในสภาพสังคม/ที่อยู่อาศัย (Social Safety)</span>
                            <span class="font-mono font-bold text-rose-550"><?php echo $safety_avg; ?> / 10</span>
                        </div>
                        <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div class="bg-rose-500 h-full rounded-full" style="width: <?php echo $safety_avg * 10; ?>%"></div>
                        </div>
                    </div>

                    <!-- Behavior Score component -->
                    <div>
                        <div class="flex justify-between items-center text-xs mb-1">
                            <span class="font-bold text-slate-600">พฤติกรรมการเล่นเกม สารเสพติด และการแสดงออก (Conduct Rule)</span>
                            <span class="font-mono font-bold text-amber-550"><?php echo $behavior_avg; ?> / 10</span>
                        </div>
                        <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div class="bg-amber-500 h-full rounded-full" style="width: <?php echo $behavior_avg * 10; ?>%"></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Quick Database Tools / Installation details -->
            <div class="bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-xl p-6 flex flex-col justify-between space-y-4">
                <div>
                    <div class="bg-indigo-500/10 text-indigo-400 p-2 py-1.5 rounded-lg border border-indigo-500/20 text-[10px] font-mono font-bold inline-block">
                        DATABASE READY
                    </div>
                    <h3 class="font-bold text-base mt-3">ระบบฐานข้อมูล PHP/MySQL</h3>
                    <p class="text-xs text-slate-400 mt-1 lines-clamp-3">
                        ออกแบบมาเพื่อให้ซิงก์ทำงานร่วมกันอย่างสมบูรณ์ รองรับความสามารถในการโฮสต์ ข่ายย้ายข้อมูลขึ้นเซิร์ฟเวอร์ใดๆ ที่รองรับ PHP PDO ของแท้ตามแนวทางกระทรวงศึกษาธิการ
                    </p>
                </div>

                <div class="space-y-2">
                    <div class="p-3 bg-slate-950 rounded-2xl text-[11px] font-mono border border-slate-850">
                        <p class="font-bold text-indigo-300">📊 ตารางสแกนความสมบูรณ์:</p>
                        <ul class="space-y-1 mt-2 text-slate-400">
                            <li>• users (ตารางสิทธิ์บัญชีผู้ใช้)</li>
                            <li>• students (ทะเบียนประวัติเด็ก)</li>
                            <li>• screenings (ประเด็นคัดกรอง)</li>
                            <li>• home_visits (แบบ นร.01)</li>
                            <li>• sdq_records & eq_records</li>
                        </ul>
                    </div>

                    <a href="students.php" class="block text-center bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3 rounded-2xl transition-all cursor-pointer">
                        เริ่มดูดทะเบียนนักเรียนทั้งหมด ➔
                    </a>
                </div>
            </div>
        </div>

    </main>

    <footer class="bg-[#0C1017] border-t border-slate-900 py-6 text-center text-xs text-slate-500 mt-12">
        <div class="max-w-7xl mx-auto px-4">
            <p>© 2026/2569 STAR Care 360 Full PHP Version. ระบบเพื่อพัฒนาคุณภาพชีวิตนักเรียนชายหญิงไทยอย่างยั่งยืน</p>
            <p class="mt-1 text-[10px] text-slate-650 font-mono">Powered by Google AI Studio Built Runtime & PHP PDO Core Interface</p>
        </div>
    </footer>

</body>
</html>
