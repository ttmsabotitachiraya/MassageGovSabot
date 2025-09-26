// --- Element References ---
const tbody = document.getElementById('appointment-tbody');
const tableHeader = document.getElementById('table-header');
const monthSelector = document.getElementById('month-selector');

const monthNames = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];

// --- Functions ---

/**
 * สร้างตัวเลือกเดือนปัจจุบันและเดือนถัดไปใน Dropdown
 */
function populateMonthSelector() {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonthIndex = today.getMonth(); // 0-11

    // เดือนปัจจุบัน
    const currentOption = document.createElement('option');
    currentOption.value = `${currentYear}-${currentMonthIndex}`; 
    currentOption.textContent = `${monthNames[currentMonthIndex]} ${currentYear + 543}`;
    monthSelector.appendChild(currentOption);

    // เดือนถัดไป
    const nextMonthDate = new Date(currentYear, currentMonthIndex + 1, 1);
    const nextMonthYear = nextMonthDate.getFullYear();
    const nextMonthIndex = nextMonthDate.getMonth(); // 0-11

    const nextOption = document.createElement('option');
    nextOption.value = `${nextMonthYear}-${nextMonthIndex}`;
    nextOption.textContent = `${monthNames[nextMonthIndex]} ${nextMonthYear + 543}`;
    monthSelector.appendChild(nextOption);
}


/**
 * ดึงข้อมูลและแสดงผลนัดหมายตามเดือนที่เลือก
 * @param {string} yearMonthValue - ค่าจาก dropdown e.g., "2024-5"
 */
async function fetchAndDisplayAppointments(yearMonthValue) {
    tbody.innerHTML = '<tr><td colspan="3">กำลังโหลดข้อมูล...</td></tr>';
    
    const [year, monthIndex] = yearMonthValue.split('-').map(Number);

    tableHeader.textContent = `ตารางเดือน ${monthNames[monthIndex]} ${year + 543}`;

    const today = new Date();
    let firstDayForQuery;

    // ตรวจสอบว่าเป็นเดือนปัจจุบันหรือไม่
    if (year === today.getFullYear() && monthIndex === today.getMonth()) {
        // ▼▼▼ จุดที่แก้ไข (สำคัญมาก) ▼▼▼
        // สร้างสตริงวันที่ YYYY-MM-DD ขึ้นมาเองโดยตรงจากค่าปี, เดือน, และวันที่ของเครื่องผู้ใช้
        // เพื่อหลีกเลี่ยงปัญหา Timezone จาก .toISOString()
        const yearForQuery = today.getFullYear();
        const monthForQuery = String(today.getMonth() + 1).padStart(2, '0'); // +1 เพราะ getMonth() เป็น 0-11
        const dayForQuery = String(today.getDate()).padStart(2, '0');
        
        firstDayForQuery = `${yearForQuery}-${monthForQuery}-${dayForQuery}`;
        // ▲▲▲ จบส่วนที่แก้ไข ▲▲▲

    } else {
        // ถ้าเป็นเดือนอื่น (เดือนถัดไป), ให้เริ่มดึงข้อมูลตั้งแต่วันที่ 1
        firstDayForQuery = `${year}-${String(monthIndex + 1).padStart(2, '0')}-01`;
    }

    // คำนวณวันแรกของเดือนถัดไป (สำหรับเป็นขอบเขตบนของการ query)
    const nextMonthDate = new Date(year, monthIndex + 1, 1);
    const nextMonthFirstDay = `${nextMonthDate.getFullYear()}-${String(nextMonthDate.getMonth() + 1).padStart(2, '0')}-01`;


    const { data, error } = await supabaseClient
        .from('MassageGovSabot_appointments')
        .select('*')
        .gte('service_date', firstDayForQuery)
        .lt('service_date', nextMonthFirstDay)
        .order('service_date', { ascending: true })
        .order('service_time', { ascending: true });

    if (error) {
        console.error('Error fetching appointments:', error);
        tbody.innerHTML = '<tr><td colspan="3">เกิดข้อผิดพลาดในการโหลดข้อมูล</td></tr>';
        return;
    }

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3">ไม่มีข้อมูลนัดหมายในช่วงเวลานี้</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    data.forEach(appt => {
        const row = document.createElement('tr');

        const dateParts = appt.service_date.split('-');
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
monthSelector.addEventListener('change', () => {
    fetchAndDisplayAppointments(monthSelector.value);
});


// --- Initial Load ---
document.addEventListener('DOMContentLoaded', () => {
    populateMonthSelector();
    fetchAndDisplayAppointments(monthSelector.value);
});