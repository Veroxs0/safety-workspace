// ============================================================
//   SAFETY WORKSPACE ADMIN — API + UI Logic
//   Works with in-memory mock data when backend is offline.
//   Auto-switches to real Spring Boot API when running on :8080
// ============================================================

const API_BASE = 'http://localhost:8080/api';
let USE_MOCK = false;

// ======================== THEME & SIDEBAR TOGGLE ========================
const themeToggleBtn = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const sidebarToggleBtn = document.getElementById('sidebar-toggle');

// Sidebar toggle logic
sidebarToggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('sidebar-collapsed');
});

// Theme toggle logic
const savedTheme = localStorage.getItem('safety-theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

themeToggleBtn.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('safety-theme', newTheme);
  updateThemeIcon(newTheme);
  
  if(document.getElementById('page-analytics').classList.contains('active')) {
      renderAnalytics();
  }
});

function updateThemeIcon(theme) {
  if (theme === 'light') {
    themeIcon.className = 'ph-fill ph-moon'; 
  } else {
    themeIcon.className = 'ph-fill ph-sun';  
  }
}

function getCssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

// ======================== IN-MEMORY MOCK DB ========================

let mockDB = {
  users: [
    { id:1, firstName:'Ahmed',   lastName:'Hassan',   email:'ahmed@safety.com',   phone:'+20 100 111 2233', status:'ACTIVE',    jobId:1, jobTitle:'Safety Engineer',  roleId:1, roleName:'Inspector', isManager:false },
    { id:2, firstName:'Sara',    lastName:'Ali',      email:'sara@safety.com',    phone:'+20 100 222 3344', status:'ACTIVE',    jobId:2, jobTitle:'Field Officer',    roleId:2, roleName:'Officer',   isManager:false },
    { id:3, firstName:'Mohamed', lastName:'Khaled',   email:'mkhaled@safety.com', phone:'+20 100 333 4455', status:'INACTIVE',  jobId:null, jobTitle:null,           roleId:1, roleName:'Inspector', isManager:false },
    { id:4, firstName:'Layla',   lastName:'Ibrahim',  email:'layla@safety.com',   phone:'+20 100 444 5566', status:'ACTIVE',    jobId:3, jobTitle:'Risk Analyst',     roleId:3, roleName:'Analyst',   isManager:false },
  ],
  managers: [
    { id:10, firstName:'Khaled',  lastName:'Mahmoud',  email:'khaled.m@safety.com', phone:'+20 100 555 6677', status:'ACTIVE', jobId:1, jobTitle:'Safety Engineer', roleId:null, roleName:null, isManager:true },
    { id:11, firstName:'Nour',    lastName:'Samir',    email:'nour.s@safety.com',   phone:'+20 100 666 7788', status:'ACTIVE', jobId:null, jobTitle:null,           roleId:null, roleName:null, isManager:true },
  ],
  departments: [
    { id:1, name:'Safety & Health',  description:'Handles all safety protocols and health initiatives', jobCount:2 },
    { id:2, name:'Field Operations', description:'On-site field safety monitoring and response',        jobCount:1 },
    { id:3, name:'Risk Management',  description:'Evaluates and mitigates organizational risk',         jobCount:1 },
  ],
  jobs: [
    { id:1, title:'Safety Engineer', description:'Designs and implements safety systems',      departmentId:1, departmentName:'Safety & Health' },
    { id:2, title:'Field Officer',   description:'Conducts on-site safety inspections',        departmentId:2, departmentName:'Field Operations' },
    { id:3, title:'Risk Analyst',    description:'Analyzes operational risks and reports',     departmentId:3, departmentName:'Risk Management'  },
    { id:4, title:'Safety Trainer',  description:'Delivers safety training courses to staff', departmentId:1, departmentName:'Safety & Health'  },
  ],
  roles: [
    { id:1, name:'Inspector',  description:'Inspects site safety compliance'      },
    { id:2, name:'Officer',    description:'Responds to safety incidents'          },
    { id:3, name:'Analyst',    description:'Analyzes data and produces reports'    },
    { id:4, name:'Trainer',    description:'Delivers training and certifications'  },
  ],
  courses: [
    { id:1, title:'Fire Safety Fundamentals',   description:'Basics of fire prevention', category:'Fire Safety',     level:'BEGINNER',     status:'PUBLISHED' },
    { id:2, title:'Chemical Hazard Awareness',  description:'Handling of chemicals',     category:'Chemical Safety', level:'INTERMEDIATE', status:'PUBLISHED' },
    { id:3, title:'Emergency Response Basics',  description:'Emergency protocols',       category:'Emergency',       level:'BEGINNER',     status:'DRAFT'     },
  ],
  modules: [
    { id:1, courseId:1, title:'Introduction to Fire',        description:'Overview',       videoType:'VIDEO_LINK',   videoSource:'https://www.youtube.com/watch?v=example1', videoFilename:null, durationSeconds:1200, orderIndex:1 },
    { id:2, courseId:1, title:'Types of Extinguishers',      description:'Equipment',      videoType:'VIDEO_UPLOAD', videoSource:'/uploads/courses/1/ext.mp4', videoFilename:'extinguishers.mp4', durationSeconds:900, orderIndex:2 },
    { id:3, courseId:1, title:'Evacuation Procedures',       description:'Exit protocols', videoType:'VIDEO_LINK',   videoSource:'https://vimeo.com/example2', videoFilename:null, durationSeconds:600, orderIndex:3 },
    { id:4, courseId:2, title:'Chemical Classifications',    description:'MSDS overview',  videoType:'VIDEO_LINK',   videoSource:'https://www.youtube.com/watch?v=example3', videoFilename:null, durationSeconds:1800, orderIndex:1 },
    { id:5, courseId:2, title:'PPE for Chemical Hazards',    description:'Gear up',        videoType:'VIDEO_UPLOAD', videoSource:'/uploads/courses/2/ppe.mp4', videoFilename:'ppe_chemical.mp4', durationSeconds:1500, orderIndex:2 },
  ],
  _next: 20,
};
function nid() { return mockDB._next++; }

