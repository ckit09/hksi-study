# HKSI Study App - Scripts & Utilities

This folder contains Python utility scripts for processing HKSI practice test materials.

## Scripts Overview

### 1. `extract_pdf.py`
**Purpose**: Initial PDF extraction to understand structure

**Usage**:
```bash
python scripts/extract_pdf.py
```

**Output**:
- Extracts text from PDF
- Saves to `pdf_extracted.txt`
- Shows first 2000 characters and line count for analysis

**When to use**: When you have a new PDF file and want to analyze its structure

---

### 2. `parse_pdf.py`
**Purpose**: First-generation PDF question parser

**Usage**:
```bash
python scripts/parse_pdf.py
```

**Output**:
- Parses questions from extracted text
- Creates `questions_from_pdf.json`
- Attempts to identify question structure

**When to use**: Legacy parser (see `parse_pdf_improved.py` for better results)

---

### 3. `parse_pdf_improved.py` ⭐ **RECOMMENDED**
**Purpose**: Advanced PDF question parser with robust extraction

**Features**:
- Comprehensive multi-page parsing
- Handles question numbering and option detection
- Preserves both English and Chinese text
- Automatic topic/chapter mapping
- Difficulty estimation
- Complete validation reporting

**Usage**:
```bash
python scripts/parse_pdf_improved.py
```

**Output**:
- Extracts all questions with complete options
- Creates `pdf_questions_extracted.json`
- Validates question integrity
- Shows success summary with statistics

**Input Requirements**:
- PDF file at: `data/paper1/p1-sample-practice-test-oct-2023-_final-chi.pdf`

**Output Format**:
```json
{
  "paper": "paper1",
  "title": "Paper 1: Q&A Questions",
  "questions": [
    {
      "id": "pdf-q1",
      "topic": "sec3-1",
      "chapter": "ch3",
      "difficulty": "hard",
      "type": "multiple-choice",
      "question": "Question text in English and Chinese...",
      "options": [
        {"text": "Option A", "correct": false},
        {"text": "Option B", "correct": false},
        {"text": "Option C", "correct": false},
        {"text": "Option D", "correct": false}
      ],
      "explanation": "Explanation here...",
      "source": "HKSI Paper 1 Sample Practice Test - October 2023"
    }
  ]
}
```

---

### 4. `verify_questions.py`
**Purpose**: Validate questions.json file integrity

**Usage**:
```bash
python scripts/verify_questions.py
```

**Output**:
- Loads and validates questions file
- Shows total questions count
- Displays sample question details
- Confirms file readiness for app

**When to use**: After updating questions to verify integrity

---

## Workflow: Processing a New PDF

1. **Place PDF file** in `data/paper1/` folder
   - Example: `p1-sample-practice-test-oct-2023-_final-chi.pdf`

2. **Extract PDF content** (first time only):
   ```bash
   python scripts/extract_pdf.py
   ```
   - Review output to understand structure

3. **Parse questions**:
   ```bash
   python scripts/parse_pdf_improved.py
   ```
   - Generates `pdf_questions_extracted.json`
   - Shows count of successfully parsed questions

4. **Integrate into app**:
   ```bash
   copy pdf_questions_extracted.json data/paper1/questions.json
   ```
   - Or manually merge/update as needed

5. **Verify integrity**:
   ```bash
   python scripts/verify_questions.py
   ```
   - Confirms questions are ready for app

---

## File Dependencies

### Input Files Required:
- `../data/paper1/p1-sample-practice-test-oct-2023-_final-chi.pdf` - Source HKSI practice test PDF

### Output Files Generated:
- `pdf_extracted.txt` - Raw PDF text extraction (for debugging)
- `../pdf_questions_extracted.json` - Parsed questions in app format

### Source Configuration:
- `../data/baseConfig.json` - App configuration with paper registry

---

## Requirements

- Python 3.7+
- `pdfplumber` library (for PDF parsing)
  
**Install dependencies**:
```bash
pip install pdfplumber
```

---

## Troubleshooting

### "ModuleNotFoundError: No module named 'pdfplumber'"
```bash
pip install pdfplumber
```

### "Cannot find PDF file"
- Ensure the PDF is placed in `data/paper1/` folder
- Check filename matches in script

### "No questions found"
- PDF structure may differ from expected format
- Edit `parse_pdf_improved.py` parsing logic
- Or manually add questions to `data/paper1/questions.json`

### Questions have incomplete text
- PDF may have unusual encoding or layout
- Use `extract_pdf.py` output to analyze structure
- Consider manual verification

---

## Adding More Papers

To process Paper 2, Paper 3, etc.:

1. Create folder: `../data/paper2/`
2. Place PDF: `../data/paper2/your_paper2.pdf`
3. Update script:
   ```python
   pdf_path = r"../data/paper2/your_paper2.pdf"
   ```
4. Run parser and integrate

---

## Notes

- All scripts preserve English and Chinese text
- Difficulty levels are estimated based on question length
- Topic mapping is automatic but can be manually adjusted
- No answer keys are parsed (must be added manually or from external source)

---

## Development Notes

**Parser Architecture**:
- Multi-page extraction with cleanup
- Question number detection (1-100 range)
- Option validation (A, B, C, D)
- Automatic topic/chapter assignment
- Format conversion to app JSON

**Quality Checks**:
- Validates minimum 4 options per question
- Cleans excess whitespace
- Removes line breaks from text
- Preserves bilingual content

---

For questions or improvements, edit the respective script file and add enhancements!
