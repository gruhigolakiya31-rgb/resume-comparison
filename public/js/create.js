document.addEventListener('DOMContentLoaded', function () {
    // Mode Toggle (Resume vs Portfolio)
    const modeBtns = document.querySelectorAll('.mode-toggle .toggle-btn');
    const resumeSections = document.querySelectorAll('.section-resume');
    const portfolioSections = document.querySelectorAll('.section-portfolio');
    let currentMode = 'resume';

    const templateData = {
        resume: [
            { id: 1, name: 'Classic Professional', bg: 'linear-gradient(135deg, #1565c0, #1e88e5)', icon: 'fa-briefcase' },
            { id: 2, name: 'Orange Impact', bg: 'linear-gradient(135deg, #e65100, #ff8a00)', icon: 'fa-fire' },
            { id: 3, name: 'Creative Minimal', bg: 'linear-gradient(135deg, #5d4037, #8d6e63)', icon: 'fa-palette' },
            { id: 4, name: 'Executive Green', bg: 'linear-gradient(135deg, #2e7d32, #43a047)', icon: 'fa-user-tie' },
            { id: 5, name: 'Brown Abstract', bg: 'linear-gradient(135deg, #8d6e63, #a1887f)', icon: 'fa-circle-notch' },
            { id: 6, name: 'Green Professional', bg: 'linear-gradient(135deg, #33691e, #558b2f)', icon: 'fa-leaf' },
            { id: 7, name: 'Purple Creative', bg: 'linear-gradient(135deg, #5e35b1, #7c4dff)', icon: 'fa-star' },
            { id: 8, name: 'Pink Minimal', bg: 'linear-gradient(135deg, #d81b60, #f06292)', icon: 'fa-heart' },
            { id: 9, name: 'Ribbon Resume', bg: 'linear-gradient(135deg, #d81b60, #880e4f)', icon: 'fa-ribbon' },
            { id: 10, name: 'Block Modern', bg: 'linear-gradient(135deg, #5d4037, #3e2723)', icon: 'fa-th-large' },
            { id: 11, name: 'Dark Tab', bg: 'linear-gradient(135deg, #424242, #616161)', icon: 'fa-columns' },
            { id: 12, name: 'Clean Minimal', bg: '#ffffff', color: '#111111', border: 'border-bottom: 1.5px solid #ccc', icon: 'fa-file-alt' }
        ],
        portfolio: [
            { id: 1, name: 'Classic Portfolio', bg: 'linear-gradient(135deg, #0a2540, #1a3a5c)', icon: 'fa-globe' },
            { id: 2, name: 'Modern Portfolio', bg: 'linear-gradient(135deg, #d4af37, #c9a227)', icon: 'fa-laptop-code' },
            { id: 3, name: 'Creative Portfolio', bg: 'linear-gradient(135deg, #5e35b1, #7c4dff)', icon: 'fa-paint-brush' }
        ]
    };

    modeBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            if (this.dataset.mode === currentMode) return; // Ignore if already selected

            modeBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            let previousMode = currentMode;
            currentMode = this.dataset.mode;

            const modeToggleContainer = this.closest('.mode-toggle');

            if (currentMode === 'portfolio') {
                document.body.classList.add('portfolio-mode');
                if (modeToggleContainer) modeToggleContainer.classList.add('portfolio-active');
            } else {
                document.body.classList.remove('portfolio-mode');
                if (modeToggleContainer) modeToggleContainer.classList.remove('portfolio-active');
            }

            // Clear inline styles so CSS classes take over
            resumeSections.forEach(el => el.style.display = '');
            portfolioSections.forEach(el => el.style.display = '');

            // OPEN TEMPLATE SELECTION MODAL ON MODE SWITCH
            if (previousMode !== currentMode) {
                openTemplateModal(currentMode);
            }
        });
    });

    // --- Template Selection Modal Logic ---
    const tplModal = document.getElementById('templateModal');
    const tplCloseBtn = document.getElementById('closeTemplateModal');

    function openTemplateModal(type) {
        if (!tplModal) return;
        const grid = document.getElementById('modalTemplatesGrid');
        const title = document.getElementById('templateModalTitle');
        if (!grid || !title) return;

        title.innerHTML = `Select a ${type === 'portfolio' ? 'Portfolio' : 'Resume'} Template`;
        grid.innerHTML = '';

        const templates = templateData[type] || [];
        templates.forEach(tpl => {
            const div = document.createElement('div');
            // Re-use standard template card styling with inline fallbacks
            div.style.cssText = 'background: var(--bg-card, #fff); border-radius: 16px; overflow: hidden; border: 1px solid var(--border-subtle, #eaeaea); display: flex; flex-direction: column; transition: transform 0.2s, box-shadow 0.2s; box-shadow: 0 4px 15px rgba(0,0,0,0.05); cursor: pointer;';
            div.onmouseenter = function () { this.style.transform = 'translateY(-4px)'; this.style.boxShadow = '0 12px 25px rgba(0,0,0,0.1)'; };
            div.onmouseleave = function () { this.style.transform = 'translateY(0)'; this.style.boxShadow = '0 4px 15px rgba(0,0,0,0.05)'; };

            let previewCSS = `background: ${tpl.bg}; color: ${tpl.color || '#fff'}; height: 160px; display: flex; align-items: center; justify-content: center; flex-direction: column; position: relative;`;
            if (tpl.border) previewCSS += ` ${tpl.border};`;

            div.innerHTML = `
                <div style="${previewCSS}">
                    <span style="font-weight: 700; font-size: 1.15rem; letter-spacing: 0.5px; z-index: 2;">${tpl.name}</span>
                    <i class="fas ${tpl.icon}" style="font-size: 3rem; opacity: 0.2; position: absolute; right: 15px; bottom: 15px;"></i>
                </div>
                <div style="padding: 20px; text-align: center;">
                    <button type="button" class="btn-primary" style="width: 100%; font-size: 0.95rem; padding: 10px; border-radius: 8px;">
                        <i class="fas fa-check"></i> Select Template
                    </button>
                </div>
            `;

            // Select action
            div.onclick = function () {
                const selection = JSON.parse(localStorage.getItem('selectedTemplate') || '{"color": "blue"}');
                selection.template = tpl.id;
                selection.type = type;
                localStorage.setItem('selectedTemplate', JSON.stringify(selection));

                // Show floating notification
                const notif = document.createElement('div');
                notif.textContent = `Selected ${tpl.name}!`;
                notif.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #28a745; color: white; padding: 15px 25px; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.2); z-index: 10001; animation: slideIn 0.3s ease;';
                document.body.appendChild(notif);
                setTimeout(() => notif.remove(), 2500);

                closeModal(tplModal);
            };

            grid.appendChild(div);
        });

        // Use standard modal opening if modal.js exists, otherwise manual
        if (typeof openModal === 'function') {
            openModal(tplModal);
        } else {
            tplModal.classList.add('show');
            tplModal.style.display = ''; // let css handle display
        }
    }

    if (tplCloseBtn) {
        tplCloseBtn.addEventListener('click', () => {
            if (typeof closeModal === 'function') {
                closeModal(tplModal);
            } else {
                tplModal.classList.remove('show');
            }
        });
    }

    // Initialize with Resume mode (default is CSS, just ensure classes are explicitly off)
    document.body.classList.remove('portfolio-mode');
    resumeSections.forEach(el => el.style.display = '');
    portfolioSections.forEach(el => el.style.display = '');

    // Retrieve Selected Template
    const savedTemplate = JSON.parse(localStorage.getItem('selectedTemplate') || '{"template": 1, "color": "blue"}');
    const templateId = parseInt(savedTemplate.template);


    const themeColor = savedTemplate.color;

    // Apply visual hint about selected template (optional)
    console.log('Using Template:', templateId, 'Color:', themeColor);

    // Form Elements
    const form = document.getElementById('resumeForm');
    const previewBtn = document.getElementById('previewBtn');
    const downloadResumeBtn = document.getElementById('downloadResume');
    const downloadPortfolioBtn = document.getElementById('downloadPortfolio');



    // Helper: Collect Form Data
    // --- State Management ---
    window.resumeData = {
        experience: [],
        projects: [],
        education: [],
        certifications: [],
        languages: []
    };

    // --- Modal Logic ---

    // Experience Modal
    const expModal = document.getElementById('experienceModal');
    const saveExpBtn = document.getElementById('saveExperience');
    const cancelExpBtn = document.getElementById('cancelExperience');

    // Open Modal (we need to attach this to a button in HTML if not already there, 
    // or user might be using static fields. Assuming there's an "Add Experience" button somewhere or we rely on the static one + modal for extras)
    // For now, let's just handle the Save/Cancel which are in the modal.

    if (saveExpBtn) {
        saveExpBtn.addEventListener('click', function () {
            const newExp = {
                title: document.getElementById('expTitle').value,
                company: document.getElementById('expCompany').value,
                startDate: document.getElementById('expStartDate').value,
                endDate: document.getElementById('expEndDate').value,
                isCurrent: document.getElementById('expCurrent').checked,
                description: document.getElementById('expDescription').value
            };

            if (newExp.title && newExp.company) {
                window.resumeData.experience.push(newExp);
                updateExperienceList();
                closeModal(expModal);
                clearModalInputs(expModal);
                showNotification('Experience added!', 'success');
            } else {
                showNotification('Please fill in Title and Company', 'error');
            }
        });
    }

    if (cancelExpBtn) {
        cancelExpBtn.addEventListener('click', () => closeModal(expModal));
    }

    // Project Modal
    const projModal = document.getElementById('projectModal');
    const saveProjBtn = document.getElementById('saveProject');
    const cancelProjBtn = document.getElementById('cancelProject');

    if (saveProjBtn) {
        saveProjBtn.addEventListener('click', function () {
            const newProj = {
                title: document.getElementById('projTitle').value,
                description: document.getElementById('projDescription').value,
                technologies: document.getElementById('projTech').value,
                link: document.getElementById('projLink').value,
                images: [...(window.uploadedImages && window.uploadedImages['projImage'] ? window.uploadedImages['projImage'] : [])]
            };

            if (newProj.title) {
                window.resumeData.projects.push(newProj);
                updateProjectsList();
                closeModal(projModal);
                clearModalInputs(projModal);
                showNotification('Project added!', 'success');
            } else {
                showNotification('Please fill in Project Title', 'error');
            }
        });
    }

    if (cancelProjBtn) {
        cancelProjBtn.addEventListener('click', () => closeModal(projModal));
    }

    function closeModal(modal) {
        modal.classList.remove('active'); // Assuming 'active' class shows it, or use style.display
        modal.style.display = 'none';
    }

    function clearModalInputs(modal) {
        modal.querySelectorAll('input, textarea').forEach(input => input.value = '');
        modal.querySelectorAll('input[type="checkbox"]').forEach(box => box.checked = false);
        // Clear photo previews
        modal.querySelectorAll('.photo-preview').forEach(preview => {
            preview.style.display = 'none';
            preview.querySelectorAll('img').forEach(img => img.remove());
        });
        modal.querySelectorAll('.photo-placeholder').forEach(p => p.style.display = 'flex');
        if (window.uploadedImages) {
            window.uploadedImages['projImage'] = [];
        }
    }

    // UI Updates (Simple list to show added items - placeholder for now if no container exists)
    function updateExperienceList() {
        // Find a container to show added items or just rely on the modal adding them to state
        console.log('Current Experience List:', window.resumeData.experience);
    }

    function updateProjectsList() {
        console.log('Current Projects List:', window.resumeData.projects);
    }


    function getFormData() {
        const data = {
            personal: {
                fullName: document.getElementById('fullName').value || 'Your Name',
                jobTitle: document.getElementById('jobTitle').value || 'Job Title',
                email: document.getElementById('email').value || 'email@example.com',
                phone: document.getElementById('phone').value || '(123) 456-7890',
                location: document.getElementById('location').value || 'City, Country',
                website: document.getElementById('website').value || ''
            },
            summary: document.getElementById('summary').value || 'This is a sample professional summary.',
            skills: {
                technical: [],
                soft: []
            },
            experience: [], // Will merge static + dynamic
            education: [],
            projects: [],   // Will merge static + dynamic
            certifications: [],
            languages: [],
            hobbies: []
        };

        // Collect Skills
        for (let i = 1; i <= 5; i++) {
            const tech = document.getElementById(`techSkill${i}`).value;
            if (tech) data.skills.technical.push(tech);

            const soft = document.getElementById(`softSkill${i}`).value;
            if (soft) data.skills.soft.push(soft);
        }

        // Collect Experience (Static Field)
        const expTitle = document.getElementById('expTitle1').value;
        if (expTitle) {
            data.experience.push({
                title: expTitle,
                company: document.getElementById('expCompany1').value,
                startDate: document.getElementById('expStartDate1').value,
                endDate: document.getElementById('expEndDate1').value,
                isCurrent: document.getElementById('expCurrent1').checked,
                description: document.getElementById('expDescription1').value
            });
        }
        // Merge Dynamic Experience
        data.experience = [...data.experience, ...window.resumeData.experience];


        // Collect Projects (Static Field)
        const projTitle = document.getElementById('projTitle1').value;
        if (projTitle) {
            data.projects.push({
                title: projTitle,
                technologies: document.getElementById('projTech1').value,
                link: document.getElementById('projLink1').value,
                description: document.getElementById('projDescription1').value,
                images: window.uploadedImages && window.uploadedImages['projImage1'] ? window.uploadedImages['projImage1'] : []
            });
        }
        // Merge Dynamic Projects
        data.projects = [...data.projects, ...window.resumeData.projects];


        // Collect Education
        const eduDegree = document.getElementById('eduDegree1').value;
        if (eduDegree) {
            data.education.push({
                degree: eduDegree,
                institution: document.getElementById('eduInstitution1').value,
                year: document.getElementById('eduYear1').value
            });
        }

        // Collect Certifications (Static)
        const certName = document.getElementById('certName1').value;
        if (certName) {
            data.certifications.push({
                name: certName,
                issuer: document.getElementById('certIssuer1').value,
                date: document.getElementById('certDate1').value,
                images: window.uploadedImages && window.uploadedImages['certImage1'] ? window.uploadedImages['certImage1'] : []
            });
        }

        // Collect Languages
        const langName = document.getElementById('langName1').value;
        if (langName) {
            data.languages.push({
                language: langName,
                proficiency: document.getElementById('langProficiency1').value
            });
        }

        // Collect Hobbies
        for (let i = 1; i <= 3; i++) {
            const hobby = document.getElementById(`hobby${i}`).value;
            if (hobby) data.hobbies.push(hobby);
        }

        return data;
    }

    // AI Helper Buttons - Real Implementation
    document.querySelectorAll('.ai-btn').forEach(btn => {
        btn.addEventListener('click', async function () {
            const fieldId = this.dataset.field;
            const action = this.dataset.action;
            const field = document.getElementById(fieldId);
            const originalText = this.innerHTML;

            // Set loading state
            this.disabled = true;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';

            try {
                let endpoint = '';
                let payload = {};

                if (action === 'generate-summary') {
                    endpoint = '/api/ai/generate-summary';
                    const jobTitle = document.getElementById('jobTitle').value;

                    // Gather some experience for context if available
                    const experience = getFormData().experience;

                    payload = { jobTitle, experience };

                } else if (action === 'generate-description') {
                    endpoint = '/api/ai/generate-description';
                    let title = '';
                    let context = '';

                    if (fieldId === 'expDescription1') {
                        title = document.getElementById('expTitle1') && document.getElementById('expTitle1').value;
                        context = document.getElementById('expCompany1') && document.getElementById('expCompany1').value;
                    } else if (fieldId === 'projDescription1') {
                        title = document.getElementById('projTitle1') && document.getElementById('projTitle1').value;
                        context = document.getElementById('projTech1') && document.getElementById('projTech1').value;
                    } else if (fieldId === 'expDescription') {
                        title = document.getElementById('expTitle') && document.getElementById('expTitle').value;
                        context = document.getElementById('expCompany') && document.getElementById('expCompany').value;
                    } else if (fieldId === 'projDescription') {
                        title = document.getElementById('projTitle') && document.getElementById('projTitle').value;
                        context = document.getElementById('projTech') && document.getElementById('projTech').value;
                    } else {
                        title = document.getElementById('jobTitle') && document.getElementById('jobTitle').value;
                    }

                    payload = { title: title || 'Professional role', context: context || '' };
                } else if (action === 'spell-check') {
                    endpoint = '/api/ai/spell-check';
                    payload = { text: field.value || '' };
                }

                if (endpoint) {
                    if (action === 'spell-check') {
                        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking...';
                    }
                    const response = await fetch(endpoint, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });

                    const result = await response.json();

                    if (result.success) {
                        if (action === 'generate-summary') {
                            field.value = result.summary;
                            showNotification('Summary generated successfully!', 'success');
                        } else if (action === 'generate-description') {
                            field.value = result.description;
                            showNotification('Description generated successfully!', 'success');
                        } else if (action === 'spell-check' && result.corrections) {
                            let correctedText = field.value;
                            const errors = result.corrections.errors || [];
                            errors.forEach(function (err) {
                                if (err.type === 'spelling' && err.word && err.correction && err.correction.indexOf(' ') === -1) {
                                    const regex = new RegExp('\\b' + err.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
                                    correctedText = correctedText.replace(regex, err.correction);
                                }
                            });
                            field.value = correctedText;
                            showNotification(errors.length ? 'Spelling corrections applied.' : 'No spelling errors found.', 'success');
                        }
                    } else {
                        showNotification(result.error || 'Action failed', 'error');
                    }
                }

            } catch (error) {
                console.error('AI Generation Error:', error);
                showNotification('Failed to generate content. Server error.', 'error');
            } finally {
                // Restore button state
                this.disabled = false;
                this.innerHTML = originalText;
            }
        });
    });

    // Image Upload Handling (Profile, Projects, Certificates)
    window.uploadedImages = {
        profilePhoto: [],
        projImage1: [],
        certImage1: [],
        projImage: [] // from modal
    };

    const uploadAreas = document.querySelectorAll('.photo-upload-area');
    uploadAreas.forEach(area => {
        const input = area.querySelector('input[type="file"]');
        if(!input) return;
        const inputId = input.id;
        const preview = area.querySelector('.photo-preview');
        const placeholder = area.querySelector('.photo-placeholder');

        // Function to explicitly remove all photos from this input
        const clearPhotos = (e) => {
            if (e) e.stopPropagation();
            input.value = '';
            window.uploadedImages[inputId] = [];
            if(inputId === 'profilePhoto') {
                window.profilePhotoBase64 = '';
                localStorage.removeItem('profilePhotoBase64');
            }
            preview.style.display = 'none';
            placeholder.style.display = 'flex';
            preview.querySelectorAll('img').forEach(img => img.remove());
        };

        // Click on area triggers input, BUT we need to ignore clicks on ANY .remove-photo button
        area.addEventListener('click', function (e) {
            const isRemoveClick = e.target.closest('.remove-photo');
            if (isRemoveClick) {
                e.stopPropagation();
                clearPhotos(e);
            } else {
                input.click();
            }
        });

        // Handle file selection
        input.addEventListener('change', function () {
            const files = Array.from(this.files);
            if (files.length > 0) {
                window.uploadedImages[inputId] = []; // Clear previous on new selection
                
                // Instead of clearing innerHTML, just remove existing img elements
                preview.querySelectorAll('img').forEach(img => img.remove());
                
                // Ensure there is a remove button
                let removeBtn = preview.querySelector('.remove-photo');
                if (!removeBtn) {
                    removeBtn = document.createElement('button');
                    removeBtn.type = 'button';
                    removeBtn.className = 'remove-photo';
                    removeBtn.innerHTML = '<i class="fas fa-times"></i>';
                    preview.appendChild(removeBtn);
                }

                let loadedCount = 0;
                files.forEach(file => {
                    const reader = new FileReader();
                    reader.onload = function (e) {
                        const base64 = e.target.result;
                        window.uploadedImages[inputId].push(base64);
                        
                        if(inputId === 'profilePhoto') {
                            window.profilePhotoBase64 = base64; 
                            localStorage.setItem('profilePhotoBase64', base64);
                        }

                        const img = document.createElement('img');
                        img.src = base64;
                        img.alt = 'Preview';
                        img.style.width = files.length > 1 ? '50px' : '100%';
                        img.style.height = files.length > 1 ? '50px' : '100%';
                        img.style.objectFit = 'cover';
                        img.style.margin = '2px';
                        img.style.borderRadius = '4px';
                        preview.insertBefore(img, removeBtn);

                        loadedCount++;
                        if (loadedCount === files.length) {
                            preview.style.display = 'flex';
                            preview.style.flexWrap = 'wrap';
                            preview.style.gap = '5px';
                            placeholder.style.display = 'none';
                        }
                    }
                    reader.readAsDataURL(file);
                });
            }
        });
    });

    // Initialize Profile Photo from LocalStorage
    const savedPhoto = localStorage.getItem('profilePhotoBase64');
    const profileInput = document.getElementById('profilePhoto');
    if (savedPhoto && profileInput) {
        const profileArea = profileInput.closest('.photo-upload-area');
        if (profileArea) {
            window.profilePhotoBase64 = savedPhoto;
            window.uploadedImages['profilePhoto'] = [savedPhoto];
            const preview = profileArea.querySelector('.photo-preview');
            const placeholder = profileArea.querySelector('.photo-placeholder');
            
            let img = preview.querySelector('img');
            if(!img) {
                img = document.createElement('img');
                img.alt = 'Profile Preview';
                img.style.width = '100%';
                img.style.height = '100%';
                img.style.objectFit = 'cover';
                img.style.margin = '2px';
                img.style.borderRadius = '4px';
                
                const removeBtn = preview.querySelector('.remove-photo');
                if (removeBtn) {
                    preview.insertBefore(img, removeBtn);
                } else {
                    preview.appendChild(img);
                }
            }
            img.src = savedPhoto;
            
            preview.style.display = 'flex';
            placeholder.style.display = 'none';
        }
    }


    /* --- Helper Functions --- */

    function dataURLtoBlob(dataurl) {
        var arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1],
            bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }
        return new Blob([u8arr], { type: mime });
    }

    function showNotification(msg, type) {
        const div = document.createElement('div');
        div.className = `notification ${type}`;
        div.textContent = msg;
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 3000);
    }

    function showLivePreview(data, templateId, color) {
        // Retrieve template from localStorage if not passed
        if (!templateId) {
            const storedTemplate = JSON.parse(localStorage.getItem('selectedTemplate') || '{"template": 1}');
            templateId = parseInt(storedTemplate.template) || 1;
        }

        const modal = document.createElement('div');
        modal.className = 'template-preview-modal';

        let previewHTML = '';
        // Use global profilePhotoBase64 if available
        const photoUrl = window.profilePhotoBase64 || '';
        const photoStyle = photoUrl ? `background-image: url('${photoUrl}'); background-size: cover; background-position: center;` : `background: #ccc;`;

        // Pass 'color' to templates if needed for dynamic styling

        // --- Template Generation Logic ---
        // (Simplified for brevity, ensuring all templates are present)

        if (templateId === 1) { // Blue Sidebar
            previewHTML = `
                <div class="preview-resume layout-sidebar-left">
                    <div class="sidebar" style="background: #003366; color: white; padding: 30px; width: 35%;">
                        <div class="preview-avatar" style="margin: 0 auto 20px; ${photoStyle}"></div>
                        <h3 style="color: white; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 10px;">CONTACT</h3>
                        <p>${data.personal.email}</p>
                        <p>${data.personal.phone}</p>
                        <p>${data.personal.location}</p>
                        
                        <h3 style="color: white; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 10px; margin-top: 30px;">SKILLS</h3>
                        ${data.skills.technical.map(s => `<span>${s}</span>`).join('<br>')}
                    </div>
                    <div class="main-content" style="padding: 40px; width: 65%;">
                        <h1 style="color: #003366;">${data.personal.fullName}</h1>
                        <p style="color: #666; font-size: 1.2rem;">${data.personal.jobTitle}</p>
                        <hr>
                        <h3>PROFILE</h3>
                        <p>${data.summary}</p>
                        <h3>EXPERIENCE</h3>
                        ${data.experience.map(e => `<div><h4>${e.title}</h4><p>${e.company} | ${e.startDate}</p><p>${e.description}</p></div>`).join('')}
                    </div>
                </div>`;
        } else if (templateId === 2) { // Orange Header
            previewHTML = `
                <div class="preview-resume layout-header-top" style="background: white;">
                    <div style="background: #e65100; padding: 40px; color: white;">
                        <h1>${data.personal.fullName}</h1>
                        <p>${data.personal.jobTitle}</p>
                    </div>
                    <div style="padding: 40px;">
                        <h3>Summary</h3><p>${data.summary}</p>
                        <div style="display: flex; margin-top: 30px;">
                            <div style="width: 40%;"><h3>Skills</h3>${data.skills.technical.map(s => `<p>• ${s}</p>`).join('')}</div>
                            <div style="width: 60%;"><h3>Experience</h3>${data.experience.map(e => `<div style="margin-bottom: 20px;"><h4>${e.title}</h4><p style="color: #666;">${e.company}</p><p>${e.description}</p></div>`).join('')}</div>
                        </div>
                    </div>
                </div>`;
        } else if (templateId === 3) { // Creative
            previewHTML = `
                <div class="preview-resume layout-creative" style="background: #fdfbf7; padding: 40px; text-align: center;">
                    <h1 style="color: #5d4037; font-size: 3rem;">${data.personal.fullName}</h1>
                    <p style="letter-spacing: 2px;">${data.personal.jobTitle.toUpperCase()}</p>
                    <div style="text-align: left; margin-top: 50px; display: flex; justify-content: center; gap: 50px;">
                         <div><h3>CONTACT</h3><p>${data.personal.email}</p></div>
                         <div><h3>ABOUT</h3><p style="max-width: 300px;">${data.summary}</p></div>
                    </div>
                </div>`;
        } else if (templateId === 4) { // Executive Style
            previewHTML = `
                <div class="preview-resume layout-executive" style="display: flex; height: 100%; background: white;">
                    <div style="width: 65%; padding: 40px;">
                        <h1 style="color: #2e7d32; font-size: 2.5rem; margin: 0;">${data.personal.fullName.toUpperCase()}</h1>
                        <p style="color: #666; font-size: 1.2rem; letter-spacing: 1px; margin-top: 10px;">${data.personal.jobTitle.toUpperCase()}</p>
                        <div style="margin-top: 40px;">
                            <h3 style="color: #333; border-bottom: 2px solid #eee; padding-bottom: 10px;">PROFILE</h3>
                            <p style="color: #555; line-height: 1.6;">${data.summary}</p>
                        </div>
                        <div style="margin-top: 30px;">
                            <h3 style="color: #333; border-bottom: 2px solid #eee; padding-bottom: 10px;">EXPERIENCE</h3>
                            ${data.experience.map(e => `<div style="margin-bottom: 20px;"><h4>${e.title}</h4><p style="color: #2e7d32; font-weight: bold;">${e.company}</p><p>${e.description}</p></div>`).join('')}
                        </div>
                    </div>
                    <div style="width: 35%; background: #2e7d32; color: white; padding: 30px;">
                        <div class="preview-avatar" style="width: 120px; height: 120px; border-radius: 50%; border: 3px solid white; margin: 0 auto 30px; ${photoStyle}"></div>
                        <h3 style="border-bottom: 1px solid rgba(255,255,255,0.3); padding-bottom: 10px;">CONTACT</h3>
                        <p>${data.personal.email}</p><p>${data.personal.phone}</p><p>${data.personal.location}</p>
                        <h3 style="border-bottom: 1px solid rgba(255,255,255,0.3); padding-bottom: 10px; margin-top: 30px;">SKILLS</h3>
                        ${data.skills.technical.map(s => `<p>• ${s}</p>`).join('')}
                    </div>
                </div>`;
        } else if (templateId === 5) { // Brown Abstract
            previewHTML = `
                <div class="preview-resume layout-creative-brown" style="background: white; position: relative; overflow: hidden; color: #333; padding: 0;">
                    <div style="position: absolute; top: -150px; left: -150px; width: 400px; height: 400px; background: #8d6e63; border-radius: 50%;"></div>
                    <div style="position: absolute; bottom: -100px; right: -100px; width: 300px; height: 300px; background: #8d6e63; border-radius: 50%;"></div>
                    <div style="position: relative; z-index: 10; padding: 40px;">
                        <div style="display: flex; gap: 40px; margin-bottom: 40px;">
                            <div style="width: 35%; display: flex; justify-content: center; align-items: center;">
                                <div class="preview-avatar" style="width: 180px; height: 180px; border-radius: 50%; border: 5px solid white; box-shadow: 0 5px 15px rgba(0,0,0,0.2); ${photoStyle}"></div>
                            </div>
                            <div style="width: 65%; padding-top: 40px;">
                                <h1 style="font-size: 3.5rem; text-transform: uppercase; margin: 0;">${data.personal.fullName}</h1>
                                <p style="font-size: 1.2rem; font-weight: bold; margin-top: 10px; text-transform: uppercase;">${data.personal.jobTitle}</p>
                            </div>
                        </div>
                        <div style="display: flex; gap: 40px;">
                             <div style="width: 35%;">
                                 <div style="background: #a1887f; color: white; padding: 10px; text-align: center; font-weight: bold; margin-bottom: 20px;">CONTACT</div>
                                 <p>${data.personal.phone}</p><p>${data.personal.email}</p>
                                 <div style="background: #a1887f; color: white; padding: 10px; text-align: center; font-weight: bold; margin-bottom: 20px; margin-top: 20px;">EXPERTISE</div>
                                 ${data.skills.technical.map(s => `<div>• ${s}</div>`).join('')}
                             </div>
                             <div style="width: 65%;">
                                 <div style="background: #a1887f; color: white; padding: 10px; text-align: center; font-weight: bold; margin-bottom: 20px;">WORK EXPERIENCE</div>
                                 ${data.experience.map(e => `<div style="margin-bottom: 20px;"><h4>${e.company}</h4><p>${e.title}</p><p>${e.description}</p></div>`).join('')}
                             </div>
                        </div>
                    </div>
                </div>`;
        } else if (templateId === 6) { // Green Pro
            previewHTML = `
                <div class="preview-resume layout-green-pro" style="display: flex; width: 100%; min-height: 1000px; background: white;">
                    <div style="width: 35%; background: #f1f8e9; border-right: 5px solid #33691e; padding: 30px 20px;">
                        <div class="preview-avatar" style="width: 120px; height: 120px; border-radius: 50%; background: #ccc; margin: 0 auto 30px; ${photoStyle}"></div>
                        <h3 style="color: #33691e; border-bottom: 1px solid #33691e; margin-bottom: 15px;">Skills</h3>
                        ${data.skills.technical.map(s => `<div>• ${s}</div>`).join('')}
                    </div>
                    <div style="width: 65%;">
                        <div style="background: #33691e; color: white; padding: 40px 30px;">
                            <h1 style="margin: 0;">${data.personal.fullName}</h1><p>${data.personal.jobTitle}</p>
                        </div>
                        <div style="padding: 30px;">
                            <h3 style="color: #33691e;">Work History</h3>
                            ${data.experience.map(e => `<div><h4 style="color: #33691e;">${e.title}</h4><p>${e.company}</p><p>${e.description}</p></div>`).join('')}
                        </div>
                    </div>
                </div>`;
        } else if (templateId === 7) { // Purple Creative
            previewHTML = `
                <div class="preview-resume layout-purple-creative" style="background: white;">
                    <div style="background: #5e35b1; padding: 40px; color: white; display: flex; align-items: center; border-radius: 0 0 50px 0;">
                        <div class="preview-avatar" style="width: 100px; height: 100px; border-radius: 50%; border: 3px solid white; margin-right: 30px; ${photoStyle}"></div>
                        <div><h1 style="margin: 0;">${data.personal.fullName}</h1><p>${data.personal.jobTitle}</p></div>
                    </div>
                    <div style="display: flex; padding: 40px;">
                        <div style="width: 35%; padding-right: 30px;">
                            <h3 style="color: #5e35b1;">CONTACT</h3><p>${data.personal.email}</p>
                            <h3 style="color: #5e35b1; margin-top: 30px;">SKILLS</h3>${data.skills.technical.map(s => `<p>• ${s}</p>`).join('')}
                        </div>
                        <div style="width: 65%; padding-left: 30px;">
                             <h3 style="color: #5e35b1;">WORK EXPERIENCE</h3>
                             ${data.experience.map(e => `<div style="margin-bottom: 25px;"><h4 style="color: #5e35b1;">${e.title}</h4><p>${e.company}</p><p>${e.description}</p></div>`).join('')}
                        </div>
                    </div>
                </div>`;
        } else if (templateId === 8) { // Pink Minimal
            previewHTML = `
                <div class="preview-resume layout-pink-minimal" style="background: white; padding: 50px;">
                    <div style="display: flex; align-items: flex-start; border-left: 5px solid #d81b60; padding-left: 30px; margin-bottom: 50px;">
                        <div style="flex: 1;">
                            <h1 style="color: #d81b60; margin: 0; line-height: 1;">${data.personal.fullName}</h1>
                            <p style="font-size: 1.2rem; color: #666; margin-top: 10px;">${data.personal.jobTitle}</p>
                        </div>
                        <div class="preview-avatar" style="width: 90px; height: 90px; border-radius: 50%; border: 3px solid #d81b60; flex-shrink: 0; margin-left: 20px; ${photoStyle}"></div>
                    </div>
                    <div style="display: flex; gap: 50px;">
                        <div style="width: 65%;">
                            <h3 style="color: #d81b60;">WORK EXPERIENCE</h3>
                            ${data.experience.map(e => `<div style="margin-bottom: 30px;"><h4>${e.title}</h4><p style="color: #880e4f;">${e.startDate} - ${e.endDate || 'Present'}</p><p>${e.company}</p><p>${e.description}</p></div>`).join('')}
                        </div>
                        <div style="width: 35%;">
                            <h3 style="color: #d81b60;">CONTACT</h3><p>${data.personal.email}</p>
                            <h3 style="color: #d81b60; margin-top: 40px;">SKILLS</h3>${data.skills.technical.map(s => `<p>• ${s}</p>`).join('')}
                        </div>
                    </div>
                </div>`;
        } else if (templateId === 9) { // Ribbon Style
            previewHTML = `
                <div class="preview-resume layout-ribbon" style="display: flex; height: 100%; background: white;">
                    <div style="width: 35%; background: #d81b60; color: white; padding: 40px 20px; text-align: center;">
                        <div class="preview-avatar" style="width: 140px; height: 140px; border-radius: 50%; border: 4px solid white; margin: 0 auto 30px; ${photoStyle}"></div>
                        <h1 style="font-size: 1.8rem; margin-bottom: 5px;">${data.personal.fullName}</h1>
                        <p style="font-size: 1rem; opacity: 0.9; margin-bottom: 40px;">${data.personal.jobTitle}</p>
                        
                        <div style="text-align: left; margin-bottom: 30px;">
                            <h3 style="border-bottom: 1px solid rgba(255,255,255,0.3); padding-bottom: 5px; margin-bottom: 15px;"><i class="fas fa-phone"></i> Contact</h3>
                            <p style="font-size: 0.9rem; margin-bottom: 8px;">${data.personal.phone}</p>
                            <p style="font-size: 0.9rem; margin-bottom: 8px;">${data.personal.email}</p>
                            <p style="font-size: 0.9rem;">${data.personal.location}</p>
                        </div>

                         <div style="text-align: left;">
                            <h3 style="border-bottom: 1px solid rgba(255,255,255,0.3); padding-bottom: 5px; margin-bottom: 15px;"><i class="fas fa-language"></i> Languages</h3>
                             ${data.languages.map(l => `<p style="font-size: 0.9rem; margin-bottom: 5px;">${l.language} - ${l.proficiency}</p>`).join('')}
                        </div>
                    </div>
                    <div style="width: 65%; padding: 40px 30px;">
                         <div style="margin-bottom: 30px;">
                            <h3 style="background: #f8bbd0; color: #880e4f; padding: 10px 15px; border-left: 5px solid #d81b60; margin-bottom: 15px;">Career Objective</h3>
                            <p style="line-height: 1.6; color: #444;">${data.summary}</p>
                         </div>
                         
                         <div style="margin-bottom: 30px;">
                            <h3 style="background: #f8bbd0; color: #880e4f; padding: 10px 15px; border-left: 5px solid #d81b60; margin-bottom: 15px;">Education</h3>
                            ${data.education.map(e => `<div style="margin-bottom: 15px; display: flex; justify-content: space-between;"><div><strong>${e.degree}</strong><br><span style="color: #666;">${e.institution}</span></div><div style="font-weight: bold; color: #d81b60;">${e.year}</div></div>`).join('')}
                         </div>

                         <div style="margin-bottom: 30px;">
                            <h3 style="background: #f8bbd0; color: #880e4f; padding: 10px 15px; border-left: 5px solid #d81b60; margin-bottom: 15px;">Technical Skills</h3>
                             <ul style="padding-left: 20px;">
                                ${data.skills.technical.map(s => `<li style="margin-bottom: 5px;">${s}</li>`).join('')}
                             </ul>
                         </div>
                         
                          <div>
                            <h3 style="background: #f8bbd0; color: #880e4f; padding: 10px 15px; border-left: 5px solid #d81b60; margin-bottom: 15px;">Work Experience</h3>
                            ${data.experience.map(e => `<div style="margin-bottom: 15px;"><strong>${e.title}</strong> at ${e.company}<br><span style="font-size: 0.9rem; color: #666;">${e.description}</span></div>`).join('')}
                         </div>
                    </div>
                </div>`;
        } else if (templateId === 10) { // Block Style
            previewHTML = `
                <div class="preview-resume layout-block" style="display: flex; height: 100%; background: white;">
                    <div style="width: 35%; background: #5d4037; color: white; padding-top: 180px; padding-left: 30px; padding-right: 20px; position: relative;">
                         <!-- Photo overlaps here technically, but for preview simple stacking -->
                         <div style="margin-bottom: 40px;">
                             <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                <i class="fas fa-envelope" style="margin-right: 15px;"></i> <span>${data.personal.email}</span>
                             </div>
                             <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                <i class="fas fa-phone" style="margin-right: 15px;"></i> <span>${data.personal.phone}</span>
                             </div>
                             <div style="display: flex; align-items: center;">
                                <i class="fas fa-map-marker-alt" style="margin-right: 15px;"></i> <span>${data.personal.location}</span>
                             </div>
                         </div>
                         
                         <div style="margin-bottom: 40px;">
                            <h3 style="border-bottom: 1px solid rgba(255,255,255,0.3); padding-bottom: 10px; margin-bottom: 20px;">EDUCATION</h3>
                            ${data.education.map(e => `<div style="margin-bottom: 15px;"><p style="font-weight: bold; margin-bottom: 5px;">${e.degree}</p><p style="margin-bottom: 5px;">${e.institution}</p><p style="font-size: 0.9rem; opacity: 0.8;">${e.year}</p></div>`).join('')}
                         </div>
                         
                         <div>
                            <h3 style="border-bottom: 1px solid rgba(255,255,255,0.3); padding-bottom: 10px; margin-bottom: 20px;">SKILLS</h3>
                            ${data.skills.technical.map(s => `<p style="margin-bottom: 8px;">• ${s}</p>`).join('')}
                         </div>
                    </div>
                    <div style="width: 65%; position: relative;">
                        <!-- Top Header -->
                        <div style="background: #d7ccc8; height: 150px; padding: 40px 0 0 120px;">
                             <h1 style="color: #3e2723; font-size: 2.5rem; margin: 0;">${data.personal.fullName.toUpperCase()}</h1>
                             <p style="color: #5d4037; font-size: 1.2rem; letter-spacing: 2px; margin-top: 10px;">${data.personal.jobTitle.toUpperCase()}</p>
                        </div>
                        <!-- Overlapping Photo Circle -->
                        <div class="preview-avatar" style="position: absolute; top: 60px; left: -90px; width: 180px; height: 180px; border-radius: 50%; border: 10px solid white; z-index: 10; ${photoStyle}"></div>
                        
                        <div style="padding: 60px 40px 40px 40px;">
                             <div style="margin-bottom: 40px;">
                                <h3 style="border-bottom: 2px solid #a1887f; padding-bottom: 10px; margin-bottom: 20px; color: #3e2723;">ABOUT ME</h3>

                                <p style="line-height: 1.6; color: #444;">${data.summary}</p>
                             </div>
                             
                             <div>
                                <h3 style="border-bottom: 2px solid #a1887f; padding-bottom: 10px; margin-bottom: 20px; color: #3e2723;">WORK EXPERIENCE</h3>
                                ${data.experience.map(e => `<div style="margin-bottom: 25px;"><h4 style="margin-bottom: 5px; color: #5d4037;">${e.title}</h4><p style="font-weight: bold; font-size: 0.9rem; color: #8d6e63; margin-bottom: 10px;">${e.company}</p><p style="color: #444;">${e.description}</p></div>`).join('')}
                             </div>
                        </div>
                    </div>
                </div>`;
        } else if (templateId === 11) { // Left Tab Style
            previewHTML = `
                <div class="preview-resume layout-tab" style="display: flex; height: 100%; background: #e0e0e0;">
                    <div style="width: 30%; background: #424242; color: white; display: flex; flex-direction: column; align-items: center; padding-top: 40px;">
                         <div class="preview-avatar" style="width: 120px; height: 120px; border-radius: 50%; border: 4px solid #757575; margin-bottom: 30px; ${photoStyle}"></div>
                         
                         <!-- Tabs -->
                         <div style="width: 100%; padding-left: 20px;">
                            <div style="background: #616161; padding: 15px; margin-bottom: 5px; border-radius: 5px 0 0 5px; font-weight: bold;">Profile</div>
                         </div>
                         <div style="width: 100%; text-align: right; padding-right: 20px; margin-bottom: 30px; font-size: 0.9rem; padding-top: 10px;">
                            Click to edit
                         </div>

                         <div style="width: 100%; padding-left: 20px;">
                            <div style="background: #616161; padding: 15px; margin-bottom: 5px; border-radius: 5px 0 0 5px; font-weight: bold;">About Me</div>
                         </div>
                         
                         <div style="margin-top: auto; padding-bottom: 40px; text-align: center; width: 100%;">
                            <p style="margin-bottom: 10px;">${data.personal.phone}</p>
                            <p>${data.personal.email}</p>
                         </div>
                    </div>
                    
                    <div style="width: 70%; background: white; padding: 50px;">
                         <h1 style="font-size: 3rem; margin-bottom: 10px; color: #212121;">${data.personal.fullName}</h1>
                         <p style="font-size: 1.5rem; color: #757575; margin-bottom: 50px;">${data.personal.jobTitle}</p>
                         
                         <div style="margin-bottom: 30px;">
                            <h3 style="background: #424242; color: white; padding: 10px; display: inline-block; margin-bottom: 20px;">Education</h3>
                            ${data.education.map(e => `<div style="margin-bottom: 15px;"><p style="font-weight: bold;">${e.degree}</p><p>${e.institution} | ${e.year}</p></div>`).join('')}
                         </div>

                         <div style="margin-bottom: 30px;">
                            <h3 style="background: #424242; color: white; padding: 10px; display: inline-block; margin-bottom: 20px;">Work Experience</h3>
                             ${data.experience.map(e => `<div style="margin-bottom: 20px; padding-left: 15px; border-left: 3px solid #e0e0e0;"><h4 style="margin-bottom: 5px;">${e.title}</h4><p style="color: #666; margin-bottom: 10px;">${e.company}</p><p>${e.description}</p></div>`).join('')}
                         </div>
                         
                          <div style="margin-bottom: 30px;">
                            <h3 style="background: #424242; color: white; padding: 10px; display: inline-block; margin-bottom: 20px;">Skills</h3>
                             <div style="display: flex; flex-wrap: wrap; gap: 10px;">
                                ${data.skills.technical.map(s => `<span style="background: #eee; padding: 5px 10px; border-radius: 4px;">${s}</span>`).join('')}
                             </div>
                         </div>
                    </div>
                </div>`;
        } else { // Default
            previewHTML = `<div class="preview-resume layout-default" style="padding: 40px; background: white;"><h1>${data.personal.fullName}</h1><p>${data.personal.jobTitle}</p><hr><h3>Experience</h3>${data.experience.map(e => `<p>${e.title} at ${e.company}</p>`).join('')}</div>`;
        }

        modal.innerHTML = `
            <div class="modal-overlay" onclick="this.closest('.template-preview-modal').remove()"></div>
            <div class="modal-content-template" style="position: relative; background: #f5f5f5; width: 90%; max-width: 900px; max-height: 90vh; overflow-y: auto; margin: 5vh auto; padding: 20px;">
                <button onclick="this.closest('.template-preview-modal').remove()" style="position: absolute; right: 20px; top: 10px; font-size: 24px;">&times;</button>
                ${previewHTML}
            </div>`;
        document.body.appendChild(modal);
    } // End showLivePreview


    // Ensure Preview Button Works
    // const previewBtn = document.getElementById('previewBtn'); // Already defined
    if (previewBtn) {
        previewBtn.addEventListener('click', function () {
            const data = getFormData();
            // Get selected template
            const storedData = JSON.parse(localStorage.getItem('selectedTemplate') || '{"template": 1}');
            const tId = parseInt(storedData.template);
            showLivePreview(data, tId);
        });
    }

    // Ensure Download Button Works
    // const downloadResumeBtn = document.getElementById('downloadResume'); // Already defined
    if (downloadResumeBtn) {
        downloadResumeBtn.addEventListener('click', async function (e) {
            e.preventDefault();
            const data = getFormData();

            // Get selected template and color
            const storedData = JSON.parse(localStorage.getItem('selectedTemplate') || '{"template": 1, "color": "blue"}');
            data.template = storedData.template;
            data.color = storedData.color;

            // Prepare for download
            const formData = new FormData();
            formData.append('formData', JSON.stringify(data));

            // Append Profile Photo so it appears in PDF (file input or base64 from preview)
            const photoInput = document.getElementById('profilePhoto');
            const photoFile = photoInput && photoInput.files && photoInput.files[0];
            if (photoFile) {
                formData.append('profilePhoto', photoFile);
            } else if (window.profilePhotoBase64) {
                try {
                    const blob = dataURLtoBlob(window.profilePhotoBase64);
                    const ext = (window.profilePhotoBase64.indexOf('image/png') !== -1) ? 'png' : 'jpg';
                    formData.append('profilePhoto', blob, `profile_photo.${ext}`);
                } catch (err) {
                    console.warn('Profile photo blob conversion failed', err);
                }
            }

            // Show generating notification
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating PDF...';
            this.disabled = true;

            try {
                const response = await fetch('/api/generate-pdf', {
                    method: 'POST',
                    body: formData
                });

                if (response.ok) {
                    const result = await response.json();
                    if (result.success && result.downloadUrl) {
                        // Trigger download
                        const link = document.createElement('a');
                        link.href = result.downloadUrl;
                        link.download = result.filename;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        showNotification('PDF Downloaded successfully!', 'success');
                    } else {
                        showNotification('Server returned error', 'error');
                    }
                } else {
                    showNotification('Download failed', 'error');
                }
            } catch (err) {
                console.error(err);
                showNotification('An error occurred', 'error');
            } finally {
                this.disabled = false;
                this.innerHTML = originalText;
            }
        });
    }

    // Ensure Portfolio Download Button Works
    // const downloadPortfolioBtn = document.getElementById('downloadPortfolio'); // Already defined
    if (downloadPortfolioBtn) {
        downloadPortfolioBtn.addEventListener('click', async function (e) {
            e.preventDefault();
            const data = getFormData();

            // Get selected template and color
            const storedData = JSON.parse(localStorage.getItem('selectedTemplate') || '{"template": 1, "color": "blue"}');
            data.template = storedData.template;
            data.color = storedData.color;

            try {
                showNotification('Generating Portfolio Website...', 'info');

                // Show spinner
                const originalText = this.innerHTML;
                this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
                this.disabled = true;

                // Create FormData for upload
                const submitData = new FormData();
                submitData.append('formData', JSON.stringify(data));

                // Append files
                const photoInput = document.getElementById('profilePhoto');
                if (photoInput && photoInput.files[0]) {
                    submitData.append('profilePhoto', photoInput.files[0]);
                } else if (window.profilePhotoBase64) {
                    // Use cached image
                    const blob = dataURLtoBlob(window.profilePhotoBase64);
                    submitData.append('profilePhoto', blob, 'profile_photo.png');
                }

                const response = await fetch('/api/generate-html', {
                    method: 'POST',
                    body: submitData
                });

                const result = await response.json();

                if (result.success) {
                    showNotification('Portfolio website generated successfully!', 'success');
                    // Trigger download
                    const a = document.createElement('a');
                    a.href = result.downloadUrl;
                    a.download = result.filename;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                } else {
                    showNotification('Error generating portfolio: ' + result.error, 'error');
                }
            } catch (error) {
                console.error(error);
                showNotification('An error occurred.', 'error');
            } finally {
                this.disabled = false;
                this.innerHTML = originalText;
            }
        });
    }

}); // End DOMContentLoaded

