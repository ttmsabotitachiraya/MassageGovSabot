// --- Element References ---
const tbody = document.getElementById('appointment-tbody');
const tableHeader = document.getElementById('table-header');
const btnCurrentMonth = document.getElementById('btn-current-month');
const btnNextMonth = document.getElementById('btn-next-month');

// --- Functions ---
async function fetchAndDisplayAppointments(year, month) { // month is 0-11
    tbody.innerHTML = '<tr><td colspan="3">กำลังโหลดข้อมูล...</td></tr>';
    
    const monthNames = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
    tableHeader.textContent = `ตารางเดือน ${monthNames[month]} ${year + 543}`;

    // ▼▼▼ จุดที่แก้ไข ▼▼▼
    // คำนวณวันแรกของเดือนปัจจุบัน
    const firstDay = `${year}-${String(month + 1).padStart(2, '0')}-01`;

    // คำนวณวันแรกของเดือนถัดไปโดยไม่ใช้ new Date() เพื่อหลีกเลี่ยงปัญหา Timezone
    let nextMonthYear = year;
    let nextMonthIndex = month + 1;
    if (nextMonthIndex > 11) { // กรณีที่เป็นเดือนธันวาคม
        nextMonthIndex = 0;   // เดือนถัดไปคือมกราคม (index 0)
        nextMonthYear = year + 1; // และเป็นปีถัดไป
    }
    const nextMonthFirstDay = `${nextMonthYear}-${String(nextMonthIndex + 1).padStart(2, '0')}-01`;
    // ▲▲▲ จบส่วนที่แก้ไข ▲▲▲

    const { data, error } = await supabaseClient
        .from('MassageGovSabot_appointments')
        .select('*')
        .gte('service_date', firstDay)
        .lt('service_date', nextMonthFirstDay)
        .order('service_date', { ascending: true })
        .order('service_time', { ascending: true });

    if (error) {
        console.error('Error fetching appointments:', error);
        tbody.innerHTML = '<tr><td colspan="3">เกิดข้อผิดพลาดในการโหลดข้อมูล</td></tr>';
        return;
    }

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3">ไม่มีข้อมูลนัดหมายสำหรับเดือนนี้</td></tr>';
        return;
    }

    tbody.innerHTML = ''; // Clear loading message
    data.forEach(appt => {
        const row = document.createElement('tr');
        // การแปลงวันที่แบบนี้อาจมีปัญหา Timezone ได้เช่นกัน
        // แต่เนื่องจากเราไม่ใช้เวลา แค่ต้องการ วัน/เดือน/ปี จึงมักจะไม่เกิดปัญหา
        // หากต้องการความปลอดภัยสูงสุด ควรใช้การ split string แทน
        const dateParts = appt.service_date.split('-'); // [YYYY, MM, DD]
        const displayYear = parseInt(dateParts[0]) + 543;
        const displayMonth = monthNames[parseInt(dateParts[1]) - 1];
        const displayDay = parseInt(dateParts[2]);

        const formattedDate = `${displayDay} ${displayMonth} ${displayYear}`;

        row.innerHTML = `
            <td data-label="วันที่">${formattedDate}</td>
            <td data-label="เวลา">${appt.service_time}</td>
            <td data-label="แผนก">${appt.department}</td>
        `;

        tbody.appendChild(row);
    });
}

// --- Event Listeners ---
btnCurrentMonth.addEventListener('click', () => {
    const today = new Date();
    fetchAndDisplayAppointments(today.getFullYear(), today.getMonth());
});

btnNextMonth.addEventListener('click', () => {
    const today = new Date();
    // สร้าง object สำหรับเดือนปัจจุบันก่อน
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    // เพิ่มเดือนเข้าไป 1 เดือน
    currentMonth.setMonth(currentMonth.getMonth() + 1);
    fetchAndDisplayAppointments(currentMonth.getFullYear(), currentMonth.getMonth());
});

// --- Initial Load ---
document.addEventListener('DOMContentLoaded', () => {
    const today = new Date();
    fetchAndDisplayAppointments(today.getFullYear(), today.getMonth());
});