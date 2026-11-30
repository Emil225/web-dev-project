const CART_LIMIT = 99;

const cartCounter = document.getElementById("cart-count");
const cartStatus = document.getElementById("cart-status");
// The shop search form has its own handler below, so it is left out here
const forms = document.querySelectorAll("form:not(#shopSearchForm)");

const priceFormatter = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

let cartItemCount = 0;

const ironmanLocations = [
    { name: "Kona", latitude: 19.64, longitude: -155.99 },
    { name: "Frankfurt", latitude: 50.11, longitude: 8.68 },
    { name: "Lanzarote", latitude: 29.04, longitude: -13.58 },
];

async function fetchIronmanWeather() {
    const widget = document.getElementById("weather-widget");

    if (!widget) {
        return;
    }

    try {
        const weatherResults = await Promise.all(
            ironmanLocations.map(async (location) => {
                const url = new URL("https://api.open-meteo.com/v1/forecast");
                url.search = new URLSearchParams({
                    latitude: String(location.latitude),
                    longitude: String(location.longitude),
                    current_weather: "true",
                });

                try {
                    const response = await fetch(url);

                    if (!response.ok) {
                        throw new Error(`Weather request for ${location.name} failed with status ${response.status}.`);
                    }

                    const data = await response.json();
                    const temperature = data.current_weather?.temperature;

                    if (typeof temperature !== "number" || !Number.isFinite(temperature)) {
                        throw new Error(`Weather response for ${location.name} did not include a valid temperature.`);
                    }

                    return { name: location.name, temperature };
                } catch (error) {
                    console.error(`Unable to load weather for ${location.name}:`, error);
                    return null;
                }
            }),
        );

        const availableWeather = weatherResults.filter(Boolean);

        if (availableWeather.length === 0) {
            return;
        }

        const heading = document.createElement("h2");
        heading.className = "weather-heading";
        heading.textContent = "Race-day weather";

        const cards = availableWeather.map(({ name, temperature }) => {
            const card = document.createElement("article");
            card.className = "weather-card";

            const locationName = document.createElement("h3");
            locationName.className = "weather-location";
            locationName.textContent = name;

            const currentTemperature = document.createElement("p");
            currentTemperature.className = "weather-temperature";
            currentTemperature.textContent = `${temperature}°C`;
            currentTemperature.setAttribute("aria-label", `${temperature} degrees Celsius`);

            card.append(locationName, currentTemperature);
            return card;
        });

        widget.replaceChildren(heading, ...cards);
    } catch (error) {
        console.error("Unable to load Ironman location weather:", error);
    }
}

const updateCartCount = (nextCount) => {
    cartItemCount = Math.min(nextCount, CART_LIMIT);

    if (cartCounter) {
        cartCounter.textContent = String(cartItemCount);
        cartCounter.setAttribute("aria-label", `${cartItemCount} items in cart`);
    }
};

const handleAddToCart = (button) => {
    const productCard = button.closest(".product-card");
    const productTitle = productCard?.querySelector("h2, h3")?.textContent?.trim() || "Product";
    const productId = Number(productCard?.dataset.productId);

    if (productId && window.IRONPREP) {
        window.IRONPREP.addToCart({
            id: productId,
            name: productTitle,
            price: Number(productCard.dataset.price),
            imageUrl: productCard.dataset.image,
            category: productCard.dataset.category,
        }, 1);
        window.IRONPREP.showToast(`${productTitle} added to cart.`);
    } else {
        updateCartCount(cartItemCount + 1);
    }

    if (cartStatus) {
        cartStatus.textContent = `${productTitle} added to cart.`;
    }
};

const setFormFeedback = (form, message, type) => {
    const feedback = form.querySelector(".form-feedback");

    if (!feedback) {
        return;
    }

    feedback.textContent = message;
    feedback.classList.remove("is-error", "is-success");
    feedback.classList.add(type === "error" ? "is-error" : "is-success");
};

const handleFormSubmit = (event) => {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.checkValidity()) {
        form.reportValidity();
        setFormFeedback(form, "Please complete the required fields before submitting.", "error");
        return;
    }

    const formId = form.id;

    if (formId === "contactForm") {
        setFormFeedback(form, "Thanks! Your message has been sent.", "success");
    } else if (formId === "loginForm") {
        setFormFeedback(form, "Sign-in form is ready to connect to your auth flow.", "success");
    } else if (formId === "searchForm") {
        setFormFeedback(form, "Search is ready to be connected to a product filter.", "success");
    } else {
        setFormFeedback(form, "Form submitted successfully.", "success");
    }

    form.reset();
};

// Builds one product card. textContent is used so product text from the database can never run as HTML.
const createProductCard = (product) => {
    const column = document.createElement("div");
    column.className = "col-sm-6 col-xl-4";

    const card = document.createElement("article");
    card.className = "product-card d-flex flex-column h-100";
    card.dataset.productId = product.id;
    card.dataset.price = product.price;
    card.dataset.image = product.imageUrl || "";
    card.dataset.category = product.category || "General";

    if (product.imageUrl) {
        const image = document.createElement("img");
        image.className = "product-image w-100";
        image.src = product.imageUrl;
        image.alt = product.name;
        image.loading = "lazy";
        const imageLink = document.createElement("a");
        imageLink.href = `/products/${product.id}`;
        imageLink.append(image);
        card.append(imageLink);
    }

    const body = document.createElement("div");
    body.className = "p-4 d-flex flex-column flex-grow-1";

    const category = document.createElement("span");
    category.className = "badge badge-soft align-self-start mb-3";
    category.textContent = product.category;

    const name = document.createElement("h2");
    name.className = "h3";
    const nameLink = document.createElement("a");
    nameLink.href = `/products/${product.id}`;
    nameLink.className = "text-decoration-none text-light";
    nameLink.textContent = product.name;
    name.append(nameLink);

    const description = document.createElement("p");
    description.className = "muted small flex-grow-1";
    description.textContent = product.description;

    const footer = document.createElement("div");
    footer.className = "d-flex justify-content-between align-items-center mt-3";

    const price = document.createElement("span");
    price.className = "price";
    price.textContent = priceFormatter.format(product.price);

    const button = document.createElement("button");
    button.className = "btn btn-accent btn-sm add-to-cart";
    button.type = "button";
    button.textContent = "Add to cart";

    footer.append(price, button);
    body.append(category, name, description, footer);
    card.append(body);
    column.append(card);
    return column;
};

