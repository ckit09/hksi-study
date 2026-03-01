/**
 * UI Manager
 * Handles rendering and DOM manipulation
 */

class UIManager {
    constructor() {
        this.currentMode = 'study';
        this.currentPaper = 'paper1';
        this.currentQuestionIndex = 0;
        this.currentQuestions = [];
        this.questionAnswers = {};
    }

    // Render paper selector
    async renderPaperSelector(config, callback) {
        const selector = document.getElementById('paper-selector');
        selector.innerHTML = '';

        config.papers.forEach(paper => {
            const option = document.createElement('option');
            option.value = paper.id;
            option.textContent = paper.name;
            selector.appendChild(option);
        });

        // Set current paper
        const prefs = storageManager.getPreferences();
        selector.value = prefs.lastPaper || config.defaultPaper;
        this.currentPaper = selector.value;

        selector.addEventListener('change', (e) => {
            this.currentPaper = e.target.value;
            storageManager.setPreference('lastPaper', this.currentPaper);
            if (callback) callback(this.currentPaper);
        });
    }

    // Populate chapter filter
    async populateChapterFilter(paperId) {
        const chapters = await dataLoader.getChapters(paperId);
        const filter = document.getElementById('chapter-filter');
        filter.innerHTML = '<option value="">All Chapters</option>';

        chapters.forEach(chapter => {
            const option = document.createElement('option');
            option.value = chapter.id;
            option.textContent = chapter.title;
            filter.appendChild(option);
        });
    }

    // Render study mode navigation (topics tree)
    async renderTopicsTree(paperId, onTopicSelect) {
        const topicsData = await dataLoader.loadTopics(paperId);
        if (!topicsData) {
            document.getElementById('topics-tree').innerHTML = '<p class="loading">Error loading topics</p>';
            return;
        }

        const tree = document.getElementById('topics-tree');
        tree.innerHTML = '';

        topicsData.chapters.forEach(chapter => {
            const treeItem = document.createElement('div');
            treeItem.className = 'tree-item';

            // Chapter toggle button
            const toggleBtn = document.createElement('button');
            toggleBtn.className = 'tree-toggle';
            toggleBtn.innerHTML = `<span class="tree-toggle">▶</span> <span>${chapter.title}</span>`;
            toggleBtn.setAttribute('data-chapter', chapter.id);

            // Sections container
            const childrenContainer = document.createElement('div');
            childrenContainer.className = 'tree-children';

            // Sections (subsections)
            chapter.sections.forEach(section => {
                const link = document.createElement('button');
                link.className = 'tree-child-link';
                link.textContent = section.title;
                link.setAttribute('data-section', section.id);
                link.addEventListener('click', () => {
                    // Update active state
                    document.querySelectorAll('.tree-child-link.active').forEach(el => {
                        el.classList.remove('active');
                    });
                    link.classList.add('active');
                    
                    if (onTopicSelect) {
                        onTopicSelect(chapter.id, section.id);
                    }
                    
                    // Close sidebar on mobile
                    this.closeSidebarMobile();
                });
                childrenContainer.appendChild(link);
            });

            // Toggle expand/collapse
            toggleBtn.addEventListener('click', () => {
                toggleBtn.classList.toggle('expanded');
                childrenContainer.classList.toggle('expanded');
            });

            treeItem.appendChild(toggleBtn);
            treeItem.appendChild(childrenContainer);
            tree.appendChild(treeItem);
        });
    }

