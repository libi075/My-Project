
const API = "http://localhost:8080/api";

// PAGE NAVIGATION

function showPage(page, button) {

    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active");
    });

    document.getElementById(page).classList.add("active");

    document.querySelectorAll(".nav").forEach(nav => {
        nav.classList.remove("active");
    });

    if (button) button.classList.add("active");

    const titles = {
        home: "Overview",
        tutor: "AI Smart Tutor",
        quiz: "Quiz Generator",
        notes: "Notes Assistant",
        planner: "Study Planner",
        progress: "My Progress"
    };

    document.getElementById("page-heading").textContent = titles[page];

    if (page === "progress") loadProgress();
}

// AI TUTOR

async function askAI() {

    const input = document.getElementById("question");
    const chatBox = document.getElementById("chat-box");

    const question = input.value.trim();

    if (!question) return;

    const userMessage = document.createElement("div");
    userMessage.className = "user-message";
    userMessage.textContent = question;

    chatBox.appendChild(userMessage);

    input.value = "";

    const aiMessage = document.createElement("div");
    aiMessage.className = "ai-message";
    aiMessage.textContent = "AI is thinking...";

    chatBox.appendChild(aiMessage);

    chatBox.scrollTop = chatBox.scrollHeight;

    try {

        const response = await fetch(API + "/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question
            })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        aiMessage.textContent = data.answer;

    } catch (error) {

        aiMessage.textContent = "Error: " + error.message;

    }
}

// QUIZ GENERATOR

async function generateQuiz() {

    const topic = document.getElementById("topic").value.trim();
    const result = document.getElementById("quiz-result");

    if (!topic) {
        alert("Please enter a topic!");
        return;
    }

    result.textContent = "Generating your AI quiz...";

    try {

        const response = await fetch(API + "/quiz", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ topic: topic })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        result.replaceChildren();

        const form = document.createElement("form");

        data.questions.forEach((q, index) => {

            const question = document.createElement("div");
            question.style.marginBottom = "20px";

            const heading = document.createElement("h3");
            heading.textContent = `${index + 1}. ${q.question}`;
            question.appendChild(heading);

            q.options.forEach((option, i) => {

                const label = document.createElement("label");
                label.style.display = "block";

                const radio = document.createElement("input");
                radio.type = "radio";
                radio.name = "q" + index;
                radio.value = i;
                radio.style.width = "auto";
                radio.required = true;

                label.appendChild(radio);
                label.appendChild(document.createTextNode(option));

                question.appendChild(label);
            });

            form.appendChild(question);
        });

        const submit = document.createElement("button");
        submit.textContent = "Submit Quiz";
        submit.type = "submit";
        form.appendChild(submit);

        result.appendChild(form);

        form.onsubmit = async function(event) {

            event.preventDefault();

            const formData = new FormData(form);
            let score = 0;

            data.questions.forEach((q, i) => {
                if (Number(formData.get("q" + i)) === Number(q.answer)) {
                    score++;
                }
            });

            const total = data.questions.length;

            const summary = document.createElement("h2");
            summary.textContent = `Your Score: ${score}/${total}`;

            result.appendChild(summary);

            data.questions.forEach((q, i) => {
                const explanation = document.createElement("p");
                explanation.textContent =
                    `${i + 1}. Correct answer: ${q.options[q.answer]}. ${q.explanation}`;

                result.appendChild(explanation);
            });

            submit.disabled = true;

            try {
                const saved = await fetch(API + "/scores", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        topic: topic,
                        totalQuestions: total,
                        correctAnswers: score
                    })
                });

                if (!saved.ok) throw new Error("Could not save score.");

                loadProgress();

            } catch (error) {
                alert(error.message);
            }
        };

    } catch (error) {
        result.textContent = "Error: " + error.message;
    }
}

// NOTES ASSISTANT

async function readNotes() {

    const file = document.getElementById("notes-file").files[0];
    const result = document.getElementById("notes-result");

    if (!file) {
        alert("Please select a PDF or TXT file.");
        return;
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
        result.textContent = "This backend currently supports PDF files only.";
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    result.textContent = "Reading your notes...";

    try {

        const response = await fetch(API + "/notes", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        result.textContent = data.summary;

    } catch (error) {
        result.textContent = "Error: " + error.message;
    }
}

// STUDY PLANNER

async function createPlan() {

    const subject = document.getElementById("subject").value.trim();
    const examDate = document.getElementById("exam-date").value;
    const result = document.getElementById("plan-result");

    if (!subject || !examDate) {
        alert("Enter your subject and exam date.");
        return;
    }

    result.textContent = "Creating your personalized plan...";

    try {

        const response = await fetch(API + "/study-plan", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                subject: subject,
                examDate: examDate
            })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        result.textContent = data.plan;

    } catch (error) {
        result.textContent = "Error: " + error.message;
    }
}

// PROGRESS TRACKER

async function loadProgress() {

    try {

        const response = await fetch(API + "/progress");

        const data = await response.json();

        if (!response.ok) throw new Error("Unable to load progress.");

        document.getElementById("quiz-count").textContent = data.attempts;

        document.getElementById("correct-count").textContent =
            data.correctAnswers;

        document.getElementById("accuracy").textContent =
            data.accuracy + "%";

        document.getElementById("home-score").textContent =
            data.accuracy + "%";

    } catch (error) {
        console.log(error.message);
    }
}

loadProgress();
