// Particle Animation
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const particles = [];
const particleCount = 150;

class Particle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2 + 1;
    this.speedX = (Math.random() - 0.5) * 10;
    this.speedY = (Math.random() - 0.5) * 10;
    this.opacity = Math.random() * 0.5 + 0.3;
  }

  update() {
    this.x += this.speedX * 0.1;
    this.y += this.speedY * 0.1;

    if (this.x < 0) this.x = canvas.width;
    if (this.x > canvas.width) this.x = 0;
    if (this.y < 0) this.y = canvas.height;
    if (this.y > canvas.height) this.y = 0;
  }

  draw() {
    ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

for (let i = 0; i < particleCount; i++) {
  particles.push(new Particle());
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  particles.forEach(particle => {
    particle.update();
    particle.draw();
  });

  requestAnimationFrame(animateParticles);
}

animateParticles();

window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

// Navigation
function navigateTo(pageId) {
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
  document.getElementById(pageId).classList.add('active');
  
  if (pageId === 'teacher-dashboard') loadTeacherDashboard();
  if (pageId === 'student-dashboard') loadStudentDashboard();
  if (pageId === 'teacher-profile') loadTeacherProfile();
  if (pageId === 'student-profile') loadStudentProfile();
  if (pageId === 'mark-attendance') loadAttendance();
  if (pageId === 'quiz-list') loadQuizList();
  if (pageId === 'create-quiz') resetQuizForm();
  if (pageId === 'manage-quizzes') loadManageQuizzes();
}

// Toast
function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = 'toast show' + (isError ? ' error' : '');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// Authentication
function handleLogin(event, role) {
  event.preventDefault();
  
  const username = document.getElementById(`${role}-username`).value.trim();
  const password = document.getElementById(`${role}-password`).value.trim();
  
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => 
    u.username === username && 
    u.password === password && 
    u.role === role
  );
  
  if (user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    showToast(`Welcome back, ${username}!`);
    navigateTo(`${role}-dashboard`);
  } else {
    showToast(`Invalid credentials or not a ${role} account`, true);
  }
}

function handleRegister(event) {
  event.preventDefault();
  
  const username = document.getElementById('reg-username').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value.trim();
  const role = document.querySelector('input[name="role"]:checked').value;
  
  if (!username || !email || !password) {
    showToast('All fields are required', true);
    return;
  }
  
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  
  if (users.find(u => u.username === username)) {
    showToast('Username already taken', true);
    return;
  }
  
  users.push({ username, email, password, role });
  localStorage.setItem('users', JSON.stringify(users));
  
  showToast('Registration successful!');
  navigateTo(`${role}-login`);
}

function handleLogout() {
  localStorage.removeItem('currentUser');
  showToast('Logged out successfully');
  navigateTo('landing-page');
}

// Dashboard
function loadTeacherDashboard() {
  const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
  if (!user.username || user.role !== 'teacher') {
    navigateTo('teacher-login');
    return;
  }
  document.getElementById('teacher-name').textContent = user.username;
}

function loadStudentDashboard() {
  const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
  if (!user.username || user.role !== 'student') {
    navigateTo('student-login');
    return;
  }
  document.getElementById('student-name').textContent = user.username;
}

function loadTeacherProfile() {
  const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
  document.getElementById('teacher-profile-username').textContent = user.username;
  document.getElementById('teacher-profile-email').textContent = user.email;
}

function loadStudentProfile() {
  const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
  document.getElementById('student-profile-username').textContent = user.username;
  document.getElementById('student-profile-email').textContent = user.email;
}

// Quiz Creation
let questionCount = 0;

function resetQuizForm() {
  document.getElementById('quiz-title').value = '';
  document.getElementById('quiz-description').value = '';
  document.getElementById('quiz-duration').value = '10';
  document.getElementById('questions-container').innerHTML = '';
  questionCount = 0;
}

function addQuestion() {
  const container = document.getElementById('questions-container');
  questionCount++;
  
  const questionHtml = `
    <div class="question-card" data-question="${questionCount}">
      <button type="button" class="remove-question" onclick="removeQuestion(${questionCount})">Remove</button>
      
      <label>Question ${questionCount}</label>
      <input type="text" class="question-text" placeholder="Enter question" required />
      
      <label>Option A</label>
      <input type="text" class="option-a" placeholder="Option A" required />
      
      <label>Option B</label>
      <input type="text" class="option-b" placeholder="Option B" required />
      
      <label>Option C</label>
      <input type="text" class="option-c" placeholder="Option C" required />
      
      <label>Option D</label>
      <input type="text" class="option-d" placeholder="Option D" required />
      
      <label>Correct Answer</label>
      <select class="correct-answer" required>
        <option value="A">Option A</option>
        <option value="B">Option B</option>
        <option value="C">Option C</option>
        <option value="D">Option D</option>
      </select>
    </div>
  `;
  
  container.insertAdjacentHTML('beforeend', questionHtml);
}

