#!/usr/bin/env python3
import sys
import json
import random

def generate_job_description(job_title, company="", industry=""):
    """
    Generate a professional job description based on job title, company, and industry.
    Returns a structured JD suitable for resume comparison.
    """
    try:
        title = (job_title or "Software Developer").strip()
        title_lower = title.lower()
        comp = (company or "a leading company").strip()
        ind = (industry or "technology").strip().lower()

        # ──────── Role category detection ────────
        role_map = {
            'frontend': ['frontend', 'front-end', 'front end', 'react', 'angular', 'vue', 'ui developer'],
            'backend': ['backend', 'back-end', 'back end', 'server', 'api developer'],
            'fullstack': ['full stack', 'fullstack', 'full-stack', 'mern', 'mean'],
            'mobile': ['mobile', 'android', 'ios', 'flutter', 'react native', 'app developer'],
            'devops': ['devops', 'cloud', 'infrastructure', 'sre', 'site reliability', 'platform engineer'],
            'data': ['data scientist', 'data analyst', 'data engineer', 'machine learning', 'ml engineer', 'ai engineer', 'deep learning'],
            'designer': ['designer', 'ui/ux', 'ux', 'graphic', 'visual design'],
            'manager': ['manager', 'lead', 'director', 'head of', 'vp', 'chief'],
            'qa': ['qa', 'quality', 'test', 'tester', 'sdet', 'automation test'],
            'security': ['security', 'cyber', 'infosec', 'penetration', 'soc analyst'],
            'marketing': ['marketing', 'seo', 'content', 'social media', 'growth', 'digital marketing'],
            'hr': ['hr', 'human resource', 'recruiter', 'talent acquisition', 'people ops'],
            'finance': ['finance', 'accountant', 'financial analyst', 'accounts', 'audit'],
            'sales': ['sales', 'business development', 'bdr', 'account executive'],
        }

        category = 'fullstack'  # default
        for cat, keywords in role_map.items():
            if any(k in title_lower for k in keywords):
                category = cat
                break

        # ──────── Requirements per category ────────
        requirements_db = {
            'frontend': {
                'skills': ['HTML5, CSS3, JavaScript (ES6+)', 'React.js / Angular / Vue.js', 'Responsive Design & CSS Frameworks (Bootstrap/Tailwind)', 'RESTful API Integration', 'Git version control', 'Cross-browser compatibility & performance optimization'],
                'qualifications': ["Bachelor's degree in Computer Science or related field", '2+ years of experience in frontend development', 'Strong portfolio of web applications', 'Knowledge of modern build tools (Webpack, Vite)'],
                'responsibilities': ['Develop responsive and interactive user interfaces', 'Collaborate with UI/UX designers to implement pixel-perfect designs', 'Optimize applications for maximum speed and scalability', 'Write clean, maintainable, and well-documented code', 'Participate in code reviews and team discussions', 'Integrate frontend applications with backend APIs'],
            },
            'backend': {
                'skills': ['Node.js / Python / Java / C#', 'Database Management (SQL & NoSQL)', 'RESTful API Design & Development', 'Authentication & Authorization (JWT, OAuth)', 'Cloud Services (AWS/Azure/GCP)', 'Git version control & CI/CD'],
                'qualifications': ["Bachelor's degree in Computer Science or equivalent", '3+ years of backend development experience', 'Experience with microservices architecture', 'Strong understanding of database design and optimization'],
                'responsibilities': ['Design, develop and maintain server-side applications', 'Build and optimize RESTful APIs', 'Implement security best practices', 'Write unit and integration tests', 'Collaborate with frontend developers for seamless integration', 'Monitor and troubleshoot application performance issues'],
            },
            'fullstack': {
                'skills': ['JavaScript/TypeScript (React, Node.js, Express)', 'HTML5, CSS3 & Responsive Design', 'Database Management (MongoDB, PostgreSQL, MySQL)', 'RESTful API Development', 'Git, Docker & CI/CD', 'AWS/Azure/GCP Cloud Services'],
                'qualifications': ["Bachelor's degree in Computer Science or related field", '2-4 years of full-stack development experience', 'Strong problem-solving and analytical skills', 'Experience with Agile/Scrum methodologies'],
                'responsibilities': ['Develop end-to-end web applications (frontend + backend)', 'Design and implement database schemas', 'Build and integrate RESTful APIs', 'Write clean, testable, and well-documented code', 'Participate in sprint planning, code reviews, and standups', 'Deploy and maintain applications on cloud platforms'],
            },
            'mobile': {
                'skills': ['React Native / Flutter / Swift / Kotlin', 'Mobile UI/UX best practices', 'RESTful API Integration', 'App Store deployment (iOS & Android)', 'Git version control', 'Performance optimization for mobile devices'],
                'qualifications': ["Bachelor's degree in Computer Science or related field", '2+ years of mobile app development experience', 'Published apps on App Store or Google Play', 'Understanding of mobile security best practices'],
                'responsibilities': ['Design and build advanced mobile applications', 'Ensure the best possible performance and user experience', 'Collaborate with designers and backend developers', 'Write unit and integration tests', 'Publish and maintain apps on App Store and Google Play', 'Stay updated with latest mobile development trends'],
            },
            'devops': {
                'skills': ['Linux/Unix Administration', 'Docker & Kubernetes', 'CI/CD Pipelines (Jenkins, GitHub Actions, GitLab CI)', 'Cloud Platforms (AWS/Azure/GCP)', 'Infrastructure as Code (Terraform, Ansible)', 'Monitoring & Logging (Prometheus, Grafana, ELK)'],
                'qualifications': ["Bachelor's degree in Computer Science or related field", '3+ years of DevOps/SRE experience', 'Strong scripting skills (Bash, Python)', 'Experience managing production environments at scale'],
                'responsibilities': ['Design and maintain CI/CD pipelines', 'Manage cloud infrastructure and ensure high availability', 'Implement monitoring, alerting, and incident response', 'Automate deployment and infrastructure provisioning', 'Collaborate with development teams to improve delivery speed', 'Ensure security compliance and best practices'],
            },
            'data': {
                'skills': ['Python (Pandas, NumPy, Scikit-learn)', 'SQL & Data Warehousing', 'Machine Learning & Statistical Analysis', 'Data Visualization (Tableau, Power BI, Matplotlib)', 'Big Data Tools (Spark, Hadoop)', 'Cloud ML Services (AWS SageMaker, GCP AI)'],
                'qualifications': ["Master's/Bachelor's degree in Data Science, Statistics, or related field", '2+ years of experience in data science/analytics', 'Strong mathematical and statistical foundation', 'Experience with deep learning frameworks (TensorFlow, PyTorch)'],
                'responsibilities': ['Analyze large datasets to extract meaningful insights', 'Build and deploy machine learning models', 'Create dashboards and reports for stakeholders', 'Collaborate with engineering teams for model deployment', 'Conduct A/B testing and statistical analysis', 'Present findings to non-technical stakeholders'],
            },
            'designer': {
                'skills': ['Figma, Sketch, Adobe XD', 'Adobe Creative Suite (Photoshop, Illustrator)', 'User Research & Usability Testing', 'Wireframing & Prototyping', 'Design Systems & Component Libraries', 'HTML/CSS knowledge (preferred)'],
                'qualifications': ["Bachelor's degree in Design, HCI, or related field", '2+ years of UI/UX design experience', 'Strong portfolio demonstrating design process', 'Experience with design thinking methodology'],
                'responsibilities': ['Design intuitive and visually appealing user interfaces', 'Conduct user research and usability testing', 'Create wireframes, prototypes, and high-fidelity designs', 'Maintain and evolve design systems', 'Collaborate closely with developers for implementation', 'Present design concepts to stakeholders'],
            },
            'manager': {
                'skills': ['Project Management (Agile/Scrum/Waterfall)', 'Team Leadership & Mentoring', 'Strategic Planning & Execution', 'Stakeholder Communication', 'Budget & Resource Management', 'Risk Assessment & Mitigation'],
                'qualifications': ["Bachelor's/Master's degree in relevant field", '5+ years of professional experience with 2+ years in leadership', 'PMP or Scrum Master certification (preferred)', 'Proven track record of delivering projects on time and budget'],
                'responsibilities': ['Lead and manage cross-functional project teams', 'Define project scope, goals, and deliverables', 'Develop project plans, timelines, and budgets', 'Communicate progress to stakeholders and executive leadership', 'Identify risks and implement mitigation strategies', 'Mentor team members and foster professional development'],
            },
            'qa': {
                'skills': ['Manual & Automated Testing', 'Selenium, Cypress, or Playwright', 'API Testing (Postman, REST Assured)', 'Test Planning & Documentation', 'Bug Tracking Tools (Jira, Bugzilla)', 'Performance Testing (JMeter, LoadRunner)'],
                'qualifications': ["Bachelor's degree in Computer Science or related field", '2+ years of QA/Testing experience', 'Experience with test automation frameworks', 'ISTQB certification (preferred)'],
                'responsibilities': ['Develop and execute test plans and test cases', 'Build and maintain automated test suites', 'Perform functional, regression, and performance testing', 'Report bugs and verify fixes', 'Collaborate with development teams to improve quality', 'Recommend process improvements for quality assurance'],
            },
            'security': {
                'skills': ['Network Security & Firewalls', 'Penetration Testing & Vulnerability Assessment', 'SIEM Tools (Splunk, QRadar)', 'Security Frameworks (NIST, ISO 27001)', 'Incident Response & Forensics', 'Cloud Security (AWS/Azure/GCP)'],
                'qualifications': ["Bachelor's degree in Cybersecurity, CS, or related field", '3+ years of information security experience', 'Certifications: CISSP, CEH, CompTIA Security+', 'Experience with security audit and compliance'],
                'responsibilities': ['Monitor security systems and respond to incidents', 'Conduct vulnerability assessments and penetration tests', 'Implement security policies and procedures', 'Perform security audits and risk assessments', 'Ensure compliance with security standards and regulations', 'Train employees on security awareness'],
            },
            'marketing': {
                'skills': ['Digital Marketing Strategy', 'SEO/SEM & Google Analytics', 'Social Media Marketing', 'Content Marketing & Copywriting', 'Email Marketing & CRM', 'Marketing Automation Tools (HubSpot, Mailchimp)'],
                'qualifications': ["Bachelor's degree in Marketing, Communications, or related field", '2+ years of digital marketing experience', 'Strong analytical and creative skills', 'Experience with marketing analytics platforms'],
                'responsibilities': ['Plan and execute digital marketing campaigns', 'Manage social media channels and content calendar', 'Optimize SEO/SEM strategies for growth', 'Analyze campaign performance and generate reports', 'Collaborate with design and content teams', 'Monitor market trends and competitor activities'],
            },
            'hr': {
                'skills': ['Talent Acquisition & Recruitment', 'Employee Relations & Engagement', 'HRIS & ATS Systems', 'Labor Law & Compliance', 'Performance Management', 'Training & Development'],
                'qualifications': ["Bachelor's degree in HR, Business Administration, or related field", '2+ years of HR experience', 'SHRM-CP or PHR certification (preferred)', 'Strong interpersonal and communication skills'],
                'responsibilities': ['Manage end-to-end recruitment process', 'Conduct employee onboarding and orientation', 'Handle employee relations and conflict resolution', 'Administer benefits, payroll, and compliance', 'Develop training programs and career development plans', 'Maintain HR records and generate reports'],
            },
            'finance': {
                'skills': ['Financial Analysis & Reporting', 'Excel & Financial Modeling', 'Accounting Standards (GAAP/IFRS)', 'ERP Systems (SAP, Oracle)', 'Data Analysis & Visualization', 'Budgeting & Forecasting'],
                'qualifications': ["Bachelor's degree in Finance, Accounting, or related field", '2+ years of finance experience', 'CPA or CFA (preferred)', 'Strong analytical and problem-solving skills'],
                'responsibilities': ['Prepare financial reports and statements', 'Conduct financial analysis and forecasting', 'Manage budgets and expense tracking', 'Ensure compliance with financial regulations', 'Support audits and tax preparation', 'Present financial insights to management'],
            },
            'sales': {
                'skills': ['Sales Strategy & Pipeline Management', 'CRM Tools (Salesforce, HubSpot)', 'B2B/B2C Sales', 'Negotiation & Closing', 'Lead Generation & Prospecting', 'Presentation & Communication'],
                'qualifications': ["Bachelor's degree in Business, Marketing, or related field", '2+ years of sales experience', 'Proven track record of meeting/exceeding targets', 'Strong interpersonal and negotiation skills'],
                'responsibilities': ['Identify and pursue new business opportunities', 'Manage sales pipeline and forecast revenue', 'Conduct product demos and presentations', 'Negotiate contracts and close deals', 'Build and maintain client relationships', 'Achieve monthly/quarterly sales targets'],
            },
        }

        data = requirements_db.get(category, requirements_db['fullstack'])

        # ──────── Select random subsets for variety ────────
        skills = data['skills']
        quals = data['qualifications']
        resps = random.sample(data['responsibilities'], min(len(data['responsibilities']), random.randint(4, 6)))

        # ──────── Experience levels ────────
        exp_levels = ['1-3 years', '2-4 years', '3-5 years', '2-5 years']
        exp = random.choice(exp_levels)

        # ──────── Employment types ────────
        emp_types = ['Full-Time', 'Full-Time (Remote)', 'Full-Time (Hybrid)', 'Full-Time (On-site)']
        emp = random.choice(emp_types)

        # ──────── Benefits ────────
        all_benefits = [
            'Competitive salary & performance bonuses',
            'Health, dental, and vision insurance',
            'Flexible work hours & remote options',
            'Paid time off & holidays',
            'Professional development & training budget',
            'Stock options / equity',
            'Team outings and company events',
            'Modern tech stack & latest tools',
            'Collaborative and inclusive work culture',
            'Career growth & promotion opportunities'
        ]
        benefits = random.sample(all_benefits, random.randint(4, 6))

        # ──────── Build output ────────
        lines = []
        lines.append(f"Job Title: {title}")
        lines.append(f"Company: {comp}")
        lines.append(f"Industry: {ind.title()}")
        lines.append(f"Employment Type: {emp}")
        lines.append(f"Experience Required: {exp}")
        lines.append("")
        lines.append("About the Role:")
        lines.append(f"We are looking for a talented {title} to join our team at {comp}. The ideal candidate will have a passion for {ind} and a drive to deliver exceptional results. You will work with a collaborative team to build innovative solutions that make a real impact.")
        lines.append("")
        lines.append("Key Responsibilities:")
        for r in resps:
            lines.append(f"• {r}")
        lines.append("")
        lines.append("Required Skills:")
        for s in skills:
            lines.append(f"• {s}")
        lines.append("")
        lines.append("Qualifications:")
        for q in quals:
            lines.append(f"• {q}")
        lines.append("")
        lines.append("What We Offer:")
        for b in benefits:
            lines.append(f"• {b}")
        lines.append("")
        lines.append(f"If you are a passionate {title.lower()} who thrives in a dynamic environment and wants to make an impact, we would love to hear from you!")

        return "\n".join(lines)

    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        return f"Job Title: {job_title}\n\nWe are looking for a skilled {job_title} to join our team. The ideal candidate will have strong skills, relevant experience, and a passion for delivering high-quality work."


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python generate_job_description.py <job_title> [company] [industry]")
        sys.exit(1)

    title = sys.argv[1]
    company = sys.argv[2] if len(sys.argv) > 2 else ""
    industry = sys.argv[3] if len(sys.argv) > 3 else ""

    result = generate_job_description(title, company, industry)
    print(result)
