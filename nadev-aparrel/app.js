// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    const uploadForm = document.getElementById('uploadForm');
    if (uploadForm) {
        uploadForm.addEventListener('submit', handleFormSubmit);
    }

    const uploadZone = document.querySelector('.upload-zone');
    if (uploadZone) {
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });
        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('dragover');
        });
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length) {
                document.getElementById('productImage').files = files;
                previewImage(document.getElementById('productImage'));
            }
        });
    }
});

// ===== MODAL FUNCTIONS =====
function openUploadModal() {
    const modal = document.getElementById('uploadModal');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeUploadModal() {
    const modal = document.getElementById('uploadModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        const form = document.getElementById('uploadForm');
        if (form) form.reset();
        const uploadPreview = document.getElementById('uploadPreview');
        const uploadPlaceholder = document.getElementById('uploadPlaceholder');
        if (uploadPreview) uploadPreview.classList.add('hidden');
        if (uploadPlaceholder) uploadPlaceholder.classList.remove('hidden');
        delete modal.dataset.editId;
        const modalTitle = document.getElementById('modalTitle');
        const submitBtnText = document.getElementById('submitBtnText');
        if (modalTitle) modalTitle.innerText = 'Add New Product 📸';
        if (submitBtnText) submitBtnText.innerText = 'Save Product';
    }
}

function previewImage(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const previewImg = document.getElementById('previewImg');
            const uploadPreview = document.getElementById('uploadPreview');
            const uploadPlaceholder = document.getElementById('uploadPlaceholder');
            if (previewImg) previewImg.src = e.target.result;
            if (uploadPreview) uploadPreview.classList.remove('hidden');
            if (uploadPlaceholder) uploadPlaceholder.classList.add('hidden');
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// ===== FORM SUBMIT =====
function handleFormSubmit(e) {
    e.preventDefault();
    const modal = document.getElementById('uploadModal');
    const editId = modal.dataset.editId;
    const imageFile = document.getElementById('productImage').files[0];
    let products = JSON.parse(localStorage.getItem('nadev_products')) || [];

    const processSave = (finalImageUrl) => {
        const productData = {
            name: document.getElementById('prodName').value,
            category: document.getElementById('prodCategory').value,
            price: parseInt(document.getElementById('prodPrice').value),
            description: document.getElementById('prodDesc').value,
            image: finalImageUrl
        };

        if (editId) {
            const index = products.findIndex(p => p.id == editId);
            if (index !== -1) products[index] = { ...products[index], ...productData };
            showToast('Produk berhasil diupdate! ✨');
        } else {
            productData.id = Date.now();
            productData.date = new Date().toISOString();
            products.push(productData);
            showToast('Produk berhasil ditambahkan! 🎉');
        }

        localStorage.setItem('nadev_products', JSON.stringify(products));
        closeUploadModal();
        renderProducts();
    };

    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function (event) { processSave(event.target.result); };
        reader.readAsDataURL(imageFile);
    } else {
        if (editId) {
            const oldProduct = products.find(p => p.id == editId);
            processSave(oldProduct ? oldProduct.image : 'https://placehold.co/400x400?text=No+Image');
        } else {
            showToast('Please upload an image! 📸');
        }
    }
}

// ===== FILTER =====
function filterProducts(category) {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    renderProducts(category);
}