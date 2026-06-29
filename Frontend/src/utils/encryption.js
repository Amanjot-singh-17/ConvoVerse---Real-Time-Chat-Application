// src/utils/encryption.js
import CryptoJS from "crypto-js";

const SECRET_KEY = "G7v2pX8qZ5sLmT1dQ9cFwRuH3yNjAbKe";
; // Use the SAME secret key everywhere

export const encryptMessage = (message) => {
    return CryptoJS.AES.encrypt(message, SECRET_KEY).toString();
};

export const decryptMessage = (ciphertext) => {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
};
