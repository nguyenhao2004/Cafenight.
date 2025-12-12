document.addEventListener('DOMContentLoaded', () => {

    // --- CÁC HẰNG VÀ BIẾN TRẠNG THÁI ---
    const ORDER_STORAGE_KEY = 'cafeNightOrder';
    
    // --- CÁC PHẦN TỬ DOM CẦN CẬP NHẬT ---
    // Thông tin cơ bản
    const orderIdElement = document.getElementById('order-id');
    const timePlacedElement = document.getElementById('time-placed');
    const orderStatusElement = document.getElementById('order-status-text');
    
    // Tiến trình (Timeline)
    const statusTimelineSteps = document.querySelectorAll('.timeline-step'); // Lấy tất cả các bước (0, 1, 2, 3)
    
    // Thông tin Giao hàng đến
    const receiverNameElement = document.getElementById('receiver-name');
    const receiverPhoneElement = document.getElementById('receiver-phone');
    const deliveryAddressElement = document.getElementById('delivery-address');
    const deliveryNoteElement = document.getElementById('delivery-note');

    // Chi tiết đơn hàng
    const orderItemList = document.getElementById('order-item-list');
    
    // Tổng kết
    const subtotalAmountElement = document.getElementById('subtotal-amount');
    const shippingFeeDisplay = document.getElementById('shipping-fee-amount');
    const discountAmountElement = document.getElementById('discount-amount');
    const finalTotalAmountElement = document.getElementById('final-total-amount');
    const paymentStatusText = document.getElementById('payment-status-text');


    // --- HELPER FUNCTIONS ---
    const formatCurrency = (amount) => {
        return Math.max(0, amount).toLocaleString('vi-VN') + '₫';
    };

    const getOrderFromStorage = () => {
        try {
            const storedOrder = localStorage.getItem(ORDER_STORAGE_KEY);
            return storedOrder ? JSON.parse(storedOrder) : null;
        } catch (e) {
            console.error("Lỗi khi đọc đơn hàng từ LocalStorage:", e);
            return null;
        }
    };
    
    // Ánh xạ trạng thái đơn hàng và styling cho Timeline
    const ORDER_STATUSES = {
        1: { name: "Đã đặt hàng", icon: "task_alt", color: "text-primary" },
        2: { name: "Đang chuẩn bị", icon: "ramen_dining", color: "text-yellow-500" },
        3: { name: "Đang giao hàng", icon: "pedal_bike", color: "text-blue-500" },
        4: { name: "Đã giao thành công", icon: "check_circle", color: "text-green-500" }
    };

    const orderItemTemplateHTML = (item) => {
        const itemTotal = item.price * item.quantity;
        return `
            <div class="flex items-center justify-between py-2 border-b border-white/5 last:border-b-0">
                <div class="flex items-center gap-3">
                    <div class="size-10 bg-cover bg-center rounded-md shrink-0" 
                         style="background-image: url('${item.image}'); background-color: #333;">
                    </div>
                    <div>
                        <p class="text-white text-sm font-medium">${item.name}</p>
                        <p class="text-text-muted text-xs">x${item.quantity} - ${item.options || 'Mặc định'}</p>
                    </div>
                </div>
                <span class="text-white text-sm font-medium">${formatCurrency(itemTotal)}</span>
            </div>
        `;
    };

    // --- CORE LOGIC: HIỂN THỊ DỮ LIỆU ĐƠN HÀNG ---
    const renderOrderDetails = (data) => {
        
        // 1. Cập nhật thông tin cơ bản
        if (orderIdElement) orderIdElement.textContent = data.id;
        if (timePlacedElement) timePlacedElement.textContent = data.timePlaced;
        
        // 2. Cập nhật Giao hàng đến
        if (receiverNameElement) receiverNameElement.textContent = data.delivery.receiver;
        if (receiverPhoneElement) receiverPhoneElement.textContent = data.delivery.phone;
        if (deliveryAddressElement) deliveryAddressElement.textContent = data.delivery.address;
        if (deliveryNoteElement) deliveryNoteElement.textContent = data.delivery.note || 'Không có ghi chú';

        // 3. Cập nhật Chi tiết đơn hàng (sản phẩm)
        if (orderItemList) {
            orderItemList.innerHTML = ''; 
            data.items.forEach(item => {
                orderItemList.insertAdjacentHTML('beforeend', orderItemTemplateHTML(item));
            });
        }
        
        // 4. Cập nhật Tạm tính, Tổng cộng
        if (subtotalAmountElement) subtotalAmountElement.textContent = formatCurrency(data.totals.subtotal);
        if (shippingFeeDisplay) shippingFeeDisplay.textContent = formatCurrency(data.totals.shippingFee);
        if (discountAmountElement) discountAmountElement.textContent = `-${formatCurrency(data.totals.discount)}`;
        if (finalTotalAmountElement) finalTotalAmountElement.textContent = formatCurrency(data.totals.finalTotal);
        if (paymentStatusText) paymentStatusText.textContent = data.totals.paymentMethod;
    };

    // --- LOGIC MÔ PHỎNG TRẠNG THÁI THEO THỜI GIAN THỰC ---
    const updateTimeline = (currentStatus, statusTimelineSteps) => {
        // Cập nhật trạng thái hiển thị
        const currentStatusData = ORDER_STATUSES[currentStatus] || ORDER_STATUSES[1];
        if (orderStatusElement) {
            orderStatusElement.textContent = currentStatusData.name;
            // Xóa màu cũ và thêm màu mới cho trạng thái chính
            orderStatusElement.className = '';
            orderStatusElement.classList.add('text-primary', 'font-medium', 'text-xl', currentStatusData.color); 
        }

        // Cập nhật Timeline: làm nổi bật các bước đã hoàn thành
        statusTimelineSteps.forEach((step, index) => {
            const stepIndex = index + 1;
            const iconElement = step.querySelector('.material-symbols-outlined');
            const statusTextElement = step.querySelector('.status-text');
            
            step.classList.remove('opacity-50', 'text-text-muted');
            
            if (stepIndex <= currentStatus) {
                // Đã hoàn thành hoặc đang ở bước hiện tại
                step.classList.add('text-primary'); // Highlight
                step.classList.remove('text-text-muted');
                if (iconElement) iconElement.textContent = ORDER_STATUSES[stepIndex].icon;
            } else {
                // Chưa đến
                step.classList.remove('text-primary'); 
                step.classList.add('opacity-50', 'text-text-muted');
                if (iconElement) iconElement.textContent = 'pending'; // Icon pending mặc định
            }

            // Xử lý đường kẻ (Dùng Tailwind, giả định bạn có class cho đường kẻ)
            const line = step.previousElementSibling;
            if (line && line.classList.contains('timeline-line')) {
                if (stepIndex <= currentStatus) {
                    line.classList.add('bg-primary');
                    line.classList.remove('bg-text-muted/20');
                } else {
                    line.classList.remove('bg-primary');
                    line.classList.add('bg-text-muted/20');
                }
            }
        });
    };
    
    // Hàm mô phỏng chuyển trạng thái sau mỗi X giây (Giả lập)
    const simulateStatusUpdate = (initialData) => {
        let currentStatus = initialData.status;
        const statusTimeouts = [10000, 20000, 30000]; // 10s, 20s, 30s để chuyển trạng thái

        const checkStatus = () => {
            if (currentStatus < 4) {
                currentStatus++;
                initialData.status = currentStatus; // Cập nhật trạng thái trong object
                
                // Cập nhật LocalStorage (optional, cho trường hợp người dùng reload)
                localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(initialData));

                updateTimeline(currentStatus, statusTimelineSteps);

                if (currentStatus < 4) {
                    setTimeout(checkStatus, statusTimeouts[currentStatus - 1]); // Lịch trình cho bước tiếp theo
                }
            }
        };

        // Bắt đầu mô phỏng
        updateTimeline(currentStatus, statusTimelineSteps);
        if (currentStatus < 4) {
            setTimeout(checkStatus, statusTimeouts[currentStatus - 1] || statusTimeouts[0]);
        }
    };


    // --- HÀM KHỞI TẠO CHÍNH ---
    const initializePage = () => {
        const orderData = getOrderFromStorage();
        
        if (!orderData) {
            // Xử lý trường hợp không tìm thấy đơn hàng
            alert("Không tìm thấy thông tin đơn hàng!");
            // Tùy chọn: Chuyển hướng về trang chủ
            // window.location.href = '../trang_chu/trangchu.html'; 
            return;
        }

        renderOrderDetails(orderData);
        simulateStatusUpdate(orderData); // Bắt đầu mô phỏng tiến trình
    };

    initializePage();
      tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    colors: {
                        "primary": "#ee8c2b",
                        "background-light": "#f8f7f6",
                        "background-dark": "#221910",
                        "surface-dark": "#2e2318",
                        "border-color": "#483623",
                        "text-muted": "#c9ad92",
                    },
                    fontFamily: {
                        "display": ["Be Vietnam Pro", "sans-serif"]
                    },
                    borderRadius: {"DEFAULT": "0.5rem", "lg": "1rem", "xl": "1.5rem", "full": "9999px"},
                },
            },
        }
});