#!/usr/bin/env python
"""
Extract questions from HKSI Paper 1 practice test PDF
"""

import pdfplumber
import json
import re
from pathlib import Path

def extract_pdf_questions(pdf_path):
    """Extract questions and answers from PDF"""
    questions = []
    
    try:
        with pdfplumber.open(pdf_path) as pdf:
            print(f"PDF has {len(pdf.pages)} pages")
            
            # Extract text from all pages
            full_text = ""
            for i, page in enumerate(pdf.pages):
                text = page.extract_text()
                if text:
                    full_text += f"\n---PAGE {i+1}---\n"
                    full_text += text
            
            # Print first 2000 characters to understand format
            print("\n=== FIRST 2000 CHARS OF PDF ===")
            print(full_text[:2000])
            print("\n=== SEARCHING FOR PATTERNS ===")
            
            # Look for common question patterns
            # Pattern: "Question X", "Q X", "1.", etc.
            lines = full_text.split('\n')
            
            # Show sample lines
            print(f"\nTotal lines: {len(lines)}")
            print("\nFirst 30 lines:")
            for i, line in enumerate(lines[:30]):
                if line.strip():
                    print(f"{i}: {line[:100]}")
            
            return full_text
            
    except Exception as e:
        print(f"Error extracting PDF: {e}")
        return None

if __name__ == "__main__":
    pdf_path = r"c:\z_development\project\hksi-study\data\paper1\p1-sample-practice-test-oct-2023-_final-chi.pdf"
    
    print(f"Reading PDF: {pdf_path}")
    content = extract_pdf_questions(pdf_path)
    
    # Save extracted text for analysis
    if content:
        output_path = r"c:\z_development\project\hksi-study\pdf_extracted.txt"
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"\nExtracted content saved to: {output_path}")
        print(f"Content length: {len(content)} characters")
