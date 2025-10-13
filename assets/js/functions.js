/**
 * Modern JavaScript Structure - ES6+ Modules
 * Replace functions.js with this modular approach
 */

// ============================================
// Constants & Configuration
// ============================================
const CONFIG = {
  scrollCooldown: 800,
  animationDuration: 400,
  dedupTimeout: 2500,
  swipeDirection: Hammer.DIRECTION_VERTICAL
};

const SELECTORS = {
  outerNav: '.outer-nav',
  sideNav: '.side-nav',
  mainContent: '.main-content',
  section: '.section',
  headerCta: '.header--cta',
  perspective: '.perspective',
  slider: '.slider',
  sliderItem: '.slider--item',
  workRequestInput: '.work-request--information input'
};

// ============================================
// Utility Functions
// ============================================
const Utils = {
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
};

// ============================================
// Navigation Manager
// ============================================
class NavigationManager {
  constructor() {
    this.canScroll = true;
    this.scrollController = null;
    this.init();
  }

  init() {
    this.bindEvents();
    this.setupHammer();
  }

  bindEvents() {
    // Mouse wheel with modern passive listeners
    document.addEventListener('wheel', 
      this.handleWheel.bind(this), 
      { passive: false }
    );

    // Keyboard navigation
    document.addEventListener('keyup', 
      this.handleKeyboard.bind(this)
    );

    // Side nav clicks
    document.querySelectorAll(`${SELECTORS.sideNav} li, ${SELECTORS.outerNav} li`)
      .forEach(item => {
        item.addEventListener('click', this.handleNavClick.bind(this));
      });

    // CTA button
    document.querySelector('.cta')?.addEventListener('click', 
      this.navigateToHire.bind(this)
    );
  }

  setupHammer() {
    const viewport = document.getElementById('viewport');
    if (!viewport) return;

    const mc = new Hammer(viewport);
    mc.get('swipe').set({ direction: CONFIG.swipeDirection });
    mc.on('swipeup swipedown', this.handleSwipe.bind(this));
  }

  handleWheel(e) {
    const outerNav = document.querySelector(SELECTORS.outerNav);
    if (outerNav?.classList.contains('is-vis')) return;

    e.preventDefault();

    const delta = e.deltaY;

    if (Math.abs(delta) > 50 && this.canScroll) {
      this.canScroll = false;
      clearTimeout(this.scrollController);
      
      this.scrollController = setTimeout(() => {
        this.canScroll = true;
      }, CONFIG.scrollCooldown);

      this.updateSection(delta > 0 ? 1 : -1);
    }
  }

  handleKeyboard(e) {
    const outerNav = document.querySelector(SELECTORS.outerNav);
    if (outerNav?.classList.contains('is-vis')) return;

    if (e.keyCode === 40) { // Down arrow
      e.preventDefault();
      this.updateSection(1);
    } else if (e.keyCode === 38) { // Up arrow
      e.preventDefault();
      this.updateSection(-1);
    }
  }

  handleSwipe(e) {
    this.updateSection(e.type === 'swipeup' ? 1 : -1);
  }

  handleNavClick(e) {
    const item = e.currentTarget;
    if (item.classList.contains('is-active')) return;

    const parent = item.parentElement;
    const currentActive = parent.querySelector('.is-active');
    const currentPos = Array.from(parent.children).indexOf(currentActive);
    const nextPos = Array.from(parent.children).indexOf(item);
    const lastItem = parent.children.length - 1;

    this.updateNavs(nextPos);
    this.updateContent(currentPos, nextPos, lastItem);
  }

  navigateToHire() {
    const sideNav = document.querySelector(SELECTORS.sideNav);
    const currentActive = sideNav.querySelector('.is-active');
    const currentPos = Array.from(sideNav.children).indexOf(currentActive);
    const lastItem = sideNav.children.length - 1;

    this.updateNavs(lastItem);
    this.updateContent(currentPos, lastItem, lastItem);
  }

  updateSection(direction) {
    const sideNav = document.querySelector(SELECTORS.sideNav);
    const currentActive = sideNav.querySelector('.is-active');
    const currentPos = Array.from(sideNav.children).indexOf(currentActive);
    const lastItem = sideNav.children.length - 1;

    let nextPos;

    if (direction > 0) {
      nextPos = currentPos !== lastItem ? currentPos + 1 : 0;
    } else {
      nextPos = currentPos !== 0 ? currentPos - 1 : lastItem;
    }

    this.updateNavs(nextPos);
    this.updateContent(currentPos, nextPos, lastItem);
  }

