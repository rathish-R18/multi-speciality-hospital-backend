const API_BASE_URL = window.location.origin;

// App State
let state = {
    doctors: [],
    patients: [],
    appointments: [],
    medicalRecords: [],
    doctorsPage: {
        content: [],
        totalPages: 0,
        number: 0,
        size: 6
    },
    activeTab: 'dashboard',
    isConnected: false
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    setupEventListeners();
    checkBackendConnection();
    // Periodically check connection
    setInterval(checkBackendConnection, 10000);
});

// Toast System
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'check_circle';
    if (type === 'error') icon = 'error';
    if (type === 'warning') icon = 'warning';
    
    toast.innerHTML = `
        <i class="material-icons toast-icon">${icon}</i>
        <div class="toast-message">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="material-icons">close</i>
        </button>
    `;
    
    container.appendChild(toast);
    
    // Auto remove toast
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 200);
    }, 4000);
}

// Check Connection Status
async function checkBackendConnection() {
    try {
        const response = await fetch(`${API_BASE_URL}/doctors`);
        const statusElement = document.getElementById('backend-status');
        if (response.ok || response.status === 204 || response.status === 200) {
            if (!state.isConnected) {
                statusElement.classList.add('connected');
                statusElement.querySelector('span').innerText = 'Connected';
                state.isConnected = true;
                showToast('Connected to hospital backend server.', 'success');
                // Reload current tab data on reconnection
                switchTab(state.activeTab);
            }
        }
    } catch (error) {
        const statusElement = document.getElementById('backend-status');
        statusElement.classList.remove('connected');
        statusElement.querySelector('span').innerText = 'Offline';
        if (state.isConnected) {
            state.isConnected = false;
            showToast('Lost connection to Spring Boot backend.', 'error');
        }
    }
}

// Navigation & Router
function setupNavigation() {
    const menuLinks = document.querySelectorAll('.menu-item a');
    menuLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tabId = link.getAttribute('data-tab');
            switchTab(tabId);
        });
    });
}

// Dynamic tab loading
function switchTab(tabId) {
    // Update menu UI
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
        if (item.querySelector('a').getAttribute('data-tab') === tabId) {
            item.classList.add('active');
        }
    });

    // Update active tab UI
    document.querySelectorAll('.page-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(`${tabId}-tab`).classList.add('active');
    state.activeTab = tabId;

    // Load data based on tab
    if (tabId === 'dashboard') loadDashboardData();
    else if (tabId === 'patients') loadPatientsData();
    else if (tabId === 'doctors') loadDoctorsData();
    else if (tabId === 'appointments') loadAppointmentsData();
    else if (tabId === 'records') loadRecordsData();
}

// Event Listeners for Forms and Modals
function setupEventListeners() {
    // Modal controls
    const modals = [
        { btn: 'btn-add-patient', modal: 'patient-modal' },
        { btn: 'btn-add-doctor', modal: 'doctor-modal' },
        { btn: 'btn-book-appointment', modal: 'appointment-modal' },
        { btn: 'btn-add-record', modal: 'record-modal' },
        { btn: 'btn-book-appointment-dashboard', modal: 'appointment-modal' },
        { btn: 'btn-add-patient-dashboard', modal: 'patient-modal' }
    ];

    modals.forEach(item => {
        const btn = document.getElementById(item.btn);
        if (btn) {
            btn.addEventListener('click', () => {
                openModal(item.modal);
            });
        }
    });

    // Close Modals
    document.querySelectorAll('.modal-close, .btn-cancel').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) closeModal(modal.id);
        });
    });

    // Form Submissions
    document.getElementById('patient-form').addEventListener('submit', handlePatientSubmit);
    document.getElementById('doctor-form').addEventListener('submit', handleDoctorSubmit);
    document.getElementById('appointment-form').addEventListener('submit', handleAppointmentSubmit);
    document.getElementById('record-form').addEventListener('submit', handleRecordSubmit);

    // Dynamic Filter on Patient Records
    const selectPatientFilter = document.getElementById('filter-record-patient');
    if (selectPatientFilter) {
        selectPatientFilter.addEventListener('change', (e) => {
            const val = e.target.value;
            if (val === 'all') {
                renderRecordsTable(state.medicalRecords);
            } else {
                fetchRecordsByPatient(val);
            }
        });
    }

    // Appointment Status Filters
    document.querySelectorAll('.status-filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.status-filter-btn').forEach(b => b.classList.remove('btn-primary'));
            document.querySelectorAll('.status-filter-btn').forEach(b => b.classList.add('btn-secondary'));
            e.target.classList.remove('btn-secondary');
            e.target.classList.add('btn-primary');

            const status = e.target.getAttribute('data-status');
            filterAppointmentsByStatus(status);
        });
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('active');

    // Populate drop-downs if needed
    if (modalId === 'appointment-modal') {
        populateDropdowns();
    }
    if (modalId === 'record-modal') {
        populateRecordPatientsDropdown();
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        const form = modal.querySelector('form');
        if (form) form.reset();
    }
}

