const API =
  "https://www.promart.pe/api/catalog_system/pub/products/search/?fq=C:/804/805/807/&_from=0&_to=19";

const productsContainer = document.getElementById("products");

// Variables para el modal
const modalOverlay = document.getElementById("modalOverlay");
const modalProductText = document.getElementById("modalProductText");
const continueBtn = document.getElementById("continueBtn");


const openModal = (productName) => {
  modalProductText.textContent = `"${productName}" fue agregado a tu carrito`;
  modalOverlay.classList.add("show");
};

const closeModal = () => {
  modalOverlay.classList.remove("show");
};

continueBtn.addEventListener("click", closeModal);

// Cerrar al hacer click fuera
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});



const getProducts = async () => {
  try {
    const response = await fetch(API);
    const products = await response.json();

    const filteredProducts = products
      .filter((product) => {
        const offer =
          product.items?.[0]?.sellers?.[0]?.commertialOffer;

        if (!offer) return false;

        const listPrice = offer.ListPrice;
        const stock = offer.AvailableQuantity;

        return listPrice >= 500 && stock >= 5;
      })
      .slice(0, 12);

    renderProducts(filteredProducts);
  } catch (error) {
    console.error("Error fetching products:", error);
  }
};


const addProductToCart = (button, sku) => {
 
  const originalText = button.innerHTML;


  button.classList.add("loading");
  button.innerHTML = `<div class="spinner"></div>`;


  setTimeout(() => {
    button.classList.remove("loading");
    button.innerHTML = "Agregado";

    console.log(`Producto: ${sku} agregado al carrito`);

    setTimeout(() => {
      button.innerHTML = originalText;
    }, 2000);

  }, 2000);
};


const renderProducts = (products) => {
  productsContainer.innerHTML = products
    .map((product) => {
      const item = product.items[0];
      const offer = item.sellers[0].commertialOffer;

      const image = item.images[0].imageUrl;
      const name = product.productName;
      const stock = offer.AvailableQuantity;
      const brand = product.brand;
      const sku = product.productId;
      const listPrice = offer.ListPrice;

      return `
        <article class="product-card">
          <img src="${image}" alt="${name}" />
          <h2>${name}</h2>
          <div class="item_container">
          <p class="brand">${brand}</p>
          <p class="sku">${sku}</p>
          </div>
          <div class="stock_container">
          <p class="stock">Stock: ${stock}</p>
          </div>
          <p class="price">S/ ${listPrice.toFixed(2)}</p>
          <div class="item_controls">
          <div class="quantity-wrapper">
        <button id="btnMinus" class="qty-btn">-</button>
        <span id="qtyDisplay">1</span>
        <button id="btnPlus" class="qty-btn">+</button>
        </div>
          <button class="buttonAdd" onclick="addProductToCart(this, '${sku}', '${name}')">Agregar</button>
          </div>
        </article>
      `;
    })
    .join("");
};

getProducts();