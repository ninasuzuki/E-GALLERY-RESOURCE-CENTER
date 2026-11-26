import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { initializeFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyDYUp9W3MKG9Q8lbBTbA479F22cZFUPJKw",
  authDomain: "e-gallery-resource-center.firebaseapp.com",
  projectId: "e-gallery-resource-center",
  storageBucket: "e-gallery-resource-center.firebasestorage.app",
  messagingSenderId: "336722227294",
  appId: "1:336722227294:web:40631725197ad3465b84cf",
  measurementId: "G-91ST58CK61"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, { experimentalForceLongPolling: true });

const { onCall } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore } = require("firebase-admin/firestore");

initializeApp();

const db = getFirestore();

async function approveUser(uid, assignedRole) {

    const allowedRoles = ["Contributor", "Viewer"];

    if (!allowedRoles.includes(assignedRole)) {
        throw new Error("Invalid role");
    }

    await updateDoc(doc(db, "users", uid), {
        role: assignedRole,
        status: "Active"
    });
}

exports.deleteContributor = onCall(async (request) => {

    if (!request.auth) {
        throw new Error("Unauthenticated");
    }

    const adminRef = db.collection("users").doc(request.auth.uid);
    const adminSnap = await adminRef.get();

    if (!adminSnap.exists ||
        adminSnap.data().role !== "Administrator" ||
        adminSnap.data().status !== "Active") {
        throw new Error("Permission denied");
    }

    const targetUid = request.data.uid;

    if (!targetUid) {
        throw new Error("Missing user UID");
    }

    if (targetUid === request.auth.uid) {
        throw new Error("You cannot delete yourself");
    }

    const targetRef = db.collection("users").doc(targetUid);
    const targetSnap = await targetRef.get();

    if (!targetSnap.exists) {
        throw new Error("User profile not found");
    }

    await getAuth().deleteUser(targetUid);
    await targetRef.delete();

    return { success: true };
});