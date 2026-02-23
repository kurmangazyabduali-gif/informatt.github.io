// Game State
let gameState = {
    totalScore: 0,
    badges: ['Жаңа бастаушы 🐣', 'Талпынушы 🐇', 'Программист 👨‍💻', 'Python Шебері 🏆'],
    completedSections: {}
};

// UI Elements
const globalScoreDisplay = document.getElementById('global-score');
const badgeDisplay = document.getElementById('user-badge');
const feedbackModal = document.getElementById('feedback-modal');
const feedbackMsg = document.getElementById('feedback-message');
const closeModal = document.querySelector('.close-modal');

// --- UTILITIES ---

function updateScore(points) {
    gameState.totalScore += points;
    if (globalScoreDisplay) {
        animateValue(globalScoreDisplay, gameState.totalScore - points, gameState.totalScore, 500);
    }

    if (badgeDisplay) {
        if (gameState.totalScore > 4000) badgeDisplay.innerText = gameState.badges[3];
        else if (gameState.totalScore > 2000) badgeDisplay.innerText = gameState.badges[2];
        else if (gameState.totalScore > 800) badgeDisplay.innerText = gameState.badges[1];
    }
}

function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
}

function showFeedback(message, isSuccess = true) {
    if (!feedbackMsg || !feedbackModal) return;
    feedbackMsg.innerHTML = `
        <h2 style="color: ${isSuccess ? 'var(--success)' : 'var(--warning)'}; font-size: 2rem;">
            ${isSuccess ? '🎨 Керемет! 🎨' : '🤔 Ойланып көр! 🤔'}
        </h2>
        <p style="margin: 1.5rem 0; font-size: 1.2rem; font-weight: 700;">${message}</p>
        <button class="btn btn-primary" onclick="closeFeedback()">Жалғастыру 🚀</button>
    `;
    feedbackModal.style.display = 'block';
}

function closeFeedback() { if (feedbackModal) feedbackModal.style.display = 'none'; }
if (closeModal) closeModal.onclick = closeFeedback;

function openTab(evt, tabId) {
    const parent = evt.target.closest('.lesson-block');
    parent.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    evt.currentTarget.classList.add('active');
}

/**
 * UNIVERSAL RESULT CARD
 */
function showResult(containerId, score, total, onRetry) {
    const cont = document.getElementById(containerId);
    const percent = Math.round((score / total) * 100);
    const isSuccess = percent >= 70;

    cont.innerHTML = `
        <div class="result-card">
            <div class="visual-mark">${isSuccess ? '✅' : '❌'}</div>
            <h2 style="color: ${isSuccess ? 'var(--success)' : 'var(--danger)'}">
                ${isSuccess ? 'Бөлім аяқталды!' : 'Нәтижені жақсартуға болады'}
            </h2>
            <div class="result-stats">
                <div class="stat-box">
                    <span class="stat-value" style="color:var(--primary)">${score}/${total}</span>
                    <span class="stat-label">Дұрыс жауап</span>
                </div>
                <div class="stat-box">
                    <span class="stat-value" style="color:var(--secondary)">${percent}%</span>
                    <span class="stat-label">Жалпы нәтиже</span>
                </div>
            </div>
            <button class="btn btn-primary" onclick="(${onRetry.toString()})()">Қайтадан көру 🔄</button>
        </div>
    `;
}

/**
 * REUSABLE QUIZ MODULE
 */
