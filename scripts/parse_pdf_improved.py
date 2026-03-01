#!/usr/bin/env python
"""
Parse HKSI Paper 1 practice test PDF - extract questions and options without answer keys
"""

import pdfplumber
import json
import re
from pathlib import Path

def extract_from_pdf(pdf_path):
    """Extract text from PDF with better formatting"""
    pages_text = []
    
    with pdfplumber.open(pdf_path) as pdf:
        for page_num, page in enumerate(pdf.pages):
            text = page.extract_text()
            if text:
                pages_text.append({'page': page_num + 1, 'text': text})
    
    return pages_text

def parse_questions_comprehensive(pages_text):
    """Parse questions by analyzing page structure"""
    questions = []
    current_q = None
    
    for page_data in pages_text:
        page_num = page_data['page']
        text = page_data['text']
        
        # Skip cover pages and disclaimers
        if page_num <= 2 or '免責聲明' in text or '出版者' in text:
            continue
        
        lines = text.split('\n')
        i = 0
        
        while i < len(lines):
            line = lines[i].strip()
            i += 1
            
            # Skip empty lines and headers
            if not line or '©' in line or '試卷' in line:
                continue
            
            # Check if line starts with a question number (1-100)
            q_match = re.match(r'^(\d{1,2})\s+(.+?)$', line)
            
            if q_match:
                # Save previous question
                if current_q and len(current_q.get('options', [])) >= 2:
                    questions.append(current_q)
                
                # Start new question
                q_num = int(q_match.group(1))
                q_text = q_match.group(2)
                
                current_q = {
                    'number': q_num,
                    'text': q_text,
                    'options': [],
                    'page': page_num
                }
                
                # Collect more question text lines until we hit options
                while i < len(lines):
                    next_line = lines[i].strip()
                    
                    # Check if this is an option line (A, B, C, or D followed by text)
                    if re.match(r'^[A-D]\s+', next_line):
                        break
                    
                    # Add to question text if not empty
                    if next_line and not re.match(r'^\d+\s+', next_line):
                        current_q['text'] += ' ' + next_line
                    
                    i += 1
                
                # Now collect options A, B, C, D
                option_count = 0
                while i < len(lines) and option_count < 4:
                    opt_line = lines[i].strip()
                    i += 1
                    
                    opt_match = re.match(r'^([A-D])\s+(.+?)$', opt_line)
                    if opt_match:
                        letter = opt_match.group(1)
                        text = opt_match.group(2)
                        
                        # Collect continuation lines for this option
                        while i < len(lines):
                            peek_line = lines[i].strip()
                            
                            # Stop if we hit next option or next question
                            if re.match(r'^[A-D]\s+', peek_line) or re.match(r'^\d+\s+', peek_line):
                                break
                            
                            # Stop at Chinese section (if present)
                            if peek_line and len(peek_line) > 0 and ord(peek_line[0]) > 127:
                                break
                            
                            if peek_line:
                                text += ' ' + peek_line
                            
                            i += 1
                        
                        current_q['options'].append({
                            'letter': letter,
                            'text': text.strip()
                        })
                        option_count += 1
                    elif not opt_line or ord(opt_line[0]) > 127:
                        # Skip Chinese translations and empty lines
                        continue
                    else:
                        break
    
    # Don't forget last question
    if current_q and len(current_q.get('options', [])) >= 2:
        questions.append(current_q)
    
    return questions

def filter_valid_questions(questions, min_options=4):
    """Filter to keep only questions with complete option sets"""
    valid = []
    for q in questions:
        if len(q.get('options', [])) >= min_options:
            valid.append(q)
    return valid

def create_json_for_app(questions):
    """Convert parsed questions to app's JSON format"""
    json_questions = []
    
    # Simple topic mapping based on keywords
    def map_to_topic(text):
        text_lower = text.lower()
        if 'hkfe' in text_lower or 'hkcc' in text_lower or 'futures' in text_lower:
            return ('ch3', 'sec3-1')
        elif 'listing' in text_lower or 'board' in text_lower:
            return ('ch3', 'sec3-2')
        elif 'code of conduct' in text_lower or 'employee' in text_lower or 'intermediary' in text_lower:
            return ('ch2', 'sec2-2')
        elif 'sfc' in text_lower or 'licensing' in text_lower or 'regulate' in text_lower:
            return ('ch2', 'sec2-1')
        else:
            return ('ch1', 'sec1-1')
    
    for q in questions:
        q_text = q['text'].strip()
        
        # Clean up question text (remove line breaks)
        q_text = re.sub(r'\s+', ' ', q_text)
        q_text = re.sub(r'^\d+\s+', '', q_text)  # Remove leading number
        
        chapter, topic = map_to_topic(q_text)
        
        # Determine difficulty (heuristic)
        if len(q_text) < 100:
            difficulty = 'easy'
        elif len(q_text) < 200:
            difficulty = 'medium'
        else:
            difficulty = 'hard'
        
        # Format options
        options = []
        for opt in q['options']:
            opt_text = opt['text'].strip()
            opt_text = re.sub(r'\s+', ' ', opt_text)
            
            options.append({
                'text': opt_text,
                'correct': False  # No answer key available
            })
        
        json_q = {
            'id': f"pdf-q{q['number']}",
            'topic': topic,
            'chapter': chapter,
            'difficulty': difficulty,
            'type': 'multiple-choice',
            'question': q_text,
            'options': options,
            'explanation': 'Refer to HKSI course materials for detailed explanation.',
            'source': 'HKSI Paper 1 Sample Practice Test - October 2023'
        }
        
        json_questions.append(json_q)
    
    return {
        'paper': 'paper1',
        'title': 'Paper 1: Q&A Questions',
        'questions': json_questions
    }

def save_processed_json(questions, output_path):
    """Save formatted questions to JSON file"""
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(questions, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    pdf_path = r"c:\z_development\project\hksi-study\data\paper1\p1-sample-practice-test-oct-2023-_final-chi.pdf"
    
    print("=" * 60)
    print("HKSI Paper 1 Practice Test - Question Extractor")
    print("=" * 60)
    
    print("\n1. Extracting PDF content...")
    pages = extract_from_pdf(pdf_path)
    print(f"   ✓ Extracted {len(pages)} pages")
    
    print("\n2. Parsing questions...")
    all_questions = parse_questions_comprehensive(pages)
    print(f"   ✓ Found {len(all_questions)} raw questions")
    
    print("\n3. Validating questions...")
    valid_questions = filter_valid_questions(all_questions, min_options=4)
    print(f"   ✓ {len(valid_questions)} questions have complete option sets")
    
    if valid_questions:
        print(f"\n   Sample question #{valid_questions[0]['number']}:")
        print(f"   Text: {valid_questions[0]['text'][:120]}...")
        print(f"   Options: {len(valid_questions[0]['options'])}")
    
    print("\n4. Converting to app format...")
    json_data = create_json_for_app(valid_questions)
    print(f"   ✓ Converted {len(json_data['questions'])} questions")
    
    print("\n5. Saving to file...")
    output_path = r"c:\z_development\project\hksi-study\pdf_questions_extracted.json"
    save_processed_json(json_data, output_path)
    file_size = Path(output_path).stat().st_size
    print(f"   ✓ Saved to {output_path}")
    print(f"   ✓ File size: {file_size:,} bytes ({file_size/1024:.1f} KB)")
    
    print("\n" + "=" * 60)
    print(f"SUCCESS: {len(json_data['questions'])} questions ready for app")
    print("=" * 60)
