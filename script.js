// ================= STATE & STORAGE =================
let state = {
    user: { name: '', bio: '', avatar: '', rank: 'Beginner', uploads: 0, lang: 'en', joined: false },
    artworks: []
};

window.onload = function() {
    const savedData = localStorage.getItem('artello_data');
    if (savedData) {
        state = JSON.parse(savedData);
        if (state.user.joined) restoreSession();
    }
};

function saveState() {
    localStorage.setItem('artello_data', JSON.stringify(state));
}

// ================= REGISTRATION =================
const avatarInput = document.getElementById('regAvatar');
const avatarPreview = document.getElementById('avatarPreview');
let tempAvatarSrc = "";

avatarInput.addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        if (file.size > 2000000) return alert("Image too large (Max 2MB).");
        const reader = new FileReader();
        reader.onload = function(e) {
            tempAvatarSrc = e.target.result;
            avatarPreview.src = tempAvatarSrc;
            avatarPreview.classList.remove('hidden');
        }
        reader.readAsDataURL(file);
    }
});

function registerUser() {
    const name = document.getElementById('regName').value;
    const bio = document.getElementById('regBio').value;
    if(!name || !bio || tempAvatarSrc === "") return alert("Please fill all fields.");

    state.user.name = name;
    state.user.bio = bio;
    state.user.avatar = tempAvatarSrc;
    state.user.joined = true;
    saveState();
    restoreSession();
}

function restoreSession() {
    document.getElementById('navName').innerText = state.user.name;
    document.getElementById('navRank').innerText = state.user.rank;
    document.getElementById('navAvatar').src = state.user.avatar;
    document.getElementById('profileName').innerText = state.user.name;
    document.getElementById('profileBio').innerText = state.user.bio;
    document.getElementById('profileAvatar').src = state.user.avatar;
    document.getElementById('profileRank').innerText = state.user.rank;
    document.getElementById('statUploads').innerText = state.user.uploads;

    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    renderGallery();
}

// ================= UPLOAD & RANK =================
function openUploadModal() { document.getElementById('uploadModal').classList.remove('hidden'); }
function closeUploadModal() { document.getElementById('uploadModal').classList.add('hidden'); }

document.getElementById('artFile').addEventListener('change', function(){
    if(this.files[0]) document.getElementById('fileName').innerText = this.files[0].name;
});

function submitArt() {
    const fileInput = document.getElementById('artFile');
    const title = document.getElementById('artTitle').value;
    const time = document.getElementById('artTime').value;
    const tools = document.getElementById('artTools').value;
    const isSale = document.getElementById('artSale').checked;

    if(!fileInput.files[0] || !title) return alert("Image and Title are required.");
    if(fileInput.files[0].size > 2000000) return alert("Image too large (Max 2MB).");

    const reader = new FileReader();
    reader.onload = function(e) {
        const newArt = {
            id: Date.now(),
            img: e.target.result,
            title: title,
            time: time,
            tools: tools,
            forSale: isSale,
            artist: state.user.name,
            rank: state.user.rank
        };
        state.artworks.unshift(newArt);
        state.user.uploads++;
        updateRank();
        saveState();
        renderGallery();
        closeUploadModal();
        toggleProfilePage();
        document.getElementById('artTitle').value = '';
    };
    reader.readAsDataURL(fileInput.files[0]);
}

function updateRank() {
    let newRank = 'Beginner';
    if(state.user.uploads >= 5) newRank = 'Elite';
    if(state.user.uploads >= 10) newRank = 'Pro';
    if(state.user.rank !== newRank) {
        state.user.rank = newRank;
        alert(`🎉 Promoted to ${newRank}!`);
    }
    document.getElementById('navRank').innerText = state.user.rank;
    document.getElementById('profileRank').innerText = state.user.rank;
}

// ================= RENDER & UTILS =================
function createArtCard(art) {
    return `
        <div class="art-card bg-white group">
            <div class="relative w-full">
                <img src="${art.img}" class="w-full h-auto block" alt="${art.title}">
                <div class="overlay-shield"></div>
                <div class="watermark">Artello • ${art.artist}</div>
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4 z-30">
                    <h4 class="text-white font-bold text-lg translate-y-4 group-hover:translate-y-0 transition duration-300">${art.title}</h4>
                    <div class="flex justify-between items-center mt-2 translate-y-4 group-hover:translate-y-0 transition duration-300 delay-75">
                        <span class="text-gray-300 text-xs"><i class="fa-regular fa-clock"></i> ${art.time || '?'}</span>
                        ${art.forSale ? '<span class="bg-green-500 text-white text-[10px] px-2 py-0.5 rounded">FOR SALE</span>' : ''}
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderGallery() {
    const grid = document.getElementById('masonryGrid');
    const profileGrid = document.getElementById('profileGallery');
    grid.innerHTML = state.artworks.map(art => createArtCard(art)).join('');
    
    const myArt = state.artworks.filter(a => a.artist === state.user.name);
    if(profileGrid) {
        profileGrid.innerHTML = myArt.length ? myArt.map(art => createArtCard(art)).join('') : '<p class="text-gray-400 col-span-full text-center py-10">No art uploaded yet.</p>';
    }
    document.getElementById('emptyState').classList.toggle('hidden', state.artworks.length > 0);
}

function toggleProfilePage() {
    document.getElementById('profileView').classList.toggle('hidden');
    renderGallery();
}

function alertDisclaimer() {
    alert("LEGAL DISCLAIMER:\nArtello protects your art technically, but we are not responsible for external theft.");
}

function toggleLang() {
    // Basic Toggle Logic for Demo
    state.user.lang = state.user.lang === 'en' ? 'ar' : 'en';
    document.getElementById('langBtnText').innerText = state.user.lang === 'en' ? 'العربية' : 'English';
    document.documentElement.dir = state.user.lang === 'en' ? 'ltr' : 'rtl';
    saveState();
}

// 3D Logo Logic
function initTilt(id) {
    const el = document.getElementById(id);
    if(!el) return;
    const txt = el.querySelector('.logo-3d');
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        txt.style.transform = `perspective(500px) rotateX(${((y - rect.height/2)/rect.height)*-20}deg) rotateY(${((x - rect.width/2)/rect.width)*20}deg)`;
    });
    el.addEventListener('mouseleave', () => txt.style.transform = 'perspective(500px) rotateX(0) rotateY(0)');
}
initTilt('loginLogo');
initTilt('navLogo');