const API_BASE_URL = "https://f0sq3fu4gg.execute-api.ap-south-1.amazonaws.com";
const SCHOOL_ID = "school1";

/**
 * Generic fetch wrapper with Authorization header
 */
async function apiCall(endpoint, method = "GET", body = null) {
    const url = `${API_BASE_URL}${endpoint}`;
    const idToken = sessionStorage.getItem("id_token");

    if (!idToken) {
        console.error("No auth token found. Redirecting to login...");
        window.location.href = "/index.html";
        return;
    }

    const options = {
        method: method,
        headers: {
            "Authorization": `Bearer ${idToken}`,
            "Content-Type": "application/json"
        }
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(url, options);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "API call failed");
        }

        return data;
    } catch (error) {
        console.error(`API Error (${endpoint}):`, error);
        showToast(error.message, "danger");
        throw error;
    }
}

/**
 * Utility to show toast notifications
 */
function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast bg-${type === 'danger' ? 'red-500' : 'green-500'}`;
    toast.innerText = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Exported API Methods
const API = {
    logEnergy: (blockId, kwh) => apiCall("/energy", "POST", { schoolBlockId: blockId, kWh: kwh, schoolId: SCHOOL_ID }),
    logWater: (blockId, litres) => apiCall("/water", "POST", { schoolBlockId: blockId, litres: litres, schoolId: SCHOOL_ID }),
    logWaste: (food, plastic, paper, eWaste) => apiCall("/waste", "POST", { schoolId: SCHOOL_ID, foodWaste: food, plasticWaste: plastic, paperWaste: paper, eWaste: eWaste }),
    createEvent: (eventData) => apiCall("/events", "POST", { ...eventData, schoolId: SCHOOL_ID }),
    updateZone: (eventId, zoneName, headcount, areaSqM) => apiCall("/zones", "POST", { eventId, zoneName, headcount, areaSqM }),
    submitPledge: (studentId, pledgeType, classId) => apiCall("/pledges", "POST", { studentId, pledgeType, classId, schoolId: SCHOOL_ID }),
    getCarbonReport: (termId, start, end) => apiCall("/carbon", "POST", { schoolId: SCHOOL_ID, termId, termStart: start, termEnd: end }),
    getNotifications: (userId) => apiCall(`/notifications?userId=${userId}`, "GET")
};
