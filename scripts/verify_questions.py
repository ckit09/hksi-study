import json

# Verify questions file
with open('data/paper1/questions.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

print("✓ JSON file loaded successfully")
print(f"✓ Total questions: {len(data['questions'])}")
print(f"✓ Paper: {data['paper']}")
print(f"✓ Title: {data['title']}")

if data['questions']:
    q1 = data['questions'][0]
    print(f"\n✓ Sample Question 1:")
    print(f"  ID: {q1['id']}")
    print(f"  Question: {q1['question'][:100]}...")
    print(f"  Options: {len(q1['options'])}")
    print(f"  Difficulty: {q1['difficulty']}")
    print(f"  Chapter: {q1['chapter']}")

print(f"\n✓ All questions loaded and ready for app!")
