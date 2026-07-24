/* ============================================
   TFlix — main.js
   ============================================ */

// Switch connect tabs
function switchTab(el, targetId) {
  document.querySelectorAll('.connect-tab').forEach(function(t) { t.classList.remove('active'); });
  el.classList.add('active');
  document.querySelectorAll('#jellyfin-steps, #plex-steps').forEach(function(s) { s.style.display = 'none'; });
  document.getElementById(targetId).style.display = 'flex';
}

// Initialize EmailJS
emailjs.init('YRscMisCepFj-Vxve');

// State
var selectedType = 'Movie';
var requests = [];

// Select request type
function selectType(el) {
  document.querySelectorAll('.type-btn').forEach(function(b) {
    b.classList.remove('active');
  });
  el.classList.add('active');
  selectedType = el.getAttribute('data-type');
}

// Submit request
function submitRequest() {
  var title = document.getElementById('req-title').value.trim();
  var name = document.getElementById('req-name').value.trim();
  var note = document.getElementById('req-note').value.trim();

  if (!title) { document.getElementById('req-title').focus(); return; }
  if (!name) { document.getElementById('req-name').focus(); return; }

  var btn = document.getElementById('submit-btn');
  btn.disabled = true;
  btn.textContent = 'Sending...';

  // Add to local list
  requests.unshift({
    type: selectedType,
    title: title,
    name: name,
    note: note,
    id: Date.now()
  });
  renderList();

  // Send email
  emailjs.send('service_m58ayko', 'template_jny0t1r', {
    to_email: 'pyhacker404@gmail.com',
    from_name: name,
    request_type: selectedType,
    request_title: title,
    note: note || 'No note provided',
    message: name + ' requested a ' + selectedType + ': ' + title + (note ? ' — ' + note : '')
  }).then(function() {
    showSuccess(title);
  }, function() {
    showSuccess(title);
  });
}

// Show success state
function showSuccess(title) {
  document.getElementById('success-msg').textContent = '"' + title + '" has been added to the request list and Tina has been notified!';
  document.getElementById('form-view').style.display = 'none';
  document.getElementById('success-view').style.display = 'block';
}

// Reset form
function resetForm() {
  document.getElementById('req-title').value = '';
  document.getElementById('req-name').value = '';
  document.getElementById('req-note').value = '';
  var btn = document.getElementById('submit-btn');
  btn.disabled = false;
  btn.textContent = 'Submit request';
  document.getElementById('form-view').style.display = 'block';
  document.getElementById('success-view').style.display = 'none';
}

// Delete request from list
function deleteRequest(id) {
  requests = requests.filter(function(r) { return r.id !== id; });
  renderList();
}

// Get type CSS class
function typeClass(t) {
  if (t === 'Movie') return 'type-movie';
  if (t === 'TV Show') return 'type-tv';
  return 'type-music';
}

// Render request list
function renderList() {
  var el = document.getElementById('req-list');
  document.getElementById('req-count').textContent = requests.length;

  if (!requests.length) {
    el.innerHTML = '<div class="req-empty">No requests yet — be the first!</div>';
    return;
  }

  el.innerHTML = requests.map(function(r) {
    return '<div class="req-item">' +
      '<span class="req-type ' + typeClass(r.type) + '">' + r.type + '</span>' +
      '<div class="req-info">' +
        '<div class="req-title-text">' + r.title + '</div>' +
        '<div class="req-from">from ' + r.name + (r.note ? ' · ' + r.note : '') + '</div>' +
      '</div>' +
      '<button class="req-del" onclick="deleteRequest(' + r.id + ')">&times;</button>' +
    '</div>';
  }).join('');
}

// Init
renderList();