// Populate dropdown helpers
async function populateDropdowns() {
    const patientSelect = document.getElementById('app-patient-select');
    const doctorSelect = document.getElementById('app-doctor-select');
    
    patientSelect.innerHTML = '<option value="">Select Patient</option>';
    doctorSelect.innerHTML = '<option value="">Select Doctor</option>';

    try {
        // Fetch Patients
        const patientsRes = await fetch(`${API_BASE_URL}/patients`);
        if (patientsRes.status === 200) {
            const patientsList = await patientsRes.json();
            patientsList.forEach(p => {
                patientSelect.innerHTML += `<option value="${p.id}">${p.name} (Age: ${p.age})</option>`;
            });
        }

        // Fetch Doctors
        const doctorsRes = await fetch(`${API_BASE_URL}/doctors`);
        if (doctorsRes.status === 200) {
            const doctorsList = await doctorsRes.json();
            doctorsList.forEach(d => {
                doctorSelect.innerHTML += `<option value="${d.id}">Dr. ${d.name} (${d.specialization})</option>`;
            });
        }
    } catch (e) {
        console.error('Error populating dropdowns:', e);
        showToast('Error populating doctor/patient selection list.', 'error');
    }
}

async function populateRecordPatientsDropdown() {
    const recordPatientSelect = document.getElementById('record-patient-select');
    recordPatientSelect.innerHTML = '<option value="">Select Patient</option>';
    try {
        const patientsRes = await fetch(`${API_BASE_URL}/patients`);
        if (patientsRes.status === 200) {
            const patientsList = await patientsRes.json();
            patientsList.forEach(p => {
                recordPatientSelect.innerHTML += `<option value="${p.id}">${p.name}</option>`;
            });
        }
    } catch (e) {
        console.error('Error populating patients list:', e);
    }
}

async function populateRecordFilterDropdown() {
    const filterSelect = document.getElementById('filter-record-patient');
    if (!filterSelect) return;
    
    // Save current selection value
    const currentVal = filterSelect.value;
    filterSelect.innerHTML = '<option value="all">All Patients</option>';
    
    try {
        const patientsRes = await fetch(`${API_BASE_URL}/patients`);
        if (patientsRes.status === 200) {
            const patientsList = await patientsRes.json();
            patientsList.forEach(p => {
                filterSelect.innerHTML += `<option value="${p.id}">${p.name}</option>`;
            });
        }
        filterSelect.value = currentVal;
    } catch (e) {
        console.error('Error populating filter select:', e);
    }
}

// -----------------------------------------------------------------------------
// Core Fetch Logics
// -----------------------------------------------------------------------------

