const COGNITO_DOMAIN = "ap-south-1nf7jczlot.auth.ap-south-1.amazoncognito.com";
const CLIENT_ID = "44anhq1or0ak5o2pcjtik6jv0i";
const REDIRECT_URI = "https://staging.dje7xvq4wudxu.amplifyapp.com/sustain/index.html";

const AUTH_CONFIG = {
  loginUrl: `https://${COGNITO_DOMAIN}/login?client_id=${CLIENT_ID}&response_type=code&scope=email+openid+profile&redirect_uri=${REDIRECT_URI}`,
  tokenUrl: `https://${COGNITO_DOMAIN}/oauth2/token`,
  logoutUrl: `https://${COGNITO_DOMAIN}/logout?client_id=${CLIENT_ID}&logout_uri=${REDIRECT_URI}`
};

/**
 * Redirects the user to Cognito Hosted UI login page
 */
function login() {
  window.location.href = AUTH_CONFIG.loginUrl;
}

/**
 * Clears sessionStorage and redirects to Cognito logout
 */
function logout() {
  sessionStorage.clear();
  window.location.href = AUTH_CONFIG.logoutUrl;
}

/**
 * Exchanges the code from URL for Cognito tokens
 */
async function handleCallback() {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get("code");

  if (code) {
    try {
      const response = await fetch(AUTH_CONFIG.tokenUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          client_id: CLIENT_ID,
          code: code,
          redirect_uri: REDIRECT_URI
        })
      });

      const data = await response.json();
      if (data.id_token) {
        sessionStorage.setItem("id_token", data.id_token);
        sessionStorage.setItem("access_token", data.access_token);

        // Remove code from URL
        window.history.replaceState({}, document.title, window.location.pathname);

        redirectBasedOnRole(data.id_token);
      }
    } catch (error) {
      console.error("Token exchange failed:", error);
    }
  }
}

/**
 * Decodes JWT payload
 */
function parseJwt(token) {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch (e) {
    return null;
  }
}

/**
 * Checks if the user is authenticated and the token is valid
 */
function protectPage() {
  const idToken = sessionStorage.getItem("id_token");
  if (!idToken) {
    window.location.href = "../index.html";
    return;
  }

  const payload = parseJwt(idToken);
  if (!payload || payload.exp * 1000 < Date.now()) {
    sessionStorage.clear();
    window.location.href = "../index.html";
    return;
  }

  return payload;
}

/**
 * Redirects user based on Cognito group
 */
function redirectBasedOnRole(idToken) {
  const payload = parseJwt(idToken);
  const groups = payload["cognito:groups"] || [];

  if (groups.includes("principals")) {
    window.location.href = "dashboard/principal.html";
  } else if (groups.includes("facility_managers")) {
    window.location.href = "dashboard/facility.html";
  } else if (groups.includes("event_organizers")) {
    window.location.href = "dashboard/events.html";
  } else if (groups.includes("waste_staff")) {
    window.location.href = "dashboard/waste.html";
  } else if (groups.includes("students")) {
    window.location.href = "dashboard/student.html";
  } else {
    window.location.href = "unauthorized.html";
  }
}

// Auto-handle callback if code is present
if (window.location.search.includes("code=")) {
  handleCallback();
}
