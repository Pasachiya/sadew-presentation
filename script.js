// Presentation Controller
class PresentationController {
    constructor() {
        this.currentSlide = 0;
        this.totalSlides = document.querySelectorAll('.slide').length;
        this.slides = document.querySelectorAll('.slide');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.slideNumber = document.getElementById('slideNumber');
        this.progressFill = document.querySelector('.progress-fill');
        
        // Mobile detection
        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        this.isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        
        this.init();
    }
    
    init() {
        // Event listeners
        this.prevBtn.addEventListener('click', () => this.previousSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft' || e.key === 'Left') this.previousSlide();
            if (e.key === 'ArrowRight' || e.key === 'Right') this.nextSlide();
            if (e.key === 'Home') this.goToSlide(0);
            if (e.key === 'End') this.goToSlide(this.totalSlides - 1);
            if (e.key === ' ') {
                e.preventDefault();
                this.nextSlide();
            }
        });
        
        // Enhanced touch support for mobile
        this.setupTouchControls();
        
        // Mouse/touch drag support
        this.setupDragControls();
        
        // Initialize first slide
        this.updateSlide();
        this.updateProgress();
        
        // Add animation class to elements when they appear
        this.observeSlides();
        
        // Prevent zoom on double tap for iOS
        if (this.isMobile) {
            this.preventDoubleTabZoom();
        }
        
        // Handle orientation change
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.adjustForOrientation();
            }, 100);
        });
    }
    
    setupTouchControls() {
        let touchStartX = 0;
        let touchEndX = 0;
        let touchStartY = 0;
        let touchEndY = 0;
        let touchStartTime = 0;
        const minSwipeDistance = 50;
        const maxSwipeTime = 300;
        
        const presentation = document.querySelector('.presentation-container');
        
        presentation.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
            touchStartTime = new Date().getTime();
        }, { passive: true });
        
        presentation.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            touchEndY = e.changedTouches[0].screenY;
            const touchEndTime = new Date().getTime();
            const touchDuration = touchEndTime - touchStartTime;
            
            this.handleSwipe(touchStartX, touchEndX, touchStartY, touchEndY, touchDuration, minSwipeDistance, maxSwipeTime);
        }, { passive: true });
    }
    
    handleSwipe(startX, endX, startY, endY, duration, minDistance, maxTime) {
        const deltaX = endX - startX;
        const deltaY = endY - startY;
        
        // Check if it's a horizontal swipe (not vertical scroll)
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minDistance && duration < maxTime) {
            if (deltaX < 0) {
                // Swipe left - next slide
                this.nextSlide();
            } else {
                // Swipe right - previous slide
                this.previousSlide();
            }
        }
    }
    
    setupDragControls() {
        let isDragging = false;
        let startX = 0;
        let currentX = 0;
        const presentation = document.querySelector('.presentation-container');
        
        const startDrag = (e) => {
            isDragging = true;
            startX = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
            presentation.style.cursor = 'grabbing';
        };
        
        const duringDrag = (e) => {
            if (!isDragging) return;
            e.preventDefault();
            currentX = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
            const diff = currentX - startX;
            
            // Visual feedback during drag
            if (Math.abs(diff) > 10) {
                const activeSlide = this.slides[this.currentSlide];
                activeSlide.style.transform = `translateX(${diff * 0.5}px) scale(1)`;
                activeSlide.style.opacity = 1 - Math.abs(diff) / 1000;
            }
        };
        
        const endDrag = (e) => {
            if (!isDragging) return;
            isDragging = false;
            presentation.style.cursor = 'grab';
            
            const diff = currentX - startX;
            const activeSlide = this.slides[this.currentSlide];
            
            // Reset transform
            activeSlide.style.transform = '';
            activeSlide.style.opacity = '';
            
            // Trigger slide change if drag was significant
            if (Math.abs(diff) > 100) {
                if (diff < 0) {
                    this.nextSlide();
                } else {
                    this.previousSlide();
                }
            }
        };
        
        if (!this.isTouch) {
            presentation.addEventListener('mousedown', startDrag);
            document.addEventListener('mousemove', duringDrag);
            document.addEventListener('mouseup', endDrag);
            presentation.style.cursor = 'grab';
        }
    }
    
    preventDoubleTabZoom() {
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = new Date().getTime();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, { passive: false });
    }
    
    adjustForOrientation() {
        // Adjust layout for orientation changes
        const isLandscape = window.innerWidth > window.innerHeight;
        const container = document.querySelector('.presentation-container');
        
        if (this.isMobile && isLandscape) {
            container.style.height = '90vh';
        } else if (this.isMobile) {
            container.style.height = '';
        }
        
        // Re-trigger animations
        this.playSlideAnimation();
    }
    
    nextSlide() {
        if (this.currentSlide < this.totalSlides - 1) {
            this.slides[this.currentSlide].classList.add('prev');
            this.slides[this.currentSlide].classList.remove('active');
            this.currentSlide++;
            this.slides[this.currentSlide].classList.remove('next');
            this.slides[this.currentSlide].classList.add('active');
            this.updateSlide();
            this.updateProgress();
            this.playSlideAnimation();
            this.addHapticFeedback();
        }
    }
    
    previousSlide() {
        if (this.currentSlide > 0) {
            this.slides[this.currentSlide].classList.add('next');
            this.slides[this.currentSlide].classList.remove('active');
            this.currentSlide--;
            this.slides[this.currentSlide].classList.remove('prev');
            this.slides[this.currentSlide].classList.add('active');
            this.updateSlide();
            this.updateProgress();
            this.playSlideAnimation();
            this.addHapticFeedback();
        }
    }
    
    goToSlide(index) {
        if (index >= 0 && index < this.totalSlides) {
            this.slides[this.currentSlide].classList.remove('active');
            this.currentSlide = index;
            this.slides[this.currentSlide].classList.add('active');
            this.updateSlide();
            this.updateProgress();
            this.playSlideAnimation();
            this.addHapticFeedback();
        }
    }
    
    addHapticFeedback() {
        // Vibration feedback for mobile devices
        if (this.isMobile && 'vibrate' in navigator) {
            navigator.vibrate(10);
        }
    }
    
    updateSlide() {
        // Update slide number display
        this.slideNumber.textContent = `${this.currentSlide + 1} / ${this.totalSlides}`;
        
        // Update button states
        this.prevBtn.disabled = this.currentSlide === 0;
        this.nextBtn.disabled = this.currentSlide === this.totalSlides - 1;
        
        if (this.prevBtn.disabled) {
            this.prevBtn.style.opacity = '0.4';
            this.prevBtn.style.cursor = 'not-allowed';
            this.prevBtn.style.pointerEvents = 'none';
        } else {
            this.prevBtn.style.opacity = '1';
            this.prevBtn.style.cursor = 'pointer';
            this.prevBtn.style.pointerEvents = 'auto';
        }
        
        if (this.nextBtn.disabled) {
            this.nextBtn.style.opacity = '0.4';
            this.nextBtn.style.cursor = 'not-allowed';
            this.nextBtn.style.pointerEvents = 'none';
        } else {
            this.nextBtn.style.opacity = '1';
            this.nextBtn.style.cursor = 'pointer';
            this.nextBtn.style.pointerEvents = 'auto';
        }
    }
    
    updateProgress() {
        const progress = ((this.currentSlide + 1) / this.totalSlides) * 100;
        this.progressFill.style.width = `${progress}%`;
    }
    
    playSlideAnimation() {
        // Reset and replay animations for current slide
        const currentSlideElement = this.slides[this.currentSlide];
        const animatedElements = currentSlideElement.querySelectorAll('[class*="fade"], [class*="slide"]');
        
        animatedElements.forEach(element => {
            element.style.animation = 'none';
            setTimeout(() => {
                element.style.animation = '';
            }, 10);
        });
    }
    
    observeSlides() {
        // Intersection Observer for animating elements when they come into view
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate');
                }
            });
        }, observerOptions);
        
        // Observe all animated elements
        document.querySelectorAll('.disaster-card, .monitoring-item, .flow-step, .prep-card, .action-card, .tech-item, .community-point').forEach(el => {
            observer.observe(el);
        });
    }
}

