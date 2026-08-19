// Add this function to ensure form data is properly collected
function collectFormData() {
    return {
        personalInfo: {
            fullName: document.getElementById('fullName')?.value || 'gruhi golakiya',
            jobTitle: document.getElementById('jobTitle')?.value || 'backend developer',
            email: document.getElementById('email')?.value || 'griftgoltiklya14@gmail.com',
            phone: document.getElementById('phone')?.value || '7250501541',
            location: document.getElementById('location')?.value || 'suzat'
        },
        summary: document.getElementById('professionalSummary')?.value || 'Dynamic and motivated software developer...',
        skills: {
            technical: collectTechnicalSkills(),
            soft: collectSoftSkills()
        },
        experience: collectExperience(),
        education: collectEducation(),
        certifications: collectCertifications(),
        languages: collectLanguages(),
        hobbies: collectHobbies()
    };
}