// Dashboard Loader
async function loadDashboardData() {
    if (!state.isConnected) await checkBackendConnection();
    if (!state.isConnected) return;

    try {
        // Fetch stats in parallel
        const [patientsRes, doctorsRes, appointmentsRes, recordsRes] = await Promise.all([
            fetch(`${API_BASE_URL}/patients`),
            fetch(`${API_BASE_URL}/doctors`),
            fetch(`${API_BASE_URL}/appointments`),
            fetch(`${API_BASE_URL}/medicalrecords`)
        ]);

        let totalPatients = 0;
        let totalDoctors = 0;
        let totalAppointments = 0;
        let totalRecords = 0;

        if (patientsRes.status === 200) {
            state.patients = await patientsRes.json();
            totalPatients = state.patients.length;
        }
        if (doctorsRes.status === 200) {
            state.doctors = await doctorsRes.json();
            totalDoctors = state.doctors.length;
        }
        if (appointmentsRes.status === 200) {
            state.appointments = await appointmentsRes.json();
            totalAppointments = state.appointments.length;
        }
        if (recordsRes.status === 200) {
            state.medicalRecords = await recordsRes.json();
            totalRecords = state.medicalRecords.length;
        }

        // Render dashboard widgets
        document.getElementById('stat-patients-count').innerText = totalPatients;
        document.getElementById('stat-doctors-count').innerText = totalDoctors;
        document.getElementById('stat-appointments-count').innerText = totalAppointments;
        document.getElementById('stat-records-count').innerText = totalRecords;

        // Render recent appointments in dashboard
        renderRecentAppointments();
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

function renderRecentAppointments() {
    const tbody = document.getElementById('recent-appointments-tbody');
    tbody.innerHTML = '';

    // Take top 5 recent appointments
    const sortedList = [...state.appointments]
        .sort((a, b) => new Date(b.appointmentTime) - new Date(a.appointmentTime))
        .slice(0, 5);

    if (sortedList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="no-data"><i class="material-icons">calendar_today</i>No appointments registered yet</td></tr>`;
        return;
    }

    sortedList.forEach(app => {
        const dateFormatted = new Date(app.appointmentTime).toLocaleString([], {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
        const statusClass = app.status ? app.status.toLowerCase() : 'scheduled';
        const docName = app.doctor ? `Dr. ${app.doctor.name}` : 'N/A';
        const patName = app.patient ? app.patient.name : 'N/A';

        tbody.innerHTML += `
            <tr>
                <td>
                    <div class="table-patient-info">
                        <span class="patient-name">${patName}</span>
                    </div>
                </td>
                <td>${docName}</td>
                <td>${dateFormatted}</td>
                <td><span class="badge ${statusClass}">${app.status || 'Scheduled'}</span></td>
                <td>${app.notes || '-'}</td>
            </tr>
        `;
    });
}

// Patients Handler
async function loadPatientsData() {
    const tbody = document.getElementById('patients-tbody');
    tbody.innerHTML = '<tr><td colspan="5" class="no-data"><i class="material-icons">sync</i>Loading...</td></tr>';
    
    try {
        const res = await fetch(`${API_BASE_URL}/patients`);
        if (res.status === 200) {
            state.patients = await res.json();
            renderPatientsTable();
        } else if (res.status === 204 || res.status === 404) {
            tbody.innerHTML = '<tr><td colspan="5" class="no-data"><i class="material-icons">people</i>No patients found</td></tr>';
        }
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data text-danger"><i class="material-icons">error</i>Error fetching patients list</td></tr>';
    }
}

function renderPatientsTable() {
    const tbody = document.getElementById('patients-tbody');
    tbody.innerHTML = '';
    
    if (state.patients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data"><i class="material-icons">people</i>No patients registered</td></tr>';
        return;
    }
    
    state.patients.forEach(pat => {
        tbody.innerHTML += `
            <tr>
                <td><strong>PT-${pat.id}</strong></td>
                <td>
                    <div class="table-patient-info">
                        <span class="patient-name">${pat.name}</span>
                        <span class="patient-subtext">${pat.email || ''}</span>
                    </div>
                </td>
                <td>${pat.age}</td>
                <td>${pat.phone}</td>
                <td>${pat.address || 'N/A'}</td>
            </tr>
        `;
    });
}

// Doctors Handler (With Pagination)
async function loadDoctorsData(page = 0) {
    const grid = document.getElementById('doctors-grid');
    grid.innerHTML = '<div style="grid-column: 1/-1" class="no-data"><i class="material-icons">sync</i>Loading...</div>';
    
    try {
        const res = await fetch(`${API_BASE_URL}/doctors/page/${page}/${state.doctorsPage.size}`);
        if (res.ok) {
            state.doctorsPage = await res.json();
            renderDoctorsGrid();
            renderDoctorsPagination();
        } else {
            // Fallback to fetch all if pagination fails
            const allRes = await fetch(`${API_BASE_URL}/doctors`);
            if (allRes.ok) {
                const list = await allRes.json();
                state.doctorsPage = {
                    content: list,
                    totalPages: 1,
                    number: 0,
                    size: list.length
                };
                renderDoctorsGrid();
                document.getElementById('doctors-pagination').innerHTML = '';
            }
        }
    } catch (e) {
        grid.innerHTML = '<div style="grid-column: 1/-1" class="no-data text-danger"><i class="material-icons">error</i>Failed to fetch doctors</div>';
    }
}

function renderDoctorsGrid() {
    const grid = document.getElementById('doctors-grid');
    grid.innerHTML = '';
    
    const docs = state.doctorsPage.content || [];
    if (docs.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1/-1" class="no-data"><i class="material-icons">medical_services</i>No doctors added yet</div>';
        return;
    }
    
    docs.forEach(doc => {
        const initials = doc.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        grid.innerHTML += `
            <div class="doctor-card">
                <div class="avatar-large">${initials}</div>
                <h4>Dr. ${doc.name}</h4>
                <div class="specialization">${doc.specialization}</div>
                <div class="info-row">
                    <span>Email</span>
                    <span>${doc.email}</span>
                </div>
                <div class="info-row">
                    <span>Phone</span>
                    <span>${doc.phone}</span>
                </div>
                <div class="info-row">
                    <span>OPD Room</span>
                    <span>Room ${doc.roomNumber}</span>
                </div>
                <div class="doctor-actions">
                    <button class="btn-secondary btn-icon delete" onclick="deleteDoctor(${doc.id})">
                        <i class="material-icons">delete</i>
                    </button>
                </div>
            </div>
        `;
    });
}

function renderDoctorsPagination() {
    const container = document.getElementById('doctors-pagination');
    container.innerHTML = '';
    const pg = state.doctorsPage;
    if (pg.totalPages <= 1) return;
    
    container.innerHTML = `
        <button class="pagination-btn" ${pg.number === 0 ? 'disabled' : ''} onclick="loadDoctorsData(${pg.number - 1})">
            <i class="material-icons">chevron_left</i>
        </button>
        <span class="pagination-info">Page ${pg.number + 1} of ${pg.totalPages}</span>
        <button class="pagination-btn" ${pg.number >= pg.totalPages - 1 ? 'disabled' : ''} onclick="loadDoctorsData(${pg.number + 1})">
            <i class="material-icons">chevron_right</i>
        </button>
    `;
}

async function deleteDoctor(id) {
    if (!confirm('Are you sure you want to remove this doctor from the records?')) return;
    
    try {
        const res = await fetch(`${API_BASE_URL}/doctors/${id}`, {
            method: 'DELETE'
        });
        if (res.status === 204 || res.ok) {
            showToast('Doctor deleted successfully.', 'success');
            loadDoctorsData(state.doctorsPage.number);
        } else {
            showToast('Error removing doctor.', 'error');
        }
    } catch (e) {
        showToast('Connection error while deleting doctor.', 'error');
    }
}

// Appointments Handler
async function loadAppointmentsData() {
    const tbody = document.getElementById('appointments-tbody');
    tbody.innerHTML = '<tr><td colspan="6" class="no-data"><i class="material-icons">sync</i>Loading...</td></tr>';
    
    try {
        const res = await fetch(`${API_BASE_URL}/appointments`);
        if (res.ok) {
            state.appointments = await res.json();
            renderAppointmentsTable(state.appointments);
        } else if (res.status === 204) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data"><i class="material-icons">calendar_today</i>No appointments booked</td></tr>';
        }
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data text-danger"><i class="material-icons">error</i>Error fetching appointments</td></tr>';
    }
}

function renderAppointmentsTable(list) {
    const tbody = document.getElementById('appointments-tbody');
    tbody.innerHTML = '';
    
    if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data"><i class="material-icons">calendar_today</i>No appointments match filters</td></tr>';
        return;
    }
    
    list.forEach(app => {
        const dateFormatted = new Date(app.appointmentTime).toLocaleString([], {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
        const statusClass = app.status ? app.status.toLowerCase() : 'scheduled';
        const docName = app.doctor ? `Dr. ${app.doctor.name}` : 'N/A';
        const patName = app.patient ? app.patient.name : 'N/A';
        
        let actionButtons = '';
        if (statusClass === 'scheduled') {
            actionButtons = `
                <div class="action-btn-group">
                    <button class="btn-icon" title="Mark as Completed" onclick="updateAppointmentStatus(${app.id}, 'Completed')">
                        <i class="material-icons">check</i>
                    </button>
                    <button class="btn-icon delete" title="Cancel Appointment" onclick="updateAppointmentStatus(${app.id}, 'Cancelled')">
                        <i class="material-icons">close</i>
                    </button>
                </div>
            `;
        } else {
            actionButtons = '<span style="font-size:12px; color:var(--color-text-muted);">No actions available</span>';
        }

        tbody.innerHTML += `
            <tr>
                <td><strong>APT-${app.id}</strong></td>
                <td>${patName}</td>
                <td>${docName}</td>
                <td>${dateFormatted}</td>
                <td><span class="badge ${statusClass}">${app.status || 'Scheduled'}</span></td>
                <td>${actionButtons}</td>
            </tr>
        `;
    });
}

async function filterAppointmentsByStatus(status) {
    if (status === 'all') {
        renderAppointmentsTable(state.appointments);
    } else {
        try {
            const res = await fetch(`${API_BASE_URL}/appointments/status/${status}`);
            if (res.status === 200) {
                const list = await res.json();
                renderAppointmentsTable(list);
            } else {
                renderAppointmentsTable([]);
            }
        } catch (e) {
            showToast('Error filtering appointments.', 'error');
        }
    }
}

async function updateAppointmentStatus(id, newStatus) {
    try {
        // Fetch current appointment
        const appRes = await fetch(`${API_BASE_URL}/appointments/${id}`);
        if (!appRes.ok) return;
        const app = await appRes.json();
        
        app.status = newStatus;
        
        // Put updated appointment
        const putRes = await fetch(`${API_BASE_URL}/appointments/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(app)
        });
        
        if (putRes.ok) {
            showToast(`Appointment status updated to ${newStatus}.`, 'success');
            loadAppointmentsData();
        } else {
            showToast('Failed to update status.', 'error');
        }
    } catch (e) {
        showToast('Connection error updating status.', 'error');
    }
}

