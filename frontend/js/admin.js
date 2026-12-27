const API_BASE = 'http://localhost:8088/api';

let BACKEND_ONLINE = false;

async function checkBackend() {
  try {
    const res = await fetch(`${API_BASE}/departments`, { method:'GET', signal: AbortSignal.timeout(3000) });
    BACKEND_ONLINE = res.ok || res.status < 500;
  } catch {
    BACKEND_ONLINE = false;
  }
  showConnectionStatus();
  return BACKEND_ONLINE;
}

function showConnectionStatus() {
  let banner = document.getElementById('conn-banner');
  if (BACKEND_ONLINE) {
    if (banner) banner.remove();
    return;
  }
  if (banner) return;
  banner = document.createElement('div');
  banner.id = 'conn-banner';
  banner.style.cssText = [
    'position:fixed;top:0;left:0;right:0;z-index:9999',
    'background:#EF4444;color:#fff;text-align:center',
    'padding:7px 16px;font-size:12px;font-weight:600',
    'font-family:Inter,sans-serif;letter-spacing:0.01em',
    'display:flex;align-items:center;justify-content:center;gap:10px',
  ].join(';');
  banner.innerHTML = `
    <span>🔴</span>
    <span>Backend not connected — start Spring Boot on :8080 to use the admin panel</span>
    <button onclick="retryConnection()" style="
      background:rgba(255,255,255,0.2);border:1px solid rgba(255,255,255,0.4);
      color:#fff;padding:3px 12px;border-radius:5px;cursor:pointer;
      font-size:11px;font-weight:700;font-family:inherit;
    ">Retry</button>
  `;
  document.body.prepend(banner);
  const topbar  = document.querySelector('.topbar');
  const sidebar = document.querySelector('.sidebar');
  if (topbar)  topbar.style.top  = '36px';
  if (sidebar) sidebar.style.top = '36px';
}

async function retryConnection() {
  const btn = document.querySelector('#conn-banner button');
  if (btn) { btn.textContent = '...'; btn.disabled = true; }
  await checkBackend();
  if (BACKEND_ONLINE) {
    const topbar  = document.querySelector('.topbar');
    const sidebar = document.querySelector('.sidebar');
    if (topbar)  topbar.style.top  = '';
    if (sidebar) sidebar.style.top = '';
    showPage('dashboard');
  } else {
    if (btn) { btn.textContent = 'Retry'; btn.disabled = false; }
  }
}

function requireBackend() {
  if (!BACKEND_ONLINE) {
    throw new Error('⚠️ Backend not connected. Start Spring Boot on :8080 first.');
  }
}

async function apiRequest(method, endpoint, body=null) {
  requireBackend();
  const opts = { method, headers:{'Content-Type':'application/json'} };
  if (body) opts.body = JSON.stringify(body);
  let res;
  try {
    res = await fetch(`${API_BASE}${endpoint}`, opts);
  } catch {
    BACKEND_ONLINE = false;
    showConnectionStatus();
    throw new Error('Cannot reach backend — is Spring Boot running?');
  }
  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'API error');
  return json.data;
}

async function apiGet(endpoint) {
  let res;
  try {
    res = await fetch(`${API_BASE}${endpoint}`, { method:'GET' });
    BACKEND_ONLINE = true;
    showConnectionStatus();
  } catch {
    BACKEND_ONLINE = false;
    showConnectionStatus();
    throw new Error('Backend not reachable — start Spring Boot on :8080');
  }
  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'API error');
  return json.data;
}

const api = {
  getUsers:        () => apiGet('/users'),
  getManagers:     () => apiGet('/users/managers'),
  createUser:      (d) => apiRequest('POST','/users',d),
  updateUser:      (id,d) => apiRequest('PUT',`/users/${id}`,d),
  deleteUser:      (id) => apiRequest('DELETE',`/users/${id}`),
  createManager:   (d) => apiRequest('POST','/users',{...d,isManager:true}),
  updateManager:   (id,d) => apiRequest('PUT',`/users/${id}`,d),
  getDepartments:  () => apiGet('/departments'),
  createDept:      (d) => apiRequest('POST','/departments',d),
  updateDept:      (id,d) => apiRequest('PUT',`/departments/${id}`,d),
  deleteDept:      (id) => apiRequest('DELETE',`/departments/${id}`),
  getJobs:         () => apiGet('/jobs'),
  createJob:       (d) => apiRequest('POST','/jobs',d),
  updateJob:       (id,d) => apiRequest('PUT',`/jobs/${id}`,d),
  deleteJob:       (id) => apiRequest('DELETE',`/jobs/${id}`),
  getRoles:        () => apiGet('/roles'),
  createRole:      (d) => apiRequest('POST','/roles',d),
  updateRole:      (id,d) => apiRequest('PUT',`/roles/${id}`,d),
  deleteRole:      (id) => apiRequest('DELETE',`/roles/${id}`),
  getCourses:      () => apiGet('/courses'),
  createCourse:    (d) => apiRequest('POST','/courses',d),
  updateCourse:    (id,d) => apiRequest('PUT',`/courses/${id}`,d),
  deleteCourse:    (id) => apiRequest('DELETE',`/courses/${id}`),
  getModules:      (cid) => apiGet(`/courses/${cid}/modules`),
  createModuleLink:(cid,d) => apiRequest('POST',`/courses/${cid}/modules/link`,d),
  updateModule:    (id,d) => apiRequest('PUT',`/courses/modules/${id}`,d),
  deleteModule:    (id) => apiRequest('DELETE',`/courses/modules/${id}`),
  async createModuleUpload(courseId, formData) {
    requireBackend();
    let res;
    try {
      res = await fetch(`${API_BASE}/courses/${courseId}/modules/upload`,{method:'POST',body:formData});
    } catch {
      BACKEND_ONLINE = false; showConnectionStatus();
      throw new Error('Cannot reach backend');
    }
    const json = await res.json();
    if (!json.success) throw new Error(json.message||'Upload failed');
    return json.data;
  }
};

let state = { users:[], managers:[], departments:[], jobs:[], roles:[], courses:[], modules:[], editingId:null, currentCourseId:null };

function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const page = document.getElementById('page-'+pageId);
  if (page) page.classList.add('active');
  document.querySelectorAll('[data-page="'+pageId+'"]').forEach(n => n.classList.add('active'));
  const titles = {dashboard:'Dashboard',users:'Users',managers:'Managers',departments:'Departments',jobs:'Jobs',roles:'Roles',courses:'Courses',analytics:'Analytics'};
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
  } catch(e) {

    if (!BACKEND_ONLINE) {
      document.querySelectorAll('tbody').forEach(t => {
        const cols = t.closest('table')?.querySelector('thead tr')?.children?.length || 5;
        t.innerHTML = `<tr><td colspan="${cols}">
          <div class="empty-state">
            <div class="empty-icon">🔌</div>
            <div class="empty-text" style="color:var(--red)">Backend not connected</div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:6px">Start Spring Boot on :8080 then click Retry</div>
          </div>
        </td></tr>`;
      });
    } else {
      showToast(e.message||'Error loading page','error');
    }
  }
}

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