function setupQuiz(containerId, questions) {
    const cont = document.getElementById(containerId);
    let current = 0;
    let correct = 0;

    function render() {
        if (current >= questions.length) {
            showResult(containerId, correct, questions.length, () => setupQuiz(containerId, questions));
            return;
        }
        const q = questions[current];
        cont.innerHTML = `
            <div class="quiz-q">
                <h4 style="margin-bottom: 1.5rem; font-size: 1.4rem;">${current + 1}/${questions.length}: ${q.q}</h4>
                <div style="display: grid; gap: 15px;">
                    ${q.a.map((ans, i) => `<button class="btn btn-secondary q-btn" data-idx="${i}">${ans}</button>`).join('')}
                </div>
            </div>
        `;

        cont.querySelectorAll('.q-btn').forEach(btn => {
            btn.onclick = () => {
                const idx = parseInt(btn.getAttribute('data-idx'));
                if (idx === q.c) {
                    btn.classList.add('btn-correct');
                    correct++;
                    updateScore(20);
                    setTimeout(() => { current++; render(); }, 600);
                } else {
                    btn.classList.add('btn-incorrect');
                    setTimeout(() => { current++; render(); }, 600);
                }
            };
        });
    }
    render();
}

/**
 * GAME IMPLEMENTATIONS
 */

// § 15. IDE Matching
function initG15() {
    const cont = document.getElementById('game15');
    const items = [
        { id: 'run15', name: 'RUN', desc: 'Іске қосу' },
        { id: 'edit15', name: 'EDITOR', desc: 'Код жазу' },
        { id: 'save15', name: 'SAVE', desc: 'Сақтау' }
    ];
    let correct = 0;

    cont.innerHTML = `
        <div class="national-card">
            <p style="margin-bottom: 1rem;">Элементті өз қызметіне апарып таста:</p>
            <div style="display: flex; gap: 10px; justify-content: center; margin-bottom: 2rem;">
                ${items.map(i => `<div class="btn btn-secondary drag-item" draggable="true" id="${i.id}">${i.name}</div>`).join('')}
            </div>
            <div style="display: flex; gap: 10px; justify-content: center;">
                ${items.map(i => `<div class="drop-zone" data-target="${i.id}" style="border: 2px dashed var(--secondary); padding: 15px; border-radius: 12px; min-width: 120px;">${i.desc}</div>`).join('')}
            </div>
        </div>
    `;

    const draggables = cont.querySelectorAll('.drag-item');
    const zones = cont.querySelectorAll('.drop-zone');

    draggables.forEach(d => {
        d.ondragstart = (e) => e.dataTransfer.setData('text', d.id);
    });

    zones.forEach(z => {
        z.ondragover = (e) => e.preventDefault();
        z.ondrop = (e) => {
            const id = e.dataTransfer.getData('text');
            if (id === z.dataset.target) {
                z.innerText = document.getElementById(id).innerText;
                z.style.background = 'var(--success)';
                z.style.color = 'white';
                document.getElementById(id).style.visibility = 'hidden';
                correct++;
                updateScore(50);
                if (correct === 3) showResult('game15', 3, 3, initG15);
            } else {
                showFeedback('Қате ұяшық!', false);
            }
        };
    });
}

// § 16. Syntax Game (Find Correct)
function initG16() {
    const cont = document.getElementById('game16');
    const tasks = [
        { q: 'Қайсысы дұрыс?', a: ['print("Hello")', 'Print("Hello")', 'print(Hello)'], c: 0 },
        { q: 'Қайсысы қатесіз?', a: ['print(6 + 6)', 'print 6 + 6', 'print("6 + 6)'], c: 0 },
        { q: 'Мәтін қалай жазылады?', a: ['"Сәлем"', 'Сәлем', '(Сәлем)'], c: 0 }
    ];
    let step = 0;
    let score = 0;

    function render() {
        if (step >= tasks.length) {
            showResult('game16', score, tasks.length, initG16);
            return;
        }
        cont.innerHTML = `<div class="national-card"><h3>${tasks[step].q}</h3><div style="display:grid; gap:10px; margin-top:1rem;">
            ${tasks[step].a.map((ans, i) => `<button class="btn btn-secondary g16-btn" data-idx="${i}">${ans}</button>`).join('')}
        </div></div>`;

        cont.querySelectorAll('.g16-btn').forEach(btn => {
            btn.onclick = () => {
                if (parseInt(btn.dataset.idx) === tasks[step].c) { score++; updateScore(50); }
                step++; render();
            };
        });
    }
    render();
}