// Medical Records Handler
async function loadRecordsData() {
    const tbody = document.getElementById('records-tbody');
    tbody.innerHTML = '<tr><td colspan="5" class="no-data"><i class="material-icons">sync</i>Loading...</td></tr>';
    
    try {
        const res = await fetch(`${API_BASE_URL}/medicalrecords`);
        if (res.ok) {
            state.medicalRecords = await res.json();
            renderRecordsTable(state.medicalRecords);
            populateRecordFilterDropdown();
        } else if (res.status === 204) {
            tbody.innerHTML = '<tr><td colspan="5" class="no-data"><i class="material-icons">assignment</i>No medical records found</td></tr>';
            populateRecordFilterDropdown();
        }
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data text-danger"><i class="material-icons">error</i>Error fetching records</td></tr>';
    }
}

function renderRecordsTable(list) {
    const tbody = document.getElementById('records-tbody');
    tbody.innerHTML = '';
    
    if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data"><i class="material-icons">assignment</i>No records to display</td></tr>';
        return;
    }
    
    list.forEach(rec => {
        const patName = rec.patient ? rec.patient.name : 'N/A';
        const patAge = rec.patient ? `Age: ${rec.patient.age}` : '';
        const patPhone = rec.patient ? rec.patient.phone : '';
        
        tbody.innerHTML += `
            <tr>
                <td><strong>REC-${rec.id}</strong></td>
                <td>
                    <div class="table-patient-info">
                        <span class="patient-name">${patName}</span>
                        <span class="patient-subtext">${patAge} | ${patPhone}</span>
                    </div>
                </td>
                <td><strong>${rec.diagnosis}</strong></td>
                <td><code style="color:var(--color-secondary);">${rec.prescription}</code></td>
            </tr>
        `;
    });
}

