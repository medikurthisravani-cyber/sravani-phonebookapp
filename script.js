const API_URL = "https://jsonplaceholder.typicode.com/users";
let contacts = [];
let editingId = null;

const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const addBtn = document.getElementById("addBtn");
const updateBtn = document.getElementById("updateBtn");
const contactList = document.getElementById("contactList");
const searchInput = document.getElementById("search");

// READ: Fetch contacts
async function fetchContacts() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Failed to fetch contacts");
    const data = await res.json();
    contacts = data.slice(0, 10).map(user => ({
      id: user.id,
      name: user.name,
      phone: user.phone || "000-000-0000",
    }));
    displayContacts(contacts);
  } catch (err) {
    alert("Error: " + err.message);
  }
}

// DISPLAY: Render contact list
function displayContacts(list) {
  contactList.innerHTML = "";
  list.forEach(c => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span><strong>${c.name}</strong> - ${c.phone}</span>
      <div class="actions">
        <button class="edit" onclick="editContact(${c.id})">Edit</button>
        <button onclick="deleteContact(${c.id})">Delete</button>
      </div>
    `;
    contactList.appendChild(li);
  });
}

// CREATE: Add new contact
addBtn.addEventListener("click", async () => {
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();

  if (!name || !phone) return alert("Please enter name and phone!");

  const newContact = { name, phone };

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newContact),
    });
    const data = await res.json();
    data.id = Date.now();
    contacts.push(data);
    displayContacts(contacts);
    nameInput.value = "";
    phoneInput.value = "";
  } catch (err) {
    alert("Error adding contact!");
  }
});

// UPDATE: Edit contact
window.editContact = (id) => {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;
  editingId = id;
  nameInput.value = contact.name;
  phoneInput.value = contact.phone;
  addBtn.style.display = "none";
  updateBtn.style.display = "inline";
};

updateBtn.addEventListener("click", async () => {
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();

  if (!name || !phone) return alert("Please enter all fields!");

  const updatedContact = { id: editingId, name, phone };

  try {
    await fetch(`${API_URL}/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedContact),
    });

    contacts = contacts.map(c => (c.id === editingId ? updatedContact : c));
    displayContacts(contacts);
    nameInput.value = "";
    phoneInput.value = "";
    addBtn.style.display = "inline";
    updateBtn.style.display = "none";
  } catch (err) {
    alert("Error updating contact!");
  }
});

// DELETE: Remove contact
window.deleteContact = async (id) => {
  try {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    contacts = contacts.filter(c => c.id !== id);
    displayContacts(contacts);
  } catch (err) {
    alert("Error deleting contact!");
  }
};

// SEARCH: Filter contacts
searchInput.addEventListener("input", () => {
  const search = searchInput.value.toLowerCase();
  const filtered = contacts.filter(
    c => c.name.toLowerCase().includes(search) || c.phone.includes(search)
  );
  displayContacts(filtered);
});

// Initial load
fetchContacts();
