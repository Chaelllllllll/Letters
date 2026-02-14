// ==========================
// API BASE URL CONFIGURATION
// ==========================
const API_BASE_URL = window.location.origin; // Automatically uses current server

// ==========================
// DOM ELEMENTS
// ==========================
const tabBtns = document.querySelectorAll('.tab-btn');
const sections = document.querySelectorAll('.section');
const heartsContainer = document.getElementById('heartsContainer');

// Letters Section
const addLetterBtn = document.getElementById('addLetterBtn');
const letterModal = document.getElementById('letterModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const letterForm = document.getElementById('letterForm');
const lettersGrid = document.getElementById('lettersGrid');
const readLetterModal = document.getElementById('readLetterModal');
const closeReadModalBtn = document.getElementById('closeReadModalBtn');

// Photobooth Section
const uploadArea = document.getElementById('uploadArea');
const photoInput = document.getElementById('photoInput');
const uploadPlaceholder = document.getElementById('uploadPlaceholder');
const uploadedPhoto = document.getElementById('uploadedPhoto');
const frameOptions = document.querySelectorAll('.frame-option');
const savePhotoBtn = document.getElementById('savePhotoBtn');
const photosGallery = document.getElementById('photosGallery');

// Loading
const loading = document.getElementById('loading');

// ==========================
// STATE
// ==========================
let currentFrame = 'hearts';
let uploadedPhotoData = null;

// ==========================
// API HELPER FUNCTIONS
// ==========================
async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Request failed');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ==========================
// BACKGROUND HEARTS ANIMATION
// ==========================
function createFloatingHeart() {
    const hearts = ['❤️', '💕', '💖', '💗', '💓', '💝'];
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    heart.style.left = Math.random() * 100 + '%';
    heart.style.animationDuration = (Math.random() * 3 + 4) + 's';
    heart.style.fontSize = (Math.random() * 15 + 15) + 'px';
    heartsContainer.appendChild(heart);

    setTimeout(() => heart.remove(), 7000);
}

setInterval(createFloatingHeart, 1200);

// ==========================
// TAB NAVIGATION
// ==========================
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const targetTab = btn.dataset.tab;
        
        // Update active tab button
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Update active section
        sections.forEach(section => {
            if (section.id === targetTab + 'Section') {
                section.classList.add('active');
            } else {
                section.classList.remove('active');
            }
        });

        // Load data when switching tabs
        if (targetTab === 'letters') {
            loadLetters();
        } else if (targetTab === 'photobooth') {
            loadPhotos();
        }
    });
});

// ==========================
// LOVE LETTERS FUNCTIONALITY
// ==========================

// Show letter form modal
addLetterBtn.addEventListener('click', () => {
    letterModal.classList.add('show');
    letterForm.reset();
});

// Close letter form modal
closeModalBtn.addEventListener('click', () => {
    letterModal.classList.remove('show');
});

// Close read letter modal
closeReadModalBtn.addEventListener('click', () => {
    readLetterModal.classList.remove('show');
});

// Close modals on outside click
letterModal.addEventListener('click', (e) => {
    if (e.target === letterModal) {
        letterModal.classList.remove('show');
    }
});

readLetterModal.addEventListener('click', (e) => {
    if (e.target === readLetterModal) {
        readLetterModal.classList.remove('show');
    }
});

// Submit letter form
letterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const letterData = {
        title: document.getElementById('letterTitle').value,
        excerpt: document.getElementById('letterExcerpt').value,
        recipient: document.getElementById('letterRecipient').value,
        content: document.getElementById('letterContent').value,
        author: document.getElementById('letterAuthor').value
    };

    await saveLetter(letterData);
});

// Save letter via API
async function saveLetter(letterData) {
    showLoading();
    
    try {
        const result = await apiRequest('/api/letters', {
            method: 'POST',
            body: JSON.stringify(letterData)
        });

        if (result.success) {
            showSuccessMessage('Letter saved! 💕');
            letterModal.classList.remove('show');
            await loadLetters();
        }
    } catch (error) {
        console.error('Error saving letter:', error);
        alert('Error saving letter. Please try again.');
    } finally {
        hideLoading();
    }
}

