
// Supabase connection
const SUPABASE_URL = "https://sgknlakamjpmfdyxpzsy.supabase.co";

const SUPABASE_KEY = "sb_publishable_t9Pnqe0RMi9Mh5C5RoYp7A_6XKICG90";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// Existing products (used if database cannot load)
const defaultProducts = [
    {
        id: 1,
        name: "Golden Pearl Earrings",
        category: "Earrings",
        price: 1800,
        image: "images/earrings.jpg"
    },
    {
        id: 2,
        name: "Elegant Gold Necklace",
        category: "Necklaces",
        price: 2500,
        image: "images/necklace.jpg"
    },
    {
        id: 3,
        name: "Rose Gold Ring",
        category: "Rings",
        price: 1500,
        image: "images/ring.jpg"
    },
    {
        id: 4,
        name: "Classic Charm Bracelet",
        category: "Bracelets",
        price: 2000,
        image: "images/bracelet.jpg"
    },
    {
        id: 5,
        name: "Crystal Pendant",
        category: "Necklaces",
        price: 2200,
        image: "images/pendant.jpg"
    },
    {
        id: 6,
        name: "Pearl Beauty Earrings",
        category: "Earrings",
        price: 1900,
        image: "images/pearl.jpg"
    }
];


// Products loaded from database
let products = [];

// Shopping cart
let cart = [];


// Load products from Supabase
async function loadProducts() {

    const productList = document.getElementById("product-list");

    productList.innerHTML = "<p>Loading products...</p>";

    const { data, error } = await supabaseClient
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

    if (error) {

        console.error("Supabase product error:", error);

        // Show existing products if database has an error
        products = defaultProducts;

        productList.innerHTML =
            "<p>Could not load new products. Showing available products.</p>";

        displayProducts(products);

        return;
    }

    // If database has products, use them
    if (data && data.length > 0) {

        products = data.map(function(product) {

            return {
                id: product.id,
                name: product.name,
                category: product.category,
                price: Number(product.price),
                image: product.image_url ||
                    "https://placehold.co/600x500/f8e9e7/805c64?text=No+Image"
            };

        });

    } else {

        // If database is empty, show existing products
        products = defaultProducts;
    }

    displayProducts(products);
}


// Display products on website
function displayProducts(productArray) {

    const productList = document.getElementById("product-list");

    productList.innerHTML = "";

    if (productArray.length === 0) {

        productList.innerHTML =
            "<p>No products available at the moment.</p>";

        return;
    }

    productArray.forEach(function(product) {

        productList.innerHTML += `
            <div class="product-card">

                <img
                    class="product-image"
                    src="${product.image}"
                    alt="${product.name}"
                    onerror="this.onerror=null; this.src='https://placehold.co/600x500/f8e9e7/805c64?text=Add+Product+Image';"
                >

                <div class="product-info">

                    <h3>${product.name}</h3>

                    <p class="product-price">
                        Rs. ${product.price.toLocaleString("en-PK")}
                    </p>

                    <button
                        class="add-button"
                        onclick="addToCart(${product.id})"
                    >
                        Add to Cart
                    </button>

                </div>

            </div>
        `;

    });
}


// Filter products by category
function filterProducts(category) {

    if (category === "All") {

        displayProducts(products);

    } else {

        const filteredProducts = products.filter(function(product) {

            return product.category === category;

        });

        displayProducts(filteredProducts);
    }
}


// Add product to cart
function addToCart(productId) {

    const product = products.find(function(item) {

        return item.id === productId;

    });

    if (!product) return;

    const existingItem = cart.find(function(item) {

        return item.id === productId;

    });

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({
            ...product,
            quantity: 1
        });

    }

    updateCart();
    openCart();
}


// Update cart display and total
function updateCart() {

    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");

    cartItems.innerHTML = "";

    let total = 0;
    let itemCount = 0;

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="empty-cart">Your shopping bag is empty.</p>
        `;

    }

    cart.forEach(function(item) {

        total += item.price * item.quantity;

        itemCount += item.quantity;

        cartItems.innerHTML += `
            <div class="cart-item">

                <div>

                    <h4>${item.name}</h4>

                    <p>Rs. ${item.price.toLocaleString("en-PK")}</p>

                    <div class="cart-actions">

                        <button onclick="changeQuantity(${item.id}, -1)">−</button>

                        <span>${item.quantity}</span>

                        <button onclick="changeQuantity(${item.id}, 1)">+</button>

                        <button class="remove-button"
                            onclick="removeFromCart(${item.id})">
                            Remove
                        </button>

                    </div>

                </div>

            </div>
        `;

    });

    cartCount.textContent = itemCount;

    cartTotal.textContent = total.toLocaleString("en-PK");
}


// Increase or decrease quantity
function changeQuantity(productId, change) {

    const item = cart.find(function(product) {

        return product.id === productId;

    });

    if (item) {

        item.quantity += change;

        if (item.quantity <= 0) {

            removeFromCart(productId);

        } else {

            updateCart();

        }
    }
}


// Remove item from cart
function removeFromCart(productId) {

    cart = cart.filter(function(item) {

        return item.id !== productId;

    });

    updateCart();
}


// Open cart panel
function openCart() {

    document.getElementById("cart-panel").classList.add("active");

    document.getElementById("overlay").classList.add("active");
}


// Close cart panel
function closeCart() {

    document.getElementById("cart-panel").classList.remove("active");

    document.getElementById("overlay").classList.remove("active");
}



// Open shipping details after checkout
function checkout() {

    if (cart.length === 0) {
        alert("Your cart is empty. Please add a product first.");
        return;
    }

    let total = 0;

    cart.forEach(function(item) {
        total += item.price * item.quantity;
    });

    document.getElementById("checkout-total").textContent =
        total.toLocaleString("en-PK");

    closeCart();

    document.getElementById("checkout-modal")
        .classList.add("active");
}


// Close shipping form
function closeCheckout() {
    document.getElementById("checkout-modal")
        .classList.remove("active");
}


// Place order
document.getElementById("checkout-form").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        if (cart.length === 0) {
            alert("Your cart is empty.");
            closeCheckout();
            return;
        }

        const name = document.getElementById("customer-name").value;
        const phone = document.getElementById("customer-phone").value;
        const address = document.getElementById("customer-address").value;
        const city = document.getElementById("customer-city").value;

        alert(
            "Thank you for your order, " + name + "!\n\n" +
            "Phone: " + phone + "\n" +
            "Address: " + address + "\n" +
            "City: " + city + "\n\n" +
            "Your order has been placed successfully!"
        );

        cart = [];

        updateCart();

        closeCheckout();

        document.getElementById("checkout-form").reset();
    }
);


// Newsletter
document.getElementById("newsletter-form").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        alert("Thank you for subscribing!");

        document.getElementById("email").value = "";

    }
);


// Load products when website opens
loadProducts();

updateCart();
