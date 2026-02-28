const token = localStorage.getItem("token");
if (!token) {
  showAlert("Please login as admin first", 'error');
  window.location.href = "login.html";
}

const form = document.getElementById("product-form");
const productListDiv = document.getElementById("admin-product-list");
const cancelBtn = document.getElementById("cancel-edit");
const productIdInput = document.getElementById("product-id");
const messageDiv = document.getElementById("message");
const imageInput = document.getElementById("product-image");
const imagePreview = document.getElementById("image-preview");

// Show preview when image is selected
imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.src = e.target.result;
      imagePreview.classList.remove('d-none');
    };
    reader.readAsDataURL(file);
  } else {
    imagePreview.classList.add('d-none');
  }
});

// Display messages
function showMessage(msg, type="success") {
  const messageDiv = document.getElementById("message");
  const messageText = document.getElementById("message-text");
  messageText.innerText = msg;
  messageDiv.className = `alert alert-${type} alert-dismissible fade show`;
  messageDiv.style.display = "block";
  setTimeout(() => {
    if (messageDiv.style.display !== "none") {
      messageDiv.style.display = "none";
    }
  }, 5000);
}

// Fetch products from API
async function fetchProducts() {
  const res = await fetch("http://localhost:5000/api/products");
  const data = await res.json();
  return data;
}

// Load products
async function loadProducts() {
  const products = await fetchProducts();
  productListDiv.innerHTML = products.map(p => {
    // Truncate description to 100 characters
    const truncatedDesc = p.description.length > 100 ? p.description.substring(0, 100) + '...' : p.description;
    
    return `
    <div class="col-md-6 col-lg-4 mb-3">
      <div class="card h-100 shadow-sm">
        <img src="http://localhost:5000/assets/images/${p.image}" class="card-img-top" alt="${p.name}" style="height: 150px; object-fit: cover;">
        <div class="card-body d-flex flex-column">
          <h6 class="card-title">${p.name}</h6>
          <p class="card-text text-muted small flex-grow-1">${truncatedDesc}</p>
          <div class="d-flex justify-content-between align-items-center mt-2">
            <span class="fw-bold text-primary">$${parseFloat(p.price).toFixed(2)}</span>
            <div>
              <button class="btn btn-outline-info btn-sm me-1" onclick="previewProduct(${p.id})" title="Preview">
                <i class="fas fa-eye"></i>
              </button>
              <button class="btn btn-outline-primary btn-sm me-1" onclick="editProduct(${p.id})" title="Edit">
                <i class="fas fa-edit"></i>
              </button>
              <button class="btn btn-outline-danger btn-sm" onclick="deleteProduct(${p.id})" title="Delete">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    `;
  }).join("");
}

// Load dashboard statistics
async function loadDashboardStats() {
  try {
    // Load products count
    const products = await fetchProducts();
    document.getElementById('total-products').textContent = products.length;

    // Load orders stats
    const ordersRes = await fetch("http://localhost:5000/api/orders", {
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (ordersRes.ok) {
      const orders = await ordersRes.json();
      document.getElementById('total-orders').textContent = orders.length;
      
      const pendingOrders = orders.filter(order => order.status === 'pending').length;
      document.getElementById('pending-orders').textContent = pendingOrders;
      
      const totalRevenue = orders
        .filter(order => order.status === 'completed')
        .reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0);
      document.getElementById('total-revenue').textContent = `$${totalRevenue.toFixed(2)}`;
    }
  } catch (error) {
    console.error('Error loading dashboard stats:', error);
  }
}

// Load products and stats on page load
loadProducts();
loadDashboardStats();

// Add / Edit Product
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = productIdInput.value;
  const name = document.getElementById("product-name").value;
  const description = document.getElementById("product-desc").value;
  const price = Number(document.getElementById("product-price").value);
  const imageFile = imageInput.files[0];

  const formData = new FormData();
  formData.append("name", name);
  formData.append("description", description);
  formData.append("price", price);
  if (imageFile) formData.append("image", imageFile);

  let url = "http://localhost:5000/api/products";
  let method = "POST";
  if (id) { url += `/${id}`; method = "PUT"; }

  try {
    const res = await fetch(url, { method, headers: { "Authorization": `Bearer ${token}` }, body: formData });
    const data = await res.json();
    if (res.ok) showMessage(data.message || "Product saved successfully");
    else showMessage(data.message || "Error saving product", "error");
    form.reset();
    imagePreview.classList.add('d-none');
    productIdInput.value = "";
    cancelBtn.style.display = "none";
    loadProducts();
    loadDashboardStats();
  } catch (err) {
    showMessage("Server error", "error");
  }
});

// Cancel edit
cancelBtn.addEventListener("click", () => {
  form.reset();
  productIdInput.value = "";
  cancelBtn.style.display = "none";
  imagePreview.classList.add('d-none');
});

// Edit product
window.editProduct = async (id) => {
  const res = await fetch(`http://localhost:5000/api/products/${id}`);
  const p = await res.json();
  productIdInput.value = p.id;
  document.getElementById("product-name").value = p.name;
  document.getElementById("product-desc").value = p.description;
  document.getElementById("product-price").value = p.price;
  cancelBtn.style.display = "inline-block";
  imagePreview.src = `http://localhost:5000/assets/images/${p.image}`;
  imagePreview.classList.remove('d-none');
};

// Preview product
window.previewProduct = async (id) => {
  try {
    const res = await fetch(`http://localhost:5000/api/products/${id}`);
    const product = await res.json();
    
    // Populate modal with product details
    document.getElementById('preview-product-name').textContent = product.name;
    document.getElementById('preview-product-image').src = `http://localhost:5000/assets/images/${product.image}`;
    document.getElementById('preview-product-description').textContent = product.description;
    document.getElementById('preview-product-price').textContent = `$${parseFloat(product.price).toFixed(2)}`;
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('productPreviewModal'));
    modal.show();
  } catch (error) {
    console.error('Error loading product preview:', error);
    showMessage('Error loading product details', 'error');
  }
};

// Delete product
window.deleteProduct = async (id) => {
  if (!(await showConfirm("Are you sure you want to delete this product?"))) return;
  const res = await fetch(`http://localhost:5000/api/products/${id}`, {
    method: "DELETE",
    headers: { "Authorization": `Bearer ${token}` }
  });
  const data = await res.json();
  if (res.ok) showMessage(data.message || "Product deleted");
  else showMessage(data.message || "Error deleting product", "error");
  loadProducts();
  loadDashboardStats();
};
