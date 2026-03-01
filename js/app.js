/**
 * Main Application Controller
 * Initializes the app and manages interactions
 */

class HKSIStudyApp {
    constructor() {
        this.config = null;
        this.isInitialized = false;
    }

    // Initialize the application
    async init() {
        try {
            // Load configuration
            this.config = await dataLoader.loadConfig();
            if (!this.config) {
                console.error('Failed to load configuration');
                this.showError('Failed to load app configuration');
                return;
            }

            // Apply saved preferences
            uiManager.applyPreferences();

            // Setup UI
            this.setupUI();
            this.attachEventListeners();

            // Load initial paper
            const prefs = storageManager.getPreferences();
            const initialPaper = prefs.lastPaper || this.config.defaultPaper;
            await this.loadPaper(initialPaper);

            this.isInitialized = true;
            console.log('App initialized successfully');
        } catch (error) {
            console.error('Initialization error:', error);
            this.showError('Error initializing app');
        }
    }

    // Setup UI elements
    async setupUI() {
        // Render paper selector
        await uiManager.renderPaperSelector(this.config, async (paperId) => {
            await this.loadPaper(paperId);
        });

        // Render study topics tree
        const currentPaper = uiManager.currentPaper;
        await uiManager.renderTopicsTree(currentPaper, async (chapterId, sectionId) => {
            await uiManager.renderSectionContent(currentPaper, chapterId, sectionId);
        });

        // Populate chapter filter
        await uiManager.populateChapterFilter(currentPaper);

        // Update progress stats
        uiManager.updateProgressStats(currentPaper);
    }

    // Load a specific paper
    async loadPaper(paperId) {
        try {
            uiManager.currentPaper = paperId;

            // Re-render topics tree
            await uiManager.renderTopicsTree(paperId, async (chapterId, sectionId) => {
                await uiManager.renderSectionContent(paperId, chapterId, sectionId);
            });

            // Repopulate filters
            await uiManager.populateChapterFilter(paperId);

            // Update stats
            uiManager.updateProgressStats(paperId);

            // Reset Q&A questions
            uiManager.currentQuestions = [];
            uiManager.currentQuestionIndex = 0;
            uiManager.questionAnswers = {};
        } catch (error) {
            console.error('Error loading paper:', error);
            this.showError('Error loading paper');
        }
    }

    // Attach event listeners
    attachEventListeners() {
        // Menu toggle (mobile)
        document.getElementById('menu-toggle').addEventListener('click', () => {
            uiManager.toggleSidebar();
        });

        // Overlay click - close sidebar
        document.getElementById('sidebar-overlay').addEventListener('click', () => {
            uiManager.closeSidebarMobile();
        });

        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => {
            uiManager.toggleDarkMode();
        });

        // Mode buttons
        document.getElementById('study-mode-btn').addEventListener('click', () => {
            uiManager.switchMode('study');
        });

        document.getElementById('qa-mode-btn').addEventListener('click', async () => {
            uiManager.switchMode('qa');
            await this.startQAMode();
        });

        // Filters
        document.getElementById('filter-by-chapter').addEventListener('change', (e) => {
            document.getElementById('chapter-filter').style.display = e.target.checked ? 'block' : 'none';
            if (!e.target.checked) {
                document.getElementById('chapter-filter').value = '';
            }
        });

        document.getElementById('filter-by-difficulty').addEventListener('change', (e) => {
            document.getElementById('difficulty-filter').style.display = e.target.checked ? 'block' : 'none';
            if (!e.target.checked) {
                document.getElementById('difficulty-filter').value = '';
            }
        });

        document.getElementById('reset-filters-btn').addEventListener('click', async () => {
            document.getElementById('filter-by-chapter').checked = false;
            document.getElementById('filter-by-difficulty').checked = false;
            document.getElementById('chapter-filter').style.display = 'none';
            document.getElementById('difficulty-filter').style.display = 'none';
            document.getElementById('chapter-filter').value = '';
            document.getElementById('difficulty-filter').value = '';
            await this.startQAMode();
        });

        document.getElementById('chapter-filter').addEventListener('change', async () => {
            await this.startQAMode();
        });

        document.getElementById('difficulty-filter').addEventListener('change', async () => {
            await this.startQAMode();
        });

        // Progress buttons
        document.getElementById('clear-progress-btn').addEventListener('click', () => {
            if (confirm('Are you sure? This will clear all progress for this paper.')) {
                storageManager.clearProgress(uiManager.currentPaper);
                uiManager.updateProgressStats(uiManager.currentPaper);
                alert('Progress cleared');
            }
        });
    }

    // Start Q&A mode
    async startQAMode() {
        const paperId = uiManager.currentPaper;
        
        // Get filters
        const filters = {};
        if (document.getElementById('filter-by-chapter').checked) {
            const chapterId = document.getElementById('chapter-filter').value;
            if (chapterId) filters.chapter = chapterId;
        }

        if (document.getElementById('filter-by-difficulty').checked) {
            const difficulty = document.getElementById('difficulty-filter').value;
            if (difficulty) filters.difficulty = difficulty;
        }

        // Get filtered questions
        let questions = await dataLoader.getFilteredQuestions(paperId, filters);

        if (questions.length === 0) {
            document.getElementById('qa-display').innerHTML = `
                <div class="loading-message">
                    <p>No questions found with the selected filters.</p>
                </div>
            `;
            return;
        }

        // Shuffle questions
        questions = dataLoader.shuffleQuestions(questions);

        // Render Q&A
        await uiManager.renderQAMode(paperId, questions);
    }

    // Show error message
    showError(message) {
        const content = document.getElementById('study-display');
        if (content) {
            content.innerHTML = `<div class="loading-message" style="color: red;"><p>${message}</p></div>`;
        }
    }

    // Handle app errors
    handleError(error) {
        console.error('App error:', error);
        this.showError('An unexpected error occurred. Please check the console.');
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    const app = new HKSIStudyApp();
    await app.init();

    // Global error handler
    window.addEventListener('error', (event) => {
        console.error('Global error:', event.error);
    });

    window.addEventListener('unhandledrejection', (event) => {
        console.error('Unhandled promise rejection:', event.reason);
    });
});
