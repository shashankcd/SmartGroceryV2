
import {
  auth,
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  onSnapshot,
  query
} from './firebase.js';

let currentFamilyId = null;
let currentTripId = null;
let selectedItems = [];

const loginScreen = document.getElementById('loginScreen');
const appScreen = document.getElementById('appScreen');

async function createFamily() {
  const name = adminName.value;
  const email = adminEmail.value;
  const password = adminPassword.value;
  const familyName = familyNameInput.value;
  const familyPin = familyPinInput.value;

  const user = await createUserWithEmailAndPassword(auth, email, password);

  const familyId = "FAM" + Date.now();

  await setDoc(doc(db, "families", familyId), {
    familyName,
    familyPin,
    adminUid: user.user.uid
  });

  await setDoc(doc(db, "families", familyId, "members", user.user.uid), {
    name,
    role: "admin",
    email
  });

  currentFamilyId = familyId;

  localStorage.setItem("familyId", familyId);

  showApp(name, familyName);

  alert("Family Created. Family ID: " + familyId);
}

async function joinFamily() {
  const name = memberName.value;
  const email = memberEmail.value;
  const password = memberPassword.value;
  const familyId = joinFamilyId.value;
  const familyPin = joinFamilyPin.value;

  const familyDoc = await getDoc(doc(db, "families", familyId));

  if (!familyDoc.exists()) {
    alert("Family not found");
    return;
  }

  if (familyDoc.data().familyPin !== familyPin) {
    alert("Invalid PIN");
    return;
  }

  const user = await createUserWithEmailAndPassword(auth, email, password);

  await setDoc(doc(db, "families", familyId, "members", user.user.uid), {
    name,
    role: "member",
    email
  });

  currentFamilyId = familyId;

  localStorage.setItem("familyId", familyId);

  showApp(name, familyDoc.data().familyName);
}

function showApp(userName, familyName) {
  loginScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");

  userLabel.innerText = userName;
  familyTitle.innerText = familyName;

  subscribeItems();
  subscribeTripItems();
}

async function addItem() {
  const name = itemName.value;
  const price = Number(itemPrice.value);

  if (!name) return;

  await addDoc(collection(db, "families", currentFamilyId, "items"), {
    name,
    price
  });

  itemName.value = "";
  itemPrice.value = "";
}

async function createTrip() {
  const tripName = document.getElementById("tripName").value;

  const tripRef = await addDoc(collection(db, "families", currentFamilyId, "trips"), {
    name: tripName,
    createdAt: Date.now()
  });

  currentTripId = tripRef.id;

  alert("Trip Created");
}

function subscribeItems() {
  const q = query(collection(db, "families", currentFamilyId, "items"));

  onSnapshot(q, (snapshot) => {
    itemsList.innerHTML = "";

    snapshot.forEach((docSnap) => {
      const item = docSnap.data();

      const div = document.createElement("div");
      div.className = "item";

      div.innerHTML = `
        <span>${item.name} - ₹${item.price}</span>
        <div>
          <button class="quick">✓ Quick Mark</button>
        </div>
      `;

      div.querySelector("button").onclick = () => {
        selectedItems.push({
          id: docSnap.id,
          name: item.name,
          price: item.price,
          checked: true
        });

        div.classList.add("marked");
      };

      itemsList.appendChild(div);
    });
  });
}

async function submitSelectedItems() {
  if (!currentTripId) {
    alert("Create Trip First");
    return;
  }

  for (const item of selectedItems) {
    await addDoc(
      collection(
        db,
        "families",
        currentFamilyId,
        "trips",
        currentTripId,
        "items"
      ),
      item
    );
  }

  selectedItems = [];

  alert("Trip Submitted");
}

function subscribeTripItems() {
  if (!currentTripId) return;

  const q = query(
    collection(
      db,
      "families",
      currentFamilyId,
      "trips",
      currentTripId,
      "items"
    )
  );

  onSnapshot(q, (snapshot) => {
    tripItems.innerHTML = "";

    snapshot.forEach((docSnap) => {
      const item = docSnap.data();

      const div = document.createElement("div");
      div.className = "item marked";

      div.innerHTML = `
        <span>${item.name}</span>
        <span>₹${item.price}</span>
      `;

      tripItems.appendChild(div);
    });
  });
}

logoutBtn.onclick = async () => {
  await signOut(auth);
  location.reload();
};

const familyNameInput = document.getElementById("familyName");
const familyPinInput = document.getElementById("familyPin");

document.getElementById("createFamilyBtn").onclick = createFamily;
document.getElementById("joinFamilyBtn").onclick = joinFamily;
document.getElementById("addItemBtn").onclick = addItem;
document.getElementById("createTripBtn").onclick = createTrip;
document.getElementById("submitTripBtn").onclick = submitSelectedItems;
