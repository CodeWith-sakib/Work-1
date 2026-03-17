// Spotlight Cursor Effect
const spotlight = document.getElementById('spotlight');
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    spotlight.style.left = mouseX + 'px';
    spotlight.style.top = mouseY + 'px';
});

document.addEventListener('mouseenter', () => {
    spotlight.style.opacity = '1';
});

document.addEventListener('mouseleave', () => {
    spotlight.style.opacity = '0';
});

function scrollToSection(sectionId) {
    document.querySelector(sectionId).scrollIntoView({ behavior: 'smooth' });
}

function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    mobileMenu.classList.toggle('hidden');
}

document.querySelectorAll('#mobileMenu a').forEach(link => {
    link.addEventListener('click', () => {
        document.getElementById('mobileMenu').classList.add('hidden');
    });
});

function filterPortfolio(category) {
    const cards = document.querySelectorAll('.fade-portfolio');
    const buttons = document.querySelectorAll('.filter-btn');

    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    cards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'block';
            card.style.animation = 'none';
            setTimeout(() => {
                card.style.animation = '';
            }, 10);
        } else {
            card.style.display = 'none';
        }
    });
}

function animateCounters() {
    const counters = document.querySelectorAll('.counter');

    counters.forEach(counter => {
        const target = parseInt(counter.dataset.target);
        let current = 0;
        const increment = target / 50;

        const updateCounter = () => {
            current += increment;
            if (current < target) {
                counter.textContent = Math.ceil(current) + (counter.dataset.target === '5' ? 'M+' : counter.dataset.target === '3' ? '+' : '+');
                setTimeout(updateCounter, 30);
            } else {
                counter.textContent = target + (counter.dataset.target === '5' ? 'M+' : counter.dataset.target === '3' ? '+' : '+');
            }
        };

        updateCounter();
    });
}

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';

            // Trigger counter animation when stats section is visible
            if (entry.target.classList.contains('counter')) {
                animateCounters();
            }
        }
    });
}, observerOptions);

document.querySelectorAll('.section-reveal, .counter').forEach(el => {
    observer.observe(el);
});

// CONTACT FORM SUBMISSION COMMENTED OUT
/* document.getElementById('contactForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const successMessage = document.getElementById('successMessage');

    // Get form data
    const formData = {
        name: this.elements['name'].value,
        email: this.elements['email'].value,
        projectType: this.elements['projectType'].value,
        message: this.elements['message'].value
    };

    submitBtn.classList.add('btn-loading');
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Sending...';

    try {
        // Send email via server API
        const response = await fetch('http://localhost:5000/api/send-email', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData),
            credentials: 'same-origin'
        });

        const data = await response.json();

        if (data.success) {
            this.reset();
            successMessage.style.display = 'block';
            successMessage.innerHTML = '<i class="fas fa-check-circle mr-2"></i> Thanks for reaching out! I\'ll get back to you soon.';

            submitBtn.classList.remove('btn-loading');
            submitBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i> Send Message';

            setTimeout(() => {
                successMessage.style.display = 'none';
            }, 5000);
        } else {
            throw new Error(data.message || 'Error sending email');
        }
    } catch (error) {
        console.error('Error:', error);
        successMessage.style.display = 'block';
        successMessage.classList.add('error-message');
        successMessage.innerHTML = '<i class="fas fa-exclamation-circle mr-2"></i> Error sending message. Please try again or contact directly.';
        successMessage.style.background = 'rgba(239, 68, 68, 0.1)';
        successMessage.style.borderColor = 'rgb(239, 68, 68)';
        successMessage.style.color = '#ef4444';

        submitBtn.classList.remove('btn-loading');
        submitBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i> Send Message';

        setTimeout(() => {
            successMessage.style.display = 'none';
        }, 5000);
    }
}); */

window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.hero-gradient');

    parallaxElements.forEach(el => {
        el.style.backgroundPosition = `0 ${scrolled * 0.5}px`;
    });
});

window.addEventListener('load', () => {
    const statsSection = document.querySelector('.stat-number');
    if (statsSection && statsSection.getBoundingClientRect().top < window.innerHeight) {
        animateCounters();
    }
});

// Video hover play/pause functionality
document.querySelectorAll('.portfolio-card-image video').forEach(video => {
    const card = video.closest('.portfolio-card-image');

    if (card) {
        card.addEventListener('mouseenter', () => {
            video.play().catch(err => console.log('Play error:', err));
        });

        card.addEventListener('mouseleave', () => {
            video.pause();
            video.currentTime = 0;
        });
    }
});

// Video Modal Functions
function openVideoModal(videoSrc) {
    const modal = document.getElementById('videoModal');
    const modalVideo = document.getElementById('modalVideo');

    modalVideo.src = videoSrc;
    modal.classList.remove('hidden');

    // Play video with sound
    modalVideo.play().catch(err => console.log('Play error:', err));

    // Prevent body scroll
    document.body.style.overflow = 'hidden';
}

function closeVideoModal() {
    const modal = document.getElementById('videoModal');
    const modalVideo = document.getElementById('modalVideo');

    modal.classList.add('hidden');
    modalVideo.pause();
    modalVideo.currentTime = 0;

    // Restore body scroll
    document.body.style.overflow = 'auto';
}

// Close modal when pressing Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeVideoModal();
    }
});
