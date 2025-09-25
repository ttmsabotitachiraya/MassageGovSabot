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
const fileInput = document.getElementById('csv-file');
const mappingSection = document.getElementById('mapping-section');
const dateColumnSelect = document.getElementById('date-column');
const citizenIdColumnSelect = document.getElementById('citizen-id-column');
const uploadBtn = document.getElementById('upload-btn');
const statusMessage = document.getElementById('status-message');
let parsedData = [];

// --- Event Listeners ---
fileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;

    Papa.parse(file, {
        header: true,
        preview: 1,
        complete: (results) => {
            populateDropdowns(results.meta.fields);
            mappingSection.style.display = 'block';
            uploadBtn.disabled = false;
        }
    });
    Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => { parsedData = results.data; }
    });
});

uploadBtn.addEventListener('click', async () => {
    const dateHeader = dateColumnSelect.value;
    const citizenIdHeader = citizenIdColumnSelect.value;

    if (!dateHeader || !citizenIdHeader) {
        showStatus('กรุณาเลือกคอลัมน์ให้ครบทั้งสองช่อง', 'error');
        return;
    }
    if (parsedData.length === 0) {
        showStatus('ไม่พบข้อมูลในไฟล์ CSV', 'error');
        return;
    }

    uploadBtn.disabled = true;
    uploadBtn.textContent = 'กำลังประมวลผล...';
    showStatus('กำลังเตรียมข้อมูล...', 'info');

    try {
        const dataToInsert = parsedData.map(row => ({
            log_date: formatDate(row[dateHeader]),
            staff_citizen_id: String(row[citizenIdHeader] || '').trim()
        })).filter(item => item.log_date && item.staff_citizen_id);

        if (dataToInsert.length === 0) {
            throw new Error('ไม่พบข้อมูลที่ถูกต้องสำหรับนำเข้า');
        }

        showStatus(`กำลังอัปโหลดข้อมูลจำนวน ${dataToInsert.length} รายการ...`, 'info');

        const { error } = await supabaseClient
            .from('MassageGovSabot_service_logs')
            .insert(dataToInsert);

        if (error) throw error;

        showStatus(`อัปโหลดข้อมูลสำเร็จ ${dataToInsert.length} รายการ!`, 'success');
        fileInput.value = '';
        mappingSection.style.display = 'none';
        uploadBtn.disabled = true;

    } catch (error) {
        console.error('Upload Error:', error);
        showStatus(`เกิดข้อผิดพลาด: ${error.message}`, 'error');
    } finally {
        uploadBtn.disabled = false;
        uploadBtn.textContent = 'อัปโหลดข้อมูล';
    }
});

// --- Helper Functions ---
function populateDropdowns(headers) {
    dateColumnSelect.innerHTML = '<option value="" disabled selected>-- เลือกคอลัมน์วันที่ --</option>';
    citizenIdColumnSelect.innerHTML = '<option value="" disabled selected>-- เลือกคอลัมน์เลขบัตร --</option>';
    headers.forEach(header => {
        dateColumnSelect.add(new Option(header, header));
        citizenIdColumnSelect.add(new Option(header, header));
    });
}
function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = 'form-message';
    if(type) statusMessage.classList.add(type);
}
function formatDate(dateString) {
    if (!dateString) return null;
    const date = new Date(dateString.replace(/(\d{2})\/(\d{2})\/(\d{4})/, '$3-$2-$1'));
    if (isNaN(date.getTime())) return null;
    return date.toISOString().split('T')[0];
}