import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyC2l6Kt4bOq7D9gTSv2IE3lejifVGkyc4o",
    authDomain: "paytek-8ad4a.firebaseapp.com",
    projectId: "paytek-8ad4a",
    storageBucket: "paytek-8ad4a.firebasestorage.app",
    messagingSenderId: "766037250102",
    appId: "1:766037250102:web:36aee79882a214ef148897",
    measurementId: "G-3E2TV8L2VS"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);


const form = document.getElementById('loginForm');
const errorMsg = document.getElementById('error');


const adminEmail = "admin@paytek.com";
const adminPassword = "123456";


form.addEventListener('submit', (e) => {
    e.preventDefault();
    errorMsg.textContent = "";

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!email || !password) {
        errorMsg.textContent = "يرجى إدخال البريد الإلكتروني وكلمة المرور!";
        return;
    }

    if (email === adminEmail && password === adminPassword) {
        localStorage.setItem('adminAuth', 'true');
        window.location.href = "admin.html";
    } else {
        errorMsg.textContent = "البريد الإلكتروني أو كلمة المرور خاطئة!";
    }
});
