function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}
function saveCart(cart) { localStorage.setItem("cart", JSON.stringify(cart)); }

function addToCart(id, name, price) {
  let cart = getCart();
  const existing = cart.find(item => item.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id, name, price, qty: 1 });
  saveCart(cart);
}

const cartItemsDiv = document.getElementById("cart-items");
const cartTotalSpan = document.getElementById("cart-total");

if (cartItemsDiv) {
  function displayCart() {
    const cart = getCart();
    cartItemsDiv.innerHTML = cart.map(item => `
      <div>${item.name} - $${item.price} x ${item.qty} 
        <button onclick="removeFromCart(${item.id})">Remove</button>
      </div>
    `).join("");
    cartTotalSpan.innerText = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  }
  displayCart();

  window.removeFromCart = function(id) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== id);
    saveCart(cart);
    displayCart();
  };
}
