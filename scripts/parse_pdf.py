#!/usr/bin/env python
"""
Parse HKSI Paper 1 practice test PDF and convert to JSON format
"""

import pdfplumber
import json
import re
from pathlib import Path

def parse_questions_from_text(text):
    """Parse questions from extracted text"""
    questions = []
    
    # Split by question number pattern (e.g., "1 Which", "2 As stated")
    # Questions are numbered 1 to ~100
    question_pattern = r'^(\d{1,3})\s+(.+?)(?=^\d{1,3}\s+|\Z)'
    
    lines = text.split('\n')
    current_question = None
    current_text = []
    option_lines = []
    in_question = False
    question_num = 0
    
    for line in lines:
        line_stripped = line.strip()
        
        # Skip header pages and empty lines
        if not line_stripped or '---PAGE' in line or '©' in line or '版權' in line:
            continue
        
        # Skip Chinese disclaimer text
        if any(skip in line_stripped for skip in ['免責聲明', '出版者', '香港證券', '網址', '熱線', '電子郵']):
            continue
        
        # Check if line starts a new question (number followed by text)
        if re.match(r'^\d{1,3}\s+[A-Z]', line_stripped):
            question_num = int(re.match(r'^(\d+)', line_stripped).group(1))
            
            # Save previous question
            if current_question and len(option_lines) >= 4:
                current_question['raw_text'] = '\n'.join(current_text)
                try:
                    parse_question_options(current_question, option_lines)
                    questions.append(current_question)
                except Exception as e:
                    print(f"Error parsing question {current_question.get('number')}: {e}")
            
            # Start new question
            current_question = {'number': question_num}
            current_text = [line_stripped]
            option_lines = []
            in_question = True
        
        # Check for option lines (A, B, C, D)
        elif in_question and re.match(r'^[A-D]\s+', line_stripped):
            option_lines.append(line_stripped)
        
        # Continue building question text
        elif in_question:
            current_text.append(line_stripped)
    
    # Don't forget last question
    if current_question and len(option_lines) >= 4:
        current_question['raw_text'] = '\n'.join(current_text)
        try:
            parse_question_options(current_question, option_lines)
            questions.append(current_question)
        except Exception as e:
            print(f"Error parsing question {current_question.get('number')}: {e}")
    
    return questions

def parse_question_options(question, option_lines):
    """Parse options A, B, C, D from question"""
    options = []
    
    for opt_line in option_lines[:4]:  # Take first 4 options
        # Extract option letter and text
        match = re.match(r'^([A-D])\s+(.+)', opt_line)
        if match:
            letter = match.group(1)
            text = match.group(2)
            options.append({
                'letter': letter,
                'text': text,
                'correct': False  # Will be marked based on answer key or manual review
            })
    
    question['options'] = options

def extract_from_pdf(pdf_path):
    """Extract text from PDF"""
    full_text = ""
    
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                full_text += text + "\n"
    
    return full_text

def create_json_format(questions):
    """Convert parsed questions to app JSON format"""
    # Map questions to topics based on question content
    topic_mapping = {
        'HKFE': 'sec3-1',
        'HKCC': 'sec3-1',
        'Code of Conduct': 'sec2-2',
        'Listing Rules': 'sec3-2',
        'SFC': 'sec2-1',
        'regulated activity': 'sec1-2',
    }
    
    json_questions = []
    
    for q in questions:
        question_text = q.get('raw_text', '').split('\n')[0]
        
        # Determine topic and difficulty
        topic_id = 'sec1-1'  # default
        chapter_id = 'ch1'   # default
        difficulty = 'medium'  # default
        
        # Simple heuristic for difficulty (longer text = harder)
        if len(question_text) < 80:
            difficulty = 'easy'
        elif len(question_text) > 150:
            difficulty = 'hard'
        
        # Determine chapter based on question content
        raw_text_lower = q.get('raw_text', '').lower()
        if 'hkfe' in raw_text_lower or 'hkcc' in raw_text_lower:
            chapter_id = 'ch3'
            topic_id = 'sec3-1'
        elif 'listing' in raw_text_lower:
            chapter_id = 'ch3'
            topic_id = 'sec3-2'
        elif 'code of conduct' in raw_text_lower:
            chapter_id = 'ch2'
            topic_id = 'sec2-2'
        elif 'sfc' in raw_text_lower:
            chapter_id = 'ch2'
            topic_id = 'sec2-1'
        
        # Create options array with correct/incorrect marking
        options = []
        correct_option_index = None
        
        for i, opt in enumerate(q.get('options', [])):
            options.append({
                'text': opt['text'],
                'correct': False  # Mark manually or use answer key
            })
        
        json_q = {
            'id': f"pdf-q{q['number']}",
            'topic': topic_id,
            'chapter': chapter_id,
            'difficulty': difficulty,
            'type': 'multiple-choice',
            'question': question_text,
            'options': options,
            'explanation': 'See course materials for detailed explanation.',
            'source': 'HKSI Paper 1 Practice Test Oct 2023'
        }
        
        json_questions.append(json_q)
    
    return {'paper': 'paper1', 'title': 'Paper 1: Q&A Questions', 'questions': json_questions}

if __name__ == "__main__":
    pdf_path = r"c:\z_development\project\hksi-study\data\paper1\p1-sample-practice-test-oct-2023-_final-chi.pdf"
    
    print("Extracting PDF content...")
    text = extract_from_pdf(pdf_path)
    
    print(f"Extracted {len(text)} characters")
    
    # Save raw text
    with open(r"c:\z_development\project\hksi-study\pdf_extracted.txt", 'w', encoding='utf-8') as f:
        f.write(text)
    print("Saved extracted text")
    
    # Parse questions
    print("Parsing questions...")
    questions = parse_questions_from_text(text)
    print(f"Found {len(questions)} questions")
    
    # Show sample
    if questions:
        print(f"\nSample question {questions[0]['number']}:")
        print(questions[0].get('raw_text', '')[:200])
        print(f"Options: {len(questions[0].get('options', []))}")
    
    # Create JSON format
    print("\nConverting to JSON format...")
    json_data = create_json_format(questions)
    
    # Save to file
    output_path = r"c:\z_development\project\hksi-study\questions_from_pdf.json"
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(json_data, f, ensure_ascii=False, indent=2)
    
    print(f"Saved {len(json_data['questions'])} questions to {output_path}")
    print(f"File size: {len(json.dumps(json_data, ensure_ascii=False))} bytes")
