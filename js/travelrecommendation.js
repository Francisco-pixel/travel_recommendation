const 
    d = document,
    $ = a => d.querySelector(a),
    $$ = a => d.querySelectorAll(a);

const DOM_SELECTOR = {
    "SEARCHBTN": "searchbtn",
    "CLEARBTN": "clearbtn",
    "RESULTCONTAINER": "resultContainer",
    "DROPDOWN": "dropdown",
    "CLOSE_BTN": "close-btn",
    "SEARCHINPUT": "searchinput",
    "RESULT_IMG": "result-img",
    "RESULT_INFO": "result-info"
};
const EVENT_SELECTOR = {
    "CLICK": "click",
    "KEYPRESS": "keypress"
};
const searchBtn = $(`#${DOM_SELECTOR.SEARCHBTN}`);
const clearBtn = $(`#${DOM_SELECTOR.CLEARBTN}`);
const resultContainer = $(`#${DOM_SELECTOR.RESULTCONTAINER}`);
const dropdown = $(`#${DOM_SELECTOR.DROPDOWN}`);
const closeBtn = $(`#${DOM_SELECTOR.CLOSE_BTN}`);
const searchInput = $(`#${DOM_SELECTOR.SEARCHINPUT}`);

const APIS = {
    'TRAVEL_RECOMENDATION': './data/travelrecommendation.json'
}

let allData = null;


const clearSearch = () => {
    searchInput.value = "";
    hideDropdown();
    clearResults();
};

const showDropdown = () => dropdown.style.display = "block";
const hideDropdown = () => dropdown.style.display = "none";
const clearResults = () => resultContainer.innerHTML = "";


const createResultCard = (item) => {
    const card = document.createElement("div");
    card.className = "result-card";
    card.innerHTML = `
        <img src="${item.imageUrl}" alt="${item.name}" class="${DOM_SELECTOR.RESULT_IMG}">
        <div class="${DOM_SELECTOR.RESULT_INFO}">
            <h3>${item.name}</h3>
            <p>${item.description}</p>
        </div>
    `;
    return card;
};


const showResults = (items) => {
    clearResults();
    if (items.length === 0) {
        showError();
        return;
    }

    items.forEach(item => {
        resultContainer.appendChild(createResultCard(item));
    });
    showDropdown();
};

const showError = () => {
    clearResults();
    resultContainer.innerHTML = `<p class="notfound">Sorry, we can't find your search</p>`;
    showDropdown();
};


const performSearch = () => {
    if (!allData) return;

    const query = searchInput.value.trim().toLowerCase();
    if (!query) {
        hideDropdown();
        return;
    }

    const results = [];

    
    if (query === "beaches" || query === "beach") {
        results.push(...allData.beaches);
    } else if (query === "temples" || query === "temple") {
        results.push(...allData.temples);
    } else {
        
        allData.countries.forEach(country => {
            country.cities.forEach(city => {
                if (city.name.toLowerCase().includes(query)) {
                    results.push(city);
                }
            });
        });

        
        allData.temples.forEach(temple => {
            if (temple.name.toLowerCase().includes(query)) {
                results.push(temple);
            }
        });

        allData.beaches.forEach(beach => {
            if (beach.name.toLowerCase().includes(query)) {
                results.push(beach);
            }
        });
    }

    showResults(results);
};


fetch(`${APIS.TRAVEL_RECOMENDATION}?t=${Date.now()}`)
    .then(res => {
        if (!res.ok) throw new Error("Failed to load data");
        return res.json();
    })
    .then(data => {
        allData = data;
        console.log("Data loaded:", allData);
    })
    .catch(err => {
        console.error(err);
        resultContainer.innerHTML = `<p class="error">Error loading data. Please try again later.</p>`;
    });


d.addEventListener(`${EVENT_SELECTOR.CLICK}`, e => {
  if(e.target.matches(`#${DOM_SELECTOR.SEARCHBTN}`)){
    performSearch();
  }
  if([`#${DOM_SELECTOR.CLEARBTN}`,`#${DOM_SELECTOR.CLOSE_BTN}`].some(selector => e.target.matches(selector))){
    clearSearch();
  }
})

// Permitir buscar con Enter
searchInput.addEventListener(`${EVENT_SELECTOR.KEYPRESS}`, e => {
    if (e.key === "Enter") performSearch();
});

// Cerrar al hacer clic fuera
document.addEventListener(`${EVENT_SELECTOR.CLICK}`, e => {
    if (!dropdown.contains(e.target) && e.target !== searchBtn && e.target !== searchInput) {
        hideDropdown();
    }
});