// § 17. Types Game
function initG17() {
    const cont = document.getElementById('game17');
    const tasks = [
        { v: '10', t: 'int' }, { v: '3.14', t: 'float' }, { v: '"Python"', t: 'str' }, { v: 'True', t: 'bool' }
    ];
    let pos = 0;
    let score = 0;

    function render() {
        if (pos >= tasks.length) {
            showResult('game17', score, tasks.length, initG17);
            return;
        }
        cont.innerHTML = `<div class="national-card"><h3>"${tasks[pos].v}" мәнінің типін тап:</h3>
            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin-top:1.5rem;">
                <button class="btn btn-secondary" onclick="checkG17('int')">int</button>
                <button class="btn btn-secondary" onclick="checkG17('float')">float</button>
                <button class="btn btn-secondary" onclick="checkG17('str')">str</button>
                <button class="btn btn-secondary" onclick="checkG17('bool')">bool</button>
            </div></div>`;
    }
    window.checkG17 = (type) => {
        if (type === tasks[pos].t) { score++; updateScore(50); }
        pos++; render();
    };
    render();
}

// § 18. Grouping Game
function initG18() {
    const cont = document.getElementById('game18');
    cont.innerHTML = `<div class="national-card"><h3>Топтастыру: 7, 9.9, "Alma"</h3>
        <p>Дұрыс жұпты таңда:</p>
        <button class="btn btn-secondary" onclick="checkG18(true)" style="margin:5px;">7 - int, 9.9 - float, "Alma" - str</button>
        <button class="btn btn-secondary" onclick="checkG18(false)" style="margin:5px;">7 - str, 9.9 - int, "Alma" - float</button>
    </div>`;
    window.checkG18 = (correct) => {
        if (correct) { updateScore(150); showResult('game18', 3, 3, initG18); }
        else { showFeedback('Қайта ойлан!', false); }
    };
}

// § 19. Arithmetic
function initG19() {
    const cont = document.getElementById('game19');
    let task = 0;
    const items = [{ q: '10 // 3', a: 3 }, { q: '10 % 3', a: 1 }, { q: '2 ** 3', a: 8 }];
    let score = 0;

    function render() {
        if (task >= items.length) { showResult('game19', score, items.length, initG19); return; }
        cont.innerHTML = `<div class="national-card"><h3>${items[task].q} = ?</h3>
            <input type="number" id="ans19" class="btn btn-secondary" style="width:100px;">
            <button class="btn btn-primary" onclick="checkG19()">✅</button></div>`;
    }
    window.checkG19 = () => {
        if (parseInt(document.getElementById('ans19').value) === items[task].a) { score++; updateScore(100); }
        task++; render();
    };
    render();
}

// § 20. Input/Output
function initG20() {
    const cont = document.getElementById('game20');
    cont.innerHTML = `<div class="national-card"><h3>Кодты толықтыр:</h3>
        <code>name = <input type="text" id="ans20" placeholder="..." style="width:80px">("Атың?")</code><br>
        <code>print("Сәлем, " + name)</code><br>
        <button class="btn btn-primary" style="margin-top:1rem" onclick="checkG20()">Тексеру</button>
    </div>`;
    window.checkG20 = () => {
        if (document.getElementById('ans20').value.toLowerCase() === 'input') {
            updateScore(200); showResult('game20', 1, 1, initG20);
        } else { showFeedback('Қате! Ақпаратты оқитын функцияны еске түсір.', false); }
    };
}