async function fetchRecordsByPatient(patientId) {
    const tbody = document.getElementById('records-tbody');
    tbody.innerHTML = '<tr><td colspan="5" class="no-data"><i class="material-icons">sync</i>Loading...</td></tr>';
    
    try {
        const res = await fetch(`${API_BASE_URL}/medicalrecords/patient/${patientId}`);
        if (res.status === 200) {
            const list = await res.json();
            renderRecordsTable(list);
        } else {
            renderRecordsTable([]);
        }
    } catch (e) {
        showToast('Error filtering patient records.', 'error');
    }
}

// -----------------------------------------------------------------------------
// Form Submit Submissions
// -----------------------------------------------------------------------------

async function handlePatientSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    
    const payload = {
        name: document.getElementById('pat-name').value,
        email: document.getElementById('pat-email').value,
        phone: document.getElementById('pat-phone').value,
        age: parseInt(document.getElementById('pat-age').value),
        address: document.getElementById('pat-address').value
    };

    try {
        const res = await fetch(`${API_BASE_URL}/patients`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (res.status === 201 || res.ok) {
            showToast('Patient registered successfully!', 'success');
            closeModal('patient-modal');
            if (state.activeTab === 'patients') loadPatientsData();
            else if (state.activeTab === 'dashboard') loadDashboardData();
        } else {
            showToast('Failed to register patient.', 'error');
        }
    } catch (err) {
        showToast('Server connection error.', 'error');
    } finally {
        btn.disabled = false;
    }
}

