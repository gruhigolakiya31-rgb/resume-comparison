#!/usr/bin/env python3
import sys
import json

def generate_professional_summary(job_title, experience_data):
    """
    Generate a professional summary based on job title and experience
    """
    try:
        experience = json.loads(experience_data) if experience_data else []

        # Base summary structure
        base_summaries = {
            'developer': 'Dynamic and motivated software developer with expertise in modern technologies. Passionate about creating innovative solutions and delivering high-quality code. Strong problem-solving skills combined with excellent collaboration abilities make me an effective team player who thrives in fast-paced environments.',
            'designer': 'Creative and detail-oriented designer with a passion for user-centered design. Expertise in creating visually appealing and functional designs that enhance user experience. Strong portfolio demonstrates ability to translate concepts into beautiful, effective solutions.',
            'manager': 'Results-driven professional with extensive experience in team leadership and project management. Proven track record of delivering projects on time and within budget while fostering positive team dynamics. Strong communication and organizational skills drive successful outcomes.',
            'analyst': 'Detail-oriented analyst with strong expertise in data analysis and business intelligence. Proficient in transforming complex data into actionable insights. Excellent problem-solving skills combined with technical proficiency in various analytical tools.',
            'engineer': 'Innovative engineer with deep expertise in system design and optimization. Passionate about solving complex technical challenges and implementing efficient solutions. Strong background in engineering principles with a focus on quality and reliability.',
            'consultant': 'Strategic consultant with extensive experience in providing expert advice and solutions. Strong analytical skills combined with deep industry knowledge enable effective problem-solving and strategic planning. Proven ability to drive organizational success.',
            'default': 'Dynamic and motivated professional with a proven track record of success. Strong expertise in key areas combined with excellent communication and leadership skills. Passionate about delivering high-quality results and continuous improvement.'
        }

        # Determine summary type based on job title keywords
        job_lower = job_title.lower() if job_title else ''
        summary_type = 'default'

        keywords = {
            'developer': ['developer', 'programmer', 'engineer', 'software', 'coder', 'full stack', 'frontend', 'backend'],
            'designer': ['designer', 'design', 'ui', 'ux', 'graphic', 'creative', 'artist', 'visual'],
            'manager': ['manager', 'lead', 'director', 'supervisor', 'head', 'chief', 'coordinator'],
            'analyst': ['analyst', 'analysis', 'data', 'business intelligence', 'research', 'insights'],
            'engineer': ['engineer', 'engineering', 'technical', 'systems', 'infrastructure'],
            'consultant': ['consultant', 'consulting', 'advisor', 'strategic', 'business development']
        }

        for category, words in keywords.items():
            if any(word in job_lower for word in words):
                summary_type = category
                break

        # Customize based on experience
        summary = base_summaries[summary_type]

        # Add experience-based customizations
        if experience:
            years_experience = len(experience)
            if years_experience > 0:
                experience_text = f"{years_experience} year{'s' if years_experience != 1 else ''} of experience"
                summary = summary.replace('extensive experience', experience_text)

            # Add industry-specific mentions
            industries = []
            for exp in experience:
                if 'company' in exp and exp['company']:
                    company_lower = exp['company'].lower()
                    if any(word in company_lower for word in ['tech', 'software', 'digital', 'web']):
                        industries.append('technology')
                    elif any(word in company_lower for word in ['finance', 'bank', 'financial']):
                        industries.append('finance')
                    elif any(word in company_lower for word in ['healthcare', 'medical', 'hospital']):
                        industries.append('healthcare')

            if industries:
                unique_industries = list(set(industries))
                industry_text = ' and '.join(unique_industries)
                summary = summary.replace('modern technologies', f'{industry_text} technologies')

        return summary

    except Exception as e:
        print(f"Error generating summary: {e}", file=sys.stderr)
        return "Professional with strong expertise and experience in delivering high-quality results. Passionate about continuous improvement and achieving organizational goals."

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python generate_summary.py <job_title> [experience_data]")
        sys.exit(1)

    job_title = sys.argv[1]
    experience_data = sys.argv[2] if len(sys.argv) > 2 else None

    summary = generate_professional_summary(job_title, experience_data)
    print(summary)