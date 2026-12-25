const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const items = document.querySelectorAll(".article");

function filterItems() {
  const query = searchInput.value.trim().toLowerCase();

  items.forEach((item) => {
    const text = item.textContent.toLowerCase();

    item.classList.toggle("d-none", !text.includes(query));
  });
}


searchInput.addEventListener("input", filterItems);

searchBtn.addEventListener("click", filterItems);

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  filterItems();
});