// § 22. Arkan Tartu
function initG22() {
    const cont = document.getElementById('game22');
    let rope = 50;
    let step = 0;
    const qs = [{ q: 'Алгоритм басы?', a: ['Тіктөртбұрыш', 'Овал'], c: 1 }, { q: 'Реттілік бар ма?', a: ['Иә', 'Жоқ'], c: 0 }];

    function render() {
        if (step >= qs.length) { showResult('game22', rope < 50 ? 2 : 0, 2, initG22); return; }
        cont.innerHTML = `<div class="national-card"><h3>Арқан тарту: ${qs[step].q}</h3>
            <div style="height:10px; background:#ddd; margin:2rem 0; position:relative;">
                <div style="position:absolute; left:${rope}%; top:-10px; width:20px; height:30px; background:red;"></div>
            </div>
            ${qs[step].a.map((ans, i) => `<button class="btn btn-secondary" onclick="moveRope(${i === qs[step].c})">${ans}</button>`).join('')}
        </div>`;
    }
    window.moveRope = (correct) => {
        if (correct) { rope -= 15; updateScore(100); } else rope += 15;
        step++; render();
    };
    render();
}

// § 23. Project Checklist
function initG23() {
    const cont = document.getElementById('game23');
    const steps = ['Идея таңдау', 'Алгоритм құру', 'Код жазу', 'Тестілеу'];
    let done = [];

    function render() {
        cont.innerHTML = `<div class="national-card"><h3>Жоба кезеңдерін белгіле:</h3>
            <div style="text-align:left; display:inline-block;">
                ${steps.map((s, i) => `<div><label style="font-size:1.2rem; cursor:pointer;"><input type="checkbox" onchange="checkG23(${i})" ${done.includes(i) ? 'checked disabled' : ''}> ${s}</label></div>`).join('')}
            </div>
            <div id="p-res" style="margin-top:1rem;"></div>
        </div>`;
        if (done.length === 4) {
            updateScore(300);
            setTimeout(() => showResult('game23', 4, 4, initG23), 1000);
        }
    }
    window.checkG23 = (i) => {
        if (!done.includes(i)) { done.push(i); render(); }
    };
    render();
}

// § 21. Python Master Final (Consolidated I/O)
function initG21() {
    const cont = document.getElementById('game21');
    const tasks = [
        { q: 'print(input()) - бұл не істейді?', a: ['Оқиды және шығарады', 'Тек оқиды', 'Тек шығарады'], c: 0 },
        { q: 'Атын оқып, "Сәлем Аты" деп шығару үшін қайсысы дұрыс?', a: ['print("Сәлем" + input())', 'input("Сәлем")', 'print(input)'], c: 0 }
    ];
    let step = 0;
    let score = 0;

    function render() {
        if (step >= tasks.length) { showResult('game21', score, tasks.length, initG21); return; }
        cont.innerHTML = `<div class="national-card"><h3>${tasks[step].q}</h3><div style="display:grid; gap:10px; margin-top:1rem;">
            ${tasks[step].a.map((ans, i) => `<button class="btn btn-secondary g21-btn" data-idx="${i}">${ans}</button>`).join('')}
        </div></div>`;
        cont.querySelectorAll('.g21-btn').forEach(btn => {
            btn.onclick = () => {
                if (parseInt(btn.dataset.idx) === tasks[step].c) { score++; updateScore(100); }
                step++; render();
            };
        });
    }
    render();
}

/**
 * INITIALIZATION
 */