function removeQuestion(id) {
  const question = document.querySelector(`[data-question="${id}"]`);
  if (question) question.remove();
}

function handleCreateQuiz(event) {
  event.preventDefault();
  
  const title = document.getElementById('quiz-title').value.trim();
  const description = document.getElementById('quiz-description').value.trim();
  const duration = parseInt(document.getElementById('quiz-duration').value);
  
  const questionCards = document.querySelectorAll('.question-card');
  
  if (questionCards.length === 0) {
    showToast('Please add at least one question', true);
    return;
  }
  
  const questions = [];
  questionCards.forEach(card => {
    questions.push({
      question: card.querySelector('.question-text').value,
      options: [
        card.querySelector('.option-a').value,
        card.querySelector('.option-b').value,
        card.querySelector('.option-c').value,
        card.querySelector('.option-d').value
      ],
      correct: card.querySelector('.correct-answer').value
    });
  });
  
  const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
  const quizzes = JSON.parse(localStorage.getItem('quizzes') || '[]');
  
  quizzes.push({
    id: Date.now(),
    title,
    description,
    duration,
    questions,
    createdBy: user.username
  });
  
  localStorage.setItem('quizzes', JSON.stringify(quizzes));
  showToast('Quiz created successfully!');
  navigateTo('teacher-dashboard');
}