const mockApi = {
  getUsers:      async () => mockDB.users.filter(u => !u.isManager),
  getManagers:   async () => [...mockDB.managers],
  createUser:    async (d) => { const u={...d,id:nid()}; mockDB.users.push(u); return u; },
  updateUser:    async (id,d) => { const i=mockDB.users.findIndex(x=>x.id===id); if(i<0)throw new Error('Not found'); mockDB.users[i]={...mockDB.users[i],...d,id}; return mockDB.users[i]; },
  deleteUser:    async (id) => { mockDB.users=mockDB.users.filter(x=>x.id!==id); mockDB.managers=mockDB.managers.filter(x=>x.id!==id); },
  createManager: async (d) => { const m={...d,id:nid(),isManager:true}; mockDB.managers.push(m); return m; },
  updateManager: async (id,d) => { const i=mockDB.managers.findIndex(x=>x.id===id); if(i<0)throw new Error('Not found'); mockDB.managers[i]={...mockDB.managers[i],...d,id}; return mockDB.managers[i]; },

  getDepartments: async () => mockDB.departments.map(d=>({...d, jobCount:mockDB.jobs.filter(j=>j.departmentId===d.id).length})),
  createDept:     async (d) => { const nd={...d,id:nid(),jobCount:0}; mockDB.departments.push(nd); return nd; },
  updateDept:     async (id,d) => { const i=mockDB.departments.findIndex(x=>x.id===id); if(i<0)throw new Error('Not found'); mockDB.departments[i]={...mockDB.departments[i],...d,id}; return mockDB.departments[i]; },
  deleteDept:     async (id) => { mockDB.jobs.forEach(j=>{if(j.departmentId===id){j.departmentId=null;j.departmentName=null;}}); mockDB.departments=mockDB.departments.filter(x=>x.id!==id); },

  getJobs:   async () => [...mockDB.jobs],
  createJob: async (d) => { const dept=mockDB.departments.find(x=>x.id===d.departmentId); const j={...d,id:nid(),departmentName:dept?.name||null}; mockDB.jobs.push(j); return j; },
  updateJob: async (id,d) => { const i=mockDB.jobs.findIndex(x=>x.id===id); if(i<0)throw new Error('Not found'); const dept=mockDB.departments.find(x=>x.id===d.departmentId); mockDB.jobs[i]={...mockDB.jobs[i],...d,id,departmentName:dept?.name||null}; return mockDB.jobs[i]; },
  deleteJob: async (id) => { mockDB.users.forEach(u=>{if(u.jobId===id){u.jobId=null;u.jobTitle=null;}}); mockDB.managers.forEach(u=>{if(u.jobId===id){u.jobId=null;u.jobTitle=null;}}); mockDB.jobs=mockDB.jobs.filter(x=>x.id!==id); },

  getRoles:   async () => [...mockDB.roles],
  createRole: async (d) => { const r={...d,id:nid()}; mockDB.roles.push(r); return r; },
  updateRole: async (id,d) => { const i=mockDB.roles.findIndex(x=>x.id===id); if(i<0)throw new Error('Not found'); mockDB.roles[i]={...mockDB.roles[i],...d,id}; return mockDB.roles[i]; },
  deleteRole: async (id) => { mockDB.users.forEach(u=>{if(u.roleId===id){u.roleId=null;u.roleName=null;}}); mockDB.roles=mockDB.roles.filter(x=>x.id!==id); },

  getCourses:   async () => mockDB.courses.map(c=>({...c, moduleCount:mockDB.modules.filter(m=>m.courseId===c.id).length})),
  createCourse: async (d) => { const c={...d,id:nid(),moduleCount:0}; mockDB.courses.push(c); return c; },
  updateCourse: async (id,d) => { const i=mockDB.courses.findIndex(x=>x.id===id); if(i<0)throw new Error('Not found'); mockDB.courses[i]={...mockDB.courses[i],...d,id}; return mockDB.courses[i]; },
  deleteCourse: async (id) => { mockDB.modules=mockDB.modules.filter(m=>m.courseId!==id); mockDB.courses=mockDB.courses.filter(x=>x.id!==id); },

  getModules:       async (cid) => mockDB.modules.filter(m=>m.courseId===cid).sort((a,b)=>a.orderIndex-b.orderIndex),
  createModuleLink: async (cid,d) => { const m={...d,id:nid(),courseId:cid,videoType:'VIDEO_LINK'}; mockDB.modules.push(m); return m; },
  createModuleUpload: async (cid,formData) => { const m={id:nid(),courseId:cid,title:formData.get('title'),description:formData.get('description'),videoType:'VIDEO_UPLOAD',videoSource:'/uploads/mock.mp4',videoFilename:formData.get('videoFile')?.name||'video.mp4',durationSeconds:parseInt(formData.get('durationSeconds'))||null,orderIndex:parseInt(formData.get('orderIndex'))||1}; mockDB.modules.push(m); return m; },
  updateModule: async (id,d) => { const i=mockDB.modules.findIndex(x=>x.id===id); if(i<0)throw new Error('Not found'); mockDB.modules[i]={...mockDB.modules[i],...d,id}; return mockDB.modules[i]; },
  deleteModule: async (id) => { mockDB.modules=mockDB.modules.filter(x=>x.id!==id); },
};

// ======================== REAL API ========================

