document.addEventListener("DOMContentLoaded", () => {
    const cartKey = "commonPageCart";

    let cart = [];

    try {
        cart = JSON.parse(localStorage.getItem(cartKey)) || [];
    } catch {
        cart = [];
    }

    const cartButton = document.getElementById("cartButton");
    const cartCount = document.getElementById("cartCount");
    const cartOverlay = document.getElementById("cartOverlay");
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    const closeCart = document.getElementById("closeCart");
    const continueShopping = document.getElementById("continueShopping");
    const clearCart = document.getElementById("clearCart");
    const cartToast = document.getElementById("cartToast");

    function saveCart() {
        localStorage.setItem(cartKey, JSON.stringify(cart));
    }

    function formatPrice(price) {
        return "$" + price.toFixed(2);
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function renderCart() {
        const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

        cartCount.textContent = totalQuantity;
        cartTotal.textContent = formatPrice(totalPrice);

        if (cart.length === 0) {
            cartItems.innerHTML = '<p class="cart-empty">Your cart is empty. Find something you love!</p>';
            return;
        }

        cartItems.innerHTML = cart.map(item => `
            <div class="cart-line">
                <img class="cart-product-image" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">
                <div class="cart-product-info">
                    <p class="cart-product-name">${escapeHTML(item.name)}</p>
                    <p class="cart-product-price">${formatPrice(item.price)}</p>
                    <div class="cart-quantity">
                        <button type="button" data-action="decrease" data-name="${escapeHTML(item.name)}">−</button>
                        <span>${item.quantity}</span>
                        <button type="button" data-action="increase" data-name="${escapeHTML(item.name)}">+</button>
                    </div>
                    <button class="cart-remove" type="button" data-action="remove" data-name="${escapeHTML(item.name)}">Remove</button>
                </div>
            </div>
        `).join("");
    }

    function openCart() {
        cartOverlay.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeCartPanel() {
        cartOverlay.classList.remove("active");
        document.body.style.overflow = "";
    }

    function showToast(message) {
        cartToast.textContent = message;
        cartToast.classList.add("show");

        setTimeout(() => {
            cartToast.classList.remove("show");
        }, 2000);
    }

    document.querySelectorAll(".add-product-button").forEach(button => {
        button.addEventListener("click", () => {
            const card = button.closest(".product-card");
            const nameElement = card?.querySelector("h3");
            const priceElement = card?.querySelector("h5");
            const imageElement = card?.querySelector(".product-image-container img");

            if (!card || !nameElement || !priceElement || !imageElement) {
                showToast("Please check this product card's HTML.");
                return;
            }

            const name = nameElement.textContent.trim();
            const price = parseFloat(priceElement.textContent.replace(/[^0-9.]/g, ""));

            if (!name || !Number.isFinite(price) || !imageElement.src) {
                showToast("This product is missing information.");
                return;
            }

            const existingItem = cart.find(item => item.name === name);

            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({
                    name,
                    price,
                    image: imageElement.src,
                    quantity: 1
                });
            }

            saveCart();
            renderCart();
            showToast(name + " added to your cart!");

            const originalText = button.textContent;
            button.textContent = "Added ✓";

            setTimeout(() => {
                button.textContent = originalText;
            }, 1200);
        });
    });

    cartItems.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const name = button.dataset.name;
        const action = button.dataset.action;
        const item = cart.find(product => product.name === name);

        if (!item) return;

        if (action === "increase") {
            item.quantity++;
        }

        if (action === "decrease") {
            item.quantity--;

            if (item.quantity <= 0) {
                cart = cart.filter(product => product.name !== name);
            }
        }

        if (action === "remove") {
            cart = cart.filter(product => product.name !== name);
        }

        saveCart();
        renderCart();
    });

    cartButton.addEventListener("click", openCart);
    closeCart.addEventListener("click", closeCartPanel);
    continueShopping.addEventListener("click", closeCartPanel);

    clearCart.addEventListener("click", () => {
        cart = [];
        saveCart();
        renderCart();
        showToast("Your cart has been cleared.");
    });

    cartOverlay.addEventListener("click", event => {
        if (event.target === cartOverlay) {
            closeCartPanel();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeCartPanel();
        }
    });

    renderCart();
});