async function handleDoctorSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    
    const payload = {
        name: document.getElementById('doc-name').value,
        email: document.getElementById('doc-email').value,
        phone: document.getElementById('doc-phone').value,
        specialization: document.getElementById('doc-specialization').value,
        roomNumber: parseInt(document.getElementById('doc-room').value)
    };

    try {
        const res = await fetch(`${API_BASE_URL}/doctors`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (res.status === 201 || res.ok) {
            showToast('Doctor profile created successfully!', 'success');
            closeModal('doctor-modal');
            if (state.activeTab === 'doctors') loadDoctorsData(0);
            else if (state.activeTab === 'dashboard') loadDashboardData();
        } else {
            showToast('Failed to register doctor.', 'error');
        }
    } catch (err) {
        showToast('Server connection error.', 'error');
    } finally {
        btn.disabled = false;
    }
}

async function handleAppointmentSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    
    const patId = document.getElementById('app-patient-select').value;
    const docId = document.getElementById('app-doctor-select').value;
    const timeVal = document.getElementById('app-datetime').value;
    const notes = document.getElementById('app-notes').value;

    if (!patId || !docId) {
        showToast('Please select a patient and a doctor.', 'warning');
        btn.disabled = false;
        return;
    }

    const payload = {
        patient: { id: parseInt(patId) },
        doctor: { id: parseInt(docId) },
        appointmentTime: timeVal,
        status: 'Scheduled',
        notes: notes
    };

    try {
        const res = await fetch(`${API_BASE_URL}/appointments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (res.status === 201 || res.ok) {
            showToast('Appointment booked successfully!', 'success');
            closeModal('appointment-modal');
            if (state.activeTab === 'appointments') loadAppointmentsData();
            else if (state.activeTab === 'dashboard') loadDashboardData();
        } else {
            showToast('Failed to book appointment.', 'error');
        }
    } catch (err) {
        showToast('Server connection error.', 'error');
    } finally {
        btn.disabled = false;
    }
}

async function handleRecordSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    
    const patId = document.getElementById('record-patient-select').value;
    const diagnosis = document.getElementById('record-diagnosis').value;
    const prescription = document.getElementById('record-prescription').value;

    if (!patId) {
        showToast('Please select a patient.', 'warning');
        btn.disabled = false;
        return;
    }

    const payload = {
        patient: { id: parseInt(patId) },
        diagnosis: diagnosis,
        prescription: prescription
    };

    try {
        const res = await fetch(`${API_BASE_URL}/medicalrecords`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (res.status === 201 || res.ok) {
            showToast('Medical record added successfully!', 'success');
            closeModal('record-modal');
            if (state.activeTab === 'records') loadRecordsData();
            else if (state.activeTab === 'dashboard') loadDashboardData();
        } else {
            showToast('Failed to add medical record.', 'error');
        }
    } catch (err) {
        showToast('Server connection error.', 'error');
    } finally {
        btn.disabled = false;
    }
}