async function apiRequest(method, endpoint, body=null) {
  const opts = { method, headers:{'Content-Type':'application/json'} };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${API_BASE}${endpoint}`, opts);
  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'API error');
  return json.data;
}
const realApi = {
  getUsers:       () => apiRequest('GET','/users'),
  getManagers:    () => apiRequest('GET','/users/managers'),
  createUser:     (d) => apiRequest('POST','/users',d),
  updateUser:     (id,d) => apiRequest('PUT',`/users/${id}`,d),
  deleteUser:     (id) => apiRequest('DELETE',`/users/${id}`),
  createManager:  (d) => apiRequest('POST','/users',{...d,isManager:true}),
  updateManager:  (id,d) => apiRequest('PUT',`/users/${id}`,d),
  getDepartments: () => apiRequest('GET','/departments'),
  createDept:     (d) => apiRequest('POST','/departments',d),
  updateDept:     (id,d) => apiRequest('PUT',`/departments/${id}`,d),
  deleteDept:     (id) => apiRequest('DELETE',`/departments/${id}`),
  getJobs:        () => apiRequest('GET','/jobs'),
  createJob:      (d) => apiRequest('POST','/jobs',d),
  updateJob:      (id,d) => apiRequest('PUT',`/jobs/${id}`,d),
  deleteJob:      (id) => apiRequest('DELETE',`/jobs/${id}`),
  getRoles:       () => apiRequest('GET','/roles'),
  createRole:     (d) => apiRequest('POST','/roles',d),
  updateRole:     (id,d) => apiRequest('PUT',`/roles/${id}`,d),
  deleteRole:     (id) => apiRequest('DELETE',`/roles/${id}`),
  getCourses:     () => apiRequest('GET','/courses'),
  createCourse:   (d) => apiRequest('POST','/courses',d),
  updateCourse:   (id,d) => apiRequest('PUT',`/courses/${id}`,d),
  deleteCourse:   (id) => apiRequest('DELETE',`/courses/${id}`),
  getModules:     (cid) => apiRequest('GET',`/courses/${cid}/modules`),
  createModuleLink:(cid,d) => apiRequest('POST',`/courses/${cid}/modules/link`,d),
  updateModule:   (id,d) => apiRequest('PUT',`/courses/modules/${id}`,d),
  deleteModule:   (id) => apiRequest('DELETE',`/courses/modules/${id}`),
  async createModuleUpload(courseId, formData) {
    const res = await fetch(`${API_BASE}/courses/${courseId}/modules/upload`,{method:'POST',body:formData});
    const json = await res.json();
    if (!json.success) throw new Error(json.message||'Upload failed');
    return json.data;
  }
};

// Auto-proxy: try real API first, fallback to mock
const api = new Proxy({}, {
  get(_,key) {
    return async (...args) => {
      if (USE_MOCK) return mockApi[key](...args);
      try { return await realApi[key](...args); }
      catch(e) {
        if (e instanceof TypeError || (e.message||'').includes('fetch') || (e.message||'').includes('Failed')) {
          if (!USE_MOCK) { USE_MOCK=true; showBanner(); }
          return mockApi[key](...args);
        }
        throw e;
      }
    };
  }
});

function showBanner() {
  if (document.getElementById('dev-banner')) return;
  const b = document.createElement('div');
  b.id = 'dev-banner';
  b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;background:#f97316;color:#fff;text-align:center;padding:5px 16px;font-size:12.5px;font-family:monospace;letter-spacing:0.06em;font-weight:600;';
  b.innerHTML = '<i class="ph-fill ph-lightning"></i> DEMO MODE &mdash; Backend not running. Using mock data. Start Spring Boot on :8080 for live API.';
  document.body.prepend(b);
  const topbar = document.querySelector('.topbar');
  const sidebar = document.querySelector('.sidebar');
  if (topbar) topbar.style.top = '30px';
  if (sidebar) sidebar.style.top = '30px';
}

// ======================== STATE ========================
let state = { users:[], managers:[], departments:[], jobs:[], roles:[], courses:[], modules:[], editingId:null, currentCourseId:null };

// ======================== NAVIGATION ========================
function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const page = document.getElementById('page-'+pageId);
  if (page) page.classList.add('active');
  document.querySelectorAll('[data-page="'+pageId+'"]').forEach(n => n.classList.add('active'));
  const titles = {dashboard:'Dashboard',users:'Users',managers:'Managers',departments:'Departments',jobs:'Jobs',roles:'Roles',courses:'Courses'};
  document.getElementById('breadcrumb-page').textContent = titles[pageId]||pageId;
  document.getElementById('topbar-title').textContent = titles[pageId]||pageId;
  loadPage(pageId);
}

async function loadPage(id) {
  try {
    if      (id==='dashboard')   await loadDashboard();
    else if (id==='users')       await loadUsers();
    else if (id==='managers')    await loadManagers();
    else if (id==='departments') await loadDepartments();
    else if (id==='jobs')        await loadJobs();
    else if (id==='roles')       await loadRoles();
    else if (id==='courses')     await loadCourses();
    else if (id==='analytics')   await loadAnalytics();
  } catch(e) { showToast(e.message||'Error loading page','error'); }
}

// ======================== DASHBOARD ========================
async function loadDashboard() {
  const [users,managers,depts,jobs,roles,courses] = await Promise.all([
    api.getUsers(), api.getManagers(), api.getDepartments(),
    api.getJobs(), api.getRoles(), api.getCourses()
  ]);
  state.users=users; state.managers=managers; state.departments=depts;
  state.jobs=jobs; state.roles=roles; state.courses=courses;
  document.getElementById('stat-users').textContent    = users.length;
  document.getElementById('stat-managers').textContent = managers.length;
  document.getElementById('stat-depts').textContent    = depts.length;
  document.getElementById('stat-jobs').textContent     = jobs.length;
  document.getElementById('stat-roles').textContent    = roles.length;
  document.getElementById('stat-courses').textContent  = courses.length;
}

// ======================== USERS ========================
async function loadUsers() {
  setLoading('users-tbody',7);
  const [users,jobs,roles] = await Promise.all([api.getUsers(),api.getJobs(),api.getRoles()]);
  state.users=users; state.jobs=jobs; state.roles=roles;
  renderUsersTable(users);
}
function renderUsersTable(users) {
  const tbody = document.getElementById('users-tbody');
  document.getElementById('users-count').textContent = users.length;
  if (!users.length) { tbody.innerHTML = emptyRow(7,'<i class="ph ph-users"></i>','No users yet. Click <strong>+ Add User</strong> to get started.'); return; }
  tbody.innerHTML = users.map(u=>`
    <tr>
      <td class="td-id">#${u.id}</td>
      <td class="td-name">${esc(u.firstName)} ${esc(u.lastName)}</td>
      <td class="td-email">${esc(u.email)}</td>
      <td>${u.jobTitle?`<span class="badge badge-blue">${esc(u.jobTitle)}</span>`:`<span class="badge badge-gray">Unassigned</span>`}</td>
      <td>${u.roleName?`<span class="badge badge-orange">${esc(u.roleName)}</span>`:`<span class="badge badge-gray">Unassigned</span>`}</td>
      <td>${statusBadge(u.status)}</td>
      <td><div class="actions">
        <button class="btn-icon success" onclick="openEditUser(${u.id})" title="Edit" data-speak="تعديل بيانات المستخدم ده"><i class="ph ph-pencil-simple"></i></button>
        <button class="btn-icon danger" onclick="confirmDelete('user',${u.id},'${esc(u.firstName)} ${esc(u.lastName)}')" title="Delete" data-speak="مسح المستخدم ده من النظام"><i class="ph ph-trash"></i></button>
      </div></td>
    </tr>`).join('');
}
function openAddUser() {
  state.editingId=null;
  document.getElementById('user-modal-title').innerHTML='<i class="ph-fill ph-user-plus" style="margin-right:8px;color:var(--accent)"></i> Add User';
  document.getElementById('user-form').reset();
  populateSelect('user-jobId', state.jobs,'title','— No Job —');
  populateSelect('user-roleId',state.roles,'name','— No Role —');
  openModal('user-modal');
}
function openEditUser(id) {
  const u = state.users.find(x=>x.id===id); if(!u) return;
  state.editingId=id;
  document.getElementById('user-modal-title').innerHTML='<i class="ph-fill ph-pencil-simple" style="margin-right:8px;color:var(--accent)"></i> Edit User';
  populateSelect('user-jobId', state.jobs,'title','— No Job —');
  populateSelect('user-roleId',state.roles,'name','— No Role —');
  setFields({'user-firstName':u.firstName,'user-lastName':u.lastName,'user-email':u.email,'user-phone':u.phone||'','user-status':u.status,'user-jobId':u.jobId||'','user-roleId':u.roleId||''});
  openModal('user-modal');
}
async function saveUser() {
  const d={firstName:val('user-firstName'),lastName:val('user-lastName'),email:val('user-email'),phone:val('user-phone'),status:val('user-status'),jobId:intVal('user-jobId'),roleId:intVal('user-roleId'),isManager:false};
  if(!d.firstName||!d.lastName||!d.email){showToast('First name, last name and email are required','error');return;}
  try {
    if(state.editingId) await api.updateUser(state.editingId,d); else await api.createUser(d);
    closeModal('user-modal'); await loadUsers(); showToast(state.editingId?'User updated ✓':'User created ✓','success');
  } catch(e){showToast(e.message,'error');}
}

// ======================== MANAGERS ========================
async function loadManagers() {
  setLoading('managers-tbody',6);
  const [managers,jobs,roles] = await Promise.all([api.getManagers(),api.getJobs(),api.getRoles()]);
  state.managers=managers; state.jobs=jobs; state.roles=roles;
  renderManagersTable(managers);
}
function renderManagersTable(managers) {
  const tbody = document.getElementById('managers-tbody');
  document.getElementById('managers-count').textContent = managers.length;
  if (!managers.length) { tbody.innerHTML = emptyRow(6,'<i class="ph ph-user-tie"></i>','No managers yet. Click <strong>+ Add Manager</strong>.'); return; }
  tbody.innerHTML = managers.map(m=>`
    <tr>
      <td class="td-id">#${m.id}</td>
      <td class="td-name">${esc(m.firstName)} ${esc(m.lastName)}</td>
      <td class="td-email">${esc(m.email)}</td>
      <td>${m.jobTitle?`<span class="badge badge-blue">${esc(m.jobTitle)}</span>`:`<span class="badge badge-gray">Unassigned</span>`}</td>
      <td>${statusBadge(m.status)}</td>
      <td><div class="actions">
        <button class="btn-icon success" onclick="openEditManager(${m.id})" title="Edit" data-speak="تعديل بيانات المدير ده"><i class="ph ph-pencil-simple"></i></button>
        <button class="btn-icon danger" onclick="confirmDelete('user',${m.id},'${esc(m.firstName)} ${esc(m.lastName)}')" title="Delete" data-speak="مسح المدير ده من النظام"><i class="ph ph-trash"></i></button>
      </div></td>
    </tr>`).join('');
}
function openAddManager() {
  state.editingId=null;
  document.getElementById('manager-modal-title').innerHTML='<i class="ph-fill ph-user-plus" style="margin-right:8px;color:var(--accent)"></i> Add Manager';
  document.getElementById('manager-form').reset();
  populateSelect('manager-jobId', state.jobs,'title','— No Job —');
  populateSelect('manager-roleId',state.roles,'name','— No Role —');
  openModal('manager-modal');
}
function openEditManager(id) {
  const m = state.managers.find(x=>x.id===id); if(!m) return;
  state.editingId=id;
  document.getElementById('manager-modal-title').innerHTML='<i class="ph-fill ph-pencil-simple" style="margin-right:8px;color:var(--accent)"></i> Edit Manager';
  populateSelect('manager-jobId', state.jobs,'title','— No Job —');
  populateSelect('manager-roleId',state.roles,'name','— No Role —');
  setFields({'manager-firstName':m.firstName,'manager-lastName':m.lastName,'manager-email':m.email,'manager-phone':m.phone||'','manager-status':m.status,'manager-jobId':m.jobId||'','manager-roleId':m.roleId||''});
  openModal('manager-modal');
}
async function saveManager() {
  const d={firstName:val('manager-firstName'),lastName:val('manager-lastName'),email:val('manager-email'),phone:val('manager-phone'),status:val('manager-status'),jobId:intVal('manager-jobId'),roleId:intVal('manager-roleId'),isManager:true};
  if(!d.firstName||!d.lastName||!d.email){showToast('First name, last name and email are required','error');return;}
  try {
    if(state.editingId) await api.updateManager(state.editingId,d); else await api.createManager(d);
    closeModal('manager-modal'); await loadManagers(); showToast(state.editingId?'Manager updated ✓':'Manager created ✓','success');
  } catch(e){showToast(e.message,'error');}
}

// ======================== DEPARTMENTS ========================
async function loadDepartments() {
  setLoading('departments-tbody',5);
  state.departments = await api.getDepartments();
  renderDeptsTable(state.departments);
}
function renderDeptsTable(depts) {
  const tbody = document.getElementById('departments-tbody');
  document.getElementById('departments-count').textContent = depts.length;
  if (!depts.length) { tbody.innerHTML = emptyRow(5,'<i class="ph ph-buildings"></i>','No departments yet. Click <strong>+ Add Department</strong>.'); return; }
  tbody.innerHTML = depts.map(d=>`
    <tr>
      <td class="td-id">#${d.id}</td>
      <td class="td-name">${esc(d.name)}</td>
      <td>${d.description?esc(d.description):'<span style="color:var(--text-muted)">—</span>'}</td>
      <td><span class="badge badge-blue">${d.jobCount} job${d.jobCount!==1?'s':''}</span></td>
      <td><div class="actions">
        <button class="btn-icon success" onclick="openEditDept(${d.id})" title="Edit" data-speak="تعديل اسم أو بيانات القسم ده"><i class="ph ph-pencil-simple"></i></button>
        <button class="btn-icon danger" onclick="confirmDelete('department',${d.id},'${esc(d.name)}')" title="Delete" data-speak="مسح القسم ده بالكامل"><i class="ph ph-trash"></i></button>
      </div></td>
    </tr>`).join('');
}
function openAddDept() {
  state.editingId=null;
  document.getElementById('dept-modal-title').innerHTML='<i class="ph-fill ph-buildings" style="margin-right:8px;color:var(--accent)"></i> Add Department';
  document.getElementById('dept-form').reset();
  openModal('dept-modal');
}
function openEditDept(id) {
  const d=state.departments.find(x=>x.id===id); if(!d) return;
  state.editingId=id;
  document.getElementById('dept-modal-title').innerHTML='<i class="ph-fill ph-pencil-simple" style="margin-right:8px;color:var(--accent)"></i> Edit Department';
  setFields({'dept-name':d.name,'dept-description':d.description||''});
  openModal('dept-modal');
}
async function saveDept() {
  const d={name:val('dept-name'),description:val('dept-description')};
  if(!d.name){showToast('Department name is required','error');return;}
  try {
    if(state.editingId) await api.updateDept(state.editingId,d); else await api.createDept(d);
    closeModal('dept-modal'); await loadDepartments(); showToast(state.editingId?'Department updated ✓':'Department created ✓','success');
  } catch(e){showToast(e.message,'error');}
}

// ======================== JOBS ========================
async function loadJobs() {
  setLoading('jobs-tbody',5);
  const [jobs,depts] = await Promise.all([api.getJobs(),api.getDepartments()]);
  state.jobs=jobs; state.departments=depts;
  renderJobsTable(jobs);
}
function renderJobsTable(jobs) {
  const tbody = document.getElementById('jobs-tbody');
  document.getElementById('jobs-count').textContent = jobs.length;
  if (!jobs.length) { tbody.innerHTML = emptyRow(5,'<i class="ph ph-briefcase"></i>','No jobs yet. Click <strong>+ Add Job</strong>.'); return; }
  tbody.innerHTML = jobs.map(j=>`
    <tr>
      <td class="td-id">#${j.id}</td>
      <td class="td-name">${esc(j.title)}</td>
      <td>${j.departmentName?`<span class="badge badge-blue">${esc(j.departmentName)}</span>`:`<span class="badge badge-gray">Unassigned</span>`}</td>
      <td>${j.description?esc(j.description):'<span style="color:var(--text-muted)">—</span>'}</td>
      <td><div class="actions">
        <button class="btn-icon success" onclick="openEditJob(${j.id})" title="Edit" data-speak="تعديل بيانات الوظيفة"><i class="ph ph-pencil-simple"></i></button>
        <button class="btn-icon danger" onclick="confirmDelete('job',${j.id},'${esc(j.title)}')" title="Delete" data-speak="مسح الوظيفة من الموقع"><i class="ph ph-trash"></i></button>
      </div></td>
    </tr>`).join('');
}
function openAddJob() {
  state.editingId=null;
  document.getElementById('job-modal-title').innerHTML='<i class="ph-fill ph-briefcase" style="margin-right:8px;color:var(--accent)"></i> Add Job';
  document.getElementById('job-form').reset();
  populateSelect('job-departmentId',state.departments,'name','— No Department —');
  openModal('job-modal');
}
function openEditJob(id) {
  const j=state.jobs.find(x=>x.id===id); if(!j) return;
  state.editingId=id;
  document.getElementById('job-modal-title').innerHTML='<i class="ph-fill ph-pencil-simple" style="margin-right:8px;color:var(--accent)"></i> Edit Job';
  populateSelect('job-departmentId',state.departments,'name','— No Department —');
  setFields({'job-title':j.title,'job-description':j.description||'','job-departmentId':j.departmentId||''});
  openModal('job-modal');
}
async function saveJob() {
  const d={title:val('job-title'),description:val('job-description'),departmentId:intVal('job-departmentId')};
  if(!d.title){showToast('Job title is required','error');return;}
  try {
    if(state.editingId) await api.updateJob(state.editingId,d); else await api.createJob(d);
    closeModal('job-modal'); await loadJobs(); showToast(state.editingId?'Job updated ✓':'Job created ✓','success');
  } catch(e){showToast(e.message,'error');}
}

// ======================== ROLES ========================
async function loadRoles() {
  setLoading('roles-tbody',4);
  state.roles = await api.getRoles();
  renderRolesTable(state.roles);
}
function renderRolesTable(roles) {
  const tbody = document.getElementById('roles-tbody');
  document.getElementById('roles-count').textContent = roles.length;
  if (!roles.length) { tbody.innerHTML = emptyRow(4,'<i class="ph ph-identification-badge"></i>','No roles yet. Click <strong>+ Add Role</strong>.'); return; }
  tbody.innerHTML = roles.map(r=>`
    <tr>
      <td class="td-id">#${r.id}</td>
      <td class="td-name">${esc(r.name)}</td>
      <td>${r.description?esc(r.description):'<span style="color:var(--text-muted)">—</span>'}</td>
      <td><div class="actions">
        <button class="btn-icon success" onclick="openEditRole(${r.id})" title="Edit" data-speak="تعديل الصلاحية أو الدور ده"><i class="ph ph-pencil-simple"></i></button>
        <button class="btn-icon danger" onclick="confirmDelete('role',${r.id},'${esc(r.name)}')" title="Delete" data-speak="مسح الدور ده تماما"><i class="ph ph-trash"></i></button>
      </div></td>
    </tr>`).join('');
}
function openAddRole() {
  state.editingId=null;
  document.getElementById('role-modal-title').innerHTML='<i class="ph-fill ph-identification-badge" style="margin-right:8px;color:var(--accent)"></i> Add Role';
  document.getElementById('role-form').reset();
  openModal('role-modal');
}
function openEditRole(id) {
  const r=state.roles.find(x=>x.id===id); if(!r) return;
  state.editingId=id;
  document.getElementById('role-modal-title').innerHTML='<i class="ph-fill ph-pencil-simple" style="margin-right:8px;color:var(--accent)"></i> Edit Role';
  setFields({'role-name':r.name,'role-description':r.description||''});
  openModal('role-modal');
}
async function saveRole() {
  const d={name:val('role-name'),description:val('role-description')};
  if(!d.name){showToast('Role name is required','error');return;}
  try {
    if(state.editingId) await api.updateRole(state.editingId,d); else await api.createRole(d);
    closeModal('role-modal'); await loadRoles(); showToast(state.editingId?'Role updated ✓':'Role created ✓','success');
  } catch(e){showToast(e.message,'error');}
}

// ======================== COURSES ========================
async function loadCourses() {
  setLoading('courses-tbody',6);
  state.courses = await api.getCourses();
  renderCoursesTable(state.courses);
}
function renderCoursesTable(courses) {
  const tbody = document.getElementById('courses-tbody');
  document.getElementById('courses-count').textContent = courses.length;
  if (!courses.length) { tbody.innerHTML = emptyRow(6,'<i class="ph ph-books"></i>','No courses yet. Click <strong>+ Add Course</strong>.'); return; }
  tbody.innerHTML = courses.map(c=>`
    <tr>
      <td class="td-id">#${c.id}</td>
      <td class="td-name">${esc(c.title)}</td>
      <td>${c.category?esc(c.category):'<span style="color:var(--text-muted)">—</span>'}</td>
      <td>${c.level?`<span class="badge badge-blue">${c.level}</span>`:`<span class="badge badge-gray">—</span>`}</td>
      <td><span class="badge ${c.status==='PUBLISHED'?'badge-green':c.status==='DRAFT'?'badge-orange':'badge-gray'}">${c.status}</span></td>
      <td><div class="actions">
        <button class="btn-icon" onclick="openModulesPage(${c.id},'${esc(c.title)}')" title="Modules" style="color:var(--blue);border-color:rgba(59,130,246,0.3)" data-speak="فتح الفيديوهات الخاصة بالكورس ده"><i class="ph ph-package"></i></button>
        <button class="btn-icon success" onclick="openEditCourse(${c.id})" title="Edit" data-speak="تعديل اسم أو تفاصيل الكورس"><i class="ph ph-pencil-simple"></i></button>
        <button class="btn-icon danger" onclick="confirmDelete('course',${c.id},'${esc(c.title)}')" title="Delete" data-speak="مسح الكورس بالكامل"><i class="ph ph-trash"></i></button>
      </div></td>
    </tr>`).join('');
}
function openAddCourse() {
  state.editingId=null;
  document.getElementById('course-modal-title').innerHTML='<i class="ph-fill ph-books" style="margin-right:8px;color:var(--accent)"></i> Add Course';
  document.getElementById('course-form').reset();
  openModal('course-modal');
}
function openEditCourse(id) {
  const c=state.courses.find(x=>x.id===id); if(!c) return;
  state.editingId=id;
  document.getElementById('course-modal-title').innerHTML='<i class="ph-fill ph-pencil-simple" style="margin-right:8px;color:var(--accent)"></i> Edit Course';
  setFields({'course-title':c.title,'course-description':c.description||'','course-category':c.category||'','course-level':c.level||'','course-status':c.status});
  openModal('course-modal');
}
async function saveCourse() {
  const d={title:val('course-title'),description:val('course-description'),category:val('course-category'),level:val('course-level'),status:val('course-status')};
  if(!d.title){showToast('Course title is required','error');return;}
  try {
    if(state.editingId) await api.updateCourse(state.editingId,d); else await api.createCourse(d);
    closeModal('course-modal'); await loadCourses(); showToast(state.editingId?'Course updated ✓':'Course created ✓','success');
  } catch(e){showToast(e.message,'error');}
}

// ======================== MODULES ========================
async function openModulesPage(courseId, courseTitle) {
  state.currentCourseId=courseId;
  document.getElementById('modules-course-name').textContent=courseTitle;
  document.getElementById('breadcrumb-page').textContent=`Courses / ${courseTitle}`;
  document.getElementById('topbar-title').textContent=`Modules — ${courseTitle}`;
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.querySelectorAll('[data-page="courses"]').forEach(n=>n.classList.add('active'));
  document.getElementById('page-modules').classList.add('active');
  await loadModules(courseId);
}
async function loadModules(cid) {
  setLoading('modules-tbody',5);
  state.modules = await api.getModules(cid);
  renderModulesTable(state.modules);
}
function renderModulesTable(modules) {
  const tbody = document.getElementById('modules-tbody');
  document.getElementById('modules-count').textContent = modules.length;
  if (!modules.length) { tbody.innerHTML = emptyRow(5,'<i class="ph ph-film-strip"></i>','No modules yet. Click <strong>+ Add Module</strong>.'); return; }
  tbody.innerHTML = modules.map(m=>`
    <tr>
      <td class="td-id">#${m.id}</td>
      <td><span class="badge badge-gray">${m.orderIndex}</span></td>
      <td class="td-name">${esc(m.title)}</td>
      <td>
        ${m.videoType==='VIDEO_LINK'
          ?`<span class="badge badge-blue"><i class="ph-fill ph-link"></i> Link</span> <span style="font-size:12px;color:var(--text-muted);margin-left:6px">${(m.videoSource||'').substring(0,45)}${(m.videoSource||'').length>45?'...':''}</span>`
          :m.videoType==='VIDEO_UPLOAD'
          ?`<span class="badge badge-green"><i class="ph-fill ph-folder-open"></i> Upload</span> <span style="font-size:12px;color:var(--text-muted);margin-left:6px">${esc(m.videoFilename||'')}</span>`
          :`<span class="badge badge-gray">—</span>`}
      </td>
      <td><div class="actions">
        <button class="btn-icon success" onclick="openEditModule(${m.id})" title="Edit" data-speak="تعديل بيانات الفيديو ده"><i class="ph ph-pencil-simple"></i></button>
        <button class="btn-icon danger" onclick="confirmDelete('module',${m.id},'${esc(m.title)}')" title="Delete" data-speak="مسح الفيديو ده"><i class="ph ph-trash"></i></button>
      </div></td>
    </tr>`).join('');
}
function openAddModule() {
  state.editingId=null;
  document.getElementById('module-modal-title').innerHTML='<i class="ph-fill ph-package" style="margin-right:8px;color:var(--accent)"></i> Add Module';
  document.getElementById('module-form').reset();
  selectVideoType('link');
  openModal('module-modal');
}
function openEditModule(id) {
  const m=state.modules.find(x=>x.id===id); if(!m) return;
  state.editingId=id;
  document.getElementById('module-modal-title').innerHTML='<i class="ph-fill ph-pencil-simple" style="margin-right:8px;color:var(--accent)"></i> Edit Module';
  selectVideoType(m.videoType==='VIDEO_UPLOAD'?'upload':'link');
  setFields({'module-title':m.title,'module-description':m.description||'','module-orderIndex':m.orderIndex||'','module-durationSeconds':m.durationSeconds||'','module-videoSource':m.videoSource||''});
  openModal('module-modal');
}
function selectVideoType(type) {
  document.getElementById('module-video-link-section').style.display   = type==='link'?'block':'none';
  document.getElementById('module-video-upload-section').style.display = type==='upload'?'block':'none';
  document.querySelectorAll('.video-type-btn').forEach(b=>b.classList.remove('selected'));
  document.getElementById('vtype-'+type).classList.add('selected');
  document.getElementById('module-video-type-value').value=type;
}
async function saveModule() {
  const vtype=val('module-video-type-value');
  if(!val('module-title')){showToast('Module title is required','error');return;}
  try {
    if(state.editingId) {
      await api.updateModule(state.editingId,{title:val('module-title'),description:val('module-description'),orderIndex:intVal('module-orderIndex'),durationSeconds:intVal('module-durationSeconds'),videoType:vtype==='link'?'VIDEO_LINK':'VIDEO_UPLOAD',videoSource:val('module-videoSource')});
    } else if(vtype==='upload') {
      const fi=document.getElementById('module-videoFile');
      if(!fi.files.length){showToast('Please select a video file','error');return;}
      const fd=new FormData();
      fd.append('title',val('module-title')); fd.append('description',val('module-description'));
      if(intVal('module-orderIndex')) fd.append('orderIndex',intVal('module-orderIndex'));
      if(intVal('module-durationSeconds')) fd.append('durationSeconds',intVal('module-durationSeconds'));
      fd.append('videoFile',fi.files[0]);
      await api.createModuleUpload(state.currentCourseId,fd);
    } else {
      if(!val('module-videoSource')){showToast('Video URL is required','error');return;}
      await api.createModuleLink(state.currentCourseId,{title:val('module-title'),description:val('module-description'),videoType:'VIDEO_LINK',videoSource:val('module-videoSource'),orderIndex:intVal('module-orderIndex'),durationSeconds:intVal('module-durationSeconds')});
    }
    closeModal('module-modal'); await loadModules(state.currentCourseId);
    showToast(state.editingId?'Module updated ✓':'Module created ✓','success');
  } catch(e){showToast(e.message,'error');}
}

// ======================== DELETE ========================
let pendingDelete=null;
function confirmDelete(type,id,name) {
  pendingDelete={type,id};
  const msgs={
    user:`Permanently delete user <strong>${name}</strong>?`,
    department:`Permanently delete department <strong>${name}</strong>?<br><span style="color:var(--yellow);font-size:13px;margin-top:8px;display:block"><i class="ph-fill ph-warning-circle"></i> All jobs in this department will be unassigned.</span>`,
    job:`Permanently delete job <strong>${name}</strong>?<br><span style="color:var(--yellow);font-size:13px;margin-top:8px;display:block"><i class="ph-fill ph-warning-circle"></i> All users with this job will be unassigned.</span>`,
    role:`Permanently delete role <strong>${name}</strong>?<br><span style="color:var(--yellow);font-size:13px;margin-top:8px;display:block"><i class="ph-fill ph-warning-circle"></i> All users with this role will be unassigned.</span>`,
    course:`Permanently delete course <strong>${name}</strong> and all its modules?`,
    module:`Permanently delete module <strong>${name}</strong>?`,
  };
  document.getElementById('confirm-message').innerHTML = msgs[type]||`Delete <strong>${name}</strong>?`;
  openModal('confirm-modal');
}
async function executeDelete() {
  if(!pendingDelete) return;
  const {type,id}=pendingDelete;
  const btn=document.querySelector('#confirm-modal .btn-danger');
  btn.textContent='Deleting...'; btn.disabled=true;
  try {
    if(type==='user') await api.deleteUser(id);
    else if(type==='department') await api.deleteDept(id);
    else if(type==='job') await api.deleteJob(id);
    else if(type==='role') await api.deleteRole(id);
    else if(type==='course') await api.deleteCourse(id);
    else if(type==='module') await api.deleteModule(id);
    closeModal('confirm-modal'); pendingDelete=null;
    showToast('Deleted successfully ✓','success');
    const ap=document.querySelector('.page.active')?.id?.replace('page-','');
    if(type==='module') await loadModules(state.currentCourseId);
    else if(ap&&ap!=='modules') await loadPage(ap);
  } catch(e){showToast(e.message,'error');}
  finally{btn.textContent='Yes, Delete'; btn.disabled=false;}
}

// ======================== HELPERS ========================
function val(id)    { return (document.getElementById(id)?.value||'').trim(); }
function intVal(id) { const v=val(id); return v?parseInt(v):null; }
function esc(s)     { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
function setFields(map) { for(const[id,v] of Object.entries(map)){const el=document.getElementById(id);if(el)el.value=v??'';} }
function populateSelect(selectId,items,labelKey,placeholder) {
  const sel=document.getElementById(selectId); if(!sel) return;
  sel.innerHTML=`<option value="">${placeholder}</option>`+items.map(item=>`<option value="${item.id}">${esc(item[labelKey])}</option>`).join('');
}
function setLoading(tbodyId,cols) { document.getElementById(tbodyId).innerHTML=`<tr><td colspan="${cols}" style="text-align:center;padding:50px"><span class="loading-spinner"></span></td></tr>`; }
function emptyRow(cols,icon,msg) { return `<tr><td colspan="${cols}"><div class="empty-state"><div class="empty-icon">${icon}</div><div class="empty-text">${msg}</div></div></td></tr>`; }
function statusBadge(s) { const map={ACTIVE:'badge-green',INACTIVE:'badge-gray',SUSPENDED:'badge-red'}; return `<span class="badge ${map[s]||'badge-gray'}">${s||'—'}</span>`; }

// ======================== MODAL ========================
function openModal(id)  { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }

// ======================== TOAST ========================
function showToast(message,type='info') {
  if(type==='success'){showSuccess(message);return;}
  const icons={error:'<i class="ph-fill ph-x-circle"></i>',info:'<i class="ph-fill ph-info"></i>'};
  const t=document.createElement('div'); t.className=`toast ${type}`;
  t.innerHTML=`<span class="toast-icon">${icons[type]||'<i class="ph-fill ph-info"></i>'}</span><span class="toast-message">${message}</span>`;
  document.getElementById('toast-container').appendChild(t);
  setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity 0.3s';setTimeout(()=>t.remove(),300);},3800);
}

// ======================== TABLE SEARCH ========================
function filterTable(inputId,tbodyId) {
  const q=(document.getElementById(inputId)?.value||'').toLowerCase();
  document.querySelectorAll('#'+tbodyId+' tr').forEach(tr=>{tr.style.display=tr.textContent.toLowerCase().includes(q)?'':'none';});
}

// ======================== INIT ========================
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('.nav-item[data-page]').forEach(item=>{
    item.addEventListener('click',()=>showPage(item.dataset.page));
  });
  document.querySelectorAll('.modal-overlay').forEach(overlay=>{
    overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.classList.remove('open');});
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape') document.querySelectorAll('.modal-overlay.open').forEach(m=>m.classList.remove('open'));
  });
  showPage('dashboard');
});

// ======================== SUCCESS SOUND & OVERLAY ========================
function playSuccessSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [{freq:660,start:0,dur:0.15},{freq:880,start:0.14,dur:0.22}].forEach(({freq,start,dur})=>{
      const osc=ctx.createOscillator(), gain=ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type='sine'; osc.frequency.value=freq;
      gain.gain.setValueAtTime(0,ctx.currentTime+start);
      gain.gain.linearRampToValueAtTime(0.18,ctx.currentTime+start+0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+start+dur);
      osc.start(ctx.currentTime+start);
      osc.stop(ctx.currentTime+start+dur+0.05);
    });
  } catch(e){}
}

let _successTimer=null;
function showSuccess(message='Done!') {
  document.querySelectorAll('.modal-overlay.open').forEach(m=>m.classList.remove('open'));
  const overlay=document.getElementById('success-overlay');
  const msgEl=document.getElementById('success-overlay-msg');
  if(!overlay) return;
  overlay.classList.remove('show');
  void overlay.offsetWidth;
  msgEl.textContent=message;
  overlay.classList.add('show');
  playSuccessSound();
  if(_successTimer) clearTimeout(_successTimer);
  _successTimer=setTimeout(()=>overlay.classList.remove('show'),5000);
}

// ══════════════════════════════════════════════════════════
//   ANALYTICS ENGINE — Radar + Donut + Worker Table
// ══════════════════════════════════════════════════════════

let analyticsState = {
  users: [], departments: [], jobs: [], courses: [],
  enrollments: [], 
  filteredDeptId: null,
  filteredJobId: null,
  viewMode: 'productivity',
};

function generateMockEnrollments(users, courses) {
  const enr = [];
  users.forEach(u => {
    courses.forEach(c => {
      const roll = Math.random();
      let status, progress;
      if (roll < 0.35)      { status = 'COMPLETED';    progress = 100; }
      else if (roll < 0.65) { status = 'IN_PROGRESS';  progress = Math.floor(Math.random()*80)+10; }
      else                  { status = 'NOT_STARTED';  progress = 0; }
      enr.push({ userId: u.id, courseId: c.id, status, progress });
    });
  });
  return enr;
}

async function loadAnalytics() {
  try {
    const [users, departments, jobs, courses] = await Promise.all([
      api.getUsers(), api.getDepartments(), api.getJobs(), api.getCourses()
    ]);
    analyticsState.users       = users;
    analyticsState.departments = departments;
    analyticsState.jobs        = jobs;
    analyticsState.courses     = courses;
    analyticsState.enrollments = generateMockEnrollments(users, courses);

    populateAnalyticsFilters(departments, jobs);
    renderAnalytics();
  } catch(e) {
    showToast(e.message || 'Failed to load analytics', 'error');
  }
}

function populateAnalyticsFilters(departments, jobs) {
  const dSel = document.getElementById('filter-department');
  const jSel = document.getElementById('filter-job');
  if (!dSel || !jSel) return;
  dSel.innerHTML = '<option value="">All Departments</option>' + departments.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('');
  jSel.innerHTML = '<option value="">All Jobs</option>' + jobs.map(j => `<option value="${j.id}">${esc(j.title)}</option>`).join('');
}

function applyAnalyticsFilter() {
  analyticsState.filteredDeptId = intVal('filter-department');
  analyticsState.filteredJobId  = intVal('filter-job');
  analyticsState.viewMode       = document.getElementById('filter-view')?.value || 'productivity';
  renderAnalytics();
}

function refreshAnalytics() {
  analyticsState.enrollments = generateMockEnrollments(analyticsState.users, analyticsState.courses);
  renderAnalytics();
  showToast('Analytics refreshed ✓', 'success');
}

function getFilteredUsers() {
  let users = analyticsState.users;
  if (analyticsState.filteredDeptId) {
    const jobsInDept = analyticsState.jobs.filter(j => j.departmentId === analyticsState.filteredDeptId).map(j => j.id);
    users = users.filter(u => u.jobId && jobsInDept.includes(u.jobId));
  }
  if (analyticsState.filteredJobId) {
    users = users.filter(u => u.jobId === analyticsState.filteredJobId);
  }
  return users;
}

function computeUserStats(userId) {
  const enr = analyticsState.enrollments.filter(e => e.userId === userId);
  const total    = enr.length;
  const done     = enr.filter(e => e.status === 'COMPLETED').length;
  const inProg   = enr.filter(e => e.status === 'IN_PROGRESS').length;
  const notStart = enr.filter(e => e.status === 'NOT_STARTED').length;
  const avgProg  = total ? Math.round(enr.reduce((s,e) => s+e.progress, 0) / total) : 0;
  return { total, done, inProg, notStart, avgProg, productivity: total ? Math.round((done/total)*100) : 0 };
}

function renderAnalytics() {
  const filteredUsers = getFilteredUsers();
  const { courses } = analyticsState;

  let totalDone=0, totalInProg=0, totalNotStart=0;
  filteredUsers.forEach(u => {
    const s = computeUserStats(u.id);
    totalDone += s.done; totalInProg += s.inProg; totalNotStart += s.notStart;
  });

  const totalEnr = totalDone + totalInProg + totalNotStart || 1;
  const completionPct = Math.round((totalDone / totalEnr) * 100);

  document.getElementById('sum-workers').textContent    = filteredUsers.length;
  document.getElementById('sum-courses').textContent    = courses.length;
  document.getElementById('sum-complete').textContent   = totalDone;
  document.getElementById('sum-progress').textContent   = totalInProg;
  document.getElementById('sum-notstarted').textContent = totalNotStart;
  const avgComp = filteredUsers.length ? Math.round(filteredUsers.reduce((s,u) => s + computeUserStats(u.id).productivity, 0) / filteredUsers.length) : 0;
  document.getElementById('sum-avg').textContent = avgComp + '%';

  if (analyticsState.viewMode === 'productivity') {
    document.getElementById('radar-title').textContent = 'Worker Productivity Radar';
    renderRadarProductivity(filteredUsers);
  } else {
    document.getElementById('radar-title').textContent = 'Course Completion Radar';
    renderRadarCourses(filteredUsers);
  }

  renderDonut(totalDone, totalInProg, totalNotStart, completionPct);
  renderWorkerTable(filteredUsers);
}

// ══════════════════════════════════
//   RADAR CHART
// ══════════════════════════════════

function drawRadarBase(ctx, cx, cy, radius, labels, levels=5) {
  const n = labels.length, step = (Math.PI * 2) / n;
  const textColor = getCssVar('--text-primary') || '#EEF0F8';
  const gridColorStrong = getCssVar('--border-light') || 'rgba(245,196,0,0.12)';
  const gridColorWeak = getCssVar('--border') || 'rgba(255,255,255,0.05)';
  const labelColor = getCssVar('--text-muted') || 'rgba(255,255,255,0.25)';

  for (let l = 1; l <= levels; l++) {
    const r = (radius / levels) * l;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const angle = step * i - Math.PI / 2;
      i === 0 ? ctx.moveTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r) : ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
    }
    ctx.closePath();
    ctx.strokeStyle = l === levels ? gridColorStrong : gridColorWeak;
    ctx.lineWidth = l === levels ? 1.5 : 0.8;
    ctx.stroke();
    if (l % 2 === 0 || l === levels) {
      ctx.fillStyle = labelColor; ctx.font = '10px JetBrains Mono, monospace'; ctx.textAlign = 'center';
      ctx.fillText(Math.round((l / levels) * 100) + '%', cx + 4, cy - r + 12);
    }
  }

  for (let i = 0; i < n; i++) {
    const angle = step * i - Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.strokeStyle = gridColorWeak; ctx.lineWidth = 0.8; ctx.stroke();
  }

  for (let i = 0; i < n; i++) {
    const angle = step * i - Math.PI / 2;
    const lx = cx + Math.cos(angle) * (radius + 24), ly = cy + Math.sin(angle) * (radius + 24);
    ctx.fillStyle = textColor; ctx.font = 'bold 12px Inter, sans-serif';
    ctx.textAlign = Math.abs(lx - cx) < 5 ? 'center' : lx < cx ? 'right' : 'left';
    ctx.textBaseline = ly < cy - 5 ? 'bottom' : ly > cy + 5 ? 'top' : 'middle';
    ctx.fillText(labels[i].length > 16 ? labels[i].substring(0,15)+'…' : labels[i], lx, ly);
  }
}

function drawRadarDataset(ctx, cx, cy, radius, values, color) {
  const n = values.length, step = (Math.PI * 2) / n;
  const bgColor = getCssVar('--bg-card') || '#1B1F2B';

  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const r = radius * Math.min(values[i] / 100, 1), angle = step * i - Math.PI / 2;
    i === 0 ? ctx.moveTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r) : ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fillStyle = color.replace('1)', '0.18)'); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();

  for (let i = 0; i < n; i++) {
    const r = radius * Math.min(values[i] / 100, 1), angle = step * i - Math.PI / 2;
    ctx.beginPath(); ctx.arc(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, 4, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = bgColor; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

function renderRadarProductivity(filteredUsers) {
  const canvas = document.getElementById('radarCanvas'); const ctx = canvas.getContext('2d');
  const size = 400; canvas.width = size; canvas.height = size; ctx.clearRect(0, 0, size, size);

  const workers = filteredUsers.slice(0, 6);
  if (!workers.length) { drawEmptyRadar(ctx, size); document.getElementById('radar-legend').innerHTML = '<span style="color:var(--text-muted);font-size:13px"><i class="ph ph-magnifying-glass"></i> No workers match the current filters</span>'; return; }

  const cx = size / 2, cy = size / 2, radius = 130, courses = analyticsState.courses.slice(0, 7);
  if (!courses.length) { drawEmptyRadar(ctx, size); return; }

  drawRadarBase(ctx, cx, cy, radius, courses.map(c => c.title));
  const COLORS = ['rgba(245,196,0,1)', 'rgba(34,197,94,1)', 'rgba(59,130,246,1)', 'rgba(232,101,10,1)', 'rgba(168,85,247,1)', 'rgba(236,72,153,1)'];
  const legend = document.getElementById('radar-legend'); legend.innerHTML = '';

  workers.forEach((u, idx) => {
    const color = COLORS[idx % COLORS.length];
    const enr = analyticsState.enrollments.filter(e => e.userId === u.id);
    drawRadarDataset(ctx, cx, cy, radius, courses.map(c => { const e = enr.find(x => x.courseId === c.id); return e ? e.progress : 0; }), color);
    const item = document.createElement('div'); item.className = 'legend-item'; item.innerHTML = `<span class="legend-dot" style="background:${color}"></span>${esc(u.firstName)} ${esc(u.lastName)}`; legend.appendChild(item);
  });
  if (filteredUsers.length > 6) {
    const more = document.createElement('div'); more.className = 'legend-item'; more.style.color = 'var(--text-muted)'; more.textContent = `+${filteredUsers.length - 6} more`; legend.appendChild(more);
  }
}

function renderRadarCourses(filteredUsers) {
  const canvas = document.getElementById('radarCanvas'), ctx = canvas.getContext('2d');
  const size = 400; canvas.width = size; canvas.height = size; ctx.clearRect(0, 0, size, size);
  const { courses, departments, jobs, enrollments } = analyticsState;
  if (!filteredUsers.length || !courses.length) { drawEmptyRadar(ctx, size); return; }

  const deptGroups = {};
  filteredUsers.forEach(u => {
    const job = jobs.find(j => j.id === u.jobId), dept = departments.find(d => d.id === job?.departmentId), key = dept ? dept.name : 'Unassigned';
    if (!deptGroups[key]) deptGroups[key] = []; deptGroups[key].push(u.id);
  });

  const groupNames = Object.keys(deptGroups).slice(0, 5), cx = size/2, cy = size/2, radius = 130;
  drawRadarBase(ctx, cx, cy, radius, courses.slice(0, 7).map(c => c.title));
  const COLORS = ['rgba(245,196,0,1)', 'rgba(34,197,94,1)', 'rgba(59,130,246,1)', 'rgba(232,101,10,1)', 'rgba(168,85,247,1)'];
  const legend = document.getElementById('radar-legend'); legend.innerHTML = '';

  groupNames.forEach((grp, idx) => {
    const color = COLORS[idx % COLORS.length], userIds = deptGroups[grp];
    drawRadarDataset(ctx, cx, cy, radius, courses.slice(0,7).map(c => {
      const grpEnr = enrollments.filter(e => userIds.includes(e.userId) && e.courseId === c.id);
      return grpEnr.length ? Math.round(grpEnr.reduce((s,e)=>s+e.progress,0)/grpEnr.length) : 0;
    }), color);
    const item = document.createElement('div'); item.className = 'legend-item'; item.innerHTML = `<span class="legend-dot" style="background:${color}"></span>${esc(grp)} (${userIds.length})`; legend.appendChild(item);
  });
}

function drawEmptyRadar(ctx, size) {
  const cx = size/2, cy = size/2, radius = 130, gridColorWeak = getCssVar('--border') || 'rgba(255,255,255,0.05)', labelColor = getCssVar('--text-muted') || 'rgba(255,255,255,0.2)';
  for (let l=1; l<=5; l++) {
    const r = (radius/5)*l; ctx.beginPath();
    for (let i=0;i<6;i++){ const a=(Math.PI*2)/6*i-Math.PI/2; i===0?ctx.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r):ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r); }
    ctx.closePath(); ctx.strokeStyle=gridColorWeak; ctx.lineWidth=0.8; ctx.stroke();
  }
  ctx.fillStyle=labelColor; ctx.font='14px Inter,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('No data available', cx, cy);
  document.getElementById('radar-legend').innerHTML='';
}

// ══════════════════════════════════
//   DONUT CHART
// ══════════════════════════════════
function renderDonut(done, inProg, notStart, completionPct) {
  const canvas = document.getElementById('donutCanvas'), ctx = canvas.getContext('2d'), size = 200;
  canvas.width = size; canvas.height = size; ctx.clearRect(0, 0, size, size);
  const cx = size/2, cy = size/2, outerR = 80, innerR = 54, total = done + inProg + notStart || 1;
  const bgColor = getCssVar('--bg-card') || '#1B1F2B', mutedBgColor = getCssVar('--bg-hover') || '#2a2f3d', mutedStroke = getCssVar('--border') || '#4A5070';
  const segments = [ { value: done, color: '#22C55E', label: 'Completed' }, { value: inProg, color: '#F5C400', label: 'In Progress' }, { value: notStart, color: mutedBgColor, label: 'Not Started', stroke: mutedStroke } ];
  let startAngle = -Math.PI / 2;

  segments.forEach(seg => {
    const sweep = (seg.value / total) * Math.PI * 2; if (sweep < 0.01) return;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, outerR, startAngle, startAngle + sweep); ctx.closePath();
    ctx.fillStyle = seg.color; ctx.fill(); if (seg.stroke) { ctx.strokeStyle = seg.stroke; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(cx, cy, innerR, 0, Math.PI * 2); ctx.fillStyle = bgColor; ctx.fill();
    startAngle += sweep;
  });

  ctx.beginPath(); ctx.arc(cx, cy, outerR + 2, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(245,196,0,0.08)'; ctx.lineWidth = 4; ctx.stroke();
  document.getElementById('donut-pct').textContent = completionPct + '%';
  document.getElementById('donut-legend').innerHTML = segments.map(s => `
    <div class="donut-row">
      <span class="donut-dot" style="background:${s.color}"></span>
      <span class="donut-row-label">${s.label}</span>
      <span class="donut-row-val">${s.value}</span>
      <span class="donut-row-pct">${Math.round((s.value/total)*100)}%</span>
    </div>`).join('');
}

// ══════════════════════════════════
//   WORKER TABLE
// ══════════════════════════════════
function renderWorkerTable(filteredUsers) {
  const tbody = document.getElementById('analytics-tbody');
  document.getElementById('analytics-worker-count').textContent = filteredUsers.length;

  if (!filteredUsers.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div class="empty-icon"><i class="ph ph-magnifying-glass"></i></div><div class="empty-text">No workers match the selected filters</div></div></td></tr>`;
    return;
  }

  const { departments, jobs } = analyticsState;

  tbody.innerHTML = filteredUsers.map(u => {
    const job  = jobs.find(j => j.id === u.jobId);
    const dept = departments.find(d => d.id === job?.departmentId);
    const s    = computeUserStats(u.id);
    const prodColor = s.productivity >= 75 ? '#22C55E' : s.productivity >= 40 ? '#F5C400' : '#EF4444';

    return `<tr>
      <td class="td-name">${esc(u.firstName)} ${esc(u.lastName)}</td>
      <td>${dept ? `<span class="badge badge-blue">${esc(dept.name)}</span>` : '<span class="badge badge-gray">—</span>'}</td>
      <td>${job  ? `<span class="badge badge-orange">${esc(job.title)}</span>`  : '<span class="badge badge-gray">—</span>'}</td>
      <td><span style="color:var(--green);font-weight:700">${s.done}</span> <span style="color:var(--text-muted);font-size:12px">/ ${s.total}</span></td>
      <td><span style="color:var(--accent);font-weight:700">${s.inProg}</span></td>
      <td><span style="color:var(--text-muted)">${s.notStart}</span></td>
      <td>
        <div class="prod-bar-wrap">
          <div class="prod-bar-track"><div class="prod-bar-fill" style="width:${s.productivity}%;background:${prodColor}"></div></div>
          <span class="prod-pct" style="color:${prodColor}">${s.productivity}%</span>
        </div>
      </td>
    </tr>`;
  }).join('');
}

