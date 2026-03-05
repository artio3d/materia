// ============================================================
// PREMIUM CUSTOM CURSOR — Disabled on touch devices
// ============================================================
const isTouchDevice = () => window.matchMedia('(hover: none)').matches;

const cursor = document.querySelector('.custom-cursor');

if (!isTouchDevice() && cursor) {
    document.addEventListener('mousemove', (e) => {
        cursor.style.transform = `translate(${e.clientX - (cursor.offsetWidth / 2)}px, ${e.clientY - (cursor.offsetHeight / 2)}px)`;
    });

    const interactiveElements = 'a, button, .ov-cat-item, .ov-product-item, .job-item, .blog-card, .pillar-card, .nav-logo';
    document.querySelectorAll(interactiveElements).forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('active'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
    });
}

// ============================================================
// NAVBAR
// ============================================================
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    const sections = ['about', 'blog', 'careers', 'contact'];
    let current = '';
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 120) current = id;
    });
    document.querySelectorAll('.nav-links a[data-section]').forEach(a => {
        a.classList.toggle('active', a.dataset.section === current);
    });
});

// ============================================================
// MOBILE BURGER MENU
// ============================================================
const burger = document.getElementById('mobile-burger');
const navLinks = document.querySelector('.nav-links');

burger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    burger.classList.toggle('toggle');
});

// Κλείσιμο του μενού όταν πατάς ένα link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        burger.classList.remove('toggle');
    });
});

// Κλείσιμο mobile menu αν κλικ εκτός
document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target) && navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
        burger.classList.remove('toggle');
    }
});

// ============================================================
// TICKER
// ============================================================
const track = document.getElementById('ticker-track');
if (track && typeof brandsData !== 'undefined') {
    [...brandsData, ...brandsData].forEach(b => {
        const el = document.createElement('div');
        el.className = 'ticker-item';
        el.textContent = b;
        track.appendChild(el);
    });
}

// ============================================================
// PRODUCT OVERLAY — COMMAND CENTER LOGIC
// ============================================================

const overlay      = document.getElementById('product-overlay');
const navProducts  = document.getElementById('nav-products');
const ovCatList    = document.getElementById('ov-cat-list');
const ovProductsP  = document.getElementById('ov-products-pane');
const ovActiveCat  = document.getElementById('ov-active-cat-title');
const ovProdCount  = document.getElementById('ov-product-count');
const ovDetailImg  = document.getElementById('ov-detail-img-inner');
const ovDetailCont = document.getElementById('ov-detail-content');
const ovSearch     = document.getElementById('ov-search');
const backBtn      = document.getElementById('ov-back-btn');
const mobileTitle  = document.getElementById('ov-mobile-title');

let activeCategory = null;
let currentView    = 'cats';

// --- 1. OPEN / CLOSE LOGIC ---

function openOverlay() {
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    navProducts.classList.add('overlay-active');

    if (!activeCategory && typeof productsData !== 'undefined') {
        selectCategory(Object.keys(productsData)[0], false);
    }

    // Reset στο αρχικό view
    currentView = 'cats';
    overlay.classList.remove('view-prods', 'view-detail');
    updateMobileUI();
}

function closeOverlay() {
    overlay.classList.remove('open', 'view-prods', 'view-detail');
    document.body.style.overflow = '';
    navProducts.classList.remove('overlay-active');
    currentView = 'cats';
}

navProducts.addEventListener('click', e => {
    e.preventDefault();
    overlay.classList.contains('open') ? closeOverlay() : openOverlay();
});

document.getElementById('hero-products-btn')?.addEventListener('click', e => {
    e.preventDefault();
    openOverlay();
});

document.getElementById('ov-close-btn').addEventListener('click', closeOverlay);
document.getElementById('ov-close-btn-mob')?.addEventListener('click', closeOverlay);

// Κλείσιμο με Escape
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeOverlay();
});

// Κλείσιμο αν κλικ στο backdrop (έξω από το overlay-inner)
overlay.addEventListener('click', e => {
    if (e.target === overlay) closeOverlay();
});

// --- 2. CATEGORY RENDERING ---

