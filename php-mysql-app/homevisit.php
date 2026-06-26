<?php
require_once 'config.php';
check_login();

$user = get_current_user_info();
$is_teacher = ($user['role'] === 'teacher');
$user_classroom = $user['classroom'];

$success = '';
$error = '';

// 1. Handle adding home visit log (นร.01)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'add_visit') {
    $student_id = $_POST['student_id'] ?? '';
    $date = $_POST['date'] ?? date('Y-m-d');
    $assessor = $user['name'];
    $informant = trim($_POST['informant'] ?? '');
    $relationship = $_POST['relationship'] ?? '';
    $family_status = $_POST['family_status'] ?? 'อยู่ร่วมกัน';
    $father_occupation = trim($_POST['father_occupation'] ?? '');
    $mother_occupation = trim($_POST['mother_occupation'] ?? '');
    $family_members_count = intval($_POST['family_members_count'] ?? 1);
    $family_income = floatval($_POST['family_income'] ?? 0);
    $income_adequacy = $_POST['income_adequacy'] ?? 'เพียงพอ';
    
    // Parse assets from arrays
    $assets_array = $_POST['assets'] ?? [];
    $household_assets = implode(',', $assets_array);

    $internet_access = $_POST['internet_access'] ?? 'มี';
    $housing_type = $_POST['housing_type'] ?? 'บ้านเดี่ยว';
    $housing_ownership = $_POST['housing_ownership'] ?? 'ของตนเอง';
    $housing_condition = $_POST['housing_condition'] ?? 'มั่นคงถาวร';
    $travel_method = $_POST['travel_method'] ?? 'รถจักรยานยนต์';
    $travel_distance = floatval($_POST['travel_distance'] ?? 1.0);
    $gps_coordinates = trim($_POST['gps_coordinates'] ?? '14.8879, 103.4936');
    $visit_result_group = $_POST['visit_result_group'] ?? 'ปกติ';

    if (!empty($student_id) && !empty($informant) && !empty($relationship)) {
        try {
            $ins = $db->prepare("INSERT INTO home_visits (student_id, date, assessor, informant, relationship, family_status, father_occupation, mother_occupation, family_members_count, family_income, income_adequacy, household_assets, internet_access, housing_type, housing_ownership, housing_condition, travel_method, travel_distance, gps_coordinates, visit_result_group) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $ins->execute([
                $student_id, $date, $assessor, $informant, $relationship, $family_status, $father_occupation, $mother_occupation, $family_members_count, $family_income, $income_adequacy, $household_assets, $internet_access, $housing_type, $housing_ownership, $housing_condition, $travel_method, $travel_distance, $gps_coordinates, $visit_result_group
            ]);
            $success = 'บันทึกสมุดผลประเมินและแผนการเยี่ยมบ้าน นร.01 สำเร็จ';
        } catch (PDOException $e) {
            $error = 'ไม่สามารถเพิ่มบันทึกได้: ' . $e->getMessage();
        }
    } else {
        $error = 'กรุณากรอกผู้ให้ข้อมูลและความสัมพันธ์ให้ครบกถ้วน';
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
    $predicates[] = "(s.first_name LIKE ? OR s.last_name LIKE ? OR hv.informant LIKE ?)";
    $lk = "%$search%";
    $params[] = $lk;
    $params[] = $lk;
    $params[] = $lk;
}

$predicates_str = implode(" AND ", $predicates);
$visit_sql = "SELECT hv.*, s.first_name, s.last_name, s.classroom, s.number, s.title as student_title 
              FROM home_visits hv 
              JOIN students s ON hv.student_id = s.student_id 
              WHERE $predicates_str 
              ORDER BY hv.date DESC";
$stmt_vis = $db->prepare($visit_sql);
$stmt_vis->execute($params);
$home_visits = $stmt_vis->fetchAll();

// Get active target visit for route plan summary
$active_visit_id = isset($_GET['active_visit']) ? intval($_GET['active_visit']) : 0;
$active_visit = null;
if ($active_visit_id > 0) {
    foreach ($home_visits as $v) {
        if (intval($v['id']) === $active_visit_id) {
            $active_visit = $v;
            break;
        }
    }
}
if (!$active_visit && count($home_visits) > 0) {
    $active_visit = $home_visits[0];
}

