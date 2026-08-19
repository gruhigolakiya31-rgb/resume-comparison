#!/usr/bin/env python3
import sys
import re
import random

def generate_description(title, context=""):
    """
    Generate a professional description based on title and context
    """
    try:
        title_lower = title.lower() if title else ''

        # Common job title patterns and their descriptions
        title_patterns = {
            'developer': [
                'software developer', 'web developer', 'full stack developer',
                'frontend developer', 'backend developer', 'mobile developer'
            ],
            'designer': [
                'ui designer', 'ux designer', 'graphic designer', 'product designer',
                'web designer', 'visual designer'
            ],
            'manager': [
                'project manager', 'product manager', 'team lead', 'engineering manager',
                'development manager', 'technical lead'
            ],
            'analyst': [
                'data analyst', 'business analyst', 'systems analyst', 'financial analyst',
                'market analyst', 'research analyst'
            ],
            'engineer': [
                'software engineer', 'systems engineer', 'devops engineer',
                'qa engineer', 'test engineer'
            ],
            'consultant': [
                'business consultant', 'technical consultant', 'it consultant',
                'management consultant', 'strategy consultant'
            ]
        }

        # Action verbs for different roles
        action_verbs = {
            'developer': ['Developed', 'Built', 'Implemented', 'Created', 'Designed', 'Optimized', 'Maintained'],
            'designer': ['Designed', 'Created', 'Developed', 'Conceptualized', 'Illustrated', 'Produced'],
            'manager': ['Led', 'Managed', 'Directed', 'Coordinated', 'Oversaw', 'Supervised', 'Organized'],
            'analyst': ['Analyzed', 'Evaluated', 'Assessed', 'Reviewed', 'Examined', 'Investigated'],
            'engineer': ['Engineered', 'Designed', 'Implemented', 'Optimized', 'Maintained', 'Troubleshot'],
            'consultant': ['Advised', 'Consulted', 'Recommended', 'Implemented', 'Optimized', 'Transformed']
        }

        # Determine role category
        role_category = 'developer'  # default
        for category, patterns in title_patterns.items():
            if any(pattern in title_lower for pattern in patterns):
                role_category = category
                break

        # Generate description based on role
        descriptions = {
            'developer': [
                "Led development and implementation of key features, demonstrating strong technical skills and attention to detail. Collaborated with cross-functional teams to deliver high-quality solutions within tight deadlines. Utilized cutting-edge technologies to optimize performance and enhance user experience.",
                "Designed and developed robust applications, ensuring scalability and maintainability. Worked closely with product teams to understand requirements and translate them into efficient code. Implemented best practices and coding standards to deliver reliable software solutions.",
                "Built and maintained complex software systems, focusing on performance optimization and user experience. Participated in code reviews and mentored junior developers. Contributed to architectural decisions and technical documentation."
            ],
            'designer': [
                "Created intuitive and visually appealing user interfaces that enhanced user experience and engagement. Collaborated with product teams to develop design systems and maintain brand consistency. Conducted user research and usability testing to inform design decisions.",
                "Designed comprehensive user experiences from concept to implementation, focusing on accessibility and usability. Developed wireframes, prototypes, and high-fidelity mockups. Worked closely with developers to ensure design fidelity in final products.",
                "Produced creative visual solutions that effectively communicated brand messages and improved user engagement. Managed design projects from initial concept through final delivery, ensuring quality and meeting deadlines."
            ],
            'manager': [
                "Led cross-functional teams in delivering complex projects on time and within budget. Established clear goals and KPIs, ensuring alignment with organizational objectives. Fostered a collaborative environment that promoted innovation and professional growth.",
                "Managed project lifecycle from planning through execution and delivery. Coordinated resources, mitigated risks, and resolved issues proactively. Communicated regularly with stakeholders to provide updates and manage expectations.",
                "Directed team operations and strategic initiatives, improving processes and increasing efficiency. Mentored team members and facilitated professional development. Implemented agile methodologies to enhance productivity and quality."
            ],
            'analyst': [
                "Conducted comprehensive data analysis to identify trends and provide actionable insights. Developed reports and dashboards to support business decision-making. Collaborated with stakeholders to understand requirements and deliver meaningful analytics.",
                "Performed detailed analysis of business processes and systems to identify improvement opportunities. Created data models and visualizations to communicate complex findings. Supported strategic planning with data-driven recommendations.",
                "Evaluated business performance through detailed analytics and reporting. Identified key metrics and KPIs to measure success. Presented findings to executive teams and recommended strategic improvements."
            ],
            'engineer': [
                "Engineered robust systems and infrastructure to support business operations. Implemented automation solutions to improve efficiency and reduce manual processes. Troubleshot complex technical issues and provided timely resolutions.",
                "Designed and implemented technical solutions that improved system performance and reliability. Conducted thorough testing and validation of new implementations. Documented processes and procedures for knowledge sharing.",
                "Optimized existing systems and processes to enhance performance and scalability. Collaborated with development teams to integrate new technologies. Maintained high standards of quality and security in all engineering work."
            ],
            'consultant': [
                "Provided strategic consulting services to improve business operations and performance. Conducted comprehensive assessments and developed actionable recommendations. Facilitated change management and supported implementation of new processes.",
                "Advised organizations on technology strategy and digital transformation initiatives. Analyzed current state and designed future state architectures. Supported project planning and execution to ensure successful outcomes.",
                "Delivered expert consulting services focused on process optimization and efficiency improvements. Developed customized solutions based on client needs and industry best practices. Provided training and support for successful adoption."
            ]
        }

        # Base description - random per role
        base_description = random.choice(descriptions[role_category])

        # Extra generic closing sentences to add more variety
        extra_sentences = [
            "Always eager to learn new technologies and continuously improve existing solutions.",
            "Committed to writing clean, maintainable code and following industry best practices.",
            "Known for strong ownership, clear communication, and a collaborative mindset.",
            "Focused on delivering real business value through high-quality technical work.",
            "Comfortable working in fast-paced, agile environments with cross-functional teams.",
        ]

        # Context–aware phrases based on provided context/title
        context_sentences = []
        if context and len(context.strip()) > 5:
            context_lower = context.lower()
            # Technologies / tools mentioned in context
            tech_keywords = [
                'react', 'angular', 'vue', 'node', 'python', 'java', 'javascript',
                'html', 'css', 'sql', 'aws', 'docker', 'kubernetes', 'django',
                'flask', 'laravel', 'spring', 'mongo', 'mysql', 'postgres'
            ]
            found_tech = [tech for tech in tech_keywords if tech in context_lower]

            if found_tech:
                tech_text = ', '.join(sorted(set(found_tech))[:4])
                context_sentences.append(
                    f"Hands-on experience with modern technologies such as {tech_text}, using them to build reliable and scalable solutions."
                )

            # Domain / business words
            domain_keywords = {
                'ecommerce': "Worked on e‑commerce features such as product catalog, cart, checkout, and order tracking.",
                'finance': "Contributed to finance or fintech projects with a strong focus on accuracy, security, and compliance.",
                'health': "Participated in healthcare related work, where data privacy and reliability are critical.",
                'education': "Involved in education or e‑learning platforms aimed at improving learner experience.",
                'saas': "Helped build and maintain SaaS products with multi‑tenant architectures."
            }
            for word, sentence in domain_keywords.items():
                if word in context_lower:
                    context_sentences.append(sentence)

        # Build final description with variety
        final_parts = [base_description]

        # Randomly add 1–2 extra generic sentences
        extra_count = random.randint(1, 2)
        final_parts.extend(random.sample(extra_sentences, extra_count))

        # Randomly add up to 2 context–based sentences (if any)
        if context_sentences:
            ctx_sample = random.sample(context_sentences, min(len(context_sentences), 2))
            final_parts.extend(ctx_sample)

        # Shuffle sentences a bit so order is not always the same
        if len(final_parts) > 2:
            first = final_parts[0]
            rest = final_parts[1:]
            random.shuffle(rest)
            final_parts = [first] + rest

        return " ".join(final_parts)

    except Exception as e:
        print(f"Error generating description: {e}", file=sys.stderr)
        return "Led development and implementation of key initiatives, demonstrating strong technical skills and leadership abilities. Collaborated with cross-functional teams to deliver high-quality solutions within established timelines. Utilized industry best practices to optimize performance and achieve successful outcomes."

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python generate_description.py <title> [context]")
        sys.exit(1)

    title = sys.argv[1]
    context = sys.argv[2] if len(sys.argv) > 2 else ""

    description = generate_description(title, context)
    print(description)