function renderCategories() {
    if (typeof productsData === 'undefined') return;
    ovCatList.innerHTML = '';

    Object.entries(productsData).forEach(([catName, catData]) => {
        let total = 0;
        Object.values(catData.subcategories).forEach(sub => total += sub.length);

        const el = document.createElement('div');
        el.className = `ov-cat-item ${catName === activeCategory ? 'active' : ''}`;
        el.innerHTML = `
            <div class="ov-cat-icon">${catData.icon}</div>
            <span>${catName}</span>
            <div class="ov-cat-count">${total}</div>
        `;

        el.addEventListener('click', () => selectCategory(catName, true));

        // Hover μόνο σε desktop
        el.addEventListener('mouseenter', () => {
            if (window.innerWidth > 800) selectCategory(catName, false);
        });

        ovCatList.appendChild(el);
    });
}

function selectCategory(catName, isClick) {
    activeCategory = catName;
    renderCategories();
    renderProducts(catName, ovSearch.value);
    resetDetail();

    if (isClick && window.innerWidth <= 800) {
        currentView = 'prods';
        overlay.classList.add('view-prods');
        overlay.classList.remove('view-detail');
        updateMobileUI();
    }
}

// --- 3. PRODUCT RENDERING ---

function renderProducts(catName, query = '') {
    if (typeof productsData === 'undefined') return;
    const cat = productsData[catName];
    if (!cat) return;

    ovActiveCat.textContent = catName;
    let count = 0;
    let html = '';

    Object.entries(cat.subcategories).forEach(([subName, list]) => {
        const q = query.toLowerCase();
        const filtered = list.filter(p => !q || p.name.toLowerCase().includes(q) || p.range.toLowerCase().includes(q));
        if (filtered.length === 0) return;
        count += filtered.length;

        html += `
            <div class="ov-subcat-section">
                <div class="ov-subcat-title">${subName}</div>
                <div class="ov-product-grid">
        `;
        filtered.forEach((prod, idx) => {
            html += `
                <div class="ov-product-item" data-cat="${catName}" data-sub="${subName}" data-idx="${idx}">
                    <div class="ov-product-name">${prod.name}</div>
                    <div class="ov-product-range">${prod.range}</div>
                    <span class="ov-product-tag">${prod.tag}</span>
                </div>
            `;
        });
        html += `</div></div>`;
    });

    ovProductsP.innerHTML = html || '<div class="ov-empty-msg">Δεν βρέθηκαν προϊόντα.</div>';
    ovProdCount.textContent = `${count} προϊόντα`;

    // Attach listeners
    ovProductsP.querySelectorAll('.ov-product-item').forEach(item => {
        // Hover μόνο σε desktop
        item.addEventListener('mouseenter', () => {
            if (window.innerWidth > 800) {
                showDetail(getProductData(item), item);
            }
        });

        // Click — desktop και mobile
        item.addEventListener('click', () => {
            showDetail(getProductData(item), item);
            if (window.innerWidth <= 800) {
                currentView = 'detail';
                overlay.classList.add('view-detail');
                updateMobileUI();
            }
        });
    });
}

function getProductData(el) {
    const { cat, sub, idx } = el.dataset;
    return productsData[cat].subcategories[sub][parseInt(idx)];
}

// --- 4. DETAIL RENDERING ---

