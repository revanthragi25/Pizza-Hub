
var pizzaItems = [];

var cart = {};

fetch("data.json")
    .then(function (response) {
        return response.json();
    })
    .then(function (data) {
        pizzaItems = data;
        showPizzas("all");
    });


function showPizzas(filter) {

    var grid = document.getElementById("pizza-grid");
    grid.innerHTML = "";

    for (var i = 0; i < pizzaItems.length; i++) {

        var pizza = pizzaItems[i];

        if (filter !== "all" && pizza.tag !== filter) {
            continue;
        }


        var stars = "";
        for (var s = 0; s < pizza.stars; s++) {
            stars = stars + "⭐";
        }

        var card = document.createElement("div");
        card.className = "pizza-card";
        card.setAttribute("data-name", pizza.name);

        card.innerHTML =
            '<div class="card-photo">' +
            '<img src="' + pizza.img + '" alt="' + pizza.name + '" loading="lazy"/>' +
            "</div>" +
            '<div class="card-body">' +
            '<div class="star-row">' + stars + " <span>(" + pizza.reviews + " reviews)</span></div>" +
            "<h3>" + pizza.name + "</h3>" +
            "<p>" + pizza.desc + "</p>" +
            '<div class="card-bottom">' +
            '<span class="price">' + pizza.price + "</span>" +
            '<button class="add-btn" onclick="addToCart(' + i + ')">+</button>' +
            "</div>" +
            "</div>";

        grid.appendChild(card);
    }
}

// ADD TO CART


function addToCart(i) {

    var pizza = pizzaItems[i];
    var name = pizza.name;

    // If not in cart yet, create it
    if (!cart[name]) {
        cart[name] = {
            qty: 0,
            price: pizza.price,
            img: pizza.img,
            index: i
        };
    }

    cart[name].qty = cart[name].qty + 1;

    refreshPage(name);
    showToast(name + " added to cart!");
}

// PLUS BUTTON 
function plusItem(name) {
    cart[name].qty = cart[name].qty + 1;
    refreshPage(name);
}

// MINUS BUTTON 
function minusItem(name) {
    cart[name].qty = cart[name].qty - 1;

    if (cart[name].qty <= 0) {
        delete cart[name];
    }

    refreshPage(name);
}


function deleteItem(name) {
    delete cart[name];
    refreshPage(name);
}


function refreshPage(name) {
    updateBadge();
    updateCardButton(name);
    updateCartDrawer();
}

// UPDATE BADGE NUMBER on cart icon


function updateBadge() {

    var total = 0;

    
    for (var name in cart) {
        total = total + cart[name].qty;
    }

    document.getElementById("cart-num").textContent = total;
}


// UPDATE CARD BUTTON

function updateCardButton(name) {

    var card = document.querySelector('.pizza-card[data-name="' + name + '"]');
    if (!card) return;

    var bottom = card.querySelector(".card-bottom");

    var oldButton = bottom.querySelector(".add-btn");
    var oldStepper = bottom.querySelector(".qty-control");
    if (oldButton) bottom.removeChild(oldButton);
    if (oldStepper) bottom.removeChild(oldStepper);

    if (cart[name] && cart[name].qty > 0) {

        // Show stepper - qty +
        var stepper = document.createElement("div");
        stepper.className = "qty-control";
        stepper.innerHTML =
            '<button class="qty-btn" onclick="minusItem(\'' + name + '\')">−</button>' +
            '<span class="qty-num">' + cart[name].qty + "</span>" +
            '<button class="qty-btn" onclick="plusItem(\'' + name + '\')">+</button>';

        bottom.appendChild(stepper);

    } else {

        var index = 0;
        for (var j = 0; j < pizzaItems.length; j++) {
            if (pizzaItems[j].name === name) {
                index = j;
                break;
            }
        }

        var addBtn = document.createElement("button");
        addBtn.className = "add-btn";
        addBtn.textContent = "+";
        addBtn.setAttribute("onclick", "addToCart(" + index + ")");
        bottom.appendChild(addBtn);
    }
}


// UPDATE CART DRAWER


