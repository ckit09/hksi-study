/**
 * Storage Manager
 * Handles localStorage operations for progress tracking and preferences
 */

class StorageManager {
    constructor() {
        this.storagePrefix = 'hksi-study-';
    }

    // Get all progress data for a paper
    getPaperProgress(paperId) {
        const key = `${this.storagePrefix}progress-${paperId}`;
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : this.initializeProgress();
    }

    // Save progress for a paper
    savePaperProgress(paperId, progressData) {
        const key = `${this.storagePrefix}progress-${paperId}`;
        localStorage.setItem(key, JSON.stringify(progressData));
    }

    // Initialize empty progress structure
    initializeProgress() {
        return {
            questionsAnswered: 0,
            correctAnswers: 0,
            questionScores: {}, // Map of question ID to result (true/false)
            currentTopic: null,
            currentQuestion: null,
            bookmarks: [], // Array of section IDs
            lastUpdated: new Date().toISOString()
        };
    }

    // Record question answer
    recordAnswer(paperId, questionId, isCorrect) {
        const progress = this.getPaperProgress(paperId);
        progress.questionScores[questionId] = isCorrect;
        progress.questionsAnswered = Object.keys(progress.questionScores).length;
        progress.correctAnswers = Object.values(progress.questionScores).filter(v => v === true).length;
        progress.lastUpdated = new Date().toISOString();
        this.savePaperProgress(paperId, progress);
        return progress;
    }

    // Get score/stats
    getStats(paperId) {
        const progress = this.getPaperProgress(paperId);
        const total = progress.questionsAnswered;
        const correct = progress.correctAnswers;
        const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

        return {
            totalAnswered: total,
            correct: correct,
            incorrect: total - correct,
            percentage: percentage,
            questionsAnswered: total,
            correctAnswers: correct
        };
    }

    // Set current topic
    setCurrentTopic(paperId, topicId) {
        const progress = this.getPaperProgress(paperId);
        progress.currentTopic = topicId;
        progress.lastUpdated = new Date().toISOString();
        this.savePaperProgress(paperId, progress);
    }

    // Get current topic
    getCurrentTopic(paperId) {
        return this.getPaperProgress(paperId).currentTopic;
    }

    // Toggle bookmark
    toggleBookmark(paperId, sectionId) {
        const progress = this.getPaperProgress(paperId);
        const index = progress.bookmarks.indexOf(sectionId);
        if (index > -1) {
            progress.bookmarks.splice(index, 1);
        } else {
            progress.bookmarks.push(sectionId);
        }
        progress.lastUpdated = new Date().toISOString();
        this.savePaperProgress(paperId, progress);
        return progress;
    }

    // Check if section is bookmarked
    isBookmarked(paperId, sectionId) {
        return this.getPaperProgress(paperId).bookmarks.includes(sectionId);
    }

    // Get app preferences
    getPreferences() {
        const key = `${this.storagePrefix}preferences`;
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : this.getDefaultPreferences();
    }

    // Save app preferences
    savePreferences(preferences) {
        const key = `${this.storagePrefix}preferences`;
        localStorage.setItem(key, JSON.stringify(preferences));
    }

    // Get default preferences
    getDefaultPreferences() {
        return {
            lastPaper: 'paper1',
            darkMode: false,
            language: 'en'
        };
    }

    // Set preference
    setPreference(key, value) {
        const prefs = this.getPreferences();
        prefs[key] = value;
        this.savePreferences(prefs);
    }

    // Clear all progress for a paper
    clearProgress(paperId) {
        const key = `${this.storagePrefix}progress-${paperId}`;
        localStorage.removeItem(key);
    }

    // Clear all data (use with caution)
    clearAllData() {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(this.storagePrefix)) {
                keys.push(key);
            }
        }
        keys.forEach(key => localStorage.removeItem(key));
    }
}

// Create global instance
const storageManager = new StorageManager();
