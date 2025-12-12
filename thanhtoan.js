document.addEventListener('DOMContentLoaded', () => {

    // --- CÁC HẰNG VÀ BIẾN TRẠNG THÁI ---
    const SHIPPING_FEE = 15000;
    const CART_STORAGE_KEY = 'cafeNightCart';
    const ORDER_STORAGE_KEY = 'cafeNightOrder'; // KEY MỚI
    let discount = 0; 

    // --- CÁC PHẦN TỬ DOM ---
    const productSummaryList = document.getElementById('product-summary-list');
    const subtotalAmountElement = document.getElementById('subtotal-amount');
    const shippingFeeElement = document.getElementById('shipping-fee-amount');
    const discountAmountElement = document.getElementById('discount-amount');
    const finalTotalAmountElement = document.getElementById('final-total-amount');
    const checkoutBtn = document.getElementById('checkout-btn'); 

    // Lấy các input để giả lập lấy thông tin khách hàng (Cần ID thực tế trên thanhtoan.html)
    // Hiện tại dùng dữ liệu mẫu do không có form input trong snippet HTML
    // const inputReceiver = document.getElementById('input-receiver'); 
    // const inputPhone = document.getElementById('input-phone');
    // const inputAddress = document.getElementById('input-address');
    // const inputNote = document.getElementById('input-note');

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
    
    const productSummaryHTML = (name, quantity, price, options, image) => {
        const itemTotal = price * quantity;
        return `
            <div class="flex items-center justify-between py-2 border-b border-white/5 last:border-b-0">
                <div class="flex items-center gap-3">
                    <div class="size-12 bg-cover bg-center rounded-md shrink-0" 
                         style="background-image: url('${image}'); background-color: #333;">
                    </div>
                    <div>
                        <p class="text-white text-sm font-medium">${name}</p>
                        <p class="text-text-muted text-xs">x${quantity} - ${options}</p>
                    </div>
                </div>
                <span class="text-white text-sm font-medium">${formatCurrency(itemTotal)}</span>
            </div>
        `;
    };

    // --- CORE LOGIC: HIỂN THỊ VÀ TÍNH TOÁN ĐƠN HÀNG ---
    const renderOrderSummary = () => {
        const cartItems = getCartFromStorage();
        let subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const actualShippingFee = (subtotal > 0) ? SHIPPING_FEE : 0; 
        let actualDiscount = discount; 
        const finalTotal = subtotal + actualShippingFee - actualDiscount;

        // Render danh sách sản phẩm
        if (productSummaryList) {
            productSummaryList.innerHTML = '';
            if (cartItems.length > 0) {
                cartItems.forEach(item => {
                    productSummaryList.insertAdjacentHTML('beforeend', productSummaryHTML(
                        item.name, item.quantity, item.price, item.options || 'Mặc định', item.image
                    ));
                });
            } else {
                productSummaryList.innerHTML = '<p class="text-text-muted text-center py-4">Giỏ hàng trống.</p>';
            }
        }

        // Cập nhật chi tiết thanh toán
        if (subtotalAmountElement) subtotalAmountElement.textContent = formatCurrency(subtotal);
        if (shippingFeeElement) shippingFeeElement.textContent = formatCurrency(actualShippingFee);
        if (discountAmountElement) discountAmountElement.textContent = `-${formatCurrency(actualDiscount)}`;
        if (finalTotalAmountElement) finalTotalAmountElement.textContent = formatCurrency(finalTotal);
        
        // Vô hiệu hóa nút Đặt hàng nếu giỏ hàng trống
        if (checkoutBtn) {
            if (subtotal <= 0) {
                checkoutBtn.classList.add('opacity-50', 'pointer-events-none');
            } else {
                checkoutBtn.classList.remove('opacity-50', 'pointer-events-none');
            }
        }
    };

    // --- Xử lý ĐẶT HÀNG NGAY (Final step) ---
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', (e) => {
            e.preventDefault(); // Ngăn chặn chuyển hướng mặc định của thẻ <a>

            const cartItems = getCartFromStorage();
            if (cartItems.length === 0) {
                alert('Giỏ hàng trống. Vui lòng quay lại giỏ hàng.');
                return;
            }

            // 1. TÍNH TOÁN VÀ LẤY DỮ LIỆU TỔNG KẾT
            let subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const actualShippingFee = (subtotal > 0) ? SHIPPING_FEE : 0; 
            const finalTotal = subtotal + actualShippingFee - discount;
            
            // 2. GIẢ LẬP THU THẬP THÔNG TIN KHÁCH HÀNG TỪ FORM
            // Tạm thời sử dụng dữ liệu mẫu cho đến khi bạn cung cấp HTML form input
            const receiverName = 'Nguyễn Văn A'; 
            const receiverPhone = '0901234567';
            const deliveryAddress = '123 Đường Cà Phê, Quận 1, TP. Hồ Chí Minh';
            const deliveryNote = 'Giao hàng sau 10:00 sáng.'; // Giả lập lấy từ inputNote.value
            const paymentMethod = 'Tiền mặt (COD)';

            // 3. TẠO ĐỐI TƯỢNG ĐƠN HÀNG HOÀN CHỈNH
            const now = new Date();
            const orderId = 'CN-' + now.getTime().toString().slice(-8); // ID đơn hàng đơn giản
            const timePlaced = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

            const ORDER_DATA = {
                id: orderId,
                status: 1, // 1: Đã đặt
                timePlaced: timePlaced, 
                deliveryEstimate: '60 phút', // Ước tính ban đầu
                
                items: cartItems, // Danh sách sản phẩm
                
                delivery: {
                    receiver: receiverName,
                    phone: receiverPhone,
                    address: deliveryAddress,
                    note: deliveryNote
                },
                
                totals: {
                    subtotal: subtotal,
                    shippingFee: actualShippingFee,
                    discount: discount,
                    finalTotal: finalTotal,
                    paymentMethod: paymentMethod
                }
            };
            
            // 4. LƯU ĐỐI TƯỢNG ĐƠN HÀNG VÀO LOCALSTORAGE
            localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(ORDER_DATA));
            
            // 5. XÓA GIỎ HÀNG GỐC (Đã đặt xong thì xóa)
            localStorage.removeItem(CART_STORAGE_KEY); 
            
            // 6. CHUYỂN HƯỚNG SANG TRANG THEO DÕI ĐƠN HÀNG
            window.location.href = 'donhang.html'; 
        });
    }

    // --- KHỞI TẠO CHÍNH ---
    renderOrderSummary();
});