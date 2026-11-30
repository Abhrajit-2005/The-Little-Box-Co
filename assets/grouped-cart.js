
(() => {
    let removing = false;

    document.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-remove-box]");

        if (!button || removing) return;

        const boxId = button.dataset.boxId;
        const root = button.dataset.root || "/";

        const box = button.closest("[data-gift-box]");
        const error = box.querySelector("[data-box-error]");

        removing = true;
        button.disabled = true;
        button.textContent = "Removing box...";
        error.hidden = true;

        try {
            // Get the latest cart contents

            const cartResponse = await fetch(
                `${root}cart.js`,
                {
                    headers: {
                        Accept: "application/json"
                    },
                    cache: "no-store"
                }
            );

            if (!cartResponse.ok) {
                throw new Error("Unable to retrieve your cart.");
            }

            const cart = await cartResponse.json();

            // Find every item belonging to this box

            const updates = {};

            cart.items.forEach((item) => {
                if (item.properties?._box_id === boxId) {
                    updates[item.key] = 0;
                }
            });

            // The box might already have been removed

            if (Object.keys(updates).length === 0) {
                window.location.reload();
                return;
            }

            // Remove all box items in one request

            const response = await fetch(
                `${root}cart/update.js`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json"
                    },
                    body: JSON.stringify({ updates })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.description ||
                    data.message ||
                    "Unable to remove your gift box."
                );
            }

            // Refresh cart totals and header count

            window.location.reload();

        } catch (err) {
            error.textContent =
                err.message || "Something went wrong.";

            error.hidden = false;

            removing = false;
            button.disabled = false;
            button.textContent = "Remove entire box";
        }
    });
})();
