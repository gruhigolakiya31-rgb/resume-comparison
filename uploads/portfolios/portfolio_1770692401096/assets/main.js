// Main JavaScript for ResumePro Home Page
document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');

            if (targetId.startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(targetId);

                if (targetSection) {
                    const offsetTop = targetSection.offsetTop - 70; // Account for fixed navbar
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // Navbar background change on scroll
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (scrollTop > 100) {
            navbar.classList.add('navbar-scrolled');
        } else {
            navbar.classList.remove('navbar-scrolled');
        }
    });

    // Feature cards hover effect
    const featureCards = document.querySelectorAll('.feature-card');

    featureCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    // Hero section animations
    const heroContent = document.querySelector('.hero-content');
    const heroImage = document.querySelector('.hero-image');

    // Add entrance animations
    setTimeout(() => {
        heroContent.style.opacity = '1';
        heroContent.style.transform = 'translateY(0)';
    }, 300);

    setTimeout(() => {
        heroImage.style.opacity = '1';
        heroImage.style.transform = 'translateY(0)';
    }, 600);

    // Resume preview animation
    const resumePreview = document.querySelector('.resume-preview');

    function animateResumePreview() {
        setTimeout(() => {
            resumePreview.style.transform = 'rotate(-1deg) scale(1.02)';
        }, 1000);

        setTimeout(() => {
            resumePreview.style.transform = 'rotate(1deg) scale(0.98)';
        }, 2000);

        setTimeout(() => {
            resumePreview.style.transform = 'rotate(0deg) scale(1)';
        }, 3000);
    }

    // Repeat animation every 4 seconds
    animateResumePreview();
    setInterval(animateResumePreview, 4000);

    // Button glow effects
    const glowButtons = document.querySelectorAll('.glow-effect');

    glowButtons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.animation = 'glowPulse 2s infinite';
        });

        button.addEventListener('mouseleave', function() {
            this.style.animation = 'none';
        });
    });

    // Intersection Observer for fade-in animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements for fade-in
    const fadeElements = document.querySelectorAll('.features, .cta, .footer');
    fadeElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });

    // Statistics counter animation
    function animateCounter(element, target, duration = 2000) {
        let start = 0;
        const increment = target / (duration / 16);
        const timer = setInterval(() => {
            start += increment;
            if (start >= target) {
                element.textContent = target;
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(start);
            }
        }, 16);
    }

    // Trigger counter animations when features section is visible
    const featuresSection = document.querySelector('.features');
    const counterObserver = new IntersectionObserver(function(entries) {
        if (entries[0].isIntersecting) {
            // Simulate counters (you can replace with real data)
            setTimeout(() => animateCounter(document.querySelector('.counter-1'), 35), 500);
            setTimeout(() => animateCounter(document.querySelector('.counter-2'), 100000), 700);
            setTimeout(() => animateCounter(document.querySelector('.counter-3'), 50000), 900);
        }
    }, { threshold: 0.5 });

    if (featuresSection) {
        counterObserver.observe(featuresSection);
    }

    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes glowPulse {
            0%, 100% {
                box-shadow: 0 8px 25px rgba(0, 102, 204, 0.3);
            }
            50% {
                box-shadow: 0 8px 35px rgba(0, 102, 204, 0.5);
            }
        }

        .hero-content {
            opacity: 0;
            transform: translateY(-30px);
            transition: opacity 0.8s ease, transform 0.8s ease;
        }

        .hero-image {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.8s ease, transform 0.8s ease;
        }

        .resume-preview {
            transition: transform 0.5s ease;
        }
    `;
    document.head.appendChild(style);

    // Mobile menu toggle (if needed in future)
    // This can be expanded when mobile menu is implemented

    console.log('ResumePro loaded successfully!');
});