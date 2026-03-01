/**
 * Data Loader
 * Handles loading and parsing JSON data files
 */

class DataLoader {
    constructor() {
        this.dataCache = {};
        this.configCache = null;
    }

    // Load app configuration
    async loadConfig() {
        if (this.configCache) {
            return this.configCache;
        }

        try {
            const response = await fetch('data/baseConfig.json');
            if (!response.ok) throw new Error('Failed to load config');
            this.configCache = await response.json();
            return this.configCache;
        } catch (error) {
            console.error('Error loading config:', error);
            return null;
        }
    }

    // Load topics for a paper
    async loadTopics(paperId) {
        const cacheKey = `topics-${paperId}`;
        if (this.dataCache[cacheKey]) {
            return this.dataCache[cacheKey];
        }

        try {
            const response = await fetch(`data/${paperId}/topics.json`);
            if (!response.ok) throw new Error(`Failed to load topics for ${paperId}`);
            const data = await response.json();
            this.dataCache[cacheKey] = data;
            return data;
        } catch (error) {
            console.error(`Error loading topics for ${paperId}:`, error);
            return null;
        }
    }

    // Load questions for a paper
    async loadQuestions(paperId) {
        const cacheKey = `questions-${paperId}`;
        if (this.dataCache[cacheKey]) {
            return this.dataCache[cacheKey];
        }

        try {
            const response = await fetch(`data/${paperId}/questions.json`);
            if (!response.ok) throw new Error(`Failed to load questions for ${paperId}`);
            const data = await response.json();
            this.dataCache[cacheKey] = data;
            return data;
        } catch (error) {
            console.error(`Error loading questions for ${paperId}:`, error);
            return null;
        }
    }

    // Get section by ID from topics
    async getSectionById(paperId, sectionId) {
        const topics = await this.loadTopics(paperId);
        if (!topics) return null;

        for (const chapter of topics.chapters) {
            for (const section of chapter.sections) {
                if (section.id === sectionId) {
                    return { ...section, chapter };
                }
            }
        }
        return null;
    }

    // Get chapter by ID from topics
    async getChapterById(paperId, chapterId) {
        const topics = await this.loadTopics(paperId);
        if (!topics) return null;

        return topics.chapters.find(ch => ch.id === chapterId) || null;
    }

    // Get question by ID
    async getQuestionById(paperId, questionId) {
        const questions = await this.loadQuestions(paperId);
        if (!questions) return null;

        return questions.questions.find(q => q.id === questionId) || null;
    }

    // Get all chapters for a paper (for filters)
    async getChapters(paperId) {
        const topics = await this.loadTopics(paperId);
        if (!topics) return [];

        return topics.chapters.map(ch => ({
            id: ch.id,
            title: ch.title
        }));
    }

    // Filter questions by chapter
    async getQuestionsByChapter(paperId, chapterId) {
        const questions = await this.loadQuestions(paperId);
        if (!questions) return [];

        return questions.questions.filter(q => q.chapter === chapterId);
    }

    // Filter questions by difficulty
    async getQuestionsByDifficulty(paperId, difficulty) {
        const questions = await this.loadQuestions(paperId);
        if (!questions) return [];

        return questions.questions.filter(q => q.difficulty === difficulty);
    }

    // Filter questions by topic
    async getQuestionsByTopic(paperId, topicId) {
        const questions = await this.loadQuestions(paperId);
        if (!questions) return [];

        return questions.questions.filter(q => q.topic === topicId);
    }

    // Get questions with filters
    async getFilteredQuestions(paperId, filters = {}) {
        const questions = await this.loadQuestions(paperId);
        if (!questions) return [];

        let filtered = questions.questions;

        if (filters.chapter) {
            filtered = filtered.filter(q => q.chapter === filters.chapter);
        }

        if (filters.difficulty) {
            filtered = filtered.filter(q => q.difficulty === filters.difficulty);
        }

        if (filters.topic) {
            filtered = filtered.filter(q => q.topic === filters.topic);
        }

        return filtered;
    }

    // Shuffle questions
    shuffleQuestions(questions) {
        const shuffled = [...questions];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    // Clear cache
    clearCache(paperId = null) {
        if (paperId) {
            delete this.dataCache[`topics-${paperId}`];
            delete this.dataCache[`questions-${paperId}`];
        } else {
            this.dataCache = {};
        }
    }
}

// Create global instance
const dataLoader = new DataLoader();
