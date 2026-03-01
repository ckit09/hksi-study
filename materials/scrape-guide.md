# How to Add Study Materials

## For Manual Addition

### Adding Questions
1. Edit `data/paper1/questions.json`
2. Follow the format: id, topic, chapter, difficulty, type, question, options, explanation
3. Make sure topic IDs match sections in `topics.json`

### Adding Topics/Chapters
1. Edit `data/paper1/topics.json`
2. Add new chapters or sections following the hierarchical structure
3. Each section should have: id, title, content, keywords

## For Web Scraping

### Recommended Sources for HKSI Paper 1:
1. **SFC Official Website** (www.sfc.hk)
   - Guidelines and circulars
   - Market conduct rules
   - Consumer education materials

2. **SEHK Rulebook** (www.hkexnews.hk)
   - Listing Rules
   - Trading Rules
   - Market procedures

3. **HKSI Official Resources**
   - Course materials (if available)
   - Exam guidelines
   - Sample questions

### Format for Scraped Content

Store scraped materials as:
- Plain text in the `content` field
- Use markdown-style formatting (headers with #, bullet points with •)
- Include source attribution in content

Example:
```json
{
  "id": "sec-name",
  "title": "Section Title",
  "content": "# Heading\n\n• Bullet point 1\n• Bullet point 2\n\nSource: [SFC Official Website](https://www.sfc.hk)",
  "keywords": ["keyword1", "keyword2"]
}
```

## Adding Multiple Papers

To add Paper 2, 3, etc.:
1. Create new folder: `data/paper2/`
2. Create `topics.json` and `questions.json` in the new folder
3. Add entry to `baseConfig.json` papers array
4. App automatically loads new paper from config

```json
{
  "id": "paper2",
  "name": "Paper 2: Investment Products",
  "folder": "paper2",
  "description": "LE Module 2: Investment Products"
}
```
