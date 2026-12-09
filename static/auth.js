const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const tabLogin = document.getElementById("tab-login");
const tabSignup = document.getElementById("tab-signup");
const messageBox = document.getElementById("message");

// Already logged in? Go straight to the dashboard.
if (localStorage.getItem("token")) {
  window.location.href = "/dashboard";
}

function showMessage(text, isError = true) {
  messageBox.textContent = text;
  messageBox.className = isError ? "message error" : "message success";
  messageBox.hidden = false;
}

function errorText(data) {
  if (data && typeof data.detail === "string") return data.detail;
  if (data && Array.isArray(data.detail)) {
    return "Please check your details: use a valid email and a password of 6 to 72 characters.";
  }
  return "Something went wrong. Please try again.";
}

function switchTab(showLogin) {
  loginForm.hidden = !showLogin;
  signupForm.hidden = showLogin;
  tabLogin.classList.toggle("active", showLogin);
  tabSignup.classList.toggle("active", !showLogin);
  messageBox.hidden = true;
}

tabLogin.addEventListener("click", () => switchTab(true));
tabSignup.addEventListener("click", () => switchTab(false));

async function login(email, password) {
  // The /login route expects form data, with the email in a field called "username".
  const body = new URLSearchParams({ username: email, password: password });
  const res = await fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(errorText(data));
  localStorage.setItem("token", data.access_token);
  window.location.href = "/dashboard";
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await login(
      document.getElementById("login-email").value.trim(),
      document.getElementById("login-password").value
    );
  } catch (err) {
    showMessage(err.message);
  }
});

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value;
  try {
    const res = await fetch("/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(errorText(data));
    await login(email, password);
  } catch (err) {
    showMessage(err.message);
  }
});