// Manage Quizzes
function loadManageQuizzes() {
  const quizzes = JSON.parse(localStorage.getItem('quizzes') || '[]');
  const container = document.getElementById('manage-quizzes-grid');
  
  if (quizzes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No quizzes created yet</h3>
        <p>Create your first quiz to get started</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = quizzes.map(quiz => `
    <div class="manage-quiz-item">
      <div class="icon-wrapper gradient-student">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
        </svg>
      </div>
      <h3>${quiz.title}</h3>
      ${quiz.description ? `<p>${quiz.description}</p>` : ''}
      <div class="quiz-meta">
        <div>📝 ${quiz.questions.length} questions</div>
        <div>⏱️ ${quiz.duration} min</div>
      </div>
      <div class="quiz-actions">
        <button class="btn btn-gradient btn-sm" onclick="editQuiz(${quiz.id})">Edit</button>
        <button class="btn btn-destructive btn-sm" onclick="showDeleteModal(${quiz.id})">Delete</button>
      </div>
    </div>
  `).join('');
}

let quizToDelete = null;

function showDeleteModal(quizId) {
  quizToDelete = quizId;
  document.getElementById('delete-modal').classList.add('show');
}

function closeDeleteModal() {
  quizToDelete = null;
  document.getElementById('delete-modal').classList.remove('show');
}

function confirmDelete() {
  if (quizToDelete) {
    const quizzes = JSON.parse(localStorage.getItem('quizzes') || '[]');
    const filtered = quizzes.filter(q => q.id !== quizToDelete);
    localStorage.setItem('quizzes', JSON.stringify(filtered));
    showToast('Quiz deleted successfully');
    closeDeleteModal();
    loadManageQuizzes();
  }
}

function editQuiz(quizId) {
  showToast('Edit feature coming soon!');
}

// Attendance
function loadAttendance() {
  const date = new Date().toLocaleDateString();
  document.getElementById('attendance-date').textContent = date;
  
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const students = users.filter(u => u.role === 'student');
  
  const container = document.getElementById('students-list');
  
  if (students.length === 0) {
    container.innerHTML = '<p class="empty-state">No students registered yet</p>';
    return;
  }
  
  container.innerHTML = students.map(student => `
    <div class="student-item">
      <div class="student-info">
        <input type="checkbox" id="student-${student.username}" data-username="${student.username}" />
        <label for="student-${student.username}">
          <div class="student-name">${student.username}</div>
          <div class="student-email">${student.email}</div>
        </label>
      </div>
    </div>
  `).join('');
}

function saveAttendance() {
  const checkboxes = document.querySelectorAll('#students-list input[type="checkbox"]');
  const attendance = {};
  
  checkboxes.forEach(cb => {
    attendance[cb.dataset.username] = cb.checked;
  });
  
  const records = JSON.parse(localStorage.getItem('attendance') || '[]');
  const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
  
  records.push({
    date: new Date().toLocaleDateString(),
    records: attendance,
    markedBy: user.username
  });
  
  localStorage.setItem('attendance', JSON.stringify(records));
  showToast('Attendance saved successfully!');
  navigateTo('teacher-dashboard');
}

// Quiz List
function loadQuizList() {
  const quizzes = JSON.parse(localStorage.getItem('quizzes') || '[]');
  const container = document.getElementById('quizzes-grid');
  
  if (quizzes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
        </svg>
        <h3>No quizzes available</h3>
        <p>Check back later for new quizzes from your teachers</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = quizzes.map(quiz => `
    <div class="quiz-item" onclick="startQuiz(${quiz.id})">
      <div class="icon-wrapper gradient-student">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
        </svg>
      </div>
      <h3>${quiz.title}</h3>
      ${quiz.description ? `<p>${quiz.description}</p>` : ''}
      <div class="quiz-meta">
        <div>📝 ${quiz.questions.length} questions</div>
        <div>⏱️ ${quiz.duration} min</div>
      </div>
      <button class="btn btn-student">Start Quiz</button>
    </div>
  `).join('');
}

// Quiz Attempt
let currentQuiz = null;
let timeRemaining = 0;
let timerInterval = null;
let userAnswers = {};

function startQuiz(quizId) {
  const quizzes = JSON.parse(localStorage.getItem('quizzes') || '[]');
  currentQuiz = quizzes.find(q => q.id === quizId);
  
  if (!currentQuiz) {
    showToast('Quiz not found', true);
    return;
  }
  
  document.getElementById('attempt-title').textContent = currentQuiz.title;
  document.getElementById('attempt-description').textContent = currentQuiz.description || '';
  
  timeRemaining = currentQuiz.duration * 60;
  userAnswers = {};
  
  updateTimer();
  updateProgress();
  
  const questionsList = document.getElementById('questions-list');
  questionsList.innerHTML = currentQuiz.questions.map((q, idx) => `
    <div class="question-item">
      <h3>${idx + 1}. ${q.question}</h3>
      ${q.options.map((opt, oIdx) => `
        <label class="option-label">
          <input type="radio" name="question-${idx}" value="${String.fromCharCode(65 + oIdx)}" 
                 onchange="selectAnswer(${idx}, '${String.fromCharCode(65 + oIdx)}')"/>
          <span><strong>${String.fromCharCode(65 + oIdx)}.</strong> ${opt}</span>
        </label>
      `).join('')}
    </div>
  `).join('');
  
  navigateTo('quiz-attempt');
  
  timerInterval = setInterval(() => {
    timeRemaining--;
    updateTimer();
    
    if (timeRemaining <= 0) {
      clearInterval(timerInterval);
      autoSubmitQuiz();
    }
  }, 1000);
}

function selectAnswer(questionIndex, answer) {
  userAnswers[questionIndex] = answer;
  updateProgress();
}

function updateTimer() {
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
  
  const timerElement = document.getElementById('timer');
  document.getElementById('time-left').textContent = timeString;
  
  if (timeRemaining < 60) {
    timerElement.classList.add('warning');
  } else {
    timerElement.classList.remove('warning');
  }
}

function updateProgress() {
  const answered = Object.keys(userAnswers).length;
  const total = currentQuiz.questions.length;
  const percentage = (answered / total) * 100;
  
  document.getElementById('progress-fill').style.width = percentage + '%';
  document.getElementById('progress-text').textContent = `${answered} / ${total}`;
}

function submitQuiz(event) {
  event.preventDefault();
  
  if (Object.keys(userAnswers).length !== currentQuiz.questions.length) {
    if (!confirm('You haven\'t answered all questions. Submit anyway?')) {
      return;
    }
  }
  
  clearInterval(timerInterval);
  calculateAndShowResults();
}

function autoSubmitQuiz() {
  showToast('Time\'s up! Quiz submitted automatically');
  calculateAndShowResults();
}

function calculateAndShowResults() {
  let score = 0;
  
  currentQuiz.questions.forEach((q, idx) => {
    if (userAnswers[idx] === q.correct) {
      score++;
    }
  });
  
  const total = currentQuiz.questions.length;
  const percentage = (score / total) * 100;
  
  const results = JSON.parse(localStorage.getItem('results') || '[]');
  const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
  
  results.push({
    quizId: currentQuiz.id,
    quizTitle: currentQuiz.title,
    username: user.username,
    score,
    total,
    percentage,
    date: new Date().toLocaleDateString()
  });
  
  localStorage.setItem('results', JSON.stringify(results));
  
  document.getElementById('score-fraction').textContent = `${score}/${total}`;
  document.getElementById('score-percentage').textContent = `${percentage.toFixed(0)}%`;
  
  let message = '';
  if (percentage >= 80) {
    message = '🌟 Excellent Work!';
  } else if (percentage >= 60) {
    message = '👍 Good Job!';
  } else if (percentage >= 40) {
    message = '💪 Keep Practicing!';
  } else {
    message = '📚 Need More Practice';
  }
  
  document.getElementById('score-message').textContent = message;
  
  navigateTo('quiz-result');
}

// Initialize
window.addEventListener('DOMContentLoaded', () => {
  const currentUser = localStorage.getItem('currentUser');
  if (currentUser) {
    const user = JSON.parse(currentUser);
    navigateTo(`${user.role}-dashboard`);
  }
}
);