// Particle Background Effect
class ParticleEffect {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.particleCount = 50;
        
        this.init();
    }
    
    init() {
        // Style canvas
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '0';
        this.canvas.style.opacity = '0.3';
        
        document.body.appendChild(this.canvas);
        
        this.resize();
        this.createParticles();
        this.animate();
        
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createParticles() {
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                radius: Math.random() * 3 + 1,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                opacity: Math.random() * 0.5 + 0.2
            });
        }
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Wrap around edges
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;
            
            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
            this.ctx.fill();
        });
        
        // Draw connections
        this.particles.forEach((p1, i) => {
            this.particles.slice(i + 1).forEach(p2 => {
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(p1.x, p1.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.strokeStyle = `rgba(255, 255, 255, ${0.2 * (1 - distance / 100)})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                }
            });
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// Sound Effects (optional)
class SoundEffects {
    constructor() {
        this.audioContext = null;
        this.enabled = false;
    }
    
    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.enabled = true;
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }
    
    playSlideTransition() {
        if (!this.enabled) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.1);
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize presentation
    const presentation = new PresentationController();
    
    // Initialize particle effect
    const particles = new ParticleEffect();
    
    // Initialize sound effects (optional)
    const sounds = new SoundEffects();
    sounds.init();
    
    // Add click sound to buttons
    document.querySelectorAll('.control-btn').forEach(btn => {
        btn.addEventListener('click', () => sounds.playSlideTransition());
    });
    
    // Add loading animation
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 1s ease';
        document.body.style.opacity = '1';
    }, 100);
    
    // Console message
    console.log('%c🌍 ස්වභාවික ආපදා කළමනාකරණය', 'font-size: 24px; color: #667eea; font-weight: bold;');
    console.log('%cවිද්‍යාත්මක ප්‍රවේශයක් සමඟ සුරක්ෂිත අනාගතයක් සඳහා', 'font-size: 14px; color: #764ba2;');
});