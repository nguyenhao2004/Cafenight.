document.addEventListener('DOMContentLoaded', () => {

    // --- CÁC HẰNG VÀ BIẾN TRẠNG THÁI ---
    const SHIPPING_FEE = 15000;
    const CART_STORAGE_KEY = 'cafeNightCart';
    let discount = 0; 
    let cartItems = []; 
    
    // --- CÁC PHẦN TỬ DOM ---
    const totalItemsCountElement = document.getElementById('total-items-count');
    const subtotalAmountElement = document.getElementById('subtotal-amount');
    const discountAmountElement = document.getElementById('discount-amount');
    const finalTotalAmountElement = document.getElementById('final-total-amount');
    const shippingFeeDisplay = document.getElementById('shipping-fee-display');
    const checkoutBtn = document.getElementById('checkout-btn'); 
    const cartItemList = document.getElementById('cart-item-list');
    const emptyCartMessage = document.getElementById('empty-cart-message');

    // --- HELPER FUNCTIONS ---
    const formatCurrency = (amount) => {
        return Math.max(0, amount).toLocaleString('vi-VN') + '₫';
    };

    const getCartFromStorage = () => {
        try {
            const storedCart = localStorage.getItem(CART_STORAGE_KEY);
            return storedCart ? JSON.parse(storedCart) : [];
        } catch (e) {
            console.error("Lỗi khi đọc giỏ hàng từ LocalStorage:", e);
            return [];
        }
    };
    
    const saveCartToStorage = (cart) => {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        } catch (e) {
            console.error("Lỗi khi lưu giỏ hàng vào LocalStorage:", e);
        }
    };
    
    // --- TEMPLATE HTML SẢN PHẨM ---
    const productTemplateHTML = (id, price, name, options, image, quantity) => {
        const itemTotal = price * quantity;
        return `
            <div class="flex flex-col sm:flex-row gap-4 bg-card-dark rounded-xl p-4 transition-all hover:ring-1 hover:ring-border-dark group cart-item" data-id="${id}" data-price="${price}">
                <div class="flex items-start gap-4 flex-1">
                    <div class="bg-center bg-no-repeat aspect-square bg-cover rounded-lg size-[90px] sm:size-[100px] shrink-0 product-image" data-alt="${name}" style='background-image: url("${image}");'></div>
                    <div class="flex flex-col h-full justify-between py-1">
                        <div>
                            <p class="text-white text-lg font-bold leading-normal group-hover:text-primary transition-colors product-name">${name}</p>
                            <p class="text-text-secondary text-sm font-normal mt-1 leading-relaxed product-options">${options}</p>
                        </div>
                        <button class="text-red-400 hover:text-red-300 text-sm font-medium flex items-center gap-1 mt-2 w-fit btn-remove-item">
                            <span class="material-symbols-outlined text-[16px]">delete</span>
                            Xóa
                        </button>
                    </div>
                </div>
                <div class="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-4 mt-3 sm:mt-0">
                    <p class="text-white text-xl font-bold shrink-0 price-display">${formatCurrency(itemTotal)}</p>
                    <div class="flex items-center gap-2">
                        <button class="size-8 flex items-center justify-center rounded-full bg-border-dark text-white hover:bg-primary transition-colors btn-qty-minus" aria-label="Giảm số lượng">
                            <span class="material-symbols-outlined text-lg">remove</span>
                        </button>
                        <input type="number" min="1" value="${quantity}" class="w-12 h-8 text-center bg-transparent border-none text-white font-medium focus:ring-primary focus:ring-1 p-0 input-quantity" readonly />
                        <button class="size-8 flex items-center justify-center rounded-full bg-primary text-white hover:bg-primary/90 transition-colors btn-qty-plus" aria-label="Tăng số lượng">
                            <span class="material-symbols-outlined text-lg">add</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    };

    // --- CORE LOGIC ---

    const calculateTotals = () => {
        let subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        let totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

        let actualDiscount = discount;
        const actualShippingFee = (subtotal > 0) ? SHIPPING_FEE : 0; 
        
        const finalTotal = subtotal + actualShippingFee - actualDiscount;

        // Hiển thị kết quả
        if (totalItemsCountElement) totalItemsCountElement.textContent = `(${totalItems} món)`;
        if (subtotalAmountElement) subtotalAmountElement.textContent = formatCurrency(subtotal);
        if (discountAmountElement) discountAmountElement.textContent = `-${formatCurrency(actualDiscount)}`;
        if (shippingFeeDisplay) shippingFeeDisplay.textContent = formatCurrency(actualShippingFee);
        if (finalTotalAmountElement) finalTotalAmountElement.textContent = formatCurrency(finalTotal);

        // Xử lý nút Thanh toán
        if (checkoutBtn) {
            if (totalItems === 0) {
                if (emptyCartMessage) emptyCartMessage.classList.remove('hidden');
                checkoutBtn.classList.add('pointer-events-none', 'opacity-50');
            } else {
                if (emptyCartMessage) emptyCartMessage.classList.add('hidden');
                checkoutBtn.classList.remove('pointer-events-none', 'opacity-50');
            }
        }
    };
    
    const renderCartItems = () => {
        if (cartItemList) cartItemList.innerHTML = ''; 
        if (cartItems.length > 0 && cartItemList) {
            cartItems.forEach(item => {
                cartItemList.insertAdjacentHTML('beforeend', productTemplateHTML(
                    item.id, 
                    item.price, 
                    item.name, 
                    item.options, 
                    item.image, 
                    item.quantity
                ));
            });
        }
        calculateTotals();
    };

    const handleQuantityChange = (itemId, change) => {
        const item = cartItems.find(i => i.id == itemId);
        if (item) {
            item.quantity += change;
            if (item.quantity < 1) {
                removeItem(itemId);
            } else {
                saveCartToStorage(cartItems);
                renderCartItems(); 
            }
        }
    };
    
    const removeItem = (itemId) => {
        cartItems = cartItems.filter(i => i.id != itemId);
        saveCartToStorage(cartItems);
        renderCartItems(); 
    };

    // --- EVENT LISTENERS CHO GIỎ HÀNG ---
    if (cartItemList) {
        cartItemList.addEventListener('click', (e) => {
            const itemElement = e.target.closest('.cart-item');
            if (!itemElement) return;

            const itemId = itemElement.getAttribute('data-id');

            if (e.target.closest('.btn-qty-plus')) {
                handleQuantityChange(itemId, 1);
            } else if (e.target.closest('.btn-qty-minus')) {
                handleQuantityChange(itemId, -1);
            } else if (e.target.closest('.btn-remove-item')) {
                removeItem(itemId);
            }
        });
    }

    // --- KHỞI TẠO CHÍNH ---
    const initializePage = () => {
        cartItems = getCartFromStorage();
        renderCartItems();
    };

    initializePage();
});