function showDetail(prod, itemEl) {
    ovProductsP.querySelectorAll('.ov-product-item').forEach(i => i.classList.remove('hovered'));
    itemEl.classList.add('hovered');

    const materialsHTML = prod.materials ? `
        <div class="ov-detail-materials">
            <div class="ov-material-label">ΓΚΑΜΑ ΥΛΙΚΩΝ / ΣΥΣΤΗΜΑ</div>
            <ul>${prod.materials.map(m => `<li><span>•</span> ${m}</li>`).join('')}</ul>
        </div>
    ` : '';

    ovDetailImg.innerHTML = `
        <div class="material-preview">
            <div class="material-preview-bg" style="background: linear-gradient(135deg, ${prod.color || '#ff4d0033'} 0%, var(--navy) 100%);"></div>
            <div class="material-preview-info">
                <div class="material-preview-icon">${productsData[itemEl.dataset.cat].icon}</div>
                <div class="material-preview-range">${prod.range}</div>
            </div>
        </div>
    `;

    ovDetailCont.innerHTML = `
        <div class="ov-detail-tag">${prod.tag} — TECHNICAL DATA</div>
        <div class="ov-detail-name">${prod.name}</div>
        <div class="ov-detail-desc">${prod.desc}</div>
        <div class="ov-highlights">
            ${prod.highlights.map(h => `<span class="ov-highlight">${h}</span>`).join('')}
        </div>
        ${materialsHTML}
        <div class="ov-detail-actions">
            <button class="ov-btn-primary">ΤΕΧΝΙΚΟ ΦΥΛΛΑΔΙΟ (PDF)</button>
            <button class="ov-btn-ghost">REQUEST QUOTE</button>
        </div>
    `;
}

function resetDetail() {
    ovDetailImg.innerHTML = `<div class="ov-detail-placeholder"><div class="ov-detail-placeholder-icon">◈</div><div class="ov-detail-placeholder-text">HOVER A PRODUCT</div></div>`;
    ovDetailCont.innerHTML = `<div class="ov-detail-empty"><div class="ov-detail-empty-icon">◈</div><div class="ov-detail-empty-text">TECHNICAL PREVIEW</div></div>`;
}

// --- 5. MOBILE NAVIGATION ---

function updateMobileUI() {
    if (window.innerWidth > 800) return;

    if (currentView === 'cats') {
        if (backBtn) backBtn.style.visibility = 'hidden';
        if (mobileTitle) mobileTitle.textContent = 'ΚΑΤΗΓΟΡΙΕΣ';
    } else if (currentView === 'prods') {
        if (backBtn) backBtn.style.visibility = 'visible';
        if (mobileTitle) mobileTitle.textContent = activeCategory || 'ΠΡΟΪΟΝΤΑ';
    } else if (currentView === 'detail') {
        if (backBtn) backBtn.style.visibility = 'visible';
        if (mobileTitle) mobileTitle.textContent = 'ΛΕΠΤΟΜΕΡΕΙΕΣ';
    }
}

backBtn?.addEventListener('click', () => {
    if (currentView === 'detail') {
        currentView = 'prods';
        overlay.classList.remove('view-detail');
    } else if (currentView === 'prods') {
        currentView = 'cats';
        overlay.classList.remove('view-prods');
    }
    updateMobileUI();
});

// Re-init cursor listeners αν ανοιχτεί το overlay
function refreshCursorListeners() {
    if (isTouchDevice() || !cursor) return;
    document.querySelectorAll('.ov-product-item, .ov-cat-item').forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('active'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
    });
}

// Καλείται κάθε φορά που γίνεται render
const origRenderCategories = renderCategories;
const origRenderProducts = renderProducts;

// --- 6. SEARCH ---
ovSearch.addEventListener('input', e => {
    if (activeCategory) renderProducts(activeCategory, e.target.value);
});

// ============================================================
// PARALLAX HERO — Disabled on mobile
// ============================================================
window.addEventListener('scroll', () => {
    if (window.innerWidth <= 800) return;
    const content = document.querySelector('.hero-content');
    const s = window.scrollY;
    if (content && s < window.innerHeight) {
        content.style.transform = `translateY(${s * 0.18}px)`;
        content.style.opacity = 1 - s / (window.innerHeight * 0.8);
    }
});

// Mouse Parallax για την εικόνα Hero — Disabled on mobile
document.addEventListener('mousemove', (e) => {
    if (window.innerWidth <= 800) return;
    const bg = document.querySelector('.hero-bg');
    if (!bg) return;
    const x = (window.innerWidth  - e.pageX * 2) / 100;
    const y = (window.innerHeight - e.pageY * 2) / 100;
    bg.style.transform = `scale(1.1) translate(${x}px, ${y}px)`;
});

// ============================================================
// AOS
// ============================================================
AOS.init({ duration: 800, easing: 'cubic-bezier(0.16,1,0.3,1)', once: true, offset: 80 });