  updateNavs(nextPos) {
    document.querySelectorAll(`${SELECTORS.sideNav}, ${SELECTORS.outerNav}`)
      .forEach(nav => {
        nav.querySelectorAll('li').forEach(li => li.classList.remove('is-active'));
        nav.children[nextPos]?.classList.add('is-active');
      });
  }

  updateContent(curPos, nextPos, lastItem) {
    const mainContent = document.querySelector(SELECTORS.mainContent);
    const sections = mainContent.querySelectorAll(SELECTORS.section);

    // Remove active states
    sections.forEach(section => {
      section.classList.remove('section--is-active');
      section.querySelectorAll('.section').forEach(inner => {
        inner.classList.remove('section--next', 'section--prev');
      });
    });

    // Add active state
    sections[nextPos]?.classList.add('section--is-active');

    // Handle transitions
    if ((curPos === lastItem && nextPos === 0) || 
        (curPos === 0 && nextPos === lastItem)) {
      // Loop transition - no direction
    } else if (curPos < nextPos) {
      sections[curPos]?.querySelector('.section')?.classList.add('section--next');
    } else {
      sections[curPos]?.querySelector('.section')?.classList.add('section--prev');
    }

    // Toggle header CTA
    const headerCta = document.querySelector(SELECTORS.headerCta);
    if (nextPos !== 0 && nextPos !== lastItem) {
      headerCta?.classList.add('is-active');
    } else {
      headerCta?.classList.remove('is-active');
    }
  }
}

// ============================================
// Outer Nav Manager
// ============================================
class OuterNavManager {
  constructor() {
    this.init();
  }

  init() {
    this.bindEvents();
  }

  bindEvents() {
    const navToggle = document.querySelector('.header--nav-toggle');
    const returnBtn = document.querySelector('.outer-nav--return');
    const outerNavItems = document.querySelectorAll('.outer-nav li');

    navToggle?.addEventListener('click', this.openNav.bind(this));
    returnBtn?.addEventListener('click', this.closeNav.bind(this));
    
    outerNavItems.forEach(item => {
      item.addEventListener('click', this.closeNav.bind(this));
    });
  }

  openNav() {
    const perspective = document.querySelector('.perspective');
    const outerNavElements = document.querySelectorAll(
      '.outer-nav, .outer-nav li, .outer-nav--return'
    );

    perspective?.classList.add('perspective--modalview');
    
    setTimeout(() => {
      perspective?.classList.add('effect-rotate-left--animate');
    }, 25);

    outerNavElements.forEach(el => el.classList.add('is-vis'));
  }

  closeNav() {
    const perspective = document.querySelector('.perspective');
    const outerNavElements = document.querySelectorAll(
      '.outer-nav, .outer-nav li, .outer-nav--return'
    );

    perspective?.classList.remove('effect-rotate-left--animate');
    
    setTimeout(() => {
      perspective?.classList.remove('perspective--modalview');
    }, CONFIG.animationDuration);

    outerNavElements.forEach(el => el.classList.remove('is-vis'));
  }
}

// ============================================
// Slider Manager
// ============================================
class SliderManager {
  constructor(sliderElement) {
    this.slider = sliderElement;
    this.init();
  }

  init() {
    if (!this.slider) return;
    this.bindEvents();
  }

  bindEvents() {
    const prevBtn = this.slider.querySelector('.slider--prev');
    const nextBtn = this.slider.querySelector('.slider--next');

    prevBtn?.addEventListener('click', () => this.slide('prev'));
    nextBtn?.addEventListener('click', () => this.slide('next'));
  }

