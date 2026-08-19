// Add image handling function
function handleImageUpload(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const imageData = e.target.result;
            localStorage.setItem('profileImage', imageData);
            
            // Update preview
            const previewImage = document.getElementById('profile-preview');
            if (previewImage) {
                previewImage.src = imageData;
                previewImage.style.display = 'block';
            }
            
            resolve(imageData);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Add event listener for image upload
document.getElementById('profilePhoto')?.addEventListener('change', function(e) {
    if (e.target.files && e.target.files[0]) {
        handleImageUpload(e.target.files[0]);
    }
});