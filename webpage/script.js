// JavaScript: สิ่งที่เกิดขึ้นตอนกด
const input = document.querySelector("input");
const addButton = document.querySelector("#add");
const list = document.querySelector("ul");

addButton.addEventListener("click", () => {
  const title = input.value.trim();
  if (title === "") return;

  const li = document.createElement("li");
  const span = document.createElement("span");
  span.textContent = title;
  const del = document.createElement("button");
  del.className = "delete";
  del.textContent = "ลบ";
  li.appendChild(span);
  li.appendChild(del);
  list.appendChild(li);
  input.value = "";
});

list.addEventListener("click", (event) => {
  if (event.target.classList.contains("delete")) {
    event.target.closest("li").remove();
    return;
  }

  if (event.target.tagName !== "SPAN") return;

  const title = prompt("แก้ชื่อการบ้าน", event.target.textContent);
  if (title !== null && title.trim() !== "") {
    event.target.textContent = title.trim();
  }
});
