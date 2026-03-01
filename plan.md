## Plan: HKSI Q&A Study Application

**TL;DR:** Build a simple HTML/JS/CSS app supporting multiple HKSI papers with Study Mode (hierarchical topic display) and Q&A Mode (question testing). Store materials in JSON files (manual + scraped), organize by paper in a clean folder structure, and track progress via browser localStorage. Start with Paper 1, expandable to Paper 2+ by adding paper folders. **Fully mobile-responsive design for phone users.**

**Steps**

1. **Set up project folder structure**
   - Create folders: `css/`, `js/`, `data/`, `materials/`
   - Create `data/baseConfig.json` - paper registry and app settings
   - Create Paper 1 data folder: `data/paper1/` with:
     - `data/paper1/topics.json` - hierarchical topic structure (chapters > sections > subtopics)
     - `data/paper1/questions.json` - Q&A content (multiple choice, short answer)
   - Create `materials/scrape-guide.md` - instructions for manually adding scraped materials

2. **Build core HTML/CSS with mobile-first responsive design**
   - Create `index.html` with mobile-friendly layout:
     - Header (paper selector dropdown, mode selector buttons)
     - Hamburger menu for sidebar on mobile (drawer/collapsible navigation)
     - Sidebar (topic/question navigator - sticky on desktop, collapsible on mobile)
     - Main content area (study or Q&A display - full width on mobile)
   - Create `css/style.css` - mobile-first responsive design with media queries
     - Touch-friendly buttons/spacing (48px minimum tap targets)
     - Responsive font sizes and margins for phone screens
     - Horizontal scrolling alternatives for tables/wide content
   - Create `css/themes.css` - optional dark/light mode with accessibility

3. **Implement JavaScript modules**
   - `js/storageManager.js` - handle localStorage for:
     - Current paper/topic/question selection
     - Progress tracking (questions answered, score)
     - Bookmarks/favorites
   - `js/dataLoader.js` - load JSON data for topics and questions
   - `js/uiManager.js` - render Study Mode and Q&A Mode UI with responsive behavior
   - `js/app.js` - main controller tying everything together

4. **Create initial Paper 1 content**
   - Structure `data/paper1/topics.json` with chapters (e.g., Regulatory Framework, SFC, SEHK)
   - Add sample questions to `data/paper1/questions.json` (map questions to topics)
   - Include placeholder fields for both manual and scraped materials

5. **Implement Study Mode**
   - Display hierarchical topics (expandable chapters → sections)
   - Show well-structured content with definitions, examples, notes
   - Allow collapsing/expanding sections (smooth mobile-friendly transitions)
   - Highlight bookmarked content
   - Touch-optimized navigation

6. **Implement Q&A Mode**
   - Display questions from current paper (one per screen on mobile)
   - Support filtering by topic
   - Show immediate feedback (correct/incorrect)
   - Shuffle question order
   - Track score and progress
   - Option to view explanations
   - Mobile-optimized answer selection (large tap areas)

7. **Add Paper Expansion Structure** (for future papers)
   - Duplicate `data/paper1/` → `data/paper2/`, `data/paper3/` as needed
   - Paper selector dynamically loads based on folders in `/data/`
   - Preserve data/progress per paper in localStorage

**Verification**
- Test on mobile browsers (iPhone Safari, Android Chrome) at various screen sizes
- Verify Study Mode: Load and navigate topics hierarchically on mobile, smooth expand/collapse
- Test Q&A Mode: Answer questions on phone, check scoring, verify progress saves
- Touch testing: 48px+ tap targets, no hover-only interactions
- Test Paper Switching: Switch papers on mobile, confirm data loads correctly
- Test Progress Persistence: Close browser on phone, reopen, verify saved progress/bookmarks

**Decisions**
- Chose JSON files over database for simplicity and portability
- Mobile-first responsive design using CSS media queries (ensures phone UX is primary)
- Progress stored in localStorage (browser-based) for offline capability
- Hamburger menu navigation for mobile sidebar to maximize content space
- Hierarchical structure: chapters > sections > subtopics (matches typical textbook layout)
- Paper-folder pattern allows easy scaling to Paper 2, 3, etc.