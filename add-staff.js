// --- Page Protection Guard (Logic ใหม่) ---
(function() {
    // ตรวจสอบว่ามี "บัตรผ่าน" หรือไม่
    if (sessionStorage.getItem('auth_granted_for_next_navigation') !== 'true') {
        alert('คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาเข้าสู่ระบบผ่านหน้าหลัก');
        window.location.replace('index.html');
    }
    // "ใช้" บัตรผ่านแล้วลบทิ้งทันที ป้องกันการกด F5 หรือเข้าซ้ำ
    sessionStorage.removeItem('auth_granted_for_next_navigation');
})();

// --- โค้ดที่เหลือของไฟล์เหมือนเดิม ---
// --- Element References ---
const form = document.getElementById('add-staff-form');
const messageDiv = document.getElementById('form-message');
const submitBtn = document.getElementById('submit-btn');

// --- Event Listener for Form Submission ---
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const staffData = {
        full_name: formData.get('full_name'),
        citizen_id: formData.get('citizen_id'),
        department: formData.get('department'),
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'กำลังบันทึก...';
    messageDiv.className = 'form-message';
    messageDiv.textContent = '';

    try {
        const { data, error } = await supabaseClient
            .from('MassageGovSabot_staff')
            .insert([staffData])
            .select();

        if (error) {
            throw error;
        }

        messageDiv.className = 'form-message success';
        messageDiv.textContent = `บันทึกข้อมูล "${staffData.full_name}" สำเร็จ!`;
        form.reset();

    } catch (error) {
        console.error('Error inserting data:', error);
        messageDiv.className = 'form-message error';
        
        if (error.code === '23505') {
            messageDiv.textContent = 'เกิดข้อผิดพลาด: เลขบัตรประชาชนนี้มีอยู่ในระบบแล้ว';
        } else {
            messageDiv.textContent = 'เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง';
        }

    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'บันทึกข้อมูล';
    }
});