document.addEventListener('DOMContentLoaded', () => {

    // --- 1. CHỨC NĂNG MENU MOBILE ---
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const closeMobileMenuBtn = document.getElementById('close-mobile-menu-btn');
    const mobileMenuModal = document.getElementById('mobile-menu-modal');

    if (mobileMenuBtn && mobileMenuModal && closeMobileMenuBtn) {
        // Mở Menu Mobile
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuModal.classList.remove('translate-x-full');
            document.body.style.overflow = 'hidden'; // Ngăn cuộn trang
        });

        // Đóng Menu Mobile
        closeMobileMenuBtn.addEventListener('click', () => {
            mobileMenuModal.classList.add('translate-x-full');
            document.body.style.overflow = ''; // Cho phép cuộn trang trở lại
        });
    }


    // --- 2. CẬP NHẬT SỐ LƯỢNG GIỎ HÀNG (TRÊN HEADER) ---
    // Giả định giỏ hàng được lưu trong LocalStorage
    const CART_STORAGE_KEY = 'cafeNightCart';
    const cartCountElement = document.getElementById('cart-count');

    const getCartCount = () => {
        try {
            const storedCart = localStorage.getItem(CART_STORAGE_KEY);
            const cartItems = storedCart ? JSON.parse(storedCart) : [];
            // Tính tổng số lượng sản phẩm trong giỏ hàng
            return cartItems.reduce((sum, item) => sum + item.quantity, 0);
        } catch (e) {
            console.error("Lỗi khi đọc giỏ hàng từ LocalStorage:", e);
            return 0;
        }
    };

    const updateCartDisplay = () => {
        const count = getCartCount();
        if (cartCountElement) {
            cartCountElement.textContent = count;
            // Hiển thị/Ẩn badge giỏ hàng
            if (count > 0) {
                cartCountElement.classList.remove('hidden');
                cartCountElement.classList.add('flex');
            } else {
                cartCountElement.classList.remove('flex');
                cartCountElement.classList.add('hidden');
            }
        }
    };
    
    // Khởi tạo hiển thị số lượng giỏ hàng khi tải trang
    updateCartDisplay();

    // --- 3. XỬ LÝ FORM LIÊN HỆ (TRANG LIÊN HỆ) ---
    const contactForm = document.getElementById('contact-form');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Ngăn form gửi đi theo cách truyền thống

            // Lấy dữ liệu form
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;

            // Kiểm tra validation cơ bản (chỉ là ví dụ)
            if (!name || !email || !message) {
                alert('Vui lòng điền đầy đủ thông tin vào form.');
                return;
            }

            // Gửi dữ liệu (Giả lập)
            console.log("Dữ liệu form liên hệ:");
            console.log(`Tên: ${name}`);
            console.log(`Email: ${email}`);
            console.log(`Nội dung: ${message}`);
            
            // Thông báo thành công
            alert(`Cảm ơn ${name}, chúng tôi đã nhận được thông tin liên hệ của bạn và sẽ phản hồi sớm nhất!`);

            // Reset form
            contactForm.reset();
        });
    }
});