// Load letters from API
async function loadLetters() {
    showLoading();
    
    try {
        const result = await apiRequest('/api/letters');
        
        if (result.success) {
            displayLetters(result.data);
        }
    } catch (error) {
        console.error('Error loading letters:', error);
        lettersGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #ff69b4;">
                <p style="font-size: 20px;">⚠️ Error loading letters</p>
                <p style="margin-top: 10px;">Please refresh the page or check your connection.</p>
            </div>
        `;
    } finally {
        hideLoading();
    }
}

// Display letters in grid
function displayLetters(letters) {
    lettersGrid.innerHTML = '';
    
    if (letters.length === 0) {
        lettersGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #ff69b4;">
                <p style="font-size: 20px;">📝 No love letters yet!</p>
                <p style="margin-top: 10px;">Click "Write a Love Letter" to create your first one.</p>
            </div>
        `;
        return;
    }

    letters.forEach(letter => {
        const card = createLetterCard(letter);
        lettersGrid.appendChild(card);
    });
}

// Create letter card element
function createLetterCard(letter) {
    const card = document.createElement('div');
    card.className = 'letter-card';
    
    const date = new Date(letter.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });

    card.innerHTML = `
        <h3 class="letter-card-title">${escapeHtml(letter.title)}</h3>
        <p class="letter-card-excerpt">${escapeHtml(letter.excerpt)}</p>
        <div class="letter-card-meta">
            <span>To: ${escapeHtml(letter.recipient)}</span>
            <span>${date}</span>
        </div>
        <button class="read-btn" onclick="readLetter('${letter.id}')">
            💌 Read Letter
        </button>
    `;

    return card;
}

// Read letter (show in modal)
window.readLetter = async function(letterId) {
    showLoading();
    
    try {
        const result = await apiRequest(`/api/letters/${letterId}`);

        if (result.success && result.data) {
            const letter = result.data;
            
            document.getElementById('readLetterTitle').textContent = letter.title;
            document.getElementById('readLetterRecipient').textContent = letter.recipient;
            document.getElementById('readLetterContent').textContent = letter.content;
            document.getElementById('readLetterAuthor').textContent = letter.author;
            
            const date = new Date(letter.created_at).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });
            document.getElementById('readLetterDate').textContent = date;
            
            readLetterModal.classList.add('show');
            createHeartBurst();
        }
    } catch (error) {
        console.error('Error reading letter:', error);
        alert('Error loading letter.');
    } finally {
        hideLoading();
    }
};

// ==========================
// PHOTOBOOTH FUNCTIONALITY
// ==========================

// Upload area click
uploadArea.addEventListener('click', () => {
    photoInput.click();
});

// Handle photo upload
photoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
            uploadedPhotoData = event.target.result;
            uploadedPhoto.src = uploadedPhotoData;
            uploadedPhoto.style.display = 'block';
            uploadPlaceholder.style.display = 'none';
            applyFrame(currentFrame);
        };
        reader.readAsDataURL(file);
    }
});

// Frame selection
frameOptions.forEach(option => {
    option.addEventListener('click', () => {
        frameOptions.forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');
        currentFrame = option.dataset.frame;
        applyFrame(currentFrame);
    });
});

// Apply frame to upload area
function applyFrame(frame) {
    uploadArea.className = 'upload-area';
    uploadArea.classList.add(`frame-${frame}`);
}

// Save photo
savePhotoBtn.addEventListener('click', async () => {
    if (!uploadedPhotoData) {
        alert('Please upload a photo first! 📸');
        return;
    }

    await savePhoto({
        image_data: uploadedPhotoData,
        frame_type: currentFrame
    });
});

