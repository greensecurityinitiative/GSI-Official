// Basic interactivity: mobile nav toggle and reveal-on-scroll
document.addEventListener('DOMContentLoaded', function(){
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('.site-nav');
  navToggle && navToggle.addEventListener('click', function(){
    const isExpanded = this.getAttribute('aria-expanded') === 'true';
    this.setAttribute('aria-expanded', String(!isExpanded));
    siteNav && siteNav.classList.toggle('show');
  });

  // simple reveal on scroll
  const observer = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    })
  },{threshold:0.08});

  document.querySelectorAll('.card, .project-card, .programme-card').forEach(el=>observer.observe(el));

  // contact form basic client-side validation (non-blocking)
  const form = document.getElementById('contact-form');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      alert('This form is a placeholder. Configure server-side handling or integrate an email service.');
    });
  }

  // Remove <source> entries that point to missing optimized images to avoid 404 fetches
  async function pruneMissingOptimizedSources(){
    const sources = Array.from(document.querySelectorAll('picture source'));
    await Promise.all(sources.map(async (s)=>{
      const src = s.getAttribute('srcset');
      if(!src || !src.includes('images/optimized/')) return;
      try{
        const res = await fetch(src, {method:'GET'});
        if(!res.ok){
          s.remove();
        }
      }catch(err){
        s.remove();
      }
    }));
  }
  pruneMissingOptimizedSources();

  const projectGallery = document.querySelector('[data-project-gallery]');
  if(projectGallery){
    const galleryImage = projectGallery.querySelector('.project-gallery-image');
    const galleryCaption = projectGallery.querySelector('.project-gallery-caption');
    const galleryDots = Array.from(projectGallery.querySelectorAll('.project-gallery-dot'));
    const galleryImages = galleryDots.map((dot)=>dot.dataset.src);
    const previousButton = projectGallery.querySelector('.project-gallery-previous');
    const nextButton = projectGallery.querySelector('.project-gallery-next');
    const toggleButton = projectGallery.querySelector('.project-gallery-toggle');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let activeIndex = 0;
    let requestedIndex = 0;
    let autoAdvance = null;
    let touchStartX = null;

    function updateGalleryControls(){
      galleryCaption.textContent = `Photograph ${activeIndex + 1} of ${galleryImages.length}`;
      galleryDots.forEach((dot,index)=>{
        if(index === activeIndex){
          dot.setAttribute('aria-current','true');
        }else{
          dot.removeAttribute('aria-current');
        }
      });
      toggleButton.textContent = autoAdvance ? 'Pause slideshow' : 'Play slideshow';
      toggleButton.setAttribute('aria-label',toggleButton.textContent);
    }

    function pauseGallery(){
      if(autoAdvance){
        window.clearInterval(autoAdvance);
        autoAdvance = null;
      }
      updateGalleryControls();
    }

    function changeGalleryImage(targetIndex){
      const nextIndex = (targetIndex + galleryImages.length) % galleryImages.length;
      if(nextIndex === requestedIndex) return;
      requestedIndex = nextIndex;
      const preload = new Image();
      preload.onload = ()=>{
        if(nextIndex !== requestedIndex) return;
        galleryImage.classList.add('is-changing');
        window.setTimeout(()=>{
          if(nextIndex !== requestedIndex) return;
          galleryImage.src = galleryImages[nextIndex];
          galleryImage.alt = `GSI tree planting and ecosystem restoration photograph ${nextIndex + 1} of ${galleryImages.length}`;
          activeIndex = nextIndex;
          updateGalleryControls();
          window.requestAnimationFrame(()=>galleryImage.classList.remove('is-changing'));
          const followingImage = new Image();
          followingImage.src = galleryImages[(activeIndex + 1) % galleryImages.length];
        },140);
      };
      preload.onerror = ()=>{
        if(nextIndex === requestedIndex) requestedIndex = activeIndex;
      };
      preload.src = galleryImages[nextIndex];
    }

    function startGallery(){
      if(reducedMotion || autoAdvance) return;
      autoAdvance = window.setInterval(()=>changeGalleryImage(requestedIndex + 1),6500);
      updateGalleryControls();
    }

    previousButton.addEventListener('click',()=>{
      pauseGallery();
      changeGalleryImage(requestedIndex - 1);
    });
    nextButton.addEventListener('click',()=>{
      pauseGallery();
      changeGalleryImage(requestedIndex + 1);
    });
    galleryDots.forEach((dot,index)=>dot.addEventListener('click',()=>{
      pauseGallery();
      changeGalleryImage(index);
    }));
    toggleButton.addEventListener('click',()=>{
      if(autoAdvance){
        pauseGallery();
      }else{
        startGallery();
      }
    });
    projectGallery.addEventListener('pointerenter',pauseGallery);
    projectGallery.addEventListener('focusin',pauseGallery);
    projectGallery.addEventListener('touchstart',(event)=>{
      pauseGallery();
      touchStartX = event.changedTouches[0].clientX;
    },{passive:true});
    projectGallery.addEventListener('touchend',(event)=>{
      if(touchStartX === null) return;
      const distance = event.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if(Math.abs(distance) > 45) changeGalleryImage(requestedIndex + (distance < 0 ? 1 : -1));
    },{passive:true});
    projectGallery.addEventListener('keydown',(event)=>{
      if(event.key === 'ArrowRight'){
        event.preventDefault();
        pauseGallery();
        changeGalleryImage(requestedIndex + 1);
      }else if(event.key === 'ArrowLeft'){
        event.preventDefault();
        pauseGallery();
        changeGalleryImage(requestedIndex - 1);
      }else if(event.key === 'Home'){
        event.preventDefault();
        pauseGallery();
        changeGalleryImage(0);
      }else if(event.key === 'End'){
        event.preventDefault();
        pauseGallery();
        changeGalleryImage(galleryImages.length - 1);
      }
    });

    const firstFollowingImage = new Image();
    firstFollowingImage.src = galleryImages[1];
    updateGalleryControls();
    startGallery();
  }
});