$all_classrooms = $db->query("SELECT DISTINCT classroom FROM students ORDER BY classroom")->fetchAll(PDO::FETCH_COLUMN);
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>บันทึกเยี่ยมบ้าน นร.01 - STAR Care 360 (PHP Version)</title>
    <?php render_glass_styles(); ?>
    <script>
        function generateRandomGPS() {
            // Surin, Thailand Center coordinates: Lat 14.8879, Lng 103.4936
            var lat = (14.85 + Math.random() * 0.08).toFixed(5);
            var lng = (103.45 + Math.random() * 0.08).toFixed(5);
            document.getElementById('gps_coordinates').value = lat + ', ' + lng;
        }
    </script>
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
            <a href="homevisit.php" class="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl transition-all">📍 เยี่ยมบ้าน นร.01</a>
            <a href="screening.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🔍 แบบคัดกรอง</a>
            <a href="sdq.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">📝 แบบประเมิน SDQ</a>
            <a href="eq.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🧠 แบบประเมิน EQ</a>
            <a href="cases.php" class="text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all">🚨 ระบบดูแลรายกรณี</a>
        </div>
    </nav>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        <!-- Banner warnings & successes -->
        <?php if (!empty($success)): ?>
            <div class="bg-emerald-50 text-emerald-800 border-2 border-emerald-100 p-4 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm">
                <span>✅</span>
                <span><?php echo htmlspecialchars($success); ?></span>
            </div>
        <?php endif; ?>
        <?php if (!empty($error)): ?>
            <div class="bg-rose-50 text-rose-800 border-2 border-rose-100 p-4 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm">
                <span>⚠️</span>
                <span><?php echo htmlspecialchars($error); ?></span>
            </div>
        <?php endif; ?>

        <!-- Search area & add block -->
        <div class="bg-white p-6 rounded-3xl border border-slate-150 shadow-sm space-y-4">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 class="text-base font-bold text-slate-800">เครื่องมือเยี่ยมบ้านนักเรียนรายบุคคล (นร.01)</h2>
                    <p class="text-xs text-slate-400">รายงานข้อมูลสภาพที่อยู่อาศัย ความยากจน และพิกัดระบุตําแหน่งเดินทางครู</p>
                </div>
                <button
                    onclick="document.getElementById('addVisitModal').classList.remove('hidden')"
                    class="bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs py-3 px-5 rounded-2xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer self-start md:self-auto"
                >
                    <span>✍️</span> บันทึกการเยี่ยมบ้าน นร.01 ใหม่
                </button>
            </div>

            <form method="GET" action="homevisit.php" class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                    <input
                        type="text"
                        name="search"
                        placeholder="พิมพ์หาชื่อเด็ก หรือชื่อผู้ให้ข้อมูล..."
                        value="<?php echo htmlspecialchars($search); ?>"
                        class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-slate-705 text-xs focus:outline-none"
                    >
                </div>
                <div>
                    <select
                        name="classroom"
                        <?php echo $is_teacher ? 'disabled' : ''; ?>
                        class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-slate-700 text-xs focus:outline-none disabled:bg-slate-100 disabled:cursor-not-allowed"
                    >
                        <option value="All">--- เลือกทุกระดับชั้นเรียน ---</option>
                        <?php foreach ($all_classrooms as $cls): ?>
                            <option value="<?php echo htmlspecialchars($cls); ?>" <?php echo $active_class === $cls ? 'selected' : ''; ?>>
                                ห้อง <?php echo htmlspecialchars($cls); ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div>
                    <button type="submit" class="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 px-4 rounded-2xl transition-all cursor-pointer">
                        🔍 ค้นหาที่หมาย
                    </button>
                </div>
            </form>
        </div>

        <!-- 2-Column Map Visual Screen and Visits directory -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <!-- Student visits selection directory sidebar -->
            <div class="bg-white rounded-3xl border border-slate-150 shadow-sm p-4 space-y-4">
                <h3 class="font-bold text-sm text-slate-800 border-b border-slate-100 pb-2.5">
                    📍 แหล่งที่อยู่ปลายทางที่บันทึกพิกัดแล้ว (<?php echo count($home_visits); ?> รายการ)
                </h3>
                <div class="space-y-2 max-h-[480px] overflow-y-auto scrollbar-thin">
                    <?php if (count($home_visits) === 0): ?>
                        <p class="text-xs text-slate-400 text-center py-12">ไม่มีประวัติพิกัดเยี่ยมบ้านที่ตรงใจคุณ</p>
                    <?php else: ?>
                        <?php foreach ($home_visits as $v): 
                            $isSelected = ($active_visit && intval($v['id']) === intval($active_visit['id']));
                        ?>
                            <a
                                href="homevisit.php?active_visit=<?php echo $v['id']; ?>&search=<?php echo urlencode($search); ?>&classroom=<?php echo urlencode($active_class); ?>"
                                class="block p-3.5 rounded-2xl border text-xs transition-all <?php
                                    echo $isSelected ? 'bg-indigo-600 text-white border-indigo-400 shadow-md' : 'bg-slate-50 text-slate-700 hover:bg-slate-100/70 border-slate-200';
                                ?>"
                            >
                                <div class="font-bold flex items-center gap-1.5 truncate">
                                    <span class="w-2.5 h-2.5 rounded-full <?php echo $isSelected ? 'bg-white' : 'bg-rose-500'; ?>"></span>
                                    <?php echo htmlspecialchars($v['student_title'] . $v['first_name'] . ' ' . $v['last_name']); ?>
                                </div>
                                <div class="text-[10px] mt-1 <?php echo $isSelected ? 'text-indigo-150' : 'text-slate-400'; ?>">
                                    รหัส: <?php echo htmlspecialchars($v['student_id']); ?> • <?php echo htmlspecialchars($v['classroom']); ?> • เลขที่ <?php echo htmlspecialchars($v['number']); ?>
                                </div>
                                <div class="mt-2.5 flex justify-between items-center text-[9px] rounded-lg p-1.5 border <?php
                                    echo $isSelected ? 'bg-indigo-700 border-indigo-500 text-white' : 'bg-white border-slate-100 text-slate-500';
                                ?>">
                                    <span class="font-bold">เดินทางโดย: <?php echo htmlspecialchars($v['travel_method']); ?></span>
                                    <span class="font-bold"><?php echo htmlspecialchars($v['travel_distance']); ?> กม.</span>
                                </div>
                            </a>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </div>
            </div>

            <!-- Interative Map Canvas representation (Tailwind colored radar block) -->
            <div class="lg:col-span-2 bg-[#0C1017] rounded-3xl border-2 border-slate-850 shadow-2xl overflow-hidden relative flex flex-col min-h-[500px] text-white">
                <div class="absolute top-4 left-4 z-10 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-1.5 text-[9px] font-mono tracking-widest text-emerald-400">
                    <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> SYSTEM OK - MY MAPS RADAR v1.1
                </div>

                <!-- Simulation visual space -->
                <div class="flex-1 w-full relative overflow-hidden bg-[radial-gradient(#1e293b_1px,transparent_1px)] bg-[size:20px_20px] flex items-center justify-center bg-[#090C12]">
                    <!-- Main School Center Star -->
                    <div class="absolute z-20 flex flex-col items-center select-none" style="top:50%; left:50%; transform:translate(-50%, -50%);">
                        <div class="bg-gradient-to-tr from-indigo-700 to-indigo-550 p-3 rounded-2xl shadow-xl border border-indigo-400">
                            <span class="text-xl">🏫</span>
                        </div>
                        <p class="bg-slate-950 border border-slate-800 text-[9px] px-2 py-0.5 mt-2 rounded whitespace-nowrap">โรงเรียนบ้านนาโพนหลัก (S_Base)</p>
                    </div>

                    <!-- Dynmically display other markers on screen maps if active visit selected -->
                    <?php if ($active_visit): 
                        // Target coordinates calculation offsets
                        $coords = explode(',', $active_visit['gps_coordinates']);
                        $lat = floatval($coords[0] ?? 14.8879);
                        $lng = floatval($coords[1] ?? 103.4936);

                        $deltaLat = $lat - 14.88790;
                        $deltaLng = $lng - 103.49360;

                        // Clamp to screen limits
                        $yOffset = max(-35, min(35, $deltaLat * 1800)) * -1;
                        $xOffset = max(-35, min(35, $deltaLng * 1800));
                    ?>
                        <!-- Vector Dash Router links -->
                        <svg class="absolute overflow-visible pointer-events-none" style="width:100%; height:100%;">
                            <line
                                x1="50%"
                                y1="50%"
                                x2="calc(50% + <?php echo $xOffset; ?>%)"
                                y2="calc(50% + <?php echo $yOffset; ?>%)"
                                stroke="#EF4444"
                                stroke-width="2"
                                stroke-dasharray="5,5"
                            />
                        </svg>

                        <!-- Target Visit pinpoint marker -->
                        <div class="absolute z-30 flex flex-col items-center scale-110" style="top: calc(50% + <?php echo $yOffset; ?>%); left: calc(50% + <?php echo $xOffset; ?>%); transform: translate(-50%, -100%);">
                            <div class="bg-rose-500 text-white p-2 rounded-xl relative shadow-lg animate-bounce border border-rose-300">
                                <span class="text-xs">📍</span>
                            </div>
                            <span class="bg-slate-950 text-rose-300 border border-slate-800 text-[10px] px-2 py-0.5 rounded whitespace-nowrap mt-1 font-extrabold shadow">
                                <?php echo htmlspecialchars($active_visit['first_name']); ?>
                            </span>
                        </div>
                    <?php endif; ?>
                </div>

                <!-- Bottom active direction launcher guide -->
                <?php if ($active_visit): ?>
                    <div class="bg-[#080B11] border-t border-slate-800 p-5 space-y-4">
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                            <div>
                                <h4 class="font-bold text-sm text-white">ข้อมูลเป้าหมายนำทาง: <?php echo htmlspecialchars($active_visit['student_title'] . $active_visit['first_name'] . ' ' . $active_visit['last_name']); ?></h4>
                                <p class="text-slate-400 mt-1">ชั้นเรือน: <?php echo htmlspecialchars($active_visit['classroom']); ?> • สมรสผู้ให้สัมภาษณ์: <?php echo htmlspecialchars($active_visit['informant']); ?> (<?php echo htmlspecialchars($active_visit['relationship']); ?>)</p>
                                <p class="text-[11px] text-cyan-400 font-mono mt-1 font-extrabold flex items-center gap-1.5">
                                    <span>พิกัด GPS:</span>
                                    <span class="bg-slate-900 border border-slate-800 p-0.5 px-2 rounded"><?php echo htmlspecialchars($active_visit['gps_coordinates']); ?></span>
                                    <span>• ระยะทางเดินทาง: <?php echo htmlspecialchars($active_visit['travel_distance']); ?> กม.</span>
                                </p>
                            </div>

                            <a
                                href="https://www.google.com/maps/dir/?api=1&origin=14.8879,103.4936&destination=<?php echo urlencode($active_visit['gps_coordinates']); ?>"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold py-3 px-5 rounded-xl text-center shadow-lg cursor-pointer shrink-0 transition-all flex items-center justify-center gap-1.5"
                            >
                                🗺️ นำทางผ่าน Google Maps ของจริง
                            </a>
                        </div>
                    </div>
                <?php endif; ?>
            </div>
        </div>

    </main>

    <!-- Modal Form for Home Visit addition -->
    <div id="addVisitModal" class="hidden fixed inset-y-0 inset-x-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl w-full max-w-2xl border border-slate-100 max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div class="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 class="font-bold text-base text-slate-800">✍️ บันทึกแบบเยี่ยมบ้านนักเรียนรายบุคคล นร.01</h3>
                <button onclick="document.getElementById('addVisitModal').classList.add('hidden')" class="text-slate-400 hover:text-slate-600 font-extrabold text-lg cursor-pointer">✕</button>
            </div>

            <form method="POST" action="homevisit.php" class="space-y-4 text-xs font-bold text-slate-700">
                <input type="hidden" name="action" value="add_visit">

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <!-- Student selector -->
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">เลือกนักเรียนปลายทาง*</label>
                        <select name="student_id" required class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <?php foreach ($available_students as $st): ?>
                                <option value="<?php echo htmlspecialchars($st['student_id']); ?>">
                                    [<?php echo htmlspecialchars($st['classroom']); ?>] <?php echo htmlspecialchars($st['title'].$st['first_name'].' '.$st['last_name']); ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>

                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">วันที่เยี่ยมสัมภาษณ์*</label>
                        <input type="date" name="date" required value="<?php echo date('Y-m-d'); ?>" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">ชื่อผู้ให้ข้อมูลสำคัญ*</label>
                        <input type="text" name="informant" required placeholder="เช่น นายสมรส ทองแท้" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">ความสัมพันธ์กับนักเรียน*</label>
                        <select name="relationship" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <option value="บิดา">บิดา</option>
                            <option value="มารดา">มารดา</option>
                            <option value="ปู่/ย่า/ตา/ยาย">ปู่/ย่า/ตา/ยาย</option>
                            <option value="ป้า/น้า/อา/น้าสาว">ป้า/น้า/อา/น้าสาว</option>
                            <option value="พี่ชายน้องสาว">พี่ชายน้องสาว</option>
                            <option value="ผู้ปกครองอื่น">ผู้ปกครองอื่น</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">สถานภาพทางครอบครัว</label>
                        <select name="family_status" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <option value="อยู่ร่วมกัน">อยู่ร่วมกัน</option>
                            <option value="แยกกันอยู่">แยกกันอยู่</option>
                            <option value="หย่าร้าง">หย่าร้าง</option>
                            <option value="เสียชีวิต">เสียชีวิต</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">จำนวนสมาชิกในบ้าน (คน)</label>
                        <input type="number" name="family_members_count" min="1" value="3" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">รายได้เฉลี่ยครอบครัวต่อเดือน (บาท)</label>
                        <input type="number" name="family_income" value="9500" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">ความเพียงพอของรายได้</label>
                        <select name="income_adequacy" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <option value="เพียงพอ">เพียงพอ</option>
                            <option value="ไม่เพียงพอ">ไม่เพียงพอ</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-150">
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">ลักษณะประเภทที่อยู่อาศัย</label>
                        <select name="housing_type" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none">
                            <option value="บ้านเดี่ยว">บ้านเดี่ยว</option>
                            <option value="ห้องแถว/ทาวน์เฮาส์">ห้องแถว/ทาวน์เฮาส์</option>
                            <option value="ห้องเช่า">ห้องเช่า</option>
                            <option value="เพิงชั่วคราว">เพิงชั่วคราว</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">สิทธิ์การครอบครองที่อยู่อาศัย</label>
                        <select name="housing_ownership" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none">
                            <option value="ของตนเอง">ของตนเอง</option>
                            <option value="เช่า">เช่า</option>
                            <option value="อาศัยผู้อื่น">อาศัยผู้อื่น</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">สภาพแวดล้อมที่อยู่อาศัย</label>
                        <select name="housing_condition" class="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none">
                            <option value="มั่นคงถาวร">มั่นคงถาวร</option>
                            <option value="ชำรุดทรุดโทรม">ชำรุดทรุดโทรม</option>
                            <option value="แออัด">แออัด</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">วิธีการเดินทางหลัก</label>
                        <select name="travel_method" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <option value="เดินเท้า">เดินเท้า</option>
                            <option value="รถจักรยานยนต์">รถจักรยานยนต์</option>
                            <option value="รถรับส่งนักเรียน">รถรับส่งนักเรียน</option>
                            <option value="รถยนต์ส่วนตัว">รถยนต์ส่วนตัว</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">ระยะทางจากโรงเรียน (กม.)</label>
                        <input type="number" step="0.1" name="travel_distance" value="2.5" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1.5">กลุ่มผลการเยี่ยมภาพรวม</label>
                        <select name="visit_result_group" class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none">
                            <option value="ปกติ">ปกติ (สุขธรรมะ)</option>
                            <option value="กลุ่มเสี่ยง">กลุ่มเสี่ยงต่อปัจจัยลบ</option>
                            <option value="ต้องการความช่วยเหลือเร่งด่วน">ต้องการความช่วยเหลือเร่งด่วน</option>
                        </select>
                    </div>
                </div>

                <!-- GPS Input with action generator -->
                <div class="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div class="flex-1">
                        <label class="block text-[10px] text-indigo-805 mb-1.5 font-bold uppercase">พิกัดระบุตำแหน่ง GPS คัดกรอง (Lat, Lng)*</label>
                        <input type="text" id="gps_coordinates" name="gps_coordinates" value="14.8879, 103.4936" required placeholder="เช่น 14.8879, 103.4936" class="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none font-mono">
                    </div>
                    <button type="button" onclick="generateRandomGPS()" class="bg-indigo-600 text-white font-bold py-2.5 px-4 rounded-xl shadow cursor-pointer text-xs mt-3.5 sm:mt-0 whitespace-nowrap">
                        🎯 สุ่มจำลองพิกัดพื้นที่สุรินทร์
                    </button>
                </div>

                <div class="pt-4 border-t border-slate-100 flex justify-end gap-2 text-xs">
                    <button type="button" onclick="document.getElementById('addVisitModal').classList.add('hidden')" class="bg-slate-100 text-slate-600 px-5 py-3 rounded-2xl cursor-pointer">ยกเลิก</button>
                    <button type="submit" class="bg-indigo-650 text-white px-5 py-3 rounded-2xl cursor-pointer">ยืนยันบันทึกข้อมูลและพิกัดแผนที่ นร.01</button>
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