    // Render section content (study mode)
    async renderSectionContent(paperId, chapterId, sectionId) {
        const section = await dataLoader.getSectionById(paperId, sectionId);
        if (!section) {
            document.getElementById('study-display').innerHTML = '<p class="loading">Section not found</p>';
            return;
        }

        const chapter = section.chapter;
        const progress = storageManager.getPaperProgress(paperId);
        const isBookmarked = progress.bookmarks.includes(sectionId);

        let html = `
            <div class="chapter-content">
                <h2 class="chapter-title">${chapter.title}</h2>
                <p class="chapter-description">${chapter.description || ''}</p>
                
                <div class="section-container">
                    <div class="section-header expanded">
                        <span class="section-toggle">▼</span>
                        <span>${section.title}</span>
                    </div>
                    <div class="section-content expanded">
                        <div class="section-text">${section.content}</div>
        `;

        // Keywords
        if (section.keywords && section.keywords.length > 0) {
            html += '<div class="section-keywords">';
            section.keywords.forEach(keyword => {
                html += `<span class="keyword-tag">${keyword}</span>`;
            });
            html += '</div>';
        }

        // Bookmark button
        html += `
                        <button class="bookmark-btn ${isBookmarked ? 'bookmarked' : ''}" data-section="${sectionId}">
                            ${isBookmarked ? '⭐ Bookmarked' : '☆ Bookmark'}
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('study-display').innerHTML = html;

        // Attach bookmark event
        const bookmarkBtn = document.querySelector('.bookmark-btn');
        if (bookmarkBtn) {
            bookmarkBtn.addEventListener('click', () => {
                storageManager.toggleBookmark(paperId, sectionId);
                bookmarkBtn.classList.toggle('bookmarked');
                bookmarkBtn.textContent = bookmarkBtn.classList.contains('bookmarked') 
                    ? '⭐ Bookmarked' 
                    : '☆ Bookmark';
            });
        }

        // Save current topic
        storageManager.setCurrentTopic(paperId, sectionId);
    }

    // Render Q&A mode - question display
    async renderQAMode(paperId, questions) {
        if (!questions || questions.length === 0) {
            document.getElementById('qa-display').innerHTML = '<p class="loading">No questions found</p>';
            return;
        }

        this.currentQuestions = questions;
        this.currentQuestionIndex = 0;
        this.questionAnswers = {};

        this.renderCurrentQuestion(paperId);
    }

    // Render current question
    async renderCurrentQuestion(paperId) {
        if (this.currentQuestionIndex >= this.currentQuestions.length) {
            this.renderResultsSummary(paperId);
            return;
        }

        const question = this.currentQuestions[this.currentQuestionIndex];
        const progress = storageManager.getPaperProgress(paperId);

        let html = `
            <div class="question-card">
                <div class="question-header">
                    <div class="question-number">Question ${this.currentQuestionIndex + 1} of ${this.currentQuestions.length}</div>
                    <h3 class="question-text">${question.question}</h3>
                    <span class="question-difficulty difficulty-${question.difficulty}">${question.difficulty}</span>
                </div>

                <div class="options-container">
        `;

        question.options.forEach((option, index) => {
            const optionId = `option-${this.currentQuestionIndex}-${index}`;
            html += `
                    <label class="option-label" data-index="${index}">
                        <input type="radio" class="option-radio" name="question-${this.currentQuestionIndex}" value="${index}" id="${optionId}">
                        <span class="option-text">${option.text}</span>
                    </label>
            `;
        });

        html += `
                </div>

                <div class="button-group">
                    <button class="btn btn-secondary ${this.currentQuestionIndex === 0 ? 'btn-disabled' : ''}" id="prev-btn">← Previous</button>
                    <button class="btn btn-primary" id="next-btn">Next →</button>
                </div>
            </div>
        `;

        document.getElementById('qa-display').innerHTML = html;

        // Attach event listeners
        document.querySelectorAll('.option-radio').forEach(radio => {
            radio.addEventListener('change', (e) => {
                const selectedIndex = parseInt(e.target.value);
                this.questionAnswers[this.currentQuestionIndex] = selectedIndex;
                // Highlight selected option
                document.querySelectorAll(`.option-label[data-index]`).forEach(label => {
                    label.classList.remove('selected');
                });
                e.target.parentElement.classList.add('selected');
            });
        });

        // Restore previous answer if exists
        if (this.questionAnswers[this.currentQuestionIndex] !== undefined) {
            const previousAnswer = this.questionAnswers[this.currentQuestionIndex];
            const radio = document.querySelector(`input[name="question-${this.currentQuestionIndex}"][value="${previousAnswer}"]`);
            if (radio) {
                radio.checked = true;
                radio.parentElement.classList.add('selected');
            }
        }

        // Navigation buttons
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (this.currentQuestionIndex > 0) {
                    this.currentQuestionIndex--;
                    this.renderCurrentQuestion(paperId);
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (this.currentQuestionIndex < this.currentQuestions.length - 1) {
                    this.currentQuestionIndex++;
                    this.renderCurrentQuestion(paperId);
                } else {
                    this.submitQA(paperId);
                }
            });
        }

        // Update next button text for last question
        if (nextBtn && this.currentQuestionIndex === this.currentQuestions.length - 1) {
            nextBtn.textContent = 'Submit →';
        }
    }

    // Submit Q&A answers and calculate results
    async submitQA(paperId) {
        const questions = this.currentQuestions;
        let correctCount = 0;

        questions.forEach((question, index) => {
            const selectedIndex = this.questionAnswers[index];
            if (selectedIndex !== undefined) {
                const isCorrect = question.options[selectedIndex].correct;
                storageManager.recordAnswer(paperId, question.id, isCorrect);
                if (isCorrect) correctCount++;
            }
        });

        this.renderResultsSummary(paperId);
    }

    // Render results summary
    renderResultsSummary(paperId) {
        const stats = storageManager.getStats(paperId);
        const total = this.currentQuestions.length;

        let html = `
            <div class="results-summary">
                <h2 class="results-title">Quiz Complete!</h2>
                <div class="results-stats">
                    <div class="stat-box">
                        <div class="stat-label">Correct</div>
                        <div class="stat-value">${stats.correct}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Incorrect</div>
                        <div class="stat-value">${stats.incorrect}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Score</div>
                        <div class="stat-value">${stats.percentage}%</div>
                    </div>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar" style="width: ${stats.percentage}%"></div>
                </div>
                <div class="button-group">
                    <button class="btn btn-secondary" id="review-btn">Review Questions</button>
                    <button class="btn btn-primary" id="retake-btn">Retake Quiz</button>
                </div>
            </div>
        `;

        document.getElementById('qa-display').innerHTML = html;

        // Attach review and retake handlers
        document.getElementById('review-btn').addEventListener('click', () => {
            this.renderQAReview(paperId);
        });

        document.getElementById('retake-btn').addEventListener('click', () => {
            // Reset questions and shuffle
            const shuffled = dataLoader.shuffleQuestions(this.currentQuestions);
            this.renderQAMode(paperId, shuffled);
        });
    }

    // Render review of answered questions with explanations
    renderQAReview(paperId) {
        let html = '<div class="qa-display">';

        this.currentQuestions.forEach((question, index) => {
            const selectedIndex = this.questionAnswers[index];
            const userAnswer = selectedIndex !== undefined ? question.options[selectedIndex] : null;
            const correctOptionIndex = question.options.findIndex(opt => opt.correct);
            const correctOption = question.options[correctOptionIndex];

            html += `
                <div class="question-card">
                    <div class="question-header">
                        <div class="question-number">Question ${index + 1}</div>
                        <h3 class="question-text">${question.question}</h3>
                    </div>

                    <div class="options-container">
            `;

            question.options.forEach((option, optIndex) => {
                let className = 'option-label';
                if (userAnswer && userAnswer === option) {
                    className += userAnswer.correct ? ' correct' : ' incorrect';
                }
                if (option.correct && userAnswer !== option) {
                    className += ' correct';
                }
                html += `<div class="${className}"><span class="option-text">${option.text}</span></div>`;
            });

            html += `
                    </div>

                    ${userAnswer && !userAnswer.correct ? `
                        <div class="feedback-message feedback-incorrect">
                            ✗ Incorrect - You selected: "${userAnswer.text}"
                        </div>
                    ` : (userAnswer ? `
                        <div class="feedback-message feedback-correct">
                            ✓ Correct - Well done!
                        </div>
                    ` : `
                        <div class="feedback-message feedback-incorrect">
                            ✗ Not answered
                        </div>
                    `)}

                    <div class="explanation-box">
                        <div class="explanation-title">Explanation</div>
                        <div>${question.explanation}</div>
                    </div>
                </div>
            `;
        });

        html += `
                <div class="button-group">
                    <button class="btn btn-primary" id="back-to-results">Back to Results</button>
                    <button class="btn btn-secondary" id="back-to-menu">Back to Menu</button>
                </div>
            </div>
        `;

        document.getElementById('qa-display').innerHTML = html;

        document.getElementById('back-to-results').addEventListener('click', () => {
            this.renderResultsSummary(paperId);
        });

        document.getElementById('back-to-menu').addEventListener('click', () => {
            this.switchMode('study');
        });
    }

    // Update progress stats display
    updateProgressStats(paperId) {
        const stats = storageManager.getStats(paperId);
        document.getElementById('stat-questions').textContent = stats.questionsAnswered;
        document.getElementById('stat-correct').textContent = stats.correct;
        document.getElementById('stat-score').textContent = stats.percentage + '%';
    }

    // Toggle sidebar (mobile)
    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebar-overlay');
        const menuToggle = document.getElementById('menu-toggle');

        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
        menuToggle.classList.toggle('active');
    }

    // Close sidebar (mobile)
    closeSidebarMobile() {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.remove('active');
        document.getElementById('sidebar-overlay').classList.remove('active');
        document.getElementById('menu-toggle').classList.remove('active');
    }

    // Switch mode
    switchMode(mode) {
        this.currentMode = mode;
        this.closeSidebarMobile();

        const studyContent = document.getElementById('study-content');
        const qaContent = document.getElementById('qa-content');
        const studyNav = document.getElementById('study-nav');
        const qaNav = document.getElementById('qa-nav');
        const studyBtn = document.getElementById('study-mode-btn');
        const qaBtn = document.getElementById('qa-mode-btn');

        if (mode === 'study') {
            studyContent.classList.add('active');
            qaContent.classList.remove('active');
            studyNav.style.display = 'block';
            qaNav.style.display = 'none';
            studyBtn.classList.add('active');
            qaBtn.classList.remove('active');
        } else {
            studyContent.classList.remove('active');
            qaContent.classList.add('active');
            studyNav.style.display = 'none';
            qaNav.style.display = 'block';
            studyBtn.classList.remove('active');
            qaBtn.classList.add('active');
        }
    }

    // Toggle dark mode
    toggleDarkMode() {
        const isDarkMode = document.body.classList.toggle('dark-mode');
        storageManager.setPreference('darkMode', isDarkMode);
        document.getElementById('theme-toggle').textContent = isDarkMode ? '☀️' : '🌙';
    }

    // Apply saved preferences
    applyPreferences() {
        const prefs = storageManager.getPreferences();
        if (prefs.darkMode) {
            document.body.classList.add('dark-mode');
            document.getElementById('theme-toggle').textContent = '☀️';
        }
    }
}

// Create global instance
const uiManager = new UIManager();