  async slide(direction) {
    const items = this.slider.querySelectorAll(SELECTORS.sliderItem);
    const leftItem = this.slider.querySelector('.slider--item-left');
    const centerItem = this.slider.querySelector('.slider--item-center');
    const rightItem = this.slider.querySelector('.slider--item-right');

    const leftPos = Array.from(items).indexOf(leftItem);
    const centerPos = Array.from(items).indexOf(centerItem);
    const rightPos = Array.from(items).indexOf(rightItem);
    const totalItems = items.length;

    // Fade out
    this.slider.style.opacity = '0';

    await new Promise(resolve => setTimeout(resolve, CONFIG.animationDuration));

    // Update positions
    if (direction === 'next') {
      this.slideNext(items, leftPos, centerPos, rightPos, totalItems);
    } else {
      this.slidePrev(items, leftPos, centerPos, rightPos, totalItems);
    }

    // Fade in
    this.slider.style.opacity = '1';
  }

  slideNext(items, leftPos, centerPos, rightPos, total) {
    items.forEach(item => item.classList.remove(
      'slider--item-left', 
      'slider--item-center', 
      'slider--item-right'
    ));

    if (leftPos < total - 1 && centerPos < total - 1 && rightPos < total - 1) {
      items[leftPos + 1]?.classList.add('slider--item-left');
      items[centerPos + 1]?.classList.add('slider--item-center');
      items[rightPos + 1]?.classList.add('slider--item-right');
    } else if (leftPos === total - 1) {
      items[0]?.classList.add('slider--item-left');
      items[centerPos + 1]?.classList.add('slider--item-center');
      items[rightPos + 1]?.classList.add('slider--item-right');
    } else if (centerPos === total - 1) {
      items[leftPos + 1]?.classList.add('slider--item-left');
      items[0]?.classList.add('slider--item-center');
      items[rightPos + 1]?.classList.add('slider--item-right');
    } else {
      items[leftPos + 1]?.classList.add('slider--item-left');
      items[centerPos + 1]?.classList.add('slider--item-center');
      items[0]?.classList.add('slider--item-right');
    }
  }

  slidePrev(items, leftPos, centerPos, rightPos, total) {
    items.forEach(item => item.classList.remove(
      'slider--item-left', 
      'slider--item-center', 
      'slider--item-right'
    ));

    if (leftPos !== 0 && centerPos !== 0 && rightPos !== 0) {
      items[leftPos - 1]?.classList.add('slider--item-left');
      items[centerPos - 1]?.classList.add('slider--item-center');
      items[rightPos - 1]?.classList.add('slider--item-right');
    } else if (leftPos === 0) {
      items[total - 1]?.classList.add('slider--item-left');
      items[centerPos - 1]?.classList.add('slider--item-center');
      items[rightPos - 1]?.classList.add('slider--item-right');
    } else if (centerPos === 0) {
      items[leftPos - 1]?.classList.add('slider--item-left');
      items[total - 1]?.classList.add('slider--item-center');
      items[rightPos - 1]?.classList.add('slider--item-right');
    } else {
      items[leftPos - 1]?.classList.add('slider--item-left');
      items[centerPos - 1]?.classList.add('slider--item-center');
      items[total - 1]?.classList.add('slider--item-right');
    }
  }
}

// ============================================
// Form Manager
// ============================================
class FormManager {
  constructor() {
    this.init();
  }

  init() {
    this.bindEvents();
  }

  bindEvents() {
    const inputs = document.querySelectorAll(SELECTORS.workRequestInput);
    
    inputs.forEach(input => {
      input.addEventListener('blur', this.handleInputBlur.bind(this));
      input.addEventListener('focus', this.handleInputFocus.bind(this));
    });
  }

  handleInputBlur(e) {
    const input = e.target;
    
    if (input.value === '') {
      input.classList.remove('has-value');
    } else {
      input.classList.add('has-value');
    }

    // Prevent mobile keyboard issues
    window.scrollTo(0, 0);
  }

  handleInputFocus(e) {
    // Add focus state if needed
  }
}

// ============================================
// App Initialization
// ============================================
class App {
  constructor() {
    this.init();
  }

  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.initializeApp());
    } else {
      this.initializeApp();
    }
  }

  initializeApp() {
    // Initialize all managers
    this.navigation = new NavigationManager();
    this.outerNav = new OuterNavManager();
    this.form = new FormManager();
    
    // Initialize sliders
    document.querySelectorAll('.work--lockup').forEach(lockup => {
      new SliderManager(lockup);
    });

    // Log initialization
    console.log('🚀 App initialized');
  }
}

// Start the application
new App();