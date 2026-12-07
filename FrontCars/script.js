

const API_URL = 'http://localhost:2002/cars';

const carsList = document.getElementById('carsList');
const catalogTitle = document.getElementById('catalogTitle');
const statusMessage = document.getElementById('statusMessage');
const formSection = document.getElementById('formSection');
const formTitle = document.getElementById('formTitle');
const carForm = document.getElementById('carForm');
const saveBtn = document.getElementById('saveBtn');

const carFields = [
    'manufacturer', 'model', 'year', 'bodyType',
    'fuelType', 'transmission', 'price', 'imageURL'
];

let cars = [];
let favoriteIds = JSON.parse(localStorage.getItem('favoriteCars') || '[]');
let showingFavorites = false;
let editingCarId = null;

// GET – pasiimti sar is serverio
async function loadCars() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Nepavyko gauti automobilių sąrašo.');
        }

        cars = await response.json();
        localStorage.setItem('carsCatalog', JSON.stringify(cars));
        statusMessage.textContent = '';
        displayCars();
    } catch (error) {
        const savedCars = localStorage.getItem('carsCatalog');

        if (savedCars !== null) {
            cars = JSON.parse(savedCars);
            statusMessage.textContent = 'Serveris nepasiekiamas. Rodoma išsaugota kopija.';
        } else {
            statusMessage.textContent = 'Nepavyko gauti automobilių. Patikrink, ar serveris veikia.';
        }

        displayCars();
    }
}

function addDetail(card, text) {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    card.appendChild(paragraph);
}

function displayCars() {
    carsList.textContent = '';
    let visibleCars = cars;

    if (showingFavorites) {
        visibleCars = cars.filter((car) => favoriteIds.includes(car.id));
    }

    if (visibleCars.length === 0) {
        carsList.textContent = showingFavorites
            ? 'Dar nepasirinkai megstamiausis automobiliu.'
            : 'Kataloge nera automobiliu.';
        return;
    }

    visibleCars.forEach((car) => {
        const card = document.createElement('article');
        card.className = 'car-card';

        const isFavorite = favoriteIds.includes(car.id);
        if (isFavorite) {
            card.classList.add('favorite');
        }

        const photo = document.createElement('img');
        photo.alt = `${car.manufacturer} ${car.model}`;

        const noPhoto = document.createElement('div');
        noPhoto.className = 'no-photo';
        noPhoto.textContent = 'Nuotrauka nepasiekiama';

        photo.addEventListener('error', () => {
            photo.replaceWith(noPhoto);
        });

        if (car.imageURL) {
            card.appendChild(photo);
            photo.src = car.imageURL;
        } else {
            card.appendChild(noPhoto);
        }

        const title = document.createElement('h3');
        title.textContent = `${car.manufacturer} ${car.model}`;
        card.appendChild(title);

        addDetail(card, `Metai: ${car.year}`);
        addDetail(card, `Kėbulo tipas: ${car.bodyType}`);
        addDetail(card, `Kuras: ${car.fuelType}`);
        addDetail(card, `Pavarų dėžė: ${car.transmission}`);
        addDetail(card, `Kaina: ${car.price} €`);

        const favoriteBtn = document.createElement('button');
        favoriteBtn.textContent = isFavorite ? '★ Pasalinti is megstamiausiu' : '☆ i megstamiausius';
        favoriteBtn.addEventListener('click', () => {
            if (isFavorite) {
                favoriteIds = favoriteIds.filter((id) => id !== car.id);
            } else {
                favoriteIds.push(car.id);
            }

            localStorage.setItem('favoriteCars', JSON.stringify(favoriteIds));
            displayCars();
        });

        const editBtn = document.createElement('button');
        editBtn.textContent = 'Redaguoti';
        editBtn.addEventListener('click', () => {
            editingCarId = car.id;
            formTitle.textContent = 'Redaguoti automobilį';

            carFields.forEach((field) => {
                carForm.elements[field].value = car[field] ?? '';
            });

            formSection.hidden = false;
            formSection.scrollIntoView();
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Ištrinti';
        deleteBtn.addEventListener('click', () => deleteCar(car.id));

        const actions = document.createElement('div');
        actions.className = 'actions';
        actions.append(favoriteBtn, editBtn, deleteBtn);

        card.appendChild(actions);
        carsList.appendChild(card);
    });
}

function closeForm() {
    carForm.reset();
    editingCarId = null;
    formSection.hidden = true;
}

document.getElementById('addBtn').addEventListener('click', () => {
    closeForm();
    formTitle.textContent = 'Pridėti automobilį';
    formSection.hidden = false;
    formSection.scrollIntoView();
});

document.getElementById('cancelBtn').addEventListener('click', closeForm);

document.getElementById('allBtn').addEventListener('click', () => {
    showingFavorites = false;
    catalogTitle.textContent = 'Visi automobiliai';
    displayCars();
});

document.getElementById('favoritesBtn').addEventListener('click', () => {
    showingFavorites = true;
    catalogTitle.textContent = 'Megstamiausi';
    displayCars();
});

// POST – pridėti, PUT – redaguoti
carForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const carData = {};

    for (const field of carFields) {
        const input = carForm.elements[field];
        const value = input.value.trim();

        if (value === '') {
            alert('Užpildyk visus laukus.');
            input.focus();
            return;
        }

        carData[field] = value;
    }

    carData.year = Number(carData.year);
    carData.price = Number(carData.price);

    if (!Number.isInteger(carData.year) || carData.year < 1 ||
        !Number.isFinite(carData.price) || carData.price < 0) {
        alert('Metai turi būti teigiamas sveikasis skaicius, o kaina negali buti neigiama.');
        return;
    }

    let method = 'POST';
    let url = API_URL;

    if (editingCarId !== null) {
        method = 'PUT';
        url = `${API_URL}/${editingCarId}`;
    } else {
        carData.type = carData.bodyType; // Tavo POST maršrutas skaito lauką „type“.
    }

    saveBtn.disabled = true;

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(carData)
        });

        if (!response.ok) {
            throw new Error(`Nepavyko issaugoti automobilio (${response.status}).`);
        }

        closeForm();
        showingFavorites = false;
        catalogTitle.textContent = 'Visi automobiliai';
        await loadCars();
    } catch (error) {
        alert(error.message);
    } finally {
        saveBtn.disabled = false;
    }
});

// DELETE – pašalinti automobilį
async function deleteCar(id) {
    if (!confirm('Ar tikrai nori istrinti automobili?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`Nepavyko istrinti automobilio (${response.status}).`);
        }

        favoriteIds = favoriteIds.filter((favoriteId) => favoriteId !== id);
        localStorage.setItem('favoriteCars', JSON.stringify(favoriteIds));

        if (editingCarId === id) {
            closeForm();
        }

        await loadCars();
    } catch (error) {
        alert(error.message);
    }
}

loadCars();