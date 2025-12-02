// Ensure quizData is loaded
if (typeof quizData === 'undefined') {
    alert("Error: questions.js not loaded properly.");
}

// Configuration
const QUESTIONS_PER_SESSION = 50;

// State Variables
let activeQuestions = []; // This will hold the randomized 50 questions
let currentQuestionIndex = 0;
let score = 0;
let selectedOption = null;
let isAnswered = false;
let incorrectAnswers = [];

// DOM Elements - Screens
const homeScreen = document.getElementById("home-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

// DOM Elements - Home
const startQuizBtn = document.getElementById("start-quiz-btn");

// DOM Elements - Quiz
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const questionCount = document.getElementById("question-count");
const currentScoreDisplay = document.getElementById("current-score");
const progressBar = document.getElementById("progress-bar");
const submitBtn = document.getElementById("submit-answer-btn");
const nextBtn = document.getElementById("next-question-btn");
const homeBtn = document.getElementById("home-btn");
const feedbackArea = document.getElementById("feedback-area");
const feedbackTitle = document.getElementById("feedback-title");
const feedbackText = document.getElementById("feedback-text");

// DOM Elements - Results
const finalPercentage = document.getElementById("final-percentage");
const finalScore = document.getElementById("final-score");
const totalSessionQuestions = document.getElementById("total-session-questions");
const incorrectList = document.getElementById("incorrect-list");
const reviewContainer = document.getElementById("review-container");
const restartBtn = document.getElementById("restart-btn");
const returnHomeBtn = document.getElementById("return-home-btn");

// --- NAVIGATION FUNCTIONS ---

function showScreen(screen) {
    // Hide all
    homeScreen.classList.add("hidden");
    quizScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");
    // Show requested
    screen.classList.remove("hidden");
}

function goToHome() {
    showScreen(homeScreen);
    // Reset temporary state
    activeQuestions = [];
    currentQuestionIndex = 0;
}

// --- QUIZ LOGIC ---

// Shuffle Array Helper
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function startQuiz() {
    // 1. Create a shallow copy of the full 115 question bank
    const fullBank = [...quizData];
    
    // 2. Shuffle the bank
    shuffleArray(fullBank);

    // 3. Slice the first 50 questions (or less if the file has fewer than 50)
    activeQuestions = fullBank.slice(0, QUESTIONS_PER_SESSION);

    // 4. Reset State
    currentQuestionIndex = 0;
    score = 0;
    incorrectAnswers = [];
    isAnswered = false;
    selectedOption = null;

    // 5. UI Updates
    showScreen(quizScreen);
    loadQuestion();
}

function loadQuestion() {
    isAnswered = false;
    selectedOption = null;
    submitBtn.classList.remove("hidden");
    nextBtn.classList.add("hidden");
    submitBtn.disabled = true;
    feedbackArea.classList.add("hidden");
    
    // Scroll to top of card
    document.querySelector('.quiz-card').scrollTop = 0;

    const currentQ = activeQuestions[currentQuestionIndex];

    // Update Text
    questionText.textContent = currentQ.question;
    questionCount.textContent = `Question ${currentQuestionIndex + 1} / ${activeQuestions.length}`;
    currentScoreDisplay.textContent = score;

    // Update Progress Bar
    const progress = ((currentQuestionIndex) / activeQuestions.length) * 100;
    progressBar.style.width = `${progress}%`;

    // Render Options
    optionsContainer.innerHTML = "";
    currentQ.options.forEach(option => {
        const btn = document.createElement("button");
        btn.classList.add("option-btn");
        btn.innerHTML = option; // InnerHTML used to render special chars if any
        btn.onclick = () => selectOption(btn, option);
        optionsContainer.appendChild(btn);
    });
}

function selectOption(btn, option) {
    if (isAnswered) return;

    // Remove selected class from others
    const allBtns = optionsContainer.querySelectorAll(".option-btn");
    allBtns.forEach(b => b.classList.remove("selected"));

    // Add selected class to clicked
    btn.classList.add("selected");
    selectedOption = option;
    submitBtn.disabled = false;
}

function submitAnswer() {
    if (!selectedOption) return;

    isAnswered = true;
    submitBtn.classList.add("hidden");
    nextBtn.classList.remove("hidden");
    
    const currentQ = activeQuestions[currentQuestionIndex];
    const isCorrect = selectedOption === currentQ.answer;
    
    const allBtns = optionsContainer.querySelectorAll(".option-btn");
    
    // Update Score
    if (isCorrect) {
        score++;
        currentScoreDisplay.textContent = score;
        feedbackArea.className = "feedback correct";
        feedbackTitle.innerHTML = '<i class="fa-solid fa-check-circle"></i> Correct!';
    } else {
        feedbackArea.className = "feedback wrong";
        feedbackTitle.innerHTML = '<i class="fa-solid fa-times-circle"></i> Incorrect';
        
        // Track mistake
        incorrectAnswers.push({
            question: currentQ.question,
            yourAnswer: selectedOption,
            correctAnswer: currentQ.answer,
            explanation: currentQ.explanation
        });
    }

    // Visual Feedback on Buttons
    allBtns.forEach(btn => {
        btn.disabled = true;
        if (btn.textContent === currentQ.answer) {
            btn.classList.add("correct");
        }
        if (btn.textContent === selectedOption && !isCorrect) {
            btn.classList.add("wrong");
        }
    });

    // Show Explanation
    feedbackArea.classList.remove("hidden");
    feedbackText.textContent = currentQ.explanation;
    
    // Update progress bar to show completion of this step
    const progress = ((currentQuestionIndex + 1) / activeQuestions.length) * 100;
    progressBar.style.width = `${progress}%`;
}

function nextQuestion() {
    if (currentQuestionIndex < activeQuestions.length - 1) {
        currentQuestionIndex++;
        loadQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    showScreen(resultScreen);

    const percentage = Math.round((score / activeQuestions.length) * 100);
    finalPercentage.textContent = `${percentage}%`;
    finalScore.textContent = score;
    totalSessionQuestions.textContent = activeQuestions.length;

    // Show Incorrect Answers Review
    reviewContainer.innerHTML = "";
    if (incorrectAnswers.length > 0) {
        incorrectList.classList.remove("hidden");
        incorrectAnswers.forEach(item => {
            const div = document.createElement("div");
            div.className = "review-item";
            div.innerHTML = `
                <p class="review-q">${item.question}</p>
                <p class="review-ans ans-red"><i class="fa-solid fa-xmark"></i> Your Answer: ${item.yourAnswer}</p>
                <p class="review-ans ans-green"><i class="fa-solid fa-check"></i> Correct Answer: ${item.correctAnswer}</p>
                <p class="review-ans" style="margin-top:5px; font-style:italic; font-size:0.85rem; color:#64748b;">
                    <i class="fa-solid fa-circle-info"></i> ${item.explanation}
                </p>
            `;
            reviewContainer.appendChild(div);
        });
    } else {
        incorrectList.classList.add("hidden");
    }
}

// --- EVENT LISTENERS ---

startQuizBtn.addEventListener("click", startQuiz);
submitBtn.addEventListener("click", submitAnswer);
nextBtn.addEventListener("click", nextQuestion);

homeBtn.addEventListener("click", () => {
    if(confirm("Are you sure you want to quit the quiz? Your progress will be lost.")) {
        goToHome();
    }
});

restartBtn.addEventListener("click", startQuiz);
returnHomeBtn.addEventListener("click", goToHome);

// Initial Load
goToHome();