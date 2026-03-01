# HKSI Q&A Study Application

A mobile-friendly web application for studying HKSI (Hong Kong Securities and Investment Institute) examination papers with both Study Mode and Q&A testing mode.

## Features

- 📚 **Study Mode**: Structured hierarchical topic display with expandable chapters and sections
- ❓ **Q&A Mode**: Multiple-choice questions with immediate feedback and explanations
- 📱 **Mobile-First Design**: Fully responsive and touch-friendly interface optimized for phones
- 💾 **Progress Tracking**: Automatic progress saving using browser localStorage
- 🔖 **Bookmarking**: Save important sections for quick reference
- 🎯 **Question Filtering**: Filter questions by chapter and difficulty level
- 🌙 **Dark Mode**: Toggle between light and dark themes
- 📄 **Multi-Paper Support**: Easily add support for Paper 2, 3, etc.

## Project Structure

```
hksi-study/
├── index.html                 # Main HTML file
├── css/
│   ├── style.css             # Main styles (mobile-first responsive)
│   └── themes.css            # Theme support (light/dark mode)
├── js/
│   ├── app.js                # Main app controller
│   ├── storageManager.js     # LocalStorage handling
│   ├── dataLoader.js         # JSON data loading
│   └── uiManager.js          # UI rendering
├── data/
│   ├── baseConfig.json       # App configuration & paper registry
│   └── paper1/
│       ├── topics.json       # Study materials (hierarchical topics)
│       └── questions.json    # Q&A questions
└── materials/
    └── scrape-guide.md       # Guide for adding study materials
```

## Getting Started

### 1. Open the App
Simply open `index.html` in a modern web browser. No build process or server required!

```bash
# On Windows, you can double-click index.html
# Or open it with: start index.html (in cmd)
# Or use Python's simple server:
python -m http.server 8000
# Then visit: http://localhost:8000
```

### 2. Basic Usage

**Study Mode:**
- Click the 📚 Study button (default)
- Click on a topic in the left sidebar to expand chapters
- Click on a section to view content
- Click ☆ to bookmark important sections

**Q&A Mode:**
- Click the ❓ Q&A button
- (Optional) Use filters by chapter or difficulty
- Answer questions by selecting an option
- Use Previous/Next to navigate
- Submit when finished to see results
- Click "Review Questions" to see explanations

### 3. Add Study Materials

Edit `data/paper1/topics.json` and `data/paper1/questions.json` to add your own content.

**For topics.json format:**
```json
{
  "id": "sec1-1",
  "title": "Section Title",
  "content": "# Heading\n\n• Bullet point 1\n• Bullet point 2",
  "keywords": ["keyword1", "keyword2"]
}
```

**For questions.json format:**
```json
{
  "id": "q1",
  "topic": "sec1-1",
  "chapter": "ch1",
  "difficulty": "easy",
  "type": "multiple-choice",
  "question": "Question text?",
  "options": [
    {"text": "Option A", "correct": false},
    {"text": "Option B", "correct": true}
  ],
  "explanation": "Why this is correct..."
}
```

See `materials/scrape-guide.md` for detailed instructions.

## Adding Multiple Papers

To add Paper 2, Paper 3, etc.:

1. Create folder: `data/paper2/`
2. Add `topics.json` and `questions.json`
3. Update `data/baseConfig.json`:

```json
{
  "papers": [
    {
      "id": "paper1",
      "name": "Paper 1: Regulatory Framework",
      "folder": "paper1"
    },
    {
      "id": "paper2",
      "name": "Paper 2: Investment Products",
      "folder": "paper2"
    }
  ]
}
```

The app will automatically load the new paper!

## Browser Support

- Chrome/Chromium (desktop & mobile) ✅
- Firefox (desktop & mobile) ✅
- Safari (iOS & macOS) ✅
- Edge ✅

## Mobile Features

- 📱 Responsive design for all screen sizes
- 🎯 Touch-friendly 48px+ tap targets
- ☰ Hamburger menu to maximize content space on phones
- ⚡ Offline capable (all data cached locally)
- 🔋 Lightweight - no heavy dependencies

## Keyboard Shortcuts (Future Enhancement)

- `1` - Study Mode
- `2` - Q&A Mode
- `N` - Next question
- `P` - Previous question
- `T` - Toggle theme

## Data Storage

All user progress is stored locally in browser's localStorage:
- Questions answered and scores
- Current selections
- Bookmarks
- User preferences (theme, last paper)

**Note:** LocalStorage is per-domain and cleared when browser cache is cleared. No data is sent to any server.

## Progress Tracking

The app automatically tracks:
- Number of questions answered
- Number of correct answers
- Overall score percentage
- Questions answered per paper (independent tracking)

View stats in the "Progress" section of the sidebar.

## Tips for Best Experience

1. **Mobile Users**: Use Chrome's "Add to Home Screen" feature to create an app-like experience
2. **Study Tips**: Use Study Mode first to learn content, then Q&A Mode to test knowledge
3. **Bookmarks**: Save difficult topics so you can review them later
4. **Filters**: Use difficulty filters to focus on weak areas
5. **Progress**: Clear progress occasionally to retake quizzes and track improvement

## File Size & Performance

- HTML: ~8 KB
- CSS (combined): ~35 KB
- JavaScript (combined): ~25 KB
- Sample data: ~15 KB
- **Total: ~80 KB** (no external dependencies!)

The app loads instantly and works offline after initial load.

## Customization

### Change Colors
Edit the CSS variables in `css/style.css`:

```css
:root {
    --primary-color: #2c3e50;      /* Header background */
    --secondary-color: #3498db;    /* Buttons, highlights */
    --accent-color: #e74c3c;       /* Errors, incorrect */
    --success-color: #27ae60;      /* Correct answers */
    --warning-color: #f39c12;      /* Warnings, difficulty */
}
```

### Change App Name
Edit in `index.html`:
```html
<title>My Custom App Name</title>
<h1 class="app-title">My Custom App Name</h1>
```

## Troubleshooting

**Questions not loading?**
- Check browser console (F12) for errors
- Verify JSON files are valid (use jsonlint.com)
- Ensure file paths in baseConfig.json are correct

**Progress not saving?**
- Check if localStorage is enabled in browser
- Try clearing cache and reloading

**Sidebar not closing on mobile?**
- This is a known timing issue; refresh the page
- Or click the overlay area to manually close

## Future Enhancements

- [ ] Timer for timed quizzes
- [ ] Performance statistics/charts
- [ ] Spaced repetition algorithm
- [ ] Export progress as PDF
- [ ] Question categories beyond chapters
- [ ] Keyboard navigation
- [ ] PWA (Progressive Web App) support
- [ ] Sync progress to cloud (optional)

## License

This project is created for educational purposes. Modify and distribute as needed for studying.

## Support

For issues or questions:
1. Check browser console for error messages (F12)
2. Verify JSON data files are correct
3. Try clearing browser cache and localStorage

---

Happy studying! 📚✨
