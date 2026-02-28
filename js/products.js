// js/products.js

const productList = document.getElementById("product-list");

// Fetch products from backend
async function fetchProducts() {
  try {
    const res = await fetch("http://localhost:5000/api/products");
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const products = await res.json();

    if (!Array.isArray(products)) {
      throw new Error("Invalid products data received from server");
    }

    displayProducts(products);
  } catch (err) {
    console.error("Error fetching products:", err);
    productList.innerHTML = `<p class="error">Failed to load products. Please try again later.</p>`;
  }
}

// Display products on page
function displayProducts(products) {
  productList.innerHTML = ""; // Clear previous content

  products.forEach((product) => {
    // Convert price to number
    const price = parseFloat(product.price) || 0;

    const productHTML = `
      <div class="product-card">
        <img src="http://localhost:5000/assets/images/${product.image}" alt="${product.name}" class="product-img">
        <h3 class="product-name">${product.name}</h3>
        <p class="product-description">${product.description}</p>
        <p class="product-price">$${price.toFixed(2)}</p>
        <button class="add-to-cart-btn" onclick="addToCart(${product.id}, '${product.name}', ${price}, '${product.image}')">
          Add to Cart
        </button>
      </div>
    `;

    productList.innerHTML += productHTML;
  });
}

// Add product to cart (stored in localStorage)
function addToCart(id, name, price, image) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  const existingItem = cart.find((item) => item.id === id);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id, name, price, image, quantity: 1 });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  alert(`${name} added to cart!`);
}

// Initialize
fetchProducts();
