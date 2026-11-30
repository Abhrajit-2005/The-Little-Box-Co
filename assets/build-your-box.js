
(() => {
    const MAX_ITEMS = 3;

    function initBoxBuilder(builder) {
        if (builder.dataset.initialized === "true") return;

        builder.dataset.initialized = "true";

        const selected = new Map();

        const buttons = builder.querySelectorAll(
            "[data-select-product]"
        );

        const count = builder.querySelector(
            "[data-selection-count]"
        );

        const message = builder.querySelector(
            "[data-selection-message]"
        );

        const progress = builder.querySelector(
            "[data-progress-bar]"
        );

        const list = builder.querySelector(
            "[data-selected-list]"
        );

        const total = builder.querySelector(
            "[data-box-total]"
        );

        const addButton = builder.querySelector(
            "[data-add-box]"
        );

        const error = builder.querySelector(
            "[data-box-error]"
        );

        const currency = builder.dataset.currency || "INR";
        const root = builder.dataset.root || "/";

        let loading = false;

        // Format price

        function formatMoney(price) {
            return new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: currency
            }).format(price / 100);
        }

        // Update all UI elements

        function updateUI() {
            const size = selected.size;

            count.textContent = `${size} of ${MAX_ITEMS} selected`;

            progress.value = size;

            const remaining = MAX_ITEMS - size;

            message.textContent =
                remaining === 0
                    ? "Your box is ready!"
                    : `Choose ${remaining} more ${remaining === 1 ? "product" : "products"
                    }`;

            // Update product buttons

            buttons.forEach((button) => {
                const id = button.dataset.variantId;
                const available =
                    button.dataset.available === "true";

                const isSelected = selected.has(id);

                const card = button.closest(
                    "[data-product-card]"
                );

                card.classList.toggle(
                    "is-selected",
                    isSelected
                );

                button.setAttribute(
                    "aria-pressed",
                    String(isSelected)
                );

                button.textContent = !available
                    ? "Sold out"
                    : isSelected
                        ? "✓ Selected"
                        : "+ Select";

                button.disabled =
                    loading ||
                    !available ||
                    (!isSelected && size >= MAX_ITEMS);
            });

            // Update selected product list

            list.replaceChildren();

            if (size === 0) {
                const li = document.createElement("li");

                li.textContent = "No products selected yet.";

                list.appendChild(li);
            }

            let sum = 0;

            selected.forEach((product) => {
                const li = document.createElement("li");

                li.textContent =
                    `${product.title} — ${formatMoney(product.price)}`;

                list.appendChild(li);

                sum += product.price;
            });

            total.textContent = formatMoney(sum);

            // Enable only when exactly 3 are selected

            addButton.disabled =
                loading || size !== MAX_ITEMS;

            addButton.textContent = loading
                ? "Adding your box..."
                : "Add box to cart";
        }

        // Product selection

        buttons.forEach((button) => {
            button.addEventListener("click", () => {
                if (loading) return;

                const id = button.dataset.variantId;

                if (selected.has(id)) {
                    selected.delete(id);
                } else {
                    if (selected.size >= MAX_ITEMS) return;

                    selected.set(id, {
                        id: Number(id),
                        title: button.dataset.title,
                        price: Number(button.dataset.price)
                    });
                }

                error.hidden = true;

                updateUI();
            });
        });

        // Add all products to Shopify cart

        addButton.addEventListener("click", async () => {
            if (loading || selected.size !== MAX_ITEMS) {
                return;
            }

            loading = true;
            error.hidden = true;

            updateUI();

            try {
                // Unique identifier for this gift box

                const boxId =
                    typeof crypto.randomUUID === "function"
                        ? crypto.randomUUID()
                        : `box-${Date.now()}-${Math.random()
                            .toString(36)
                            .slice(2)}`;

                // Prepare Shopify cart items

                const items = Array.from(
                    selected.values()
                ).map((product) => ({
                    id: product.id,
                    quantity: 1,
                    properties: {
                        "_box_id": boxId,
                        "_box_name": "Personalised Gift Box"
                    }
                }));

                // Single API request for all 3 products

                const response = await fetch(
                    `${root}cart/add.js`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "Accept": "application/json"
                        },
                        body: JSON.stringify({ items })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.description ||
                        data.message ||
                        "Unable to add your gift box."
                    );
                }

                // Redirect to the cart page

                window.location.assign(
                    builder.dataset.cartUrl || `${root}cart`
                );

            } catch (err) {
                error.textContent =
                    err.message ||
                    "Something went wrong. Please try again.";

                error.hidden = false;

                loading = false;

                updateUI();
            }
        });

        updateUI();
    }

    function initialize(container = document) {
        container
            .querySelectorAll("[data-box-builder]")
            .forEach(initBoxBuilder);
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            () => initialize()
        );
    } else {
        initialize();
    }

    // Support Shopify theme editor section reloads

    document.addEventListener(
        "shopify:section:load",
        (event) => initialize(event.target)
    );
})();
