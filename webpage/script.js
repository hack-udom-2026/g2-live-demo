// JavaScript: สิ่งที่เกิดขึ้นตอนกด
const input = document.querySelector("input");
const addButton = document.querySelector("#add");
const list = document.querySelector("ul");

function loadItems() {
  list.replaceChildren();
  fetch("/api/items")
    .then((response) => response.json())
    .then((items) => {
      items.forEach((item) => {
        const li = document.createElement("li");
        li.dataset.id = item.id;
        const span = document.createElement("span");
        span.textContent = item.title;
        const del = document.createElement("button");
        del.className = "delete";
        del.textContent = "ลบ";
        li.appendChild(span);
        li.appendChild(del);
        list.appendChild(li);
      });
    });
}

loadItems();

addButton.addEventListener("click", () => {
  const title = input.value.trim();
  if (title === "") return;

  fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title })
  }).then(loadItems);

  input.value = "";
});

list.addEventListener("click", (event) => {
  const li = event.target.closest("li");
  if (!li) return;
  const id = li.dataset.id;

  if (event.target.classList.contains("delete")) {
    fetch(`/api/items/${id}`, { method: "DELETE" }).then(loadItems);
    return;
  }

  if (event.target.tagName !== "SPAN") return;

  const title = prompt("แก้ชื่อการบ้าน", event.target.textContent);
  if (title !== null && title.trim() !== "") {
    fetch(`/api/items/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim() })
    }).then(loadItems);
  }
});
