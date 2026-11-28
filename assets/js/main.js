// Portfolio navigation. Legacy code below stays available to existing pages.
if (document.body.classList.contains('portfolio')) {
 document.body.classList.add('p-js');
 const toggle = document.querySelector('.p-menu');
 const nav = document.querySelector('#p-links');
 function closeMenu() { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded','false'); }
 toggle.addEventListener('click', () => { const open = nav.classList.toggle('is-open'); toggle.setAttribute('aria-expanded',String(open)); });
 nav.querySelectorAll('a').forEach(link => link.addEventListener('click',closeMenu));
 document.addEventListener('keydown', event => { if(event.key === 'Escape' && nav.classList.contains('is-open')) { closeMenu(); toggle.focus(); } });
 window.matchMedia('(min-width:901px)').addEventListener('change',closeMenu);
} else if (document.querySelector('#cs-navigation .cs-toggle')) {
// SHARED NAVIGATION | One section link; hover/focus reveals its page links.
(() => {
 const nav = document.querySelector('#cs-navigation');
 const toggle = nav.querySelector('.cs-toggle');
 const list = nav.querySelector('#cs-expanded');
 const item = nav.querySelector('.nav-case-item');
 const setOpen = open => {
  nav.classList.toggle('cs-active', open);
  toggle.classList.toggle('cs-active', open);
  document.body.classList.toggle('cs-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  list.setAttribute('aria-expanded', String(open));


 };
 toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
 nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
 item?.addEventListener('pointerenter', () => item.classList.remove('nav-dismissed'));
 item?.addEventListener('pointerleave', () => item.classList.remove('nav-dismissed'));
 item?.addEventListener('focusin', () => item.classList.remove('nav-dismissed'));
 document.addEventListener('keydown', e => {
  if(e.key !== 'Escape') return;
  if(item && item.contains(document.activeElement) && !item.classList.contains('nav-dismissed')) {
   item.querySelector('.cs-li-link').focus();
   item.classList.add('nav-dismissed');
  } else if(toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
 });
 window.matchMedia('(min-width:64rem)').addEventListener('change', () => setOpen(false));
 const onScroll = () => document.body.classList.toggle('scroll', window.scrollY >= 100);
 window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
})();

// Scroll to Top Button with Smooth Animation
const scrollToTopButton = document.getElementById('scrollToTop');

if (scrollToTopButton) {
// Listen for the scroll event
window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
        scrollToTopButton.classList.add('visible');
    } else {
        scrollToTopButton.classList.remove('visible');
    }
});

// Smooth scroll to the top when clicked
scrollToTopButton.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
});

}

// CONTACT FORM | Only attaches when the form exists
document.querySelector("#cs-form-983")?.addEventListener("submit", function (event) {
    const requiredFields = document.querySelectorAll("#cs-form-983 [required]");
    let isValid = true;

    requiredFields.forEach((field) => {
        if (!field.value.trim()) {
            field.style.border = "2px solid red"; // Highlight empty fields
            field.classList.add("error");
            isValid = false;
        } else {
            field.style.border = ""; // Reset border if valid
            field.classList.remove("error");
        }
    });

    if (!isValid) {
        alert("Please fill out all required fields.");
        event.preventDefault(); // Prevent form submission
    }
});

// VALIDATION CHANGE: Reset field styling when user starts typing (removes red border)
document.querySelectorAll("#cs-form-983 .cs-input, #cs-form-983 .cs-textarea").forEach(field => {
    field.addEventListener("input", function() {
        if (this.value.trim()) {
            this.style.border = "";
            this.classList.remove("error");
        }
    });
});

// SCROLL-SPY ADDITION: Desktop-only scroll-spy navigation functionality
// Only runs on desktop screens (64rem and above)
if (window.matchMedia('(min-width: 64rem)').matches) {
    
    /* ============ SCROLL-SPY (ACTIVE LINK) ============ */
    const NAV_ID        = 'cs-navigation';
    const LINK_SELECTOR = `#${NAV_ID} a.cs-li-link[href^="#"]`;
    const ACTIVE_LINK   = 'is-active';
    const THRESHOLD     = 0.35;
    const BOTTOM_MARGIN = '45%';

    // Function to get current header height
    const headerHeight = () => {
        const nav = document.getElementById('cs-navigation');
        return nav ? nav.offsetHeight : 0;
    };

    // Get all navigation links and create mapping
    const links = Array.from(document.querySelectorAll(LINK_SELECTOR));
    const linkMap = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    
    // Get all sections that have corresponding navigation links
    const sections = Array.from(document.querySelectorAll('section[id]')).filter(s => linkMap.has(s.id));

    // Function to set active link
    const setActiveLink = (id) => {
        links.forEach((a) => {
            const isActive = a.getAttribute('href').slice(1) === id;
            a.classList.toggle(ACTIVE_LINK, isActive);
            if (isActive) {
                a.setAttribute('aria-current', 'location');
            } else {
                a.removeAttribute('aria-current');
            }
        });
    };

    let observer;
    
    // Build intersection observer
    const buildObserver = () => {
        if (observer) observer.disconnect();
        
        observer = new IntersectionObserver((entries) => {
            let bestEntry = null;
            
            // Find the entry with the highest intersection ratio
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
                    bestEntry = entry;
                }
            }
            
            // Set active link based on best intersecting section
            if (bestEntry) {
                setActiveLink(bestEntry.target.id);
            }
        }, {
            root: null,
            threshold: [THRESHOLD],
            rootMargin: `-${headerHeight()}px 0px -${BOTTOM_MARGIN} 0px`
        });

        // Observe all sections
        sections.forEach(section => observer.observe(section));
    };

    // Initialize observer
    buildObserver();

    // Rebuild observer on window resize (header height might change)
    window.addEventListener('resize', () => {
        clearTimeout(buildObserver._timeout);
        buildObserver._timeout = setTimeout(buildObserver, 120);
    });

    // Set initial active state (handles mid-page loads and refreshes)
    if (sections.length > 0) {
        const currentHeaderHeight = headerHeight();
        const nearest = sections
            .map(section => ({
                id: section.id,
                distance: Math.abs(section.getBoundingClientRect().top - currentHeaderHeight)
            }))
            .sort((a, b) => a.distance - b.distance)[0];
        
        if (nearest) {
            setActiveLink(nearest.id);
        }
    }
}
}