// ======================== DROPDOWNS (INTERACTIVITY) ========================
const notifBtn = document.getElementById('notif-btn');
const notifMenu = document.getElementById('notif-menu');

if (notifBtn) {
  notifBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    notifMenu.classList.toggle('show');
  });
}

// Close dropdowns when clicking outside
document.addEventListener('click', () => {
  if (notifMenu && notifMenu.classList.contains('show')) {
    notifMenu.classList.remove('show');
  }
});

if (notifMenu) {
  notifMenu.addEventListener('click', (e) => e.stopPropagation());
}

// ======================== DRAG & DROP UPLOAD ========================
// Making the upload area interactive
const dropArea = document.querySelector('.file-upload-area');
const fileInput = document.getElementById('module-videoFile');
const fileText = document.querySelector('.file-upload-text');

if (dropArea && fileInput) {
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropArea.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) { e.preventDefault(); e.stopPropagation(); }

  ['dragenter', 'dragover'].forEach(eventName => {
    dropArea.addEventListener(eventName, () => dropArea.classList.add('drag-active'), false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropArea.addEventListener(eventName, () => dropArea.classList.remove('drag-active'), false);
  });

  dropArea.addEventListener('drop', (e) => {
    let dt = e.dataTransfer;
    let files = dt.files;
    fileInput.files = files; // Assign dragged file to input
    updateFileName(files[0]);
  });

  fileInput.addEventListener('change', function() {
    if (this.files && this.files[0]) updateFileName(this.files[0]);
  });

  function updateFileName(file) {
    if (fileText) {
      fileText.innerHTML = `<span style="color:var(--green)"><i class="ph-fill ph-check-circle"></i> ${file.name}</span>`;
    }
  }
}