async function loadUsers() {
  setLoading('users-tbody',7);
  const [users,jobs,roles] = await Promise.all([api.getUsers(),api.getJobs(),api.getRoles()]);
  state.users=users; state.jobs=jobs; state.roles=roles;
  renderUsersTable(users);
}
function renderUsersTable(users) {
  const nonManagers = users.filter(u => !u.isManager);
  const tbody = document.getElementById('users-tbody');
  document.getElementById('users-count').textContent = nonManagers.length;
  if (!nonManagers.length) { tbody.innerHTML = emptyRow(7,'👥','No users yet. Click <strong>+ Add User</strong> to get started.'); return; }
  tbody.innerHTML = nonManagers.map(u=>`
    <tr>
      <td class="td-id">#${u.id}</td>
      <td class="td-name">${esc(u.firstName)} ${esc(u.lastName)}</td>
      <td class="td-email">${esc(u.email)}</td>
      <td>${u.jobTitle?`<span class="badge badge-blue">${esc(u.jobTitle)}</span>`:`<span class="badge badge-gray">Unassigned</span>`}</td>
      <td>${u.roleName?`<span class="badge badge-orange">${esc(u.roleName)}</span>`:`<span class="badge badge-gray">Unassigned</span>`}</td>
      <td>${statusBadge(u.status)}</td>
      <td><div class="actions">
        <button class="btn-icon success" onclick="openEditUser(${u.id})" title="Edit">✏️</button>
        <button class="btn-icon danger" onclick="confirmDelete('user',${u.id},'${esc(u.firstName)} ${esc(u.lastName)}')" title="Delete">🗑️</button>
      </div></td>
    </tr>`).join('');
}
function openAddUser() {
  state.editingId=null;
  document.getElementById('user-modal-title').textContent='Add User';
  document.getElementById('user-form').reset();
  populateSelect('user-jobId', state.jobs,'title','— No Job —');
  populateSelect('user-roleId',state.roles,'name','— No Role —');
  openModal('user-modal');
}
function openEditUser(id) {
  const u = state.users.find(x=>x.id===id); if(!u) return;
  state.editingId=id;
  document.getElementById('user-modal-title').textContent='Edit User';
  populateSelect('user-jobId', state.jobs,'title','— No Job —');
  populateSelect('user-roleId',state.roles,'name','— No Role —');
  setFields({'user-firstName':u.firstName,'user-lastName':u.lastName,'user-email':u.email,'user-phone':u.phone||'','user-status':u.status,'user-jobId':u.jobId||'','user-roleId':u.roleId||''});
  const cb = document.getElementById('user-isManager');
  if(cb) cb.checked = !!u.isManager;
  openModal('user-modal');
}
async function saveUser() {
  const isManager = document.getElementById('user-isManager')?.checked || false;
  const d={firstName:val('user-firstName'),lastName:val('user-lastName'),email:val('user-email'),phone:val('user-phone'),status:val('user-status'),jobId:intVal('user-jobId'),roleId:intVal('user-roleId'),isManager};
  if(!d.firstName||!d.lastName||!d.email){showToast('First name, last name and email are required','error');return;}
  const btn=event?.target; setSaving(btn,true);
  try {
    if(state.editingId) await api.updateUser(state.editingId,d); else await api.createUser(d);
    closeModal('user-modal');
    await loadUsers();
    if(isManager) await loadManagers();
    showToast(state.editingId?'User updated ✓':'User created ✓','success');
    triggerCharacter(state.editingId?'edit':'add');
  } catch(e){showToast(e.message,'error');}
  finally{setSaving(btn,false);}
}

async function loadManagers() {
  setLoading('managers-tbody',6);
  const [managers,jobs,roles] = await Promise.all([api.getManagers(),api.getJobs(),api.getRoles()]);
  state.managers=managers; state.jobs=jobs; state.roles=roles;
  renderManagersTable(managers);
}
function renderManagersTable(managers) {
  const tbody = document.getElementById('managers-tbody');
  document.getElementById('managers-count').textContent = managers.length;
  if (!managers.length) { tbody.innerHTML = emptyRow(6,'👔','No managers yet. Click <strong>+ Add Manager</strong>.'); return; }
  tbody.innerHTML = managers.map(m=>`
    <tr>
      <td class="td-id">#${m.id}</td>
      <td class="td-name">${esc(m.firstName)} ${esc(m.lastName)}</td>
      <td class="td-email">${esc(m.email)}</td>
      <td>${m.jobTitle?`<span class="badge badge-blue">${esc(m.jobTitle)}</span>`:`<span class="badge badge-gray">Unassigned</span>`}</td>
      <td>${statusBadge(m.status)}</td>
      <td><div class="actions">
        <button class="btn-icon success" onclick="openEditManager(${m.id})" title="Edit">✏️</button>
        <button class="btn-icon danger" onclick="confirmDelete('user',${m.id},'${esc(m.firstName)} ${esc(m.lastName)}')" title="Delete">🗑️</button>
      </div></td>
    </tr>`).join('');
}
function openAddManager() {
  state.editingId=null;
  document.getElementById('manager-modal-title').textContent='Add Manager';
  document.getElementById('manager-form').reset();
  populateSelect('manager-jobId', state.jobs,'title','— No Job —');
  populateSelect('manager-roleId',state.roles,'name','— No Role —');
  openModal('manager-modal');
}
function openEditManager(id) {
  const m = state.managers.find(x=>x.id===id); if(!m) return;
  state.editingId=id;
  document.getElementById('manager-modal-title').textContent='Edit Manager';
  populateSelect('manager-jobId', state.jobs,'title','— No Job —');
  populateSelect('manager-roleId',state.roles,'name','— No Role —');
  setFields({'manager-firstName':m.firstName,'manager-lastName':m.lastName,'manager-email':m.email,'manager-phone':m.phone||'','manager-status':m.status,'manager-jobId':m.jobId||'','manager-roleId':m.roleId||''});
  openModal('manager-modal');
}
async function saveManager() {
  const demote = document.getElementById('manager-demote')?.checked || false;
  const d={firstName:val('manager-firstName'),lastName:val('manager-lastName'),email:val('manager-email'),phone:val('manager-phone'),status:val('manager-status'),jobId:intVal('manager-jobId'),roleId:intVal('manager-roleId'),isManager:!demote};
  if(!d.firstName||!d.lastName||!d.email){showToast('First name, last name and email are required','error');return;}
  const btn=event?.target; setSaving(btn,true);
  try {
    if(state.editingId) await api.updateManager(state.editingId,d); else await api.createManager(d);
    closeModal('manager-modal');
    await loadManagers();
    if(demote) await loadUsers();
    showToast(state.editingId?'Manager updated ✓':'Manager created ✓','success');
    triggerCharacter(state.editingId?'edit':'add');
  } catch(e){showToast(e.message,'error');}
  finally{setSaving(btn,false);}
}

