document.addEventListener('DOMContentLoaded', () => {
    // Check authentication status
    if (typeof handleAuthVisibility === 'function') {
        handleAuthVisibility();
    }
    
    // --- Element References ---
    const monthSelect = document.getElementById('month-select');
    const yearSelect = document.getElementById('year-select');
    const viewReportBtn = document.getElementById('view-report-btn');
    const dashboardContainer = document.getElementById('dashboard-progress-bars');

    // --- Functions ---
    async function generateDashboard(year, month) {
        dashboardContainer.innerHTML = '<p>กำลังโหลดข้อมูลสถิติ...</p>';

        // ใช้ supabaseClient และเรียกฟังก์ชัน RPC เดิมของคุณ
        const { data, error } = await supabaseClient.rpc('get_department_progress', {
            p_year: year,
            p_month: month
        });

        if (error) {
            console.error('Error fetching stats:', error);
            dashboardContainer.innerHTML = `<p class="form-message error">ไม่สามารถดึงข้อมูลสถิติได้: ${error.message}</p>`;
            return;
        }
        
        if (!data || data.length === 0) {
            dashboardContainer.innerHTML = '<p>ไม่พบข้อมูลหน่วยงานในระบบ หรือไม่พบโควต้าสำหรับเดือนที่เลือก</p>';
            return;
        }

        renderAsStatCards(data); // เรียกใช้ฟังก์ชันใหม่เพื่อสร้างการ์ด
    }
    
    // *** ส่วนที่เปลี่ยน: ฟังก์ชันใหม่สำหรับสร้าง Stat Card (REVISED) ***
    // *** ส่วนที่เปลี่ยน: ฟังก์ชันใหม่สำหรับสร้าง Stat Card (REVISED) ***
    function renderAsStatCards(data) {
        dashboardContainer.innerHTML = ''; // Clear loading message

        // เรียงข้อมูลตามชื่อแผนก
        data.sort((a, b) => a.department.localeCompare(b.department, 'th'));
    
        data.forEach(item => {
        const { department, quota, usage } = item;
        
        // --- LOGIC ใหม่ ---
        const percentage = quota > 0 ? (usage / quota) * 100 : 0;
        const displayPercentage = Math.min(percentage, 100); 

        // เงื่อนไขใหม่: ถ้าครบหรือเกินโควต้า ให้เป็น 'completed' (สีเขียว)
        const isCompleted = usage >= quota && quota > 0;
        const progressClass = isCompleted ? 'completed' : '';

        // เงื่อนไขใหม่: แสดงดาวเฉพาะเมื่อ "เกิน" โควต้าเท่านั้น
        const showStar = usage > quota && quota > 0;

        const cardHtml = `
            <div class="stat-card">
                <div class="stat-card-header">
                    <span class="department-name">${department}</span>
                    <span class="usage-stats">${usage} / ${quota}</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill ${progressClass}" style="width: ${displayPercentage}%;"></div>
                </div>
                ${showStar ? '<div class="star-badge">★</div>' : ''}
            </div>
        `;
        dashboardContainer.insertAdjacentHTML('beforeend', cardHtml);
    });
}

    function populateSelectors() {
        const monthNames = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
        monthNames.forEach((name, index) => {
            const option = new Option(name, index + 1);
            monthSelect.add(option);
        });

        const currentYearCE = new Date().getFullYear();
        const currentYearBE = currentYearCE + 543;
        for (let i = 0; i < 5; i++) {
            const yearBE = currentYearBE - i;
            const yearCE = currentYearCE - i;
            const option = new Option(yearBE, yearCE); // Text: ปี พ.ศ., Value: ปี ค.ศ.
            yearSelect.add(option);
        }
    }

    // --- Event Listeners ---
    viewReportBtn.addEventListener('click', () => {
        const selectedYear = parseInt(yearSelect.value);
        const selectedMonth = parseInt(monthSelect.value);
        generateDashboard(selectedYear, selectedMonth);
    });

    // --- Initial Load ---
    populateSelectors();
    const today = new Date();
    monthSelect.value = today.getMonth() + 1;
    yearSelect.value = today.getFullYear();
    // เรียกใช้งานครั้งแรกเมื่อโหลดหน้า
    generateDashboard(today.getFullYear(), today.getMonth() + 1);
});