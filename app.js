const uploadArea = document.getElementById('uploadArea');
const imageInput = document.getElementById('imageInput');
const previewImage = document.getElementById('previewImage');
const commandInput = document.getElementById('commandInput');
const editButton = document.getElementById('editButton');
const resultSection = document.getElementById('resultSection');
const resultImage = document.getElementById('resultImage');
const downloadButton = document.getElementById('downloadButton');
const resetButton = document.getElementById('resetButton');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const chips = document.querySelectorAll('.chip');

let currentImageFile = null;

// Upload area click handler
uploadArea.addEventListener('click', () => {
    imageInput.click();
});

// Drag and drop handlers
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#764ba2';
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = '#667eea';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#667eea';
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        handleImageSelect(file);
    }
});

// File input change handler
imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        handleImageSelect(file);
    }
});

// Handle image selection
function handleImageSelect(file) {
    currentImageFile = file;
    const reader = new FileReader();
    
    reader.onload = (e) => {
        previewImage.src = e.target.result;
        previewImage.style.display = 'block';
        document.querySelector('.upload-placeholder').style.display = 'none';
        editButton.disabled = false;
        hideError();
    };
    
    reader.readAsDataURL(file);
}

// Example command chips click handler
chips.forEach(chip => {
    chip.addEventListener('click', () => {
        commandInput.value = chip.textContent;
        commandInput.focus();
    });
});

// Edit button handler
editButton.addEventListener('click', async () => {
    if (!currentImageFile || !commandInput.value.trim()) {
        showError('Please upload an image and enter a command.');
        return;
    }

    hideError();
    showLoading();
    hideResult();

    try {
        const formData = new FormData();
        formData.append('image', currentImageFile);
        formData.append('command', commandInput.value.trim());

        const response = await fetch('/api/edit-image', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to edit image');
        }

        // Display result
        resultImage.src = data.editedImageUrl;
        showResult();
        
    } catch (err) {
        showError(err.message || 'An error occurred while processing your image.');
    } finally {
        hideLoading();
    }
});

// Download button handler
downloadButton.addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = resultImage.src;
    link.download = 'edited-image.png';
    link.click();
});

// Reset button handler
resetButton.addEventListener('click', () => {
    currentImageFile = null;
    imageInput.value = '';
    previewImage.src = '';
    previewImage.style.display = 'none';
    document.querySelector('.upload-placeholder').style.display = 'block';
    commandInput.value = '';
    editButton.disabled = true;
    hideResult();
    hideError();
});

// Enter key handler
commandInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !editButton.disabled) {
        editButton.click();
    }
});

function showLoading() {
    loading.style.display = 'block';
    editButton.disabled = true;
}

function hideLoading() {
    loading.style.display = 'none';
    editButton.disabled = false;
}

function showResult() {
    resultSection.style.display = 'block';
}

function hideResult() {
    resultSection.style.display = 'none';
}

function showError(message) {
    error.textContent = message;
    error.style.display = 'block';
}

function hideError() {
    error.style.display = 'none';
}
