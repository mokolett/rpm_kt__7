function initApp() {
  const searchFormContainer = document.querySelector('.search-form-container');
  const travelsContainer = document.querySelector('.travels');
  const travelsNumberContainer = document.querySelector('.travels-number');
  
  let allTravels = [];

  const form = document.createElement('form');
  form.className = 'search-form';
  form.innerHTML = `
    <button type="submit" class="show-all-button">Показать всё</button>
    <label for="price_min">Цена от:</label>
    <input type="number" name="price_min" id="price_min" class="price-input" placeholder="Например, 10 000" min="0" />
    <label for="price_max">Цена до:</label>
    <input type="number" name="price_max" id="price_max" class="price-input" placeholder="Например, 100 000" min="0" />
    <button type="button" class="search-button">Применить фильтр</button>
  `;
  
  searchFormContainer.appendChild(form);

  const showAllButton = form.querySelector('.show-all-button');
  const priceMinInput = form.querySelector('#price_min');
  const priceMaxInput = form.querySelector('#price_max');
  const searchButton = form.querySelector('.search-button');

  function renderTravelsWithCheapest(travelsToRender) {
    travelsContainer.innerHTML = '';
    
    if (travelsToRender.length === 0) {
      travelsContainer.innerHTML = '<p>Ничего не найдено</p>';
      return;
    }
    
    const minPrice = Math.min(...travelsToRender.map(travel => travel.price));
    
    travelsToRender.forEach(travel => {
      const card = document.createElement('div');
      card.className = 'card';
      
      const imgUrl = travel.images && travel.images[0] ? travel.images[0] : '';
      
      card.innerHTML = `
        <img src="${imgUrl}" alt="${travel.title}" />
        <div class="card-body">
          <h5 class="card-title">${travel.title}</h5>
          <p class="card-text">${travel.description}</p>
          <h3 class="card-text">От ${travel.price} ₽</h3>
        </div>
      `;
      
      if (travel.price === minPrice) {
        const priceElement = card.querySelector('.card-text:last-child');
        if (priceElement) {
          priceElement.classList.add('text-success');
        }
      }
      
      travelsContainer.appendChild(card);
    });
  }

  function filterTravelsWithCheapest() {
    const priceMin = parseFloat(priceMinInput.value);
    const priceMax = parseFloat(priceMaxInput.value);
    
    let filteredTravels = [...allTravels];
    
    if (!isNaN(priceMin)) {
      filteredTravels = filteredTravels.filter(travel => travel.price >= priceMin);
    }
    
    if (!isNaN(priceMax)) {
      filteredTravels = filteredTravels.filter(travel => travel.price <= priceMax);
    }
    
    renderTravelsWithCheapest(filteredTravels);
    
    if (travelsNumberContainer) {
      travelsNumberContainer.textContent = `Найдено: ${filteredTravels.length}`;
    }
  }

  async function loadAllTravelsWithCheapest() {
    try {
      const response = await fetch('/travels');
      
      if (!response.ok) {
        throw new Error('Ошибка загрузки данных');
      }
      
      const data = await response.json();
      allTravels = data;
      
      renderTravelsWithCheapest(data);
      
      priceMinInput.value = '';
      priceMaxInput.value = '';
      
      if (travelsNumberContainer) {
        travelsNumberContainer.textContent = `Найдено: ${data.length}`;
      }
    } catch (error) {
      travelsContainer.innerHTML = '<p class="error">Ошибка загрузки данных</p>';
      if (travelsNumberContainer) {
        travelsNumberContainer.textContent = 'Найдено: 0';
      }
    }
  }

  showAllButton.addEventListener('click', loadAllTravelsWithCheapest);
  searchButton.addEventListener('click', filterTravelsWithCheapest);
}

export default initApp;