document.addEventListener('DOMContentLoaded', () => {
    // Quizzes
    const quizData = {
        'quiz15': [{ q: 'IDE не үшін?', a: ['Ойын', 'Код жазу', 'Музыка', 'Сурет'], c: 1 }, { q: 'Іске қосу?', a: ['Run', 'Stop', 'Save', 'New'], c: 0 }, { q: 'Сақтау?', a: ['Ctrl+S', 'Ctrl+P', 'Ctrl+C', 'Ctrl+V'], c: 0 }, { q: 'Кеңейтілім?', a: ['.exe', '.py', '.txt', '.doc'], c: 1 }, { q: 'Editor қызметі?', a: ['Оқу', 'Жазу', 'Жою', 'Көру'], c: 1 }],
        'quiz16': [{ q: 'Функция?', a: ['input', 'print', 'out', 'write'], c: 1 }, { q: 'Мәтін?', a: ['" "', '( )', '[ ]', '{ }'], c: 0 }, { q: 'Қате?', a: ['Синтаксис', 'Логика', 'Техника', 'Жүйе'], c: 0 }, { q: 'Коммент?', a: ['/', '//', '#', '@'], c: 2 }, { q: 'print(5+5)?', a: ['55', '10', '5+5', 'Қате'], c: 1 }],
        'quiz17': [{ q: 'Бүтін?', a: ['int', 'float', 'str', 'bool'], c: 0 }, { q: 'Бөлшек?', a: ['int', 'float', 'str', 'bool'], c: 1 }, { q: 'Сөз?', a: ['int', 'float', 'str', 'bool'], c: 2 }, { q: 'True?', a: ['int', 'float', 'str', 'bool'], c: 3 }, { q: '5.0 типі?', a: ['int', 'float', 'str', 'bool'], c: 1 }],
        'quiz18': [{ q: 'str(10)?', a: ['10', '"10"', '1.0', 'Қате'], c: 1 }, { q: 'int("5")?', a: ['5', '"5"', '5.0', 'Қате'], c: 0 }, { q: 'float(2)?', a: ['2', '"2"', '2.0', 'Қате'], c: 2 }, { q: 'bool(0)?', a: ['True', 'False', '0', '1'], c: 1 }, { q: 'Типті анықтау?', a: ['kind()', 'type()', 'what()', 'get()'], c: 1 }],
        'quiz19': [{ q: '10 // 4?', a: ['2.5', '2', '3', '0'], c: 1 }, { q: '10 % 4?', a: ['2', '1', '2.5', '0'], c: 0 }, { q: '3 ** 2?', a: ['6', '9', '5', '32'], c: 1 }, { q: '10 / 2?', a: ['5', '5.0', '2', 'Қате'], c: 1 }, { q: '2+2*2?', a: ['8', '6', '4', '0'], c: 1 }],
        'quiz20': [{ q: 'Мәлімет оқу?', a: ['print', 'input', 'out', 'get'], c: 1 }, { q: 'input() типі?', a: ['int', 'str', 'float', 'bool'], c: 1 }, { q: 'Сан оқу?', a: ['input()', 'int(input())', 'str(input())', 'get()'], c: 1 }, { q: 'Мәлімет шығару?', a: ['print', 'write', 'say', 'out'], c: 0 }, { q: 'print("A", "B")?', a: ['AB', 'A B', 'A+B', 'Қате'], c: 1 }],
        'quiz21': [{ q: 'input() + input() не істейді?', a: ['Қосады', 'Біріктіреді (str)', 'Қате береді', 'Ештеңе'], c: 1 }, { q: 'Ақпаратты оқу және шығару нешінші бөлім?', a: ['15', '20', '21', '25'], c: 1 }, { q: 'Python шебері болу үшін не керек?', a: ['Оқу', 'Ойнау', 'Тәжірибе', 'Бәрі'], c: 3 }, { q: 'print() ішінде не жазуға болады?', a: ['Сан', 'Сөз', 'Айнымалы', 'Бәрі'], c: 3 }, { q: 'Программа қалай аяқталады?', a: ['Stop басумен', 'Exit-пен', 'Код біткенде', 'Бәрі'], c: 2 }],
        'quiz22': [{ q: 'Алгоритм?', a: ['Тармақ', 'Сызықтық', 'Цикл', 'Бәрі'], c: 1 }, { q: 'Қадам реті?', a: ['Шатасқан', 'Ретті', 'Шексіз', 'Жоқ'], c: 1 }, { q: 'Блок-схема?', a: ['Сурет', 'Схема', 'Карта', 'План'], c: 1 }, { q: 'Басы/Соңы?', a: ['Ромб', 'Овал', 'Кварат', 'Сызық'], c: 1 }, { q: 'Амал?', a: ['Ромб', 'Тіктөртбұрыш', 'Шеңбер', 'Үшбұры'], c: 1 }],
        'quiz23': [{ q: 'Жоба?', a: ['Ойын', 'Жұмыс', 'Белгі', 'План'], c: 1 }, { q: 'Кезең?', a: ['1', '2', '4', '10'], c: 2 }, { q: 'Идея?', a: ['Соңында', 'Басында', 'Керек емес', 'Қате'], c: 1 }, { q: 'Жоспар?', a: ['Керек', 'Керек емес', 'Мүмкін', 'Жоқ'], c: 0 }, { q: 'Нәтиже?', a: ['Шығару', 'Жасыру', 'Ұмыту', 'Жою'], c: 0 }]
    };

    for (const id in quizData) setupQuiz(id, quizData[id]);

    // Games
    initG15(); initG16(); initG17(); initG18(); initG19(); initG20(); initG21(); initG22(); initG23();

    // Final Exam
    window.startFinalExam = () => {
        const examQuestions = [
            { q: 'Python кодын іске қосатын батырма?', a: ['Run', 'Jump', 'Eat', 'Fly'], c: 0 },
            { q: 'print("A" * 3) нәтижесі?', a: ['A3', 'AAA', 'A+A+A', 'Қате'], c: 1 },
            { q: 'int - бұл қандай тип?', a: ['Мәтін', 'Бүтін сан', 'Бөлшек сан', 'Логика'], c: 1 },
            { q: 'float(10) нәтижесі?', a: ['10', '10.0', '10,0', 'он'], c: 1 },
            { q: 'Python-да мәліметті оқу?', a: ['out()', 'print()', 'input()', 'take()'], c: 2 },
            { q: '10 // 4?', a: ['2.5', '2', '4', '0'], c: 1 },
            { q: '10 % 4?', a: ['2', '1', '2.5', '0'], c: 0 },
            { q: 'Синтаксис ережесін бұзу қалай аталады?', a: ['Ойын', 'Қате', 'Сәттілік', 'Алгоритм'], c: 1 },
            { q: 'True-дің типі?', a: ['int', 'str', 'float', 'bool'], c: 3 },
            { q: '2 ** 3?', a: ['6', '8', '5', '9'], c: 1 },
            { q: 'Сызықтық алгоритмде қадамдар қалай жүреді?', a: ['Ретпен', 'Шатасып', 'Шексіз', 'Артқа'], c: 0 },
            { q: 'IDE - бұл...', a: ['Ойын ортасы', 'Программалау ортасы', 'Музыкалық орта', 'Браузер'], c: 1 },
            { q: 'str(5) + str(5) нәтижесі?', a: ['10', '55', '5.5', 'Қате'], c: 1 },
            { q: 'Түсініктеме таңбасы?', a: ['$', '@', '#', '&'], c: 2 },
            { q: 'Алгоритмнің графиктік кескіні?', a: ['Сурет', 'Схема', 'Блок-схема', 'График'], c: 2 },
            { q: 'print(type("Hello")) нәтижесі?', a: ['int', 'float', 'str', 'none'], c: 2 },
            { q: 'input() нәтижесін бүтін санға қалай айналдырамыз?', a: ['str()', 'int()', 'float()', 'bool()'], c: 1 },
            { q: 'Python-да жақшаның ішіндегі амал...', a: ['Бірінші орындалады', 'Соңғы орындалады', 'Қате', 'Орындалмайды'], c: 0 },
            { q: 'Бөлуден қалдықты қалай аламыз?', a: ['//', '%', '/', '**'], c: 1 },
            { q: 'Python тілі кімнің құрметіне аталған?', a: ['Жылан', 'Монти Пайтон', 'Ғалым', 'Браузер'], c: 1 }
        ];
        setupQuiz('final-exam-container', examQuestions);
    };

    // Cursor
    const dot = document.querySelector('.cursor-dot');
    const out = document.querySelector('.cursor-outline');
    window.addEventListener('mousemove', (e) => {
        dot.style.left = e.clientX + 'px';
        dot.style.top = e.clientY + 'px';
        out.animate({ left: e.clientX + 'px', top: e.clientY + 'px' }, { duration: 400, fill: 'forwards' });
    });
});