async function loadDepartments() {
  setLoading('departments-tbody',5);
  state.departments = await api.getDepartments();
  renderDeptsTable(state.departments);
}
function renderDeptsTable(depts) {
  const tbody = document.getElementById('departments-tbody');
  document.getElementById('departments-count').textContent = depts.length;
  if (!depts.length) { tbody.innerHTML = emptyRow(5,'🏢','No departments yet. Click <strong>+ Add Department</strong>.'); return; }
  tbody.innerHTML = depts.map(d=>`
    <tr>
      <td class="td-id">#${d.id}</td>
      <td class="td-name">${esc(d.name)}</td>
      <td>${d.description?esc(d.description):'<span style="color:var(--text-muted)">—</span>'}</td>
      <td><span class="badge badge-blue">${d.jobCount} job${d.jobCount!==1?'s':''}</span></td>
      <td><div class="actions">
        <button class="btn-icon success" onclick="openEditDept(${d.id})" title="Edit">✏️</button>
        <button class="btn-icon danger" onclick="confirmDelete('department',${d.id},'${esc(d.name)}')" title="Delete">🗑️</button>
      </div></td>
    </tr>`).join('');
}
function openAddDept() {
  state.editingId=null;
  document.getElementById('dept-modal-title').textContent='Add Department';
  document.getElementById('dept-form').reset();
  openModal('dept-modal');
}
function openEditDept(id) {
  const d=state.departments.find(x=>x.id===id); if(!d) return;
  state.editingId=id;
  document.getElementById('dept-modal-title').textContent='Edit Department';
  setFields({'dept-name':d.name,'dept-description':d.description||''});
  openModal('dept-modal');
}
async function saveDept() {
  const d={name:val('dept-name'),description:val('dept-description')};
  if(!d.name){showToast('Department name is required','error');return;}
  const btn=event?.target; setSaving(btn,true);
  try {
    if(state.editingId) await api.updateDept(state.editingId,d); else await api.createDept(d);
    closeModal('dept-modal'); await loadDepartments(); showToast(state.editingId?'Department updated ✓':'Department created ✓','success');
    triggerCharacter(state.editingId?'edit':'add');
  } catch(e){showToast(e.message,'error');}
  finally{setSaving(btn,false);}
}

