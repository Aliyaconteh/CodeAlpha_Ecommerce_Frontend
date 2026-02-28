// auth.js
document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const res = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      return showAlert(err.message || "Login failed", "error");
    }

    const data = await res.json();
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    showAlert("Login successful!", "success");
    setTimeout(() => {
      window.location.href = "products.html";
    }, 2500);
  } catch (err) {
    console.error(err);
    showAlert("Server error", "error");
  }
});
