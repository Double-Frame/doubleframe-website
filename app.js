document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("collabs-container");
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxIframe = document.getElementById("lightbox-iframe");
    const lightboxVideo = document.getElementById("lightbox-video");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const closeBtn = document.querySelector(".lightbox-close");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");
    const progressBar = document.getElementById("story-progress");
    const seamlessBg = document.getElementById("seamless-bg");

    let currentGallery = [];
    let currentIndex = 0;

    // 1. Build the Collabs HTML dynamically (High-End Editorial Horizontal Split Layout)
    portfolioData.forEach((collab, index) => {
        const isEven = index % 2 === 0;
        const section = document.createElement("section");
        section.className = "poster-screen";
        
        const textColHtml = `
            <div class="col-text project-info-col">
                <div class="project-tag-row">
                    <span class="metadata txt-accent" style="font-weight: 700;">0${index + 1} // ${collab.year}</span>
                    <span class="category-pill">${collab.category}</span>
                </div>
                <h2 class="project-title-editorial">${collab.client}</h2>
                <div class="project-action-row">
                    <button class="project-view-btn lightbox-trigger" data-index="${index}">
                        EXPLORE GALLERY ↗
                    </button>
                </div>
            </div>
        `;

        const mediaColHtml = `
            <div class="col-media">
                <div class="img-wrapper cursor-pointer" data-index="${index}">
                    <img src="${collab.heroImage}" alt="${collab.client}" class="project-img">
                </div>
            </div>
        `;

        section.innerHTML = `
            <div class="layout-grid project-split-grid" style="grid-template-columns: ${isEven ? '1fr 2fr' : '2fr 1fr'};">
                ${isEven ? (textColHtml + mediaColHtml) : (mediaColHtml + textColHtml)}
            </div>
        `;
        container.appendChild(section);
    });

    // 2. Setup Top Story Progress Indicator & Seamless Background Shift Observer
    const allScreens = document.querySelectorAll(".poster-screen");
    if (allScreens.length > 0) {
        if (progressBar) {
            progressBar.innerHTML = "";
            allScreens.forEach(() => {
                const step = document.createElement("div");
                step.className = "story-progress-step";
                const fill = document.createElement("div");
                fill.className = "story-progress-fill";
                step.appendChild(fill);
                progressBar.appendChild(step);
            });
        }

        const observerOptions = {
            root: null,
            threshold: 0.5
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const activeIndex = Array.from(allScreens).indexOf(entry.target);
                    
                    // Update Story Progress Bar
                    if (progressBar) {
                        const steps = progressBar.querySelectorAll(".story-progress-step");
                        steps.forEach((step, idx) => {
                            if (idx < activeIndex) {
                                step.classList.add("completed");
                                step.classList.remove("active");
                            } else if (idx === activeIndex) {
                                step.classList.add("active");
                                step.classList.remove("completed");
                            } else {
                                step.classList.remove("active", "completed");
                            }
                        });
                    }

                    // Seamless Background Aura Shift
                    if (seamlessBg) {
                        seamlessBg.className = `seamless-background bg-state-${activeIndex % 5}`;
                    }
                }
            });
        }, observerOptions);

        allScreens.forEach(screen => observer.observe(screen));
    }

    // 3. Email Copying Micro-interaction
    const copyEmailBtn = document.getElementById("copy-email-btn");
    const copyToast = document.getElementById("copy-toast");
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const email = "gorik@doubleframe.com";
            navigator.clipboard.writeText(email).then(() => {
                if (copyToast) {
                    copyToast.classList.add("show");
                    setTimeout(() => copyToast.classList.remove("show"), 2200);
                }
            }).catch(() => {
                window.location.href = `mailto:${email}`;
            });
        });
    }

    // 4. Lightbox Logic (Supports Images, Instagram Reels & Videos)
    const openLightbox = (index) => {
        if (!portfolioData[index] || !portfolioData[index].gallery) return;
        currentGallery = portfolioData[index].gallery;
        currentIndex = 0;
        updateLightboxMedia();
        lightbox.classList.remove("hidden");
    };

    const updateLightboxMedia = () => {
        const item = currentGallery[currentIndex];
        
        // Reset all media items
        lightboxImg.classList.add("hidden");
        if (lightboxIframe) {
            lightboxIframe.classList.add("hidden");
            lightboxIframe.src = "";
        }
        if (lightboxVideo) {
            lightboxVideo.classList.add("hidden");
            lightboxVideo.pause();
            lightboxVideo.src = "";
        }
        if (lightboxCaption) {
            lightboxCaption.innerHTML = "";
        }

        if (typeof item === "string") {
            // Standard Photo
            lightboxImg.src = item;
            lightboxImg.classList.remove("hidden");
        } else if (item && item.type === "reel") {
            // Instagram Reel Embed
            if (lightboxIframe) {
                lightboxIframe.src = item.embedUrl;
                lightboxIframe.classList.remove("hidden");
            }
            if (lightboxCaption && item.caption) {
                lightboxCaption.innerHTML = `
                    <p style="margin-bottom: 4px;">${item.caption}</p>
                    <a href="${item.reelUrl || '#'}" target="_blank" class="lightbox-reel-link">
                        [ WATCH ON INSTAGRAM ↗ ]
                    </a>
                `;
            }
        } else if (item && item.type === "video") {
            // Direct MP4 / WebM Video Clip
            if (lightboxVideo) {
                lightboxVideo.src = item.src;
                if (item.poster) lightboxVideo.poster = item.poster;
                lightboxVideo.classList.remove("hidden");
                lightboxVideo.play().catch(() => {});
            }
            if (lightboxCaption && item.caption) {
                lightboxCaption.textContent = item.caption;
            }
        }

        prevBtn.style.display = currentGallery.length > 1 ? "inline-flex" : "none";
        nextBtn.style.display = currentGallery.length > 1 ? "inline-flex" : "none";
    };

    // Event Listeners
    document.querySelectorAll(".project-img, .lightbox-trigger").forEach(el => {
        el.addEventListener("click", (e) => {
            const idx = e.currentTarget.dataset.index || e.target.dataset.index;
            if (idx !== undefined && idx !== null) {
                openLightbox(parseInt(idx, 10));
            }
        });
    });

    const closeLightbox = () => {
        lightbox.classList.add("hidden");
        if (lightboxIframe) lightboxIframe.src = "";
        if (lightboxVideo) {
            lightboxVideo.pause();
            lightboxVideo.src = "";
        }
    };

    closeBtn.addEventListener("click", closeLightbox);
    
    prevBtn.addEventListener("click", () => {
        currentIndex = (currentIndex > 0) ? currentIndex - 1 : currentGallery.length - 1;
        updateLightboxMedia();
    });

    nextBtn.addEventListener("click", () => {
        currentIndex = (currentIndex < currentGallery.length - 1) ? currentIndex + 1 : 0;
        updateLightboxMedia();
    });

    // Close on escape key
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeLightbox();
    });
});