function updateCartDrawer() {

    var body = document.getElementById("cart-items-body");
    var footer = document.getElementById("cart-footer");

    var cartNames = Object.keys(cart);

    if (cartNames.length === 0) {
        body.innerHTML =
            '<div class="cart-empty">' +
            '<i class="bx bx-cart"></i>' +
            "<p>Your cart is empty</p>" +
            "<span>Add some delicious pizzas!</span>" +
            "</div>";
        footer.style.display = "none";
        return;
    }

    var html = "";

    for (var i = 0; i < cartNames.length; i++) {

        var name = cartNames[i];
        var item = cart[name];

        html = html +
            '<div class="cart-item">' +
            '<img src="' + item.img + '" />' +
            '<div class="ci-info">' +
            "<h4>" + name + "</h4>" +
            '<p class="ci-unit-price">' + item.price + " each</p>" +
            '<div class="ci-qty">' +
            '<button onclick="minusItem(\'' + name + '\')">−</button>' +
            "<span>" + item.qty + "</span>" +
            '<button onclick="plusItem(\'' + name + '\')">+</button>' +
            "</div>" +

            "</div>" +
            '<button class="ci-remove" onclick="deleteItem(\'' + name + '\')">' +
            '<i class="bx bx-trash"></i>' +
            "</button>" +
            "</div>";
    }

    body.innerHTML = html;
    footer.style.display = "flex";

   
    var grandTotal = 0;
    for (var i = 0; i < cartNames.length; i++) {
        var n = cartNames[i];
        var unitP = parseInt(cart[n].price.replace("₹", ""));
        var itemTotal = unitP * cart[n].qty;
        grandTotal = grandTotal + itemTotal;
    }

    document.getElementById("cart-grand-total").textContent = "₹" + grandTotal;
}
// OPEN CART

function openCart() {
    updateCartDrawer();
    document.getElementById("cart-drawer").classList.add("open");
    document.getElementById("cart-overlay").classList.add("show");
    document.body.style.overflow = "hidden";
}


// CLOSE CART

function closeCart() {
    document.getElementById("cart-drawer").classList.remove("open");
    document.getElementById("cart-overlay").classList.remove("show");
    document.body.style.overflow = "";
}

// BUY NOW

function buyNow() {
    if (Object.keys(cart).length === 0) {
        showToast("Your cart is empty!");
        return;
    }
    sessionStorage.setItem("pizzahub_cart", JSON.stringify(cart));
    window.location.href = "payment.html";
}

// FILTER BUTTONS
function filterMenu(btn, filter) {

    var allBtns = document.querySelectorAll(".filter-btn");
    for (var i = 0; i < allBtns.length; i++) {
        allBtns[i].classList.remove("on");
    }

    btn.classList.add("on");


    showPizzas(filter);
}

// TOAST NOTIFICATION

function showToast(msg) {
    var toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(function () {
        toast.classList.remove("show");
    }, 3000);
}

function subscribe() {
    var email = document.getElementById("nl-email").value.trim();
    if (email === "" || email.indexOf("@") === -1) {
        showToast("Please enter a valid email.");
        return;
    }
    showToast("Subscribed! Welcome to PizzaHub family!");
    document.getElementById("nl-email").value = "";
}


window.addEventListener("scroll", function () {

    if (window.scrollY > 60) {
        document.getElementById("header").classList.add("sticky");
    } else {
        document.getElementById("header").classList.remove("sticky");
    }


});



document.getElementById("hamburger").addEventListener("click", function () {
    document.getElementById("nav").classList.toggle("open");
});

var navLinks = document.querySelectorAll("#nav ul li a");
for (var i = 0; i < navLinks.length; i++) {
    navLinks[i].addEventListener("click", function () {
        document.getElementById("nav").classList.remove("open");
    });
}

// DARK MODE
document.getElementById("dark-btn").addEventListener("click", function () {
    document.body.classList.toggle("dark");
    if (document.body.classList.contains("dark")) {
        this.className = "bx bx-sun";
    } else {
        this.className = "bx bx-moon";
    }
});


document.getElementById("cart-icon").addEventListener("click", function () { openCart(); });
document.getElementById("cart-overlay").addEventListener("click", function () { closeCart(); });
document.getElementById("cart-close-x").addEventListener("click", function () { closeCart(); });
document.getElementById("cart-btn-close").addEventListener("click", function () { closeCart(); });
document.getElementById("cart-btn-buy").addEventListener("click", function () { buyNow(); });