// Save photo via API
async function savePhoto(photoData) {
    showLoading();
    
    try {
        const result = await apiRequest('/api/photos', {
            method: 'POST',
            body: JSON.stringify(photoData)
        });

        if (result.success) {
            showSuccessMessage('Photo saved! 📸');
            resetPhotoUpload();
            await loadPhotos();
        }
    } catch (error) {
        console.error('Error saving photo:', error);
        alert('Error saving photo. Please try again.');
    } finally {
        hideLoading();
    }
}

// Reset photo upload
function resetPhotoUpload() {
    uploadedPhotoData = null;
    uploadedPhoto.style.display = 'none';
    uploadPlaceholder.style.display = 'flex';
    photoInput.value = '';
    uploadArea.className = 'upload-area';
    applyFrame(currentFrame);
}

// Load photos from API
async function loadPhotos() {
    showLoading();
    
    try {
        const result = await apiRequest('/api/photos');
        
        if (result.success) {
            displayPhotos(result.data);
        }
    } catch (error) {
        console.error('Error loading photos:', error);
        photosGallery.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 20px; color: #ff69b4;">
                <p>⚠️ Error loading photos. Please refresh the page.</p>
            </div>
        `;
    } finally {
        hideLoading();
    }
}

// Display photos in gallery
function displayPhotos(photos) {
    if (photos.length === 0) {
        photosGallery.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 20px; color: #ff69b4;">
                <p>No photos yet! Upload your first memory above. 📸</p>
            </div>
        `;
        return;
    }

    photosGallery.innerHTML = photos.map(photo => `
        <div class="photo-item frame-${photo.frame_type}">
            <img src="${photo.image_data}" alt="Memory">
        </div>
    `).join('');
}

// ==========================
// UTILITY FUNCTIONS
// ==========================

// Show loading spinner
function showLoading() {
    loading.style.display = 'flex';
}

// Hide loading spinner
function hideLoading() {
    loading.style.display = 'none';
}

// Show success message
function showSuccessMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #ff69b4, #ff1493);
        color: white;
        padding: 15px 30px;
        border-radius: 50px;
        font-weight: bold;
        z-index: 10000;
        box-shadow: 0 5px 20px rgba(255, 20, 147, 0.4);
        animation: slideDown 0.5s ease;
    `;
    messageDiv.textContent = message;
    document.body.appendChild(messageDiv);

    setTimeout(() => {
        messageDiv.style.animation = 'slideUp 0.5s ease';
        setTimeout(() => messageDiv.remove(), 500);
    }, 3000);
}

// Create heart burst effect
function createHeartBurst() {
    const hearts = ['❤️', '💕', '💖', '💗', '💓', '💝'];
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    for (let i = 0; i < 15; i++) {
        const heart = document.createElement('div');
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        heart.style.position = 'fixed';
        heart.style.left = centerX + 'px';
        heart.style.top = centerY + 'px';
        heart.style.fontSize = (Math.random() * 20 + 20) + 'px';
        heart.style.pointerEvents = 'none';
        heart.style.zIndex = '9999';
        
        const angle = (Math.PI * 2 * i) / 15;
        const velocity = Math.random() * 150 + 100;
        const tx = Math.cos(angle) * velocity;
        const ty = Math.sin(angle) * velocity;

        document.body.appendChild(heart);

        heart.animate([
            { transform: 'translate(0, 0) scale(0)', opacity: 1 },
            { transform: `translate(${tx}px, ${ty}px) scale(1)`, opacity: 0 }
        ], {
            duration: 1500,
            easing: 'ease-out'
        });

        setTimeout(() => heart.remove(), 1500);
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==========================
// INITIALIZATION
// ==========================
document.addEventListener('DOMContentLoaded', () => {
    // Check server health
    apiRequest('/api/health')
        .then(result => {
            console.log('✅ Server connected:', result.message);
        })
        .catch(error => {
            console.error('❌ Server connection failed:', error);
        });

    // Load initial data
    loadLetters();
    
    // Welcome animation
    setTimeout(createHeartBurst, 500);
    
    // Apply initial frame
    applyFrame(currentFrame);
});
