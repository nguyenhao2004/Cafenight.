document.addEventListener('DOMContentLoaded', () => {

    const CART_STORAGE_KEY = 'cafeNightCart';
    const cartCountElement = document.getElementById('cart-count');

    // --- HELPER FUNCTIONS ---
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

    const updateCartDisplay = (count) => {
        if (cartCountElement) {
            cartCountElement.textContent = count;
            if (count > 0) {
                cartCountElement.classList.remove('hidden');
                cartCountElement.classList.add('flex');
            } else {
                cartCountElement.classList.remove('flex');
                cartCountElement.classList.add('hidden');
            }
        }
    };

    // --- Xử lý Thêm vào Giỏ hàng ---
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    let cartItems = getCartFromStorage();
    let initialCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    updateCartDisplay(initialCartCount); 

    addToCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault(); 
            e.stopPropagation();

            const productId = button.getAttribute('data-product-id');
            const productName = button.getAttribute('data-product-name');
            const price = parseInt(button.getAttribute('data-price')) || 0; 
            const image = button.getAttribute('data-product-image') || 'https://picsum.photos/50/50?random=' + productId; 
            
            const defaultOptions = 'Size M, Thường';

            const existingItem = cartItems.find(item => item.id == productId);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cartItems.push({ 
                    id: productId, 
                    name: productName, 
                    price: price, 
                    quantity: 1, 
                    options: defaultOptions, 
                    image: image
                });
            }

            saveCartToStorage(cartItems);

            initialCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
            updateCartDisplay(initialCartCount);
            
            button.classList.add('ring-2', 'ring-primary', 'ring-offset-2', 'ring-offset-surface-dark');
            setTimeout(() => {
                button.classList.remove('ring-2', 'ring-primary', 'ring-offset-2', 'ring-offset-surface-dark');
            }, 500);
        });
    });
    // Thêm khối mã này vào cuối file trangchu.js (bên trong document.addEventListener)

    // --- Xử lý Tìm kiếm và Danh mục ---
    const searchInput = document.getElementById('search-input');
    const categoryButtons = document.querySelectorAll('.category-button');
    const productItems = document.querySelectorAll('.product-item');
    let activeCategory = 'all'; // Mặc định là 'Tất cả'

    // Hàm chuẩn hóa văn bản (chuyển về chữ thường và loại bỏ dấu)
    const normalizeText = (text) => {
        if (typeof text !== 'string') return '';
        // Chuyển về chữ thường, loại bỏ dấu (giúp tìm kiếm không dấu)
        return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }

    // Hàm lọc sản phẩm chung cho cả tìm kiếm và danh mục
    const filterProducts = () => {
        const searchTerm = normalizeText(searchInput.value.trim());
        
        productItems.forEach(item => {
            const productNameElement = item.querySelector('h4');
            if (!productNameElement) return;

            const productName = productNameElement.textContent;
            const productCategory = item.getAttribute('data-category');
            const normalizedProductName = normalizeText(productName);
            
            // Kiểm tra điều kiện: (Trùng với từ khóa tìm kiếm) VÀ (Trùng với danh mục đang chọn HOẶC đang chọn 'Tất cả')
            const matchesSearch = normalizedProductName.includes(searchTerm);
            const matchesCategory = (activeCategory === 'all' || productCategory === activeCategory);
            
            if (matchesSearch && matchesCategory) {
                item.style.display = 'flex'; // Hiển thị sản phẩm (dùng flex vì item nằm trong grid)
            } else {
                item.style.display = 'none'; // Ẩn sản phẩm
            }
        });
    }

    // 1. Xử lý sự kiện Tìm kiếm (Input)
    if (searchInput) {
        searchInput.addEventListener('input', filterProducts);
    }

    // 2. Xử lý sự kiện Danh mục (Click)
    categoryButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Cập nhật trạng thái active cho button
            categoryButtons.forEach(btn => {
                // Đặt lại tất cả về trạng thái inactive (surface-dark)
                btn.classList.remove('bg-primary', 'text-white', 'shadow-lg', 'shadow-primary/20');
                btn.classList.add('bg-surface-dark', 'hover:bg-[#3e3226]', 'text-gray-300', 'hover:text-white');
            });

            // Thiết lập trạng thái active cho button được click (primary)
            button.classList.add('bg-primary', 'text-white', 'shadow-lg', 'shadow-primary/20');
            button.classList.remove('bg-surface-dark', 'hover:bg-[#3e3226]', 'text-gray-300', 'hover:text-white');

            // Cập nhật danh mục đang hoạt động và lọc sản phẩm
            activeCategory = button.getAttribute('data-category');
            filterProducts();
        });
    });

    updateCartDisplay(initialCartCount);
});