// Search bar on the shop page (/products). It is public: no login needed.
const shopSearchForm = document.getElementById("shopSearchForm");
const shopSearchInput = document.getElementById("shopSearch");
const shopCategorySelect = document.getElementById("shopCategory");
const shopSearchClear = document.getElementById("shopSearchClear");
const shopResultCount = document.getElementById("shopResultCount");
const SEARCH_DELAY_MS = 300;

let searchTimer = null;
let latestGridRequest = 0;

// Turns the search box and category into "search=gel&category=Nutrition" (empty when nothing is chosen)
const getShopQuery = () => {
    const params = new URLSearchParams();
    const search = shopSearchInput?.value.trim();
    const category = shopCategorySelect?.value;

    if (search) {
        params.set("search", search);
    }

    if (category) {
        params.set("category", category);
    }

    return params.toString();
};

const describeResults = (count) => {
    const search = shopSearchInput.value.trim();
    const category = shopCategorySelect.value;
    const productWord = count === 1 ? "product" : "products";

    if (!search && !category) {
        return `Showing all ${count} ${productWord}`;
    }

    const filters = [search && `"${search}"`, category && `in ${category}`].filter(Boolean).join(" ");
    return `${count} ${productWord} found for ${filters}`;
};

// READ: shows the products from the database on the shop page (GET /api/products, with the search filters if any)
const loadProductGrid = async () => {
    const grid = document.getElementById("productGrid");
    const status = document.getElementById("productGridStatus");

    if (!grid) {
        return;
    }

    const query = getShopQuery();
    const requestNumber = ++latestGridRequest;

    try {
        const response = await fetch(`/api/products${query ? `?${query}` : ""}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || `Status ${response.status}`);
        }

        // If the user kept typing, a newer search is on its way, so ignore this older answer
        if (requestNumber !== latestGridRequest) {
            return;
        }

        grid.replaceChildren(...data.products.map(createProductCard));

        if (status) {
            const emptyMessage = query ? "No products match your search. Try another word or category." : "No products in the shop yet.";
            status.textContent = data.products.length === 0 ? emptyMessage : "";
            status.classList.toggle("d-none", data.products.length > 0);
            status.classList.remove("text-danger");
        }

        if (shopResultCount) {
            shopResultCount.textContent = describeResults(data.products.length);
        }
    } catch (error) {
        console.error("Unable to load products:", error);
        if (status) {
            status.textContent = `Could not load products: ${error.message}`;
            status.classList.remove("d-none");
            status.classList.add("text-danger");
        }
    }
};

// Runs the search, shows the clear button when a filter is set,
// and puts the search in the address bar (e.g. /products?search=gel) so it can be shared or bookmarked
const runShopSearch = () => {
    const query = getShopQuery();

    shopSearchClear.classList.toggle("d-none", query === "");
    history.replaceState(null, "", `/products${query ? `?${query}` : ""}`);
    loadProductGrid();
};

// Fills the category list from the database (GET /api/products/categories)
const loadShopCategories = async () => {
    try {
        const response = await fetch("/api/products/categories");
        const data = await response.json();

        if (response.ok && data.success) {
            shopCategorySelect.append(...data.categories.map((category) => new Option(category, category)));
        }
    } catch {
        // The search box still works without the category list
    }
};

const initProductGrid = async () => {
    if (!shopSearchForm) {
        loadProductGrid(); // home page: no search bar
        return;
    }

    await loadShopCategories();

    // Start with the search from the address bar, e.g. /products?search=gel&category=Nutrition
    const params = new URLSearchParams(window.location.search);
    shopSearchInput.value = params.get("search") || "";
    shopCategorySelect.value = params.get("category") || "";
    shopSearchClear.classList.toggle("d-none", getShopQuery() === "");

    // The "Search" link in the menu opens /products#search
    if (window.location.hash === "#search") {
        shopSearchInput.focus();
    }

    loadProductGrid();

    shopSearchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        clearTimeout(searchTimer);
        runShopSearch();
    });

    // Search while typing, after a short pause so not every key press sends a request
    shopSearchInput.addEventListener("input", () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(runShopSearch, SEARCH_DELAY_MS);
    });

    shopCategorySelect.addEventListener("change", runShopSearch);

    shopSearchClear.addEventListener("click", () => {
        shopSearchInput.value = "";
        shopCategorySelect.value = "";
        runShopSearch();
        shopSearchInput.focus();
    });
};

// One listener for the whole page, so it also works for cards created after the page loaded
document.addEventListener("click", (event) => {
    const button = event.target.closest(".add-to-cart");

    if (button) {
        handleAddToCart(button);
    }
});

forms.forEach((form) => {
    form.addEventListener("submit", handleFormSubmit);
});

window.addEventListener("DOMContentLoaded", fetchIronmanWeather);
window.addEventListener("DOMContentLoaded", initProductGrid);