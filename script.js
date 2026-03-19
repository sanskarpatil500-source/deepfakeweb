document.addEventListener('DOMContentLoaded', () => {


/* ==========================================
       Canvas Particle Network & Parallax
       ========================================== */
    const canvas = document.getElementById('bgCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let w, h;
        let particles = [];
        
        function resize() {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resize);
        resize();
        
        class Particle {
            constructor() {
                this.x = Math.random() * w;
                this.y = Math.random() * h;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 0.8 - 0.4;
                this.speedY = Math.random() * 0.8 - 0.4;
                this.depth = Math.random() * 1.2 + 0.1; // extreme contrast: 0.1 to 1.3
            }
            update() {
                // Parallax tilt from mouse
                let targetX = this.x + (mouseX - w/2) * 0.08 * this.depth;
                let targetY = this.y + (mouseY - h/2) * 0.08 * this.depth;
                
                this.x += this.speedX * this.depth;
                this.y += this.speedY * this.depth;
                
                if (this.x < 0) this.x = w;
                if (this.x > w) this.x = 0;
                if (this.y < 0) this.y = h;
                if (this.y > h) this.y = 0;
            }
            draw(offsetX, offsetY) {
                ctx.fillStyle = `rgba(0, 240, 255, ${this.depth * 0.7})`;
                ctx.beginPath();
                ctx.arc(this.x + offsetX * this.depth, this.y + offsetY * this.depth, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        function initParticles() {
            particles = [];
            let numParticles = Math.min((w * h) / 10000, 150);
            for(let i=0; i<numParticles; i++) {
                particles.push(new Particle());
            }
        }
        initParticles();
        
        let mouseX = w/2;
        let mouseY = h/2;
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });
        
        let scrollY = 0;
        window.addEventListener('scroll', () => {
            scrollY = window.scrollY;
        });
        
        /* ==========================================
           Focal AI Core Parallax Animation
           ========================================== */
        const focalElement = document.getElementById('focalElement');
        if (focalElement) {
            // Lerp target values for easing
            let currentScale = 0.5;
            let currentOpacity = 0.1;
            let targetScale = 0.5;
            let targetOpacity = 0.1;
            let targetGlow = 0;
            let currentGlow = 0;
            let currentWaveX = 0;
            let targetWaveX = 0;

            function updateFocal() {
                // Determine scroll progress (0 to 1) 
                // Since focal element traverses entire body length
                const maxScroll = Math.max(1, document.body.scrollHeight - window.innerHeight);
                const scrollProgress = Math.max(0, Math.min(1, scrollY / maxScroll));
                
                // Curve for zooming in at mid-point
                const sineProgress = Math.sin(scrollProgress * Math.PI);
                
                targetScale = 0.5 + (sineProgress * 1.5);
                targetOpacity = 0.1 + (sineProgress * 0.7);
                targetGlow = sineProgress * 40; 
                
                // Horizontal wave motion based on scroll progress
                targetWaveX = Math.sin(scrollProgress * Math.PI * 2) * 100;
                
                // Shape Morphing
                const s1 = document.getElementById('shape-network');
                const s2 = document.getElementById('shape-sphere');
                const s3 = document.getElementById('shape-wave');
                const s4 = document.getElementById('shape-core');
                
                if (s1 && s2 && s3 && s4) {
                    s1.style.opacity = Math.max(0, 1 - (scrollProgress * 4)); 
                    s2.style.opacity = Math.max(0, 1 - Math.abs(scrollProgress - 0.33) * 4);
                    s3.style.opacity = Math.max(0, 1 - Math.abs(scrollProgress - 0.66) * 4);
                    s4.style.opacity = Math.max(0, 1 - (1 - scrollProgress) * 4); 
                }
                
                // Lerp towards target for extreme cinematic smoothness
                currentScale += (targetScale - currentScale) * 0.03;
                currentOpacity += (targetOpacity - currentOpacity) * 0.03;
                currentGlow += (targetGlow - currentGlow) * 0.03;
                currentWaveX += (targetWaveX - currentWaveX) * 0.03;
                
                // Mouse parallax specifically for focal element
                let mouseOffsetX = (mouseX - window.innerWidth/2) * -0.015;
                let mouseOffsetY = (mouseY - window.innerHeight/2) * -0.015;
                
                // Add slight continuous rotation based on scroll depth
                let scrollRotation = scrollY * 0.05;

                focalElement.style.transform = `translate(calc(-50% + ${mouseOffsetX + currentWaveX}px), calc(-50% + ${mouseOffsetY}px)) scale(${currentScale}) rotate(${scrollRotation}deg)`;
                focalElement.style.opacity = currentOpacity;
                focalElement.style.filter = `drop-shadow(0 0 ${currentGlow}px var(--neon-blue))`;
                
                requestAnimationFrame(updateFocal);
            }
            // kickoff
            updateFocal();
        }
        
        function animate() {
            ctx.clearRect(0, 0, w, h);
            
            let scrollOffsetY = -scrollY * 0.3; // Parallax scroll modifier
            
            for(let i=0; i<particles.length; i++) {
                particles[i].update();
                particles[i].draw(0, scrollOffsetY);
                
                for(let j=i+1; j<particles.length; j++) {
                    let dx = particles[i].x - particles[j].x;
                    let dy = particles[i].y - particles[j].y;
                    let dist = Math.sqrt(dx*dx + dy*dy);
                    
                    if (dist < 150) {
                        ctx.beginPath();
                        let opacity = (1 - dist/150) * (particles[i].depth * 0.5);
                        ctx.strokeStyle = `rgba(138, 43, 226, ${opacity})`;
                        ctx.lineWidth = 1;
                        ctx.moveTo(particles[i].x, particles[i].y + scrollOffsetY * particles[i].depth);
                        ctx.lineTo(particles[j].x, particles[j].y + scrollOffsetY * particles[j].depth);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animate);
        }
        animate();
    }
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    /* ==========================================
       Scroll Reveal Animations
       ========================================== */
    const revealElements = document.querySelectorAll('.reveal');

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: Stop observing once revealed
                // observer.unobserve(entry.target);
            }
        });
    };

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver(revealCallback, revealOptions);
    revealElements.forEach(el => revealObserver.observe(el));

    /* ==========================================
       Mobile Menu Toggle (Basic)
       ========================================== */
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
            navLinks.style.flexDirection = 'column';
            navLinks.style.position = 'absolute';
            navLinks.style.top = '100%';
            navLinks.style.left = '0';
            navLinks.style.width = '100%';
            navLinks.style.background = 'rgba(5, 5, 15, 0.95)';
            navLinks.style.padding = '2rem';
        });
    }

    /* ==========================================
       Tab Switching Logic
       ========================================== */
    const tabBtns = document.querySelectorAll('.tab-btn');
    const fileLimits = document.getElementById('fileLimits');
    const fileInput = document.getElementById('fileInput');
    const uploadIcon = document.querySelector('.upload-icon-wrapper i');
    let currentTab = 'image';

    const limitsText = {
        'image': 'Supported: JPG, PNG, WEBP (Max 10MB)',
        'video': 'Supported: MP4, AVI, MOV (Max 50MB)',
        'audio': 'Supported: MP3, WAV, AAC (Max 20MB)'
    };

    const acceptTypes = {
        'image': 'image/*',
        'video': 'video/*',
        'audio': 'audio/*'
    };

    const icons = {
        'image': 'fa-image',
        'video': 'fa-video',
        'audio': 'fa-wave-square'
    };

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active from all
            tabBtns.forEach(b => b.classList.remove('active'));
            // Add to current
            btn.classList.add('active');
            
            const type = btn.dataset.type;
            currentTab = type;
            
            // Update UI
            fileLimits.textContent = limitsText[type];
            fileInput.accept = acceptTypes[type];
            
            // reset file selection if tab changed
            removeSelectedFile();
        });
    });

    /* ==========================================
       Drag & Drop Logic
       ========================================== */
    const dropZone = document.getElementById('dropZone');
    
    // Browse click
    dropZone.addEventListener('click', () => {
        fileInput.click();
    });

    // Drag events
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.add('drag-active');
            const title = document.getElementById('uploadTitle');
            if(title) title.textContent = "Drop your file here";
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.remove('drag-active');
            const title = document.getElementById('uploadTitle');
            if(title) title.textContent = "Drag & Drop File Here";
        }, false);
    });

    dropZone.addEventListener('drop', handleDrop, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        if(files.length > 0) {
            handleFiles(files[0]);
        }
    }

    fileInput.addEventListener('change', function() {
        if (this.files && this.files.length > 0) {
            handleFiles(this.files[0]);
        }
    });

    /* ==========================================
       File Selection & Preview
       ========================================== */
    const filePreview = document.getElementById('filePreview');
    const fileNameDisplay = document.getElementById('fileName');
    const previewIcon = document.getElementById('previewIcon');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const removeBtn = document.getElementById('removeFile');

    function handleFiles(file) {
        // Basic validation depending on current tab
        if (!file.type.startsWith(currentTab)) {
            alert(`Please upload a valid ${currentTab} file.`);
            return;
        }

        // Show info
        fileNameDisplay.textContent = file.name;
        
        // Change icon based on file type
        previewIcon.className = '';
        if(currentTab === 'image') previewIcon.classList.add('fa-solid', 'fa-file-image');
        else if(currentTab === 'video') previewIcon.classList.add('fa-solid', 'fa-file-video');
        else previewIcon.classList.add('fa-solid', 'fa-file-audio');

        // Show Checkmark Animation
        const successCheck = document.getElementById('successCheck');
        if (successCheck) {
            successCheck.classList.remove('hidden');
        }

        // Toggle Views
        dropZone.classList.add('hidden');
        filePreview.classList.remove('hidden');
        analyzeBtn.classList.remove('disabled');
    }

    function removeSelectedFile() {
        fileInput.value = "";
        dropZone.classList.remove('hidden');
        filePreview.classList.add('hidden');
        analyzeBtn.classList.add('disabled');
        
        const successCheck = document.getElementById('successCheck');
        if (successCheck) {
            successCheck.classList.add('hidden');
        }
        
        // Reset analysis states if they were open
        document.getElementById('loadingState').classList.add('hidden');
        document.getElementById('resultState').classList.add('hidden');
        document.querySelector('.app-body').classList.remove('is-scanning');
        
        const scanProgressBar = document.getElementById('scanProgressBar');
        if(scanProgressBar) scanProgressBar.style.width = '0%';
    }

    removeBtn.addEventListener('click', () => {
        removeSelectedFile();
    });

    /* ==========================================
       Analysis Simulation Logic
       ========================================== */
    const loadingState = document.getElementById('loadingState');
    const resultState = document.getElementById('resultState');
    const progressBar = document.querySelector('.progress-bar');
    const statusMsg = document.getElementById('statusMsg');
    
    // Result Card Elements
    const resultCard = document.getElementById('resultCard');
    const resultIconGraphic = document.getElementById('resultIconGraphic');
    const resultTitle = document.getElementById('resultTitle');
    const resultDesc = document.getElementById('resultDesc');
    const confidenceText = document.getElementById('confidenceText');
    const resetBtn = document.getElementById('resetBtn');

    analyzeBtn.addEventListener('click', () => {
        if (analyzeBtn.classList.contains('disabled')) return;

        // Hide inputs & Start Load
        dropZone.classList.add('hidden');
        filePreview.classList.add('hidden');
        analyzeBtn.classList.add('hidden');
        
        loadingState.classList.remove('hidden');
        resultState.classList.add('hidden');
        
        // Add scanning bar class and lock interaction
        const appBody = document.querySelector('.app-body');
        appBody.classList.add('is-scanning');
        appBody.style.pointerEvents = 'none';

        // Simulate Minimal Scan Progress
        let progress = 0;
        const scanProgressBar = document.getElementById('scanProgressBar');
        const statusMsg = document.getElementById('statusMsg');
        
        if (scanProgressBar) scanProgressBar.style.width = '0%';
        
        const messages = [
            "Extracting metadata signatures...",
            "Analyzing pixel density and noise...",
            "Running through Vision Transformers...",
            "Comparing against deepfake models...",
            "Finalizing authenticity evaluation..."
        ];
        
        let msgIndex = 0;
        if(statusMsg) statusMsg.textContent = messages[0];
        
        const interval = setInterval(() => {
            progress += Math.random() * 8 + 3;
            if (progress >= 100) progress = 100;

            if (scanProgressBar) {
                scanProgressBar.style.width = `${progress}%`;
            }
            
            if (progress > (msgIndex + 1) * 20 && msgIndex < messages.length - 1) {
                msgIndex++;
                if(statusMsg) statusMsg.textContent = messages[msgIndex];
            }

            if (progress === 100) {
                clearInterval(interval);
                triggerFlashAndShowResult();
            }
        }, 200);
    });

    function triggerFlashAndShowResult() {
        const flashOverlay = document.getElementById('flashOverlay');
        if (flashOverlay) {
            flashOverlay.classList.remove('hidden');
            flashOverlay.classList.add('flash-anim');
            setTimeout(() => {
                flashOverlay.classList.add('hidden');
                flashOverlay.classList.remove('flash-anim');
                showResult();
            }, 600); // Trigger transition during soft flash peak
        } else {
            showResult();
        }
    }

    // Dashboard Metric Elements
    const circProgress = document.getElementById('circProgress');
    const accuracyFill = document.getElementById('accuracyFill');
    const accuracyText = document.getElementById('accuracyText');

    function animateValue(obj, start, end, duration, prepend = "", append = "%") {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = prepend + Math.floor(progress * (end - start) + start) + append;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }
    
    function showResult() {
        loadingState.classList.add('hidden');
        resultState.classList.remove('hidden');
        
        const appBody = document.querySelector('.app-body');
        appBody.classList.remove('is-scanning');
        appBody.style.pointerEvents = 'auto';

        // Randomize Real/Fake outcome for demonstration
        const isFake = Math.random() > 0.5;
        const confidenceValue = parseFloat((Math.random() * (99.9 - 85.0) + 85.0).toFixed(1));
        const accuracyValue = parseFloat((Math.random() * (99.0 - 90.0) + 90.0).toFixed(1));

        // Reset classes
        resultCard.classList.remove('is-real', 'is-fake');
        resultIconGraphic.className = '';
        
        // Reset Dashboard bars instantly before animation
        if(circProgress) circProgress.style.transition = 'none';
        if(accuracyFill) accuracyFill.style.transition = 'none';
        if(circProgress) circProgress.style.strokeDashoffset = '283';
        if(accuracyFill) accuracyFill.style.width = '0%';

        if (isFake) {
            resultCard.classList.add('is-fake');
            resultIconGraphic.classList.add('fa-solid', 'fa-xmark');
            resultTitle.innerHTML = "Fake <span style='font-family: sans-serif'>❌</span>";
            resultDesc.textContent = "High probability of AI-generated or manipulated anomalies detected.";
        } else {
            resultCard.classList.add('is-real');
            resultIconGraphic.classList.add('fa-solid', 'fa-check');
            resultTitle.innerHTML = "Real <span style='font-family: sans-serif'>✅</span>";
            resultDesc.textContent = "No significant traces of deepfake manipulation or generation found.";
        }

        // Trigger animations after CSS fade-ups (delay ~600ms)
        setTimeout(() => {
            if(circProgress) circProgress.style.transition = 'stroke-dashoffset 2s cubic-bezier(0.16, 1, 0.3, 1)';
            if(accuracyFill) accuracyFill.style.transition = 'width 2s cubic-bezier(0.16, 1, 0.3, 1)';
            
            // 283 is full circle completely hidden, 0 is fully filled.
            let offset = 283 - (283 * confidenceValue / 100);
            if(circProgress) circProgress.style.strokeDashoffset = offset;
            
            if(accuracyFill) accuracyFill.style.width = `${accuracyValue}%`;
            
            animateValue(confidenceText, 0, confidenceValue, 2000);
            animateValue(accuracyText, 0, accuracyValue, 2000);
        }, 600);
    }

    resetBtn.addEventListener('click', () => {
        // Reset everything back to start
        removeSelectedFile();
        analyzeBtn.classList.remove('hidden');
        resultState.classList.add('hidden');
        
        const statusMsg = document.getElementById('statusMsg');
        if(statusMsg) statusMsg.textContent = "Processing logic modules...";
        
        if(circProgress) circProgress.style.strokeDashoffset = '283';
        if(accuracyFill) accuracyFill.style.width = '0%';
        confidenceText.textContent = "0%";
        accuracyText.textContent = "0%";
    });

    /* ==========================================
       Parallax Interactive Background (Mouse Move)
       ========================================== */
    const bgGrid = document.querySelector('.bg-grid');
    document.addEventListener('mousemove', (e) => {
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;
        
        if(bgGrid) {
            bgGrid.style.transform = `perspective(500px) rotateX(60deg) translateY(-100px) translateZ(-200px) translateX(${(x - 0.5) * -50}px) translateY(${(y - 0.5) * -50}px)`;
        }
        
        // Pass mouse coords to CSS for radial gradients
        document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
        document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
    });
});