// ======================== TABLE SORTING ========================
let sortDirection = false;
function sortTable(tbodyId, colIndex) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody || tbody.rows.length <= 1) return; // Don't sort if empty or loading
  
  const rows = Array.from(tbody.querySelectorAll('tr'));
  sortDirection = !sortDirection;

  rows.sort((a, b) => {
    let valA = a.cells[colIndex].textContent.trim();
    let valB = b.cells[colIndex].textContent.trim();
    
    // Check if it's a number (like ID)
    let numA = parseFloat(valA.replace(/[^0-9.-]+/g,""));
    let numB = parseFloat(valB.replace(/[^0-9.-]+/g,""));

    if (!isNaN(numA) && !isNaN(numB)) {
      return sortDirection ? numA - numB : numB - numA;
    }
    return sortDirection ? valA.localeCompare(valB) : valB.localeCompare(valA);
  });

  // Re-append rows smoothly
  tbody.style.opacity = '0';
  setTimeout(() => {
    tbody.innerHTML = '';
    rows.forEach(row => tbody.appendChild(row));
    tbody.style.transition = 'opacity 0.2s';
    tbody.style.opacity = '1';
  }, 100);
}

// ══════════════════════════════════════════════════════════
//   ACCESSIBILITY ENGINE — Text-to-Speech (المساعد الصوتي)
// ══════════════════════════════════════════════════════════