async function loadJobs() {
  setLoading('jobs-tbody',5);
  const [jobs,depts] = await Promise.all([api.getJobs(),api.getDepartments()]);
  state.jobs=jobs; state.departments=depts;
  renderJobsTable(jobs);
}
function renderJobsTable(jobs) {
  const tbody = document.getElementById('jobs-tbody');
  document.getElementById('jobs-count').textContent = jobs.length;
  if (!jobs.length) { tbody.innerHTML = emptyRow(5,'💼','No jobs yet. Click <strong>+ Add Job</strong>.'); return; }
  tbody.innerHTML = jobs.map(j=>`
    <tr>
      <td class="td-id">#${j.id}</td>
      <td class="td-name">${esc(j.title)}</td>
      <td>${j.departmentName?`<span class="badge badge-blue">${esc(j.departmentName)}</span>`:`<span class="badge badge-gray">Unassigned</span>`}</td>
      <td>${j.description?esc(j.description):'<span style="color:var(--text-muted)">—</span>'}</td>
      <td><div class="actions">
        <button class="btn-icon success" onclick="openEditJob(${j.id})" title="Edit">✏️</button>
        <button class="btn-icon danger" onclick="confirmDelete('job',${j.id},'${esc(j.title)}')" title="Delete">🗑️</button>
      </div></td>
    </tr>`).join('');
}
function openAddJob() {
  state.editingId=null;
  document.getElementById('job-modal-title').textContent='Add Job';
  document.getElementById('job-form').reset();
  populateSelect('job-departmentId',state.departments,'name','— No Department —');
  openModal('job-modal');
}
function openEditJob(id) {
  const j=state.jobs.find(x=>x.id===id); if(!j) return;
  state.editingId=id;
  document.getElementById('job-modal-title').textContent='Edit Job';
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

async function loadRoles() {
  setLoading('roles-tbody',4);
  state.roles = await api.getRoles();
  renderRolesTable(state.roles);
}
function renderRolesTable(roles) {
  const tbody = document.getElementById('roles-tbody');
  document.getElementById('roles-count').textContent = roles.length;
  if (!roles.length) { tbody.innerHTML = emptyRow(4,'🔖','No roles yet. Click <strong>+ Add Role</strong>.'); return; }
  tbody.innerHTML = roles.map(r=>`
    <tr>
      <td class="td-id">#${r.id}</td>
      <td class="td-name">${esc(r.name)}</td>
      <td>${r.description?esc(r.description):'<span style="color:var(--text-muted)">—</span>'}</td>
      <td><div class="actions">
        <button class="btn-icon success" onclick="openEditRole(${r.id})" title="Edit">✏️</button>
        <button class="btn-icon danger" onclick="confirmDelete('role',${r.id},'${esc(r.name)}')" title="Delete">🗑️</button>
      </div></td>
    </tr>`).join('');
}
function openAddRole() {
  state.editingId=null;
  document.getElementById('role-modal-title').textContent='Add Role';
  document.getElementById('role-form').reset();
  openModal('role-modal');
}
function openEditRole(id) {
  const r=state.roles.find(x=>x.id===id); if(!r) return;
  state.editingId=id;
  document.getElementById('role-modal-title').textContent='Edit Role';
  setFields({'role-name':r.name,'role-description':r.description||''});
  openModal('role-modal');
}
async function saveRole() {
  const d={name:val('role-name'),description:val('role-description')};
  if(!d.name){showToast('Role name is required','error');return;}
  const btn=event?.target; setSaving(btn,true);
  try {
    if(state.editingId) await api.updateRole(state.editingId,d); else await api.createRole(d);
    closeModal('role-modal'); await loadRoles(); showToast(state.editingId?'Role updated ✓':'Role created ✓','success');
    triggerCharacter(state.editingId?'edit':'add');
  } catch(e){showToast(e.message,'error');}
  finally{setSaving(btn,false);}
}

async function loadCourses() {
  setLoading('courses-tbody',6);
  state.courses = await api.getCourses();
  renderCoursesTable(state.courses);
}
function renderCoursesTable(courses) {
  const tbody = document.getElementById('courses-tbody');
  document.getElementById('courses-count').textContent = courses.length;
  if (!courses.length) { tbody.innerHTML = emptyRow(6,'📚','No courses yet. Click <strong>+ Add Course</strong>.'); return; }
  tbody.innerHTML = courses.map(c=>`
    <tr>
      <td class="td-id">#${c.id}</td>
      <td class="td-name">${esc(c.title)}</td>
      <td>${c.category?esc(c.category):'<span style="color:var(--text-muted)">—</span>'}</td>
      <td>${c.level?`<span class="badge badge-blue">${c.level}</span>`:`<span class="badge badge-gray">—</span>`}</td>
      <td><span class="badge ${c.status==='PUBLISHED'?'badge-green':c.status==='DRAFT'?'badge-orange':'badge-gray'}">${c.status}</span></td>
      <td><div class="actions">
        <button class="btn-icon" onclick="openModulesPage(${c.id},'${esc(c.title)}')" title="Modules" style="color:var(--blue);border-color:rgba(59,130,246,0.3)">📦</button>
        <button class="btn-icon success" onclick="openEditCourse(${c.id})" title="Edit">✏️</button>
        <button class="btn-icon danger" onclick="confirmDelete('course',${c.id},'${esc(c.title)}')" title="Delete">🗑️</button>
      </div></td>
    </tr>`).join('');
}
function openAddCourse() {
  state.editingId=null;
  document.getElementById('course-modal-title').textContent='Add Course';
  document.getElementById('course-form').reset();
  openModal('course-modal');
}
function openEditCourse(id) {
  const c=state.courses.find(x=>x.id===id); if(!c) return;
  state.editingId=id;
  document.getElementById('course-modal-title').textContent='Edit Course';
  setFields({'course-title':c.title,'course-description':c.description||'','course-category':c.category||'','course-level':c.level||'','course-status':c.status});
  openModal('course-modal');
}
async function saveCourse() {
  const d={title:val('course-title'),description:val('course-description'),category:val('course-category'),level:val('course-level'),status:val('course-status')};
  if(!d.title){showToast('Course title is required','error');return;}
  const btn=event?.target; setSaving(btn,true);
  try {
    if(state.editingId) await api.updateCourse(state.editingId,d); else await api.createCourse(d);
    closeModal('course-modal'); await loadCourses(); showToast(state.editingId?'Course updated ✓':'Course created ✓','success');
    triggerCharacter(state.editingId?'edit':'add');
  } catch(e){showToast(e.message,'error');}
  finally{setSaving(btn,false);}
}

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
  if (!modules.length) { tbody.innerHTML = emptyRow(5,'🎬','No modules yet. Click <strong>+ Add Module</strong>.'); return; }
  tbody.innerHTML = modules.map(m=>`
    <tr>
      <td class="td-id">#${m.id}</td>
      <td><span class="badge badge-gray">${m.orderIndex}</span></td>
      <td class="td-name">${esc(m.title)}</td>
      <td>
        ${m.videoType==='VIDEO_LINK'
          ?`<span class="badge badge-blue">🔗 Link</span> <span style="font-size:11px;color:var(--text-muted);margin-left:4px">${(m.videoSource||'').substring(0,45)}${(m.videoSource||'').length>45?'...':''}</span>`
          :m.videoType==='VIDEO_UPLOAD'
          ?`<span class="badge badge-green">📁 Upload</span> <span style="font-size:11px;color:var(--text-muted);margin-left:4px">${esc(m.videoFilename||'')}</span>`
          :`<span class="badge badge-gray">—</span>`}
      </td>
      <td><div class="actions">
        <button class="btn-icon success" onclick="openEditModule(${m.id})" title="Edit">✏️</button>
        <button class="btn-icon danger" onclick="confirmDelete('module',${m.id},'${esc(m.title)}')" title="Delete">🗑️</button>
      </div></td>
    </tr>`).join('');
}
function openAddModule() {
  state.editingId=null;
  document.getElementById('module-modal-title').textContent='Add Module';
  document.getElementById('module-form').reset();
  selectVideoType('link');
  openModal('module-modal');
}
function openEditModule(id) {
  const m=state.modules.find(x=>x.id===id); if(!m) return;
  state.editingId=id;
  document.getElementById('module-modal-title').textContent='Edit Module';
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

let pendingDelete=null;
function confirmDelete(type,id,name) {
  pendingDelete={type,id};
  const msgs={
    user:`Permanently delete user <strong>${name}</strong>?`,
    department:`Permanently delete department <strong>${name}</strong>?<br><span style="color:var(--yellow);font-size:12px;margin-top:6px;display:block">⚠️ All jobs in this department will be unassigned.</span>`,
    job:`Permanently delete job <strong>${name}</strong>?<br><span style="color:var(--yellow);font-size:12px;margin-top:6px;display:block">⚠️ All users with this job will be unassigned.</span>`,
    role:`Permanently delete role <strong>${name}</strong>?<br><span style="color:var(--yellow);font-size:12px;margin-top:6px;display:block">⚠️ All users with this role will be unassigned.</span>`,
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
    triggerCharacter('delete');
    const ap=document.querySelector('.page.active')?.id?.replace('page-','');
    if(type==='module') await loadModules(state.currentCourseId);
    else if(ap&&ap!=='modules') await loadPage(ap);
  } catch(e){showToast(e.message,'error');}
  finally{btn.textContent='Yes, Delete'; btn.disabled=false;}
}

function val(id)    { return (document.getElementById(id)?.value||'').trim(); }
function intVal(id) { const v=val(id); return v?parseInt(v):null; }
function esc(s)     { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
function setFields(map) { for(const[id,v] of Object.entries(map)){const el=document.getElementById(id);if(el)el.value=v??'';} }
function populateSelect(selectId,items,labelKey,placeholder) {
  const sel=document.getElementById(selectId); if(!sel) return;
  sel.innerHTML=`<option value="">${placeholder}</option>`+items.map(item=>`<option value="${item.id}">${esc(item[labelKey])}</option>`).join('');
}
function setLoading(tbodyId,cols) { document.getElementById(tbodyId).innerHTML=`<tr><td colspan="${cols}" style="text-align:center;padding:40px"><span class="loading-spinner"></span></td></tr>`; }
function emptyRow(cols,icon,msg) { return `<tr><td colspan="${cols}"><div class="empty-state"><div class="empty-icon">${icon}</div><div class="empty-text">${msg}</div></div></td></tr>`; }
function statusBadge(s) { const map={ACTIVE:'badge-green',INACTIVE:'badge-gray',SUSPENDED:'badge-red'}; return `<span class="badge ${map[s]||'badge-gray'}">${s||'—'}</span>`; }

function openModal(id)  { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }

function showToast(message,type='info') {
  if(type==='success'){showSuccess(message);return;}
  const icons={error:'❌',info:'ℹ️'};
  const t=document.createElement('div'); t.className=`toast ${type}`;
  t.innerHTML=`<span class="toast-icon">${icons[type]||'ℹ️'}</span><span class="toast-message">${message}</span>`;
  document.getElementById('toast-container').appendChild(t);
  setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity 0.3s';setTimeout(()=>t.remove(),300);},3800);
}

function filterTable(inputId,tbodyId) {
  const q=(document.getElementById(inputId)?.value||'').toLowerCase();
  document.querySelectorAll('#'+tbodyId+' tr').forEach(tr=>{tr.style.display=tr.textContent.toLowerCase().includes(q)?'':'none';});
}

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

let analyticsState = {
  users: [], departments: [], jobs: [], courses: [],
  enrollments: [],
  filteredDeptId: null,
  filteredJobId: null,
  viewMode: 'productivity',
};

function generateMockEnrollments(users, courses) {
  const statuses = ['COMPLETED','IN_PROGRESS','NOT_STARTED'];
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

  dSel.innerHTML = '<option value="">All Departments</option>' +
    departments.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('');
  jSel.innerHTML = '<option value="">All Jobs</option>' +
    jobs.map(j => `<option value="${j.id}">${esc(j.title)}</option>`).join('');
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
    const jobsInDept = analyticsState.jobs
      .filter(j => j.departmentId === analyticsState.filteredDeptId)
      .map(j => j.id);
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
  const { courses, departments, jobs } = analyticsState;

  let totalDone=0, totalInProg=0, totalNotStart=0;
  filteredUsers.forEach(u => {
    const s = computeUserStats(u.id);
    totalDone     += s.done;
    totalInProg   += s.inProg;
    totalNotStart += s.notStart;
  });

  const totalEnr = totalDone + totalInProg + totalNotStart || 1;
  const completionPct = Math.round((totalDone / totalEnr) * 100);

  document.getElementById('sum-workers').textContent    = filteredUsers.length;
  document.getElementById('sum-courses').textContent    = courses.length;
  document.getElementById('sum-complete').textContent   = totalDone;
  document.getElementById('sum-progress').textContent   = totalInProg;
  document.getElementById('sum-notstarted').textContent = totalNotStart;
  const avgComp = filteredUsers.length
    ? Math.round(filteredUsers.reduce((s,u) => s + computeUserStats(u.id).productivity, 0) / filteredUsers.length)
    : 0;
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

function drawRadarBase(ctx, cx, cy, radius, labels, levels=5) {
  const n = labels.length;
  const step = (Math.PI * 2) / n;

  for (let l = 1; l <= levels; l++) {
    const r = (radius / levels) * l;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const angle = step * i - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = l === levels ? 'rgba(245,196,0,0.12)' : 'rgba(255,255,255,0.05)';
    ctx.lineWidth = l === levels ? 1.5 : 0.8;
    ctx.stroke();

    if (l % 2 === 0 || l === levels) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.font = '9px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(Math.round((l / levels) * 100) + '%', cx + 4, cy - r + 10);
    }
  }

  for (let i = 0; i < n; i++) {
    const angle = step * i - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  for (let i = 0; i < n; i++) {
    const angle = step * i - Math.PI / 2;
    const lx = cx + Math.cos(angle) * (radius + 22);
    const ly = cy + Math.sin(angle) * (radius + 22);

    ctx.fillStyle = 'rgba(240,242,248,0.85)';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = Math.abs(lx - cx) < 5 ? 'center' : lx < cx ? 'right' : 'left';
    ctx.textBaseline = ly < cy - 5 ? 'bottom' : ly > cy + 5 ? 'top' : 'middle';

    const label = labels[i].length > 14 ? labels[i].substring(0,13)+'…' : labels[i];
    ctx.fillText(label, lx, ly);
  }
}

function drawRadarDataset(ctx, cx, cy, radius, values, color, fill=true) {
  const n = values.length;
  const step = (Math.PI * 2) / n;

  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const angle = step * i - Math.PI / 2;
    const r = radius * Math.min(values[i] / 100, 1);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();

  if (fill) {
    ctx.fillStyle = color.replace('1)', '0.18)');
    ctx.fill();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.stroke();

  for (let i = 0; i < n; i++) {
    const angle = step * i - Math.PI / 2;
    const r = radius * Math.min(values[i] / 100, 1);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#1B1F2B';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function renderRadarProductivity(filteredUsers) {
  const canvas = document.getElementById('radarCanvas');
  const ctx = canvas.getContext('2d');
  const size = 400;
  canvas.width = size; canvas.height = size;
  ctx.clearRect(0, 0, size, size);

  const workers = filteredUsers.slice(0, 6);
  if (!workers.length) {
    drawEmptyRadar(ctx, size);
    document.getElementById('radar-legend').innerHTML = '<span style="color:var(--text-muted);font-size:12px">No workers match the current filters</span>';
    return;
  }

  const cx = size / 2, cy = size / 2, radius = 140;
  const courses = analyticsState.courses.slice(0, 7);
  if (!courses.length) { drawEmptyRadar(ctx, size); return; }

  const labels = courses.map(c => c.title);
  drawRadarBase(ctx, cx, cy, radius, labels);

  const COLORS = [
    'rgba(245,196,0,1)',
    'rgba(34,197,94,1)',
    'rgba(59,130,246,1)',
    'rgba(232,101,10,1)',
    'rgba(168,85,247,1)',
    'rgba(236,72,153,1)',
  ];

  const legend = document.getElementById('radar-legend');
  legend.innerHTML = '';

  workers.forEach((u, idx) => {
    const color = COLORS[idx % COLORS.length];
    const enr = analyticsState.enrollments.filter(e => e.userId === u.id);
    const values = courses.map(c => {
      const e = enr.find(x => x.courseId === c.id);
      return e ? e.progress : 0;
    });
    drawRadarDataset(ctx, cx, cy, radius, values, color);

    const item = document.createElement('div');
    item.className = 'legend-item';
    item.innerHTML = `<span class="legend-dot" style="background:${color}"></span>${esc(u.firstName)} ${esc(u.lastName)}`;
    legend.appendChild(item);
  });

  if (filteredUsers.length > 6) {
    const more = document.createElement('div');
    more.className = 'legend-item';
    more.style.color = 'var(--text-muted)';
    more.textContent = `+${filteredUsers.length - 6} more`;
    legend.appendChild(more);
  }
}

function renderRadarCourses(filteredUsers) {
  const canvas = document.getElementById('radarCanvas');
  const ctx = canvas.getContext('2d');
  const size = 400;
  canvas.width = size; canvas.height = size;
  ctx.clearRect(0, 0, size, size);

  const { courses, departments, jobs, enrollments } = analyticsState;
  if (!filteredUsers.length || !courses.length) { drawEmptyRadar(ctx, size); return; }

  const deptGroups = {};
  filteredUsers.forEach(u => {
    const job  = jobs.find(j => j.id === u.jobId);
    const dept = departments.find(d => d.id === job?.departmentId);
    const key  = dept ? dept.name : 'Unassigned';
    if (!deptGroups[key]) deptGroups[key] = [];
    deptGroups[key].push(u.id);
  });

  const groupNames = Object.keys(deptGroups).slice(0, 5);
  const cx = size/2, cy = size/2, radius = 140;
  const labels = courses.slice(0, 7).map(c => c.title);
  drawRadarBase(ctx, cx, cy, radius, labels);

  const COLORS = [
    'rgba(245,196,0,1)',
    'rgba(34,197,94,1)',
    'rgba(59,130,246,1)',
    'rgba(232,101,10,1)',
    'rgba(168,85,247,1)',
  ];

  const legend = document.getElementById('radar-legend');
  legend.innerHTML = '';

  groupNames.forEach((grp, idx) => {
    const color   = COLORS[idx % COLORS.length];
    const userIds = deptGroups[grp];
    const values  = courses.slice(0,7).map(c => {
      const grpEnr = enrollments.filter(e => userIds.includes(e.userId) && e.courseId === c.id);
      return grpEnr.length ? Math.round(grpEnr.reduce((s,e)=>s+e.progress,0)/grpEnr.length) : 0;
    });
    drawRadarDataset(ctx, cx, cy, radius, values, color);

    const item = document.createElement('div');
    item.className = 'legend-item';
    item.innerHTML = `<span class="legend-dot" style="background:${color}"></span>${esc(grp)} (${userIds.length})`;
    legend.appendChild(item);
  });
}

function drawEmptyRadar(ctx, size) {
  const cx = size/2, cy = size/2, radius = 140;
  const n = 6, step = (Math.PI*2)/n;
  for (let l=1; l<=5; l++) {
    const r = (radius/5)*l;
    ctx.beginPath();
    for (let i=0;i<n;i++){
      const a=step*i-Math.PI/2;
      i===0?ctx.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r):ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);
    }
    ctx.closePath();
    ctx.strokeStyle='rgba(255,255,255,0.05)'; ctx.lineWidth=0.8; ctx.stroke();
  }
  ctx.fillStyle='rgba(255,255,255,0.2)'; ctx.font='13px Inter,sans-serif';
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText('No data available', cx, cy);
  document.getElementById('radar-legend').innerHTML='';
}

function renderDonut(done, inProg, notStart, completionPct) {
  const canvas  = document.getElementById('donutCanvas');
  const ctx     = canvas.getContext('2d');
  const size    = 200;
  canvas.width  = size; canvas.height = size;
  ctx.clearRect(0, 0, size, size);

  const cx = size/2, cy = size/2, outerR = 80, innerR = 54;
  const total = done + inProg + notStart || 1;

  const segments = [
    { value: done,     color: '#22C55E', label: 'Completed' },
    { value: inProg,   color: '#F5C400', label: 'In Progress' },
    { value: notStart, color: '#2a2f3d', label: 'Not Started', stroke: '#4A5070' },
  ];

  let startAngle = -Math.PI / 2;

  segments.forEach(seg => {
    const sweep = (seg.value / total) * Math.PI * 2;
    if (sweep < 0.01) return;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outerR, startAngle, startAngle + sweep);
    ctx.closePath();
    ctx.fillStyle = seg.color;
    ctx.fill();
    if (seg.stroke) { ctx.strokeStyle = seg.stroke; ctx.lineWidth = 1; ctx.stroke(); }

    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = '#1B1F2B';
    ctx.fill();

    startAngle += sweep;
  });

  ctx.beginPath();
  ctx.arc(cx, cy, outerR + 2, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(245,196,0,0.08)';
  ctx.lineWidth = 4; ctx.stroke();

  document.getElementById('donut-pct').textContent = completionPct + '%';

  const legend = document.getElementById('donut-legend');
  legend.innerHTML = segments.map(s => `
    <div class="donut-row">
      <span class="donut-dot" style="background:${s.color}"></span>
      <span class="donut-row-label">${s.label}</span>
      <span class="donut-row-val">${s.value}</span>
      <span class="donut-row-pct">${Math.round((s.value/total)*100)}%</span>
    </div>`).join('');
}

function renderWorkerTable(filteredUsers) {
  const tbody = document.getElementById('analytics-tbody');
  document.getElementById('analytics-worker-count').textContent = filteredUsers.length;

  if (!filteredUsers.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-text">No workers match the selected filters</div></div></td></tr>`;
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
      <td><span style="color:var(--green);font-weight:700">${s.done}</span> <span style="color:var(--text-muted);font-size:11px">/ ${s.total}</span></td>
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

function initTheme() {
  const saved = localStorage.getItem('sw-theme') || 'dark';
  applyTheme(saved);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('sw-theme', theme);
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

function setSaving(btn, saving) {
  if (!btn) return;
  if (saving) {
    btn._origText = btn.textContent;
    btn.disabled = true;
    btn.innerHTML = '<span class="loading-spinner" style="width:13px;height:13px;border-width:1.5px"></span> Saving...';
  } else {
    btn.disabled = false;
    btn.textContent = btn._origText || 'Save';
  }
}

const Character = (() => {
  let canvas, ctx;
  let mx = 0, my = 0;
  let eyeLookX = 0, eyeLookY = 0;
  let bodySwayX = 0, bodySwayY = 0;
  let blinkTimer = 0, blinkState = 0;
  let idleTimer = 0;
  let moodTimer = 0;
  let mood = 'idle';
  let moodIntensity = 0;
  let waveAngle = 0;
  let breathPhase = 0;
  let rafId = null;
  let lastMouse = Date.now();
  let isIdle = false;
  let idleWobble = 0;
  let particles = [];

  const COLORS = {
    skin:       '#F5C4A0',
    skinShadow: '#E8A882',
    hair:       '#2C1810',
    hairHL:     '#4A2C1A',
    shirt:      '#F5C400',
    shirtDark:  '#C9A000',
    hardhat:    '#FF6B00',
    hatBrim:    '#CC5500',
    pants:      '#1e2230',
    pantsDark:  '#131825',
    vest:       '#FF6B00',
    vestStripe: '#F5C400',
    eye:        '#1A1A1A',
    eyeWhite:   '#FFFFFF',
    mouth:      '#C0785A',
    cheek:      'rgba(255,120,100,0.18)',
    badge:      '#2979FF',
  };

  function init() {
    canvas = document.getElementById('char-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    canvas.width  = 140;
    canvas.height = 180;

    document.addEventListener('mousemove', onMouseMove);
    scheduleNextBlink();
    loop();
  }

  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    mx = (e.clientX - cx) / window.innerWidth  * 2;
    my = (e.clientY - cy) / window.innerHeight * 2;
    lastMouse = Date.now();
    isIdle = false;
  }

  function scheduleNextBlink() {
    blinkTimer = setTimeout(() => {
      blinkState = 1;
      setTimeout(() => { blinkState = 0; scheduleNextBlink(); }, 120);
    }, 2000 + Math.random() * 3000);
  }

  function trigger(type) {
    mood = type;
    moodIntensity = 1;
    moodTimer = Date.now();

    if (type === 'add')     spawnParticles('✨', '#22C55E');
    if (type === 'delete')  spawnParticles('💥', '#EF4444');
    if (type === 'edit')    spawnParticles('✏️', '#F5C400');
    if (type === 'happy')   spawnParticles('🎉', '#F5C400');

    setTimeout(() => { mood = 'idle'; moodIntensity = 0; }, 3000);
  }

  function spawnParticles(emoji, color) {
    for (let i = 0; i < 6; i++) {
      particles.push({
        x: 70 + (Math.random()-0.5)*30,
        y: 60,
        vx: (Math.random()-0.5) * 3,
        vy: -2 - Math.random() * 3,
        life: 1,
        decay: 0.02 + Math.random()*0.02,
        emoji,
        color,
        size: 12 + Math.random()*8,
      });
    }
  }

  function updateParticles() {
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      p.vy += 0.08;
      p.life -= p.decay;
    });
  }

  function ease(current, target, speed) {
    return current + (target - current) * speed;
  }

  function loop() {
    rafId = requestAnimationFrame(loop);
    const now = Date.now();

    if (now - lastMouse > 3000 && !isIdle) {
      isIdle = true;
      idleTimer = now;
    }

    breathPhase += 0.04;
    const breath = Math.sin(breathPhase) * 1.5;

    if (isIdle) {
      idleWobble += 0.025;
      const idleX = Math.sin(idleWobble) * 0.3;
      const idleY = Math.sin(idleWobble * 0.7) * 0.15;
      bodySwayX = ease(bodySwayX, idleX, 0.05);
      bodySwayY = ease(bodySwayY, idleY, 0.05);
      eyeLookX  = ease(eyeLookX, idleX * 2, 0.05);
      eyeLookY  = ease(eyeLookY, idleY * 2 - 0.1, 0.05);
    } else {
      const clampX = Math.max(-1, Math.min(1, mx));
      const clampY = Math.max(-1, Math.min(1, my));
      bodySwayX = ease(bodySwayX, clampX * 0.12, 0.06);
      bodySwayY = ease(bodySwayY, clampY * 0.06, 0.06);
      eyeLookX  = ease(eyeLookX,  clampX * 3.5,  0.10);
      eyeLookY  = ease(eyeLookY,  clampY * 3.0,  0.10);
    }

    if (mood === 'add') waveAngle += 0.25;

    updateParticles();
    draw(breath);
  }

  function draw(breath) {
    ctx.clearRect(0, 0, 140, 180);
    const W = 140, H = 180;
    const cx = W/2 + bodySwayX * 15;
    const headY = 52 + bodySwayY * 8 + breath * 0.3;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, H-12, 28, 8, 0, 0, Math.PI*2);
    const sg = ctx.createRadialGradient(cx, H-12, 0, cx, H-12, 28);
    sg.addColorStop(0, 'rgba(0,0,0,0.25)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.restore();

    drawBody(ctx, cx, headY, breath);

    drawHead(ctx, cx, headY);

    drawHardHat(ctx, cx, headY);

    particles.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.font = `${p.size}px serif`;
      ctx.textAlign = 'center';
      ctx.fillText(p.emoji, p.x, p.y);
      ctx.globalAlpha = 1;
    });
  }

  function drawBody(ctx, cx, headY, breath) {
    const by = headY + 38;
    const bw = 34, bh = 48;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - bw, by + bh);
    ctx.lineTo(cx - bw, by + 10);
    ctx.quadraticCurveTo(cx - bw, by, cx - 20, by);
    ctx.lineTo(cx + 20, by);
    ctx.quadraticCurveTo(cx + bw, by, cx + bw, by + 10);
    ctx.lineTo(cx + bw, by + bh);
    ctx.closePath();
    const bg = ctx.createLinearGradient(cx - bw, by, cx + bw, by + bh);
    bg.addColorStop(0, COLORS.shirt);
    bg.addColorStop(1, COLORS.shirtDark);
    ctx.fillStyle = bg;
    ctx.fill();

    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = COLORS.vestStripe;
      ctx.fillRect(cx - bw + 2, by + 14 + i * 14, (bw * 2) - 4, 6);
    }
    ctx.globalAlpha = 1;

    ctx.beginPath();
    ctx.moveTo(cx - 12, by);
    ctx.lineTo(cx - 20, by + bh);
    ctx.lineTo(cx + 20, by + bh);
    ctx.lineTo(cx + 12, by);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fill();

    const armWave = mood === 'add' ? Math.sin(waveAngle) * 0.5 : breath * 0.02;
    drawArm(ctx, cx, by, -1, armWave);
    drawArm(ctx, cx, by,  1, 0);

    drawLegs(ctx, cx, by + bh);

    ctx.restore();
  }

  function drawArm(ctx, cx, by, side, wave) {
    const ax = cx + side * 36;
    const ay = by + 8;
    const ex = ax + side * (14 + wave * 10);
    const ey = ay + 38 + wave * 8;
    ctx.save();
    ctx.strokeStyle = COLORS.shirt;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(ax + side*8, ay+20, ex, ey);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ex, ey + 5, 6, 0, Math.PI*2);
    ctx.fillStyle = COLORS.skin;
    ctx.fill();
    ctx.restore();
  }

  function drawLegs(ctx, cx, top) {
    [[-12, 1], [12, -1]].forEach(([ox, lean]) => {
      ctx.save();
      ctx.strokeStyle = COLORS.pants;
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + ox, top);
      ctx.lineTo(cx + ox + lean * 4, top + 36);
      ctx.stroke();

      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.ellipse(cx + ox + lean * 4, top + 42, 10, 6, 0, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawHead(ctx, cx, headY) {
    const r = 28;

    ctx.save();
    ctx.fillStyle = COLORS.skinShadow;
    ctx.beginPath();
    ctx.roundRect(cx - 8, headY + r - 4, 16, 14, 4);
    ctx.fill();
    ctx.restore();

    ctx.save();
    const hg = ctx.createRadialGradient(cx - 6, headY - 4, 2, cx, headY, r);
    hg.addColorStop(0, COLORS.skin);
    hg.addColorStop(1, COLORS.skinShadow);
    ctx.beginPath();
    ctx.arc(cx, headY, r, 0, Math.PI * 2);
    ctx.fillStyle = hg;
    ctx.fill();

    ctx.fillStyle = COLORS.cheek;
    ctx.beginPath(); ctx.ellipse(cx - 18, headY + 8, 8, 5, -0.2, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 18, headY + 8, 8, 5,  0.2, 0, Math.PI*2); ctx.fill();

    ctx.restore();

    ctx.save();
    ctx.fillStyle = COLORS.hair;
    ctx.beginPath();
    ctx.arc(cx, headY - 8, r, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = COLORS.hairHL;
    ctx.beginPath();
    ctx.ellipse(cx - 5, headY - 22, 10, 5, -0.3, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();

    drawEyes(ctx, cx, headY);

    drawMouth(ctx, cx, headY);

    ctx.save();
    ctx.fillStyle = COLORS.badge;
    ctx.beginPath();
    ctx.roundRect(cx - 8, headY + r + 4, 16, 10, 3);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 6px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ADMIN', cx, headY + r + 11);
    ctx.restore();
  }

  function drawEyes(ctx, cx, headY) {
    const eyeY  = headY + 2;
    const eyeOX = 11;
    const lx = cx - eyeOX + eyeLookX;
    const rx = cx + eyeOX + eyeLookX;
    const ey = eyeY + eyeLookY;

    const eyeH = blinkState ? 1 : (mood === 'excited' ? 9 : 8);

    [lx, rx].forEach(x => {
      ctx.save();
      ctx.fillStyle = COLORS.eyeWhite;
      ctx.beginPath();
      ctx.ellipse(x, eyeY, 7, eyeH, 0, 0, Math.PI*2);
      ctx.fill();

      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.beginPath();
      ctx.ellipse(x, eyeY - 3, 7, 3, 0, 0, Math.PI);
      ctx.fill();
      ctx.restore();
    });

    if (blinkState) return;

    [lx, rx].forEach(x => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, ey, 4, 0, Math.PI*2);
      ctx.fillStyle = COLORS.eye;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x + 1.5, ey - 1.5, 1.2, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fill();
      ctx.restore();
    });

    const browY = eyeY - eyeH - 3;
    const browTilt = mood === 'excited' ? -3 : mood === 'sad' ? 3 : mood === 'thinking' ? -2 : eyeLookY * -1;
    [lx, rx].forEach((x, i) => {
      const tilt = i === 0 ? browTilt : -browTilt;
      ctx.save();
      ctx.strokeStyle = COLORS.hair;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 6, browY + tilt);
      ctx.quadraticCurveTo(x, browY - 2, x + 6, browY - tilt);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawMouth(ctx, cx, headY) {
    const my = headY + 16;
    ctx.save();
    ctx.strokeStyle = COLORS.mouth;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();

    if (mood === 'happy' || mood === 'add') {

      ctx.moveTo(cx - 10, my - 2);
      ctx.quadraticCurveTo(cx, my + 9, cx + 10, my - 2);
    } else if (mood === 'excited') {

      ctx.moveTo(cx - 10, my);
      ctx.quadraticCurveTo(cx, my + 10, cx + 10, my);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, my + 5, 5, 0, Math.PI);
      ctx.fillStyle = '#8B3A3A';
      ctx.fill();
    } else if (mood === 'delete' || mood === 'sad') {

      ctx.moveTo(cx - 8, my + 4);
      ctx.quadraticCurveTo(cx, my - 4, cx + 8, my + 4);
    } else if (mood === 'thinking') {

      ctx.moveTo(cx - 8, my + 1);
      ctx.quadraticCurveTo(cx + 2, my + 3, cx + 8, my - 2);
    } else if (mood === 'edit') {

      ctx.moveTo(cx - 8, my + 1);
      ctx.quadraticCurveTo(cx, my + 5, cx + 8, my + 1);
    } else {

      ctx.moveTo(cx - 7, my + 2);
      ctx.quadraticCurveTo(cx, my + 4, cx + 7, my + 2);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawHardHat(ctx, cx, headY) {
    const hatY = headY - 20;

    ctx.save();

    ctx.beginPath();
    ctx.ellipse(cx, hatY + 6, 34, 7, 0, 0, Math.PI*2);
    ctx.fillStyle = COLORS.hatBrim;
    ctx.fill();

    const dg = ctx.createRadialGradient(cx - 6, hatY - 8, 2, cx, hatY, 22);
    dg.addColorStop(0, '#FF8C2A');
    dg.addColorStop(1, COLORS.hardhat);
    ctx.beginPath();
    ctx.arc(cx, hatY, 22, Math.PI, 0);
    ctx.lineTo(cx + 22, hatY + 6);
    ctx.lineTo(cx - 22, hatY + 6);
    ctx.closePath();
    ctx.fillStyle = dg;
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(cx - 5, hatY - 8, 8, 4, -0.3, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fill();

    ctx.globalAlpha = 0.5;
    ctx.fillStyle = COLORS.vestStripe;
    ctx.beginPath();
    ctx.rect(cx - 22, hatY - 2, 44, 5);
    ctx.clip();
    for (let i = -22; i < 30; i += 8) {
      ctx.fillRect(cx + i, hatY - 2, 5, 5);
    }
    ctx.restore();
  }

  return { init, trigger };
})();

function triggerCharacter(type) {
  Character.trigger(type);
}

document.addEventListener('DOMContentLoaded', async () => {

  initTheme();

  document.querySelectorAll('.nav-item[data-page]').forEach(item=>{
    item.addEventListener('click',()=>showPage(item.dataset.page));
  });
  document.querySelectorAll('.modal-overlay').forEach(overlay=>{
    overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.classList.remove('open');});
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape') document.querySelectorAll('.modal-overlay.open').forEach(m=>m.classList.remove('open'));
  });

  Character.init();

  await checkBackend();
  showPage('dashboard');
});
