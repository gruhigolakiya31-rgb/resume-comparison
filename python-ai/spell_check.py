#!/usr/bin/env python3
import sys
import json
import re

def spell_check(text):
    """
    Perform basic spell checking and grammar suggestions
    Returns a dictionary with corrections and suggestions
    """
    try:
        corrections = {
            'errors': [],
            'suggestions': [],
            'stats': {
                'total_words': 0,
                'errors_found': 0,
                'suggestions_made': 0
            }
        }

        if not text or not text.strip():
            return json.dumps(corrections)

        # Basic word count
        words = text.split()
        corrections['stats']['total_words'] = len(words)

        # Common misspellings dictionary
        common_misspellings = {
            'teh': 'the',
            'recieve': 'receive',
            'seperate': 'separate',
            'definately': 'definitely',
            'occured': 'occurred',
            'exellent': 'excellent',
            'succesful': 'successful',
            'acheive': 'achieve',
            'begining': 'beginning',
            'beleive': 'believe',
            'buisness': 'business',
            'calender': 'calendar',
            'comittee': 'committee',
            'concious': 'conscious',
            'curiousity': 'curiosity',
            'dissapear': 'disappear',
            'exaggerate': 'exaggerate',
            'exhilarate': 'exhilarate',
            'fourty': 'forty',
            'freind': 'friend',
            'goverment': 'government',
            'hieght': 'height',
            'immediatly': 'immediately',
            'independant': 'independent',
            'knowlege': 'knowledge',
            'liason': 'liaison',
            'lenght': 'length',
            'maintainance': 'maintenance',
            'neccessary': 'necessary',
            'occassion': 'occasion',
            'persue': 'pursue',
            'priviledge': 'privilege',
            'reccommend': 'recommend',
            'rythm': 'rhythm',
            'tommorow': 'tomorrow',
            'tounge': 'tongue',
            'vacumm': 'vacuum',
            'wierd': 'weird'
        }

        # Technical terms that might be flagged as misspelled
        technical_terms = {
            'javascript', 'python', 'react', 'angular', 'nodejs', 'mongodb', 'postgresql',
            'html', 'css', 'sass', 'typescript', 'webpack', 'babel', 'docker', 'kubernetes',
            'aws', 'azure', 'gcp', 'api', 'rest', 'graphql', 'json', 'xml', 'sql', 'nosql',
            'agile', 'scrum', 'kanban', 'devops', 'ci/cd', 'github', 'gitlab', 'bitbucket',
            'jquery', 'bootstrap', 'tailwind', 'material-ui', 'redux', 'vuex', 'express',
            'django', 'flask', 'laravel', 'spring', 'hibernate', 'maven', 'gradle'
        }

        # Check for common misspellings
        text_lower = text.lower()
        for misspelling, correction in common_misspellings.items():
            if misspelling in text_lower:
                corrections['errors'].append({
                    'type': 'spelling',
                    'word': misspelling,
                    'correction': correction,
                    'context': f"Found '{misspelling}' which should be '{correction}'"
                })

        # Check for repeated words
        words_lower = [word.lower() for word in re.findall(r'\b\w+\b', text)]
        for i in range(len(words_lower) - 1):
            if words_lower[i] == words_lower[i + 1] and len(words_lower[i]) > 3:
                corrections['errors'].append({
                    'type': 'grammar',
                    'word': words[i],
                    'correction': f"Remove duplicate '{words[i]}'",
                    'context': f"Repeated word '{words[i]}' found"
                })

        # Check for common grammar issues
        sentences = re.split(r'[.!?]+', text)
        for sentence in sentences:
            sentence = sentence.strip()
            if sentence:
                # Check for sentences starting with lowercase
                if len(sentence) > 0 and sentence[0].islower():
                    corrections['suggestions'].append({
                        'type': 'grammar',
                        'issue': 'Sentence capitalization',
                        'suggestion': f"Consider capitalizing the first letter of: '{sentence[:50]}...'",
                        'context': 'Sentences should start with a capital letter'
                    })

                # Check for long sentences
                word_count = len(sentence.split())
                if word_count > 35:
                    corrections['suggestions'].append({
                        'type': 'style',
                        'issue': 'Long sentence',
                        'suggestion': f"Consider breaking up this long sentence ({word_count} words)",
                        'context': 'Long sentences can be hard to read'
                    })

        # Check for passive voice (basic detection)
        passive_indicators = ['was', 'were', 'been', 'being']
        past_participles = ['developed', 'created', 'built', 'designed', 'implemented', 'managed']

        for i, word in enumerate(words_lower):
            if word in passive_indicators and i < len(words_lower) - 1:
                next_word = words_lower[i + 1]
                if next_word in past_participles:
                    corrections['suggestions'].append({
                        'type': 'style',
                        'issue': 'Passive voice',
                        'suggestion': f"Consider using active voice instead of '{words[i]} {words[i+1]}'",
                        'context': 'Active voice is often more engaging'
                    })

        # Update stats
        corrections['stats']['errors_found'] = len(corrections['errors'])
        corrections['stats']['suggestions_made'] = len(corrections['suggestions'])

        return json.dumps(corrections, indent=2)

    except Exception as e:
        print(f"Error in spell check: {e}", file=sys.stderr)
        return json.dumps({
            'errors': [],
            'suggestions': [],
            'stats': {
                'total_words': 0,
                'errors_found': 0,
                'suggestions_made': 0
            }
        })

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python spell_check.py <text>")
        sys.exit(1)

    text = sys.argv[1]
    result = spell_check(text)
    print(result)