// --- Password Modal Logic ---

// สร้าง HTML ของ Modal และเพิ่มเข้าไปในหน้าเว็บ
function createPasswordModal() {
    const modalHTML = `
        <div id="password-modal-overlay" class="password-modal-overlay modal-hidden">
            <div id="password-modal-box" class="password-modal-box">
                <h2>ต้องการรหัสผ่าน</h2>
                <p>กรุณาใส่รหัสผ่านผู้ดูแลระบบเพื่อดำเนินการต่อ</p>
                <form id="password-form">
                    <div class="form-group">
                        <label for="admin-password">รหัสผ่าน</label>
                        <input type="password" id="admin-password" name="admin-password" required autocomplete="current-password">
                        <span id="password-error-msg" class="password-error-msg"></span>
                    </div>
                    <div class="modal-buttons">
                        <button type="button" id="cancel-password-btn" class="btn btn-secondary">ยกเลิก</button>
                        <button type="submit" class="btn btn-primary">ยืนยัน</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Function สำหรับแสดง Modal และรอการยืนยัน
function showPasswordModal(targetUrl) {
    const modalOverlay = document.getElementById('password-modal-overlay');
    const modalBox = document.getElementById('password-modal-box');
    const passwordForm = document.getElementById('password-form');
    const passwordInput = document.getElementById('admin-password');
    const cancelBtn = document.getElementById('cancel-password-btn');
    const errorMsg = document.getElementById('password-error-msg');

    // แสดง Modal
    modalOverlay.classList.remove('modal-hidden');
    passwordInput.focus();
    errorMsg.textContent = ''; // ล้างข้อความ error เก่า

    const handleSubmit = async (event) => {
        event.preventDefault();
        const password = passwordInput.value;

        if (!password) {
            errorMsg.textContent = 'กรุณากรอกรหัสผ่าน';
            return;
        }

        const isCorrect = await verifyPassword(password);

        if (isCorrect) {
            // สร้าง "บัตรผ่าน" แบบใช้ครั้งเดียวทิ้ง
            sessionStorage.setItem('auth_granted_for_next_navigation', 'true');
            // นำทางไปยังเป้าหมาย
            window.location.href = targetUrl;
            hideModal();
        } else {
            errorMsg.textContent = 'รหัสผ่านไม่ถูกต้อง!';
            passwordInput.value = ''; // ล้าง input
            passwordInput.focus();
        }
    };
    
    const handleCancel = () => {
        hideModal();
    };

    const hideModal = () => {
        modalOverlay.classList.add('modal-hidden');
        passwordInput.value = '';
        // ลบ Event Listener เก่าออกเพื่อป้องกันการเรียกซ้ำ
        passwordForm.removeEventListener('submit', handleSubmit);
        cancelBtn.removeEventListener('click', handleCancel);
    };

    // เพิ่ม Event Listener
    passwordForm.addEventListener('submit', handleSubmit);
    cancelBtn.addEventListener('click', handleCancel);
}

// Function ตรวจสอบรหัสผ่านกับ Supabase (เหมือนเดิม)
async function verifyPassword(inputPassword) {
    try {
        const { data, error } = await supabaseClient
            .from('MassageGovSabot_settings')
            .select('value')
            .eq('key', 'admin_password')
            .single();

        if (error) throw error;
        return data && data.value === inputPassword;

    } catch (err) {
        console.error("Error verifying password:", err);
        alert("เกิดข้อผิดพลาดในการตรวจสอบรหัสผ่านกับฐานข้อมูล");
        return false;
    }
}

// --- Event Listener หลักสำหรับลิงก์ที่ถูกป้องกัน ---
document.addEventListener('DOMContentLoaded', () => {
    // สร้าง Modal เตรียมไว้
    createPasswordModal(); 
    
    const protectedLinks = document.querySelectorAll('.protected-link');

    protectedLinks.forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault(); // หยุดการเปลี่ยนหน้าเสมอ
            const targetUrl = link.href;
            showPasswordModal(targetUrl); // แสดง Modal ของเราแทน
        });
    });
});