let isSpeechEnabled = false;

const speechToggleBtn = document.getElementById('speech-toggle');
const speechIcon = document.getElementById('speech-icon');

if (speechToggleBtn) {
  speechToggleBtn.addEventListener('click', () => {
    isSpeechEnabled = !isSpeechEnabled;
    
    if (isSpeechEnabled) {
      speechIcon.classList.remove('ph-speaker-high');
      speechIcon.classList.add('ph-fill', 'ph-speaker-high');
      speechToggleBtn.style.borderColor = 'var(--accent)';
      speechToggleBtn.style.color = 'var(--accent)';
      speechToggleBtn.style.boxShadow = '0 0 10px var(--accent-dim)';
      showToast('Voice Assistant Enabled', 'info');

      // ⚠️ جملة اختبارية للتأكد إن الصوت شغال أول ما تدوس ⚠️
      const testSpeech = new SpeechSynthesisUtterance("Voice enabled");
      window.speechSynthesis.speak(testSpeech);

    } else {
      speechIcon.classList.remove('ph-fill', 'ph-speaker-high');
      speechIcon.classList.add('ph-speaker-high');
      speechToggleBtn.style.borderColor = '';
      speechToggleBtn.style.color = '';
      speechToggleBtn.style.boxShadow = '';
      window.speechSynthesis.cancel();
      showToast('Voice Assistant Disabled', 'info');
    }
  });
}

document.body.addEventListener('mouseover', (e) => {
  if (!isSpeechEnabled) return; 
  
  const target = e.target.closest('[data-speak]');
  if (!target) return;
  
  const textToRead = target.getAttribute('data-speak');
  if (textToRead) {
    window.speechSynthesis.cancel(); 
    
    let utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.8; // سرعة بطيئة عشان الشرح يكون واضح
    
    // شيلنا تحديد اللغة وسيبنا المتصفح يختار الصوت الافتراضي (الإنجليزي)
    window.speechSynthesis.speak(utterance);
  }
});

document.body.addEventListener('mouseout', (e) => {
  if (!isSpeechEnabled) return;
  const target = e.target.closest('[data-speak]');
  if (target) {
    window.speechSynthesis.cancel();
  }
});