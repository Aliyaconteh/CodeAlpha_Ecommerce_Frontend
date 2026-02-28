const orderItemsDiv = document.getElementById("order-items");
const subtotalEl = document.getElementById("subtotal");
const totalEl = document.getElementById("total");
const placeOrderBtn = document.getElementById("place-order");

// Load cart from localStorage
const cart = JSON.parse(localStorage.getItem("cart")) || [];

let subtotal = 0;

if (cart.length === 0) {
  orderItemsDiv.innerHTML = `<p class="empty">Your cart is empty.</p>`;
  placeOrderBtn.disabled = true;
  placeOrderBtn.style.opacity = "0.6";
  placeOrderBtn.style.cursor = "not-allowed";
} else {
  cart.forEach(item => {
    subtotal += item.price * item.quantity;

    const div = document.createElement("div");
    div.className = "order-item";

    div.innerHTML = `
      <img src="http://localhost:5000/assets/images/${item.image}" alt="${item.name}">
      <div class="item-info">
        <h4>${item.name}</h4>
        <p>Quantity: ${item.quantity}</p>
      </div>
      <div class="item-price">$${(item.price * item.quantity).toFixed(2)}</div>
    `;

    orderItemsDiv.appendChild(div);
  });
}

subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
totalEl.textContent = `$${subtotal.toFixed(2)}`;

// Place order
placeOrderBtn.addEventListener("click", async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    alert("Please login to place an order");
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        items: cart,
        total: subtotal,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Order failed");
      return;
    }

    alert("Order placed successfully!");
    localStorage.removeItem("cart");
    window.location.href = "products.html";
  } catch (err) {
    console.error(err);
    alert("Server error while placing order");
  }
});
