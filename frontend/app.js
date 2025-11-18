// This will run when the DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
    function initGlobalNavbar() {
        const userString = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        
        // 1. Check if user is logged in
        if (userString && token) {
            try {
                const user = JSON.parse(userString);
                
                // 2. Try to find the navbar elements
                const welcomeMsg = document.getElementById('welcome-message');
                const logoutBtn = document.getElementById('logout-btn');

                // 3. If they exist, update them
                if (welcomeMsg) {
                    welcomeMsg.textContent = `Hi, ${user.full_name}!`;
                     // Make sure it's visible (in case you hid it in CSS)
                    welcomeMsg.style.display = 'inline';
                }
                if (logoutBtn) {
                    logoutBtn.style.display = 'inline-block';
                    // Remove old listeners to avoid duplicates, then add new one
                    const newLogout = logoutBtn.cloneNode(true);
                    logoutBtn.parentNode.replaceChild(newLogout, logoutBtn);
                    newLogout.addEventListener('click', () => {
                        localStorage.clear();
                        window.location.href = 'login.html';
                    });
                }

                // 4. (Optional) Hide generic Login/Signup buttons if they exist on the same page
                const authButtons = document.querySelector('.auth-buttons');
                if (authButtons) {
                     // This hides standard <a> tag login buttons if you have them mixed with the logout button
                     const loginLinks = authButtons.querySelectorAll('a.btn');
                     loginLinks.forEach(link => link.style.display = 'none');
                }

            } catch (e) {
                console.error("Error parsing user data for navbar:", e);
                // If data is corrupted, clear it
                localStorage.clear();
            }
        } else {
            // User is NOT logged in. 
            // If you have the "Welcome/Logout" HTML on a public page, hide it.
            const welcomeMsg = document.getElementById('welcome-message');
            const logoutBtn = document.getElementById('logout-btn');
            if (welcomeMsg) welcomeMsg.style.display = 'none';
            if (logoutBtn) logoutBtn.style.display = 'none';
        }
    }

    // === CALL IT IMMEDIATELY ===
    initGlobalNavbar();
    // This cache will hold service data for the edit modal
    let myServicesCache = []; 

    // === THIS IS YOUR NEW DATA MAP ===
    const serviceTypeMap = {
        'Purohit': 'https://images.unsplash.com/photo-1625072290979-cac544181be8?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8cG9vamF8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600',
        'Photography': 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Videography': 'https://images.unsplash.com/photo-1728415878898-0f03fdb9201e?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8dmlkZW9ncmFwaHl8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600',
        'Catering': 'https://images.unsplash.com/photo-1485962398705-ef6a13c41e8f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTF8fGZvb2R8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600',
        'DJ Services': 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'House Cleaning': 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Childcare': 'https://images.unsplash.com/photo-1484820540004-14229fe36ca4?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Y2hpbGRjYXJlfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=600',
        'Security Guard': 'https://images.unsplash.com/photo-1581568736305-49a04e012c13?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8c2VjdXJpdHklMjBndWFyZHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=600',
        'Pet Sitting': 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Personal Chef': 'https://images.unsplash.com/photo-1653233797467-1a528819fd4f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8cGVyc29uYWwlMjBjaGVmfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=600',
        'House Relocation Service': 'https://images.unsplash.com/photo-1742858492775-8f58f645aa12?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8aG91c2UlMjBtb3Zpbmd8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600',
        'Junk Removal': 'https://images.unsplash.com/photo-1604116068223-f3d9a9d7b409?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Furniture Delivery': 'https://plus.unsplash.com/premium_photo-1676968002512-3eac82b1d847?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mzd8fGZ1cm5pdHVyZSUyMGRlbGl2ZXl8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600',
        'Packing Services': 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mzl8fHBhY2thZ2luZ3xlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=600',
        'Math Tutoring': 'https://images.unsplash.com/photo-1509228468518-180dd4864904?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Language Lessons': 'https://images.unsplash.com/photo-1673515334669-1e445e4f4c3f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8bGFuZ3VhZ2UlMjBsZWFybmluZ3xlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=600',
        'Music Lessons': 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8bXVzaWMlMjBjbGFzc3xlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=600',
        'Fitness Training': 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Coding Lessons': 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Plumbing': 'https://images.unsplash.com/photo-1542013936693-884638332A61?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Electrical': 'https://images.unsplash.com/photo-1590327813360-fdbca9ec1cc6?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjN8fGVsZWN0cmljaWFsfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=600',
        'Gardening': 'https://images.unsplash.com/photo-1621460248083-6271cc4437a8?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8Z2FyZGVuaW5nfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=600',
        'Painting': 'https://images.unsplash.com/photo-1560191846-4ff92d2e6afe?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTAzfHxwYWludGluZyUyMHdhbGxzfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=600',
        'Water Tank Cleaning': 'https://images.unsplash.com/photo-1544636331-e268a2f40f60?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'General': 'https://images.unsplash.com/photo-1521791136064-7986c28e7fcf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' // A default image
    };

    // === NEW DATA MAP for Provider Dropdowns ===
    const providerServiceTypeMap = {
        'event-lifestyle': ['Purohit', 'Photography', 'Videography', 'Catering', 'DJ Services'],
        'home-assistance': ['House Cleaning', 'Childcare', 'Security Guard', 'Pet Sitting', 'Personal Chef'],
        'moving-delivery': ['House Relocation Service', 'Junk Removal', 'Furniture Delivery', 'Packing Services'],
        'education-training': ['Math Tutoring', 'Language Lessons', 'Music Lessons', 'Fitness Training', 'Coding Lessons'],
        'home-maintenance': ['Plumbing', 'Electrical', 'Gardening', 'Painting', 'Water Tank Cleaning']
    };

 
    // --- PART 1: REGISTRATION LOGIC ---
    const registerForm = document.getElementById("register-form");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const messageEl = document.getElementById("message");
        messageEl.textContent = '';

        const fullName = document.getElementById("full_name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const role = document.querySelector('input[name="role"]:checked').value;

        // -----------------------------
        // 1. FULL NAME VALIDATION
        // -----------------------------
        const nameRegex = /^[A-Za-z ]+$/;
        if (!nameRegex.test(fullName)) {
            messageEl.textContent = "Full Name must contain only alphabets.";
            messageEl.style.color = "red";
            return;
        }

        // -----------------------------
        // 2. EMAIL VALIDATION
        // -----------------------------
        const emailRegex = /^[a-zA-Z0-9._%+-]+@(gmail\.com|outlook\.com|yahoo\.com|acharya\.ac\.in)$/;

        if (!emailRegex.test(email)) {
            messageEl.textContent =
                "Enter a valid email (gmail.com, outlook.com, yahoo.com, acharya.ac.in).";
            messageEl.style.color = "red";
            return;
        }

        // -----------------------------
        // Continue with normal flow
        // -----------------------------
        const formData = { full_name: fullName, email, password, role };

        try {
            const response = await fetch('http://localhost:3000/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) {
                messageEl.textContent = "Registration successful! Redirecting to login...";
                messageEl.style.color = 'green';
                setTimeout(() => { window.location.href = 'login.html'; }, 2000);
            } else {
                messageEl.textContent = `Error: ${result.error}`;
                messageEl.style.color = 'red';
            }

        } catch (err) {
            console.error('Registration failed:', err);
            messageEl.textContent = 'A network error occurred. Please try again.';
            messageEl.style.color = 'red';
        }
    });
}


    // --- PART 2: LOGIN LOGIC ---
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", async (event) => {
            event.preventDefault(); 
            const messageEl = document.getElementById("message");
            messageEl.textContent = ''; 

            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;

            try {
                const response = await fetch('http://localhost:3000/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const result = await response.json();

                if (response.ok) { 
                    messageEl.textContent = 'Login successful! Welcome!';
                    messageEl.style.color = 'green';
                    
                    localStorage.setItem('token', result.token);
                    localStorage.setItem('user', JSON.stringify(result.user));

                    // --- Redirect based on the user's role ---
                    setTimeout(() => {
                        switch (result.user.role) {
                            case 'admin':
                                window.location.href = 'admin_dashboard.html';
                                break;
                            case 'provider':
                                window.location.href = 'provider_dashboard.html';
                                break;
                            case 'customer':
                            default:
                                window.location.href = 'customer_dashboard.html'; 
                                break;
                        }
                    }, 2000);

                } else { 
                    messageEl.textContent = `Error: ${result.error}`;
                    messageEl.style.color = 'red';
                }
            } catch (err) {
                console.error('Login failed:', err);
                messageEl.textContent = 'A network error occurred. Please try again.';
                messageEl.style.color = 'red';
            }
        });
    }

    // --- Reusable function for auth check and logout ---
    function setupDashboardCommon() {
        const token = localStorage.getItem('token');
        const userString = localStorage.getItem('user');
        let user = null; // Default to null

        // 1. Safely try to parse the user string
        try {
            user = JSON.parse(userString); 
        } catch (e) {
            console.error("Failed to parse user data from localStorage:", e);
        }

        // 2. Auth Check (Route Guard)
        if (!token || !user) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            
            window.location.href = 'login.html';
            return null; // Stop execution if not logged in
        }

        // 3. User is logged in, welcome them
        const welcomeMessage = document.getElementById("welcome-message");
        const logoutButton = document.getElementById("logout-btn");

        if (welcomeMessage) {
            welcomeMessage.textContent = `Hi, ${user.full_name}!`;
        }

        // 4. Logout Button Logic
        if (logoutButton) {
            logoutButton.addEventListener("click", () => {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = 'login.html';
            });
        }
        
        return { user, token }; // Return credentials for other functions to use
    }

    // --- PART 3: CUSTOMER DASHBOARD ---
    if (document.getElementById('customer-dashboard-page')) {
    const auth = setupDashboardCommon();
    if (auth) { 
        fetchMyBookings(auth.token);
        setupPayNowButtons(auth.token);
        setupDetailsButton();   // ✅ ADD THIS LINE
    }
}

function setupDetailsButton() {
    const tbody = document.getElementById('my-bookings-tbody');
    if (!tbody) return;

    tbody.addEventListener('click', (event) => {
        if (event.target.classList.contains('details-btn')) {
            const bookingId = event.target.dataset.id;
            openBookingDetails(bookingId);
        }
    });
}


    // --- PART 4: PROVIDER DASHBOARD ---
    if (document.getElementById('provider-dashboard-page')) {
        const auth = setupDashboardCommon();
        if (auth) { // Only run if auth check passed
            fetchMyServices(auth.token);
            setupCreateServiceForm(auth.token);
            setupDeleteButtons(auth.token);
            setupEditButtons(auth.token);
            fetchMyProviderBookings(auth.token);
            setupBookingActions(auth.token);
        }
    }

    // --- PART 5: ADMIN DASHBOARD ---
    if (document.getElementById('admin-dashboard-page')) {
        const auth = setupDashboardCommon();
        if (auth) { // Only run if auth check passed
            fetchAdminAllUsers(auth.token);
            fetchAdminAllBookings(auth.token);
        }
    }
    
    // --- PART 6: BROWSE/PROVIDERS/DETAILS PAGE LOGIC ---
    const path = window.location.pathname;
    if (path.endsWith('servicetypes.html')) {
        loadServiceTypesPage();
    } else if (path.endsWith('providers.html')) {
        loadProvidersPage();
    } else if (path.endsWith('details.html')) {
        loadDetailsPage();
    }


    //
    // --- ALL HELPER FUNCTIONS ---
    //

    function populateServiceTypes(category, serviceTypeDropdownId) {
        const dropdown = document.getElementById(serviceTypeDropdownId);
        dropdown.innerHTML = ''; // Clear old options
        
        const types = providerServiceTypeMap[category]; 
        
        if (types && types.length > 0) {
            dropdown.disabled = false;
            dropdown.innerHTML = '<option value="">-- Select Service Type --</option>';
            
            types.forEach(type => {
                const option = document.createElement('option');
                option.value = type; 
                option.textContent = type;
                dropdown.appendChild(option);
            });
        } else {
            dropdown.disabled = true;
            dropdown.innerHTML = '<option value="">-- Select a category first --</option>';
        }
    }

    async function fetchMyServices(token) {
        const listEl = document.getElementById('my-services-list');
        if (!listEl) return; 
        listEl.innerHTML = '<p>Loading your services...</p>';
        try {
            const response = await fetch('http://localhost:3000/api/services/my-services', {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || 'Failed to fetch services');
            }
            const services = await response.json();
            myServicesCache = services; 
            if (services.length === 0) {
                listEl.innerHTML = '<p>You have not created any services yet.</p>';
                return;
            }
            listEl.innerHTML = ''; 
            services.forEach(service => {
                const serviceEl = document.createElement('div');
                serviceEl.className = 'service-item'; 
                
                const imageUrl = serviceTypeMap[service.service_type] || serviceTypeMap['General'];

                serviceEl.innerHTML = `
                    <img src="${imageUrl}" alt="${service.service_name}" class="service-card-img">
                    <div class="service-card-body">
                        <h4>${service.service_name}</h4>
                        <p><strong>Service Type:</strong> ${service.service_type}</p>
                        <p><strong>Base Price:</strong> Rs${service.price}</p>
                        <p><strong>Category:</strong> ${service.category}</p>
                        <p><strong>Phone:</strong> ${service.phone_number || 'N/A'}</p>
                        <p>${service.description || ''}</p>
                        <div class="service-card-actions">
                            <button class="btn-icon btn-edit" data-id="${service.id}">Edit</button>
                            <button class="btn-icon btn-delete" data-id="${service.id}">Delete</button>
                        </div>
                    </div>
                `;
                listEl.appendChild(serviceEl);
            });
        } catch (err) {
            listEl.innerHTML = `<p style="color: red;">Error: ${err.message}</p>`;
        }
    }

    function setupCreateServiceForm(token) {
        const form = document.getElementById('create-service-form');
        const messageEl = document.getElementById('service-message');
        const categoryDropdown = document.getElementById('category'); 
        if (!form || !categoryDropdown) return;

        populateServiceTypes('', 'service_type'); 
        categoryDropdown.addEventListener('change', () => {
            populateServiceTypes(categoryDropdown.value, 'service_type');
        });

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            messageEl.textContent = '';

            const serviceData = {
                service_name: document.getElementById('service_name').value,
                description: document.getElementById('description').value,
                price: document.getElementById('price').value,
                category: document.getElementById('category').value,
                service_type: document.getElementById('service_type').value,
                phone_number: document.getElementById('phone_number').value 
            };

            try {
                const response = await fetch('http://localhost:3000/api/services', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(serviceData)
                });
                const result = await response.json();
                if (!response.ok) {
                    throw new Error(result.error || 'Failed to create service');
                }
                messageEl.textContent = 'Service created successfully!';
                messageEl.style.color = 'green';
                form.reset(); 
                populateServiceTypes('', 'service_type');
                fetchMyServices(token); 
            } catch (err) {
                messageEl.textContent = `Error: ${err.message}`;
                messageEl.style.color = 'red';
            }
        });
    }

    // --- (NEW) CUSTOMER FUNCTION: Request a Booking ---
    async function requestBooking(token, serviceId) {
        const messageEl = document.getElementById('booking-message');
        messageEl.textContent = 'Sending request...';
        messageEl.style.color = 'black';

        try {
            const response = await fetch('http://localhost:3000/api/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    service_id: serviceId,
                    booking_time: document.getElementById('book-time').value,
                    customer_phone: document.getElementById('book-phone').value,
                    booking_details: document.getElementById('book-details').value
                })
            });

            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.error || 'Failed to send request');
            }
            
            messageEl.textContent = 'Booking request sent successfully! Awaiting provider confirmation.';
            messageEl.style.color = 'green';
            document.getElementById('book-now-btn').disabled = true;

        } catch (err) {
            messageEl.textContent = `Error: ${err.message}`;
            messageEl.style.color = 'red';
        }
    }


    // --- (NEW) CUSTOMER FUNCTION: Pay for a Booking ---
    async function payForBooking(token, bookingId) {
    try {
        const response = await fetch(`http://localhost:3000/api/payment/create-order/${bookingId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error || 'Error starting payment.');
        }

        const htmlForm = await response.text();
        
        // inject and submit
        const wrapper = document.createElement('div');
        wrapper.innerHTML = htmlForm;
        document.body.appendChild(wrapper);

        const form = wrapper.querySelector('form[name="payuForm"]');
        if (form) form.submit();
        else throw new Error("Payment form not found");

    } catch (err) {
        alert("Payment Error: " + err.message);
    }
}



    // --- (NEW) CUSTOMER FUNCTION: Set up "Pay Now" Buttons ---
   function setupPayNowButtons(token) {
    const tbody = document.getElementById('my-bookings-tbody');
    if (!tbody) return;

    tbody.addEventListener('click', (event) => {
        const btn = event.target;
        if (btn.classList.contains('pay-now-btn')) {
            const bookingId = btn.dataset.id;
            if (confirm('You will be redirected to PayU to complete your payment.')) {
                payForBooking(token, bookingId);
            }
        }
    });
}


    // --- CUSTOMER FUNCTION: Fetch Customer's Own Bookings ---
    // === THIS FUNCTION IS UPDATED ===
    async function fetchMyBookings(token) {
    const tbody = document.getElementById('my-bookings-tbody');
    if (!tbody) return; 
    
    tbody.innerHTML = '<tr><td colspan="6">Loading your bookings...</td></tr>';
    
    const statusMap = {
        'pending': 'Awaiting Provider Confirmation',
        'awaiting_payment': 'Awaiting Your Payment',
        'confirmed': 'Confirmed',
        'cancelled': 'Cancelled',
        'completed': 'Completed'
    };

    try {
        const response = await fetch('http://localhost:3000/api/bookings/my-bookings', {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Failed to fetch bookings');
        
        const bookings = await response.json();
        
        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">You have no bookings yet.</td></tr>';
            return;
        }

        tbody.innerHTML = ''; 
        
        bookings.forEach(booking => {
            const row = document.createElement('tr');
            const bookingDate = new Date(booking.booking_time).toLocaleString();
            const friendlyStatus = statusMap[booking.status] || booking.status;
            
            // ✅ correct price logic
            const finalPrice = booking.agreed_price || booking.base_price;

            // ✅ correct actionHtml logic
            let actionHtml = '-';
            if (booking.status === 'awaiting_payment') {
                actionHtml = `<button class="btn btn-primary btn-small pay-now-btn" data-id="${booking.id}">
                    Pay Now (Rs${finalPrice})
                </button>`;
            }

           // inside bookings.forEach(...)
row.innerHTML = `
    <td><strong>${booking.service_name}</strong></td>
    <td>${booking.provider_name}</td>
    <td>${bookingDate}</td>
    <td>Rs${finalPrice}</td>

    <td>
        <span class="status-badge status-${booking.status}">
            ${friendlyStatus}
        </span>
    </td>

    <!-- PAY COLUMN -->
    <td>
        ${
            booking.status === 'awaiting_payment'
            ? `<button class="btn btn-primary btn-small pay-now-btn" data-id="${booking.id}">
                    Pay Now
               </button>`
            : '-'
        }
    </td>

    <!-- DETAILS COLUMN -->
    <td>
        <button class="btn btn-secondary btn-small details-btn" data-id="${booking.id}">
            Details
        </button>
    </td>
`;




            tbody.appendChild(row);
        });

    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="6" style="color: red;">Error: ${err.message}</td></tr>`;
    }
}



async function openBookingDetails(bookingId) {
    const token = localStorage.getItem("token");

    try {
        const res = await fetch(`http://localhost:3000/api/bookings/${bookingId}`, {
            headers: { "Authorization": `Bearer ${token}` }
        });

        const data = await res.json();

        if (!res.ok) {
            alert("Error loading booking details");
            return;
        }

        // Build modal content
        document.getElementById("details-body").innerHTML = `
            <p><strong>Service:</strong> ${data.service_name}</p>
            <p><strong>Provider:</strong> ${data.provider_name}</p>
            <p><strong>Date & Time:</strong> ${new Date(data.booking_time).toLocaleString()}</p>
            <p><strong>Base Price:</strong> Rs ${data.base_price}</p>
            <p><strong>Agreed Price:</strong> Rs ${data.agreed_price ?? "Not set"}</p>
            <p><strong>Status:</strong> ${data.status}</p>
            <p><strong>Customer Name:</strong> ${data.customer_name}</p>
            <p><strong>Email:</strong> ${data.customer_email}</p>
            <p><strong>Extra Details:</strong> ${data.booking_details || "None"}</p>
        `;

        document.getElementById("detailsModal").style.display = "flex";
        document.getElementById("download-receipt-btn").onclick = function () {
    downloadReceipt(bookingId);
};


    } catch (err) {
        console.error(err);
        alert("Error fetching booking details!");
    }
}




    // --- ADMIN FUNCTION: Fetch All Users ---
    async function fetchAdminAllUsers(token) {
        const listEl = document.getElementById('admin-users-list');
        if (!listEl) return; 
        listEl.innerHTML = '<p>Loading users...</p>';
        try {
            const response = await fetch('http://localhost:3000/api/admin/all-users', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch users');
            const users = await response.json();
            listEl.innerHTML = ''; 
            users.forEach(user => {
                const userEl = document.createElement('div');
                userEl.className = 'service-item';
                userEl.innerHTML = `
                    <h4>${user.full_name}</h4>
                    <p><b>Email:</b> ${user.email}</p>
                    <p><b>Role:</b> ${user.role}</p>
                    <p><b>Member Since:</b> ${new Date(user.created_at).toLocaleDateString()}</p>
                `;
                listEl.appendChild(userEl);
            });
        } catch (err) {
            listEl.innerHTML = `<p style="color: red;">Error: ${err.message}</p>`;
        }
    }

    // --- ADMIN FUNCTION: Fetch All Bookings ---
    async function fetchAdminAllBookings(token) {
        const listEl = document.getElementById('admin-bookings-list');
        if (!listEl) return; 
        listEl.innerHTML = '<p>Loading bookings...</p>';
        try {
            const response = await fetch('http://localhost:3000/api/admin/all-bookings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch bookings');
            const bookings = await response.json();
            listEl.innerHTML = ''; 
            if (bookings.length === 0) {
                listEl.innerHTML = '<p>No bookings found in the system.</p>';
                return;
            }
            bookings.forEach(booking => {
                const bookingEl = document.createElement('div');
                bookingEl.className = 'service-item';
                bookingEl.innerHTML = `
                    <h4>${booking.service_name}</h4>
                    <p><b>Customer:</b> ${booking.customer_name}</p>
                    <p><b>Provider:</b> ${booking.provider_name}</p>
                    <p><b>Time:</b> ${new Date(booking.booking_time).toLocaleString()}</p>
                    <p><b>Status:</b> ${booking.status}</p>
                `;
                listEl.appendChild(bookingEl);
            });
        } catch (err) {
            listEl.innerHTML = `<p style="color: red;">Error: ${err.message}</p>`;
        }
    }

    
    // --- (NEW) BROWSE HELPER FUNCTION: Load Service Types Page ---
    async function loadServiceTypesPage() {
        const params = new URLSearchParams(window.location.search);
        const category = params.get('category');

        const titleElement = document.getElementById('servicetype-page-title');
        const listContainer = document.getElementById('servicetype-list-container');
        if (!titleElement || !listContainer) return;

        if (!category) {
            titleElement.textContent = "No Category Selected";
            listContainer.innerHTML = "<p>Please select a category from the home page.</p>";
            return;
        }

        const title = category.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        titleElement.textContent = `Service Types in ${title}`;
        listContainer.innerHTML = '<p>Loading service types...</p>';

        try {
            const response = await fetch(`http://localhost:3000/api/services?category=${category}`);
            if (!response.ok) throw new Error('Failed to fetch services');
            
            const services = await response.json();

            if (services.length === 0) {
                listContainer.innerHTML = "<p>Sorry, no services found for this category yet.</p>";
                return;
            }

            const uniqueServiceTypes = [...new Set(services.map(service => service.service_type))];

            listContainer.innerHTML = ''; 

            uniqueServiceTypes.forEach(serviceType => {
                const card = document.createElement('a');
                card.className = 'provider-card'; 
                
                card.href = `providers.html?category=${category}&servicetype=${encodeURIComponent(serviceType)}`; 
                
                const imageUrl = serviceTypeMap[serviceType] || serviceTypeMap['General'];
                
                card.innerHTML = `
                    <img src="${imageUrl}" alt="${serviceType}">
                    <h3>${serviceType}</h3>
                `; 
                listContainer.appendChild(card);
            });

        } catch (err) {
            listContainer.innerHTML = `<p style="color:red;">Error loading service types: ${err.message}</p>`;
        }
    }


    // --- (NEW) BROWSE HELPER FUNCTION: Load Providers Page ---
    async function loadProvidersPage() {
        const params = new URLSearchParams(window.location.search);
        const category = params.get('category');
        const servicetype = params.get('servicetype');

        const titleElement = document.getElementById('provider-page-title');
        const listContainer = document.getElementById('provider-list-container');
        if (!titleElement || !listContainer) return;

        if (!category || !servicetype) {
            titleElement.textContent = "Error";
            listContainer.innerHTML = "<p>Invalid link. Please go back and select a category and service type.</p>";
            return;
        }

        titleElement.textContent = `Available ${servicetype} Services`;
        listContainer.innerHTML = '<p>Loading services...</p>';

        try {
            const response = await fetch(`http://localhost:3000/api/services?category=${category}&servicetype=${encodeURIComponent(servicetype)}`);
            if (!response.ok) throw new Error('Failed to fetch services');
            
            const services = await response.json();

            if (services.length === 0) {
                listContainer.innerHTML = `<p>Sorry, no services found for ${servicetype}.</p>`;
                return;
            }

            listContainer.innerHTML = ''; 

            services.forEach(service => {
                const card = document.createElement('a');
                card.className = 'provider-card';
                card.href = `details.html?id=${service.id}`; 
                
                const imageUrl = serviceTypeMap[service.service_type] || serviceTypeMap['General'];

                card.innerHTML = `
                    <img src="${imageUrl}" alt="${service.service_name}">
                    <h3>${service.service_name}</h3>
                    <div class="rating">Provider: ${service.provider_name}</div>
                    <div class="rating">Base Price: Rs${service.price}</div>
                `; 
                listContainer.appendChild(card);
            });

        } catch (err) {
            listContainer.innerHTML = `<p style="color:red;">Error loading services: ${err.message}</p>`;
        }
    }
    
    // --- (NEW) BROWSE HELPER FUNCTION: Load Details Page ---
    // === THIS FUNCTION IS UPDATED ===
    async function loadDetailsPage() {
        const params = new URLSearchParams(window.location.search);
        const serviceId = params.get('id');
        const container = document.getElementById('service-details-container');
        if (!container) return;

        if (!serviceId) {
            container.innerHTML = "<h1>Service not found</h1><p>No ID provided.</p>";
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            fetchServiceDetailsPublic(serviceId);
            return;
        }

        container.innerHTML = '<p>Loading service details...</p>';

        try {
            // User is logged in, fetch service data
            const response = await fetch('http://localhost:3000/api/services');
            if (!response.ok) throw new Error('Failed to fetch service data');
            const services = await response.json();
            const service = services.find(s => s.id == serviceId); 

            if (!service) {
                throw new Error('Service not found in the database.');
            }

            const imageUrl = serviceTypeMap[service.service_type] || serviceTypeMap['General'];

            // Update HTML for logged-in user
            container.innerHTML = `
                <img src="${imageUrl}" alt="${service.service_name}" class="details-img">
                <div class="details-info">
                    <h1>${service.service_name}</h1>
                    <p><b>Provider:</b> ${service.provider_name}</p>
                    <p><b>Category:</b> ${service.category}</p>
                    <p><b>Service Type:</b> ${service.service_type}</p>
                    <p><b>Phone:</b> ${service.phone_number || 'N/A'}</p>
                    <p><b>Base Price:</b> Rs${service.price}</p>
                    <p>${service.description || 'No description available.'}</p>
                    <hr>
                    <h3>Request This Service</h3>
                    
                    <div class="booking-form-simple">
                        <div class="form-group">
                            <label for="book-time">Date and Time:</label>
                            <input type="datetime-local" id="book-time" required>
                        </div>
                        <div class="form-group">
                            <label for="book-phone">Your Phone:</label>
                            <input type="tel" id="book-phone" placeholder="e.g., 9876543210">
                        </div>
                        <div class="form-group">
                            <label for="book-details">Booking Details:</label>
                            <textarea id="book-details" placeholder="e.g., 'back door', '2nd floor'" rows="3"></textarea>
                        </div>
                        
                        <button id="book-now-btn" class="btn btn-primary">Request to Book</button>
                    </div>
                    <p id="booking-message"></p> 
                </div>
            `;

            // === UPDATED 'Book Now' Button Logic ===
            document.getElementById('book-now-btn').addEventListener('click', async () => {
                
                const bookingTime = document.getElementById('book-time').value;
                if (!bookingTime) {
                    alert('Please select a date and time.');
                    return;
                }
                
                // Call the new requestBooking function
                requestBooking(token, service.id);
            });
            // === END OF UPDATED BUTTON LOGIC ===

        } catch (err) {
            container.innerHTML = `<h1 style="color:red;">Error: ${err.message}</h1>`;
        }
    }
    // === END OF UPDATED SECTION ===

    // This function is for users who are NOT logged in
    async function fetchServiceDetailsPublic(serviceId) {
        const container = document.getElementById('service-details-container');
        try {
            const response = await fetch('http://localhost:3000/api/services');
            if (!response.ok) throw new Error('Failed to fetch service data');
            const services = await response.json();
            const service = services.find(s => s.id == serviceId); 

            if (!service) {
                throw new Error('Service not found in the database.');
            }

            const imageUrl = serviceTypeMap[service.service_type] || serviceTypeMap['General'];

            container.innerHTML = `
                <img src="${imageUrl}" alt="${service.service_name}" class="details-img">
                <div class="details-info">
                    <h1>${service.service_name}</h1>
                    <p><b>Provider:</b> ${service.provider_name}</p>
                    <p><b>Category:</b> ${service.category}</p>
                    <p><b>Service Type:</b> ${service.service_type}</p>
                    <p><b>Phone:</b> ${service.phone_number || 'N/A'}</p>
                    <p><b>Price:</b> Rs${service.price}</p>
                    <p>${service.description || 'No description available.'}</p>
                    <hr>
                    <h3>Book This Service</h3>
                    <div class="booking-form-simple">
                        <p style="font-weight: 600; color: #dc3545;">
                            Please <a href="login.html">log in</a> or <a href="register.html">register</a> to book a service.
                        </p>
                    </div>
                </div>
            `;
        } catch (err) {
            container.innerHTML = `<h1 style="color:red;">Error: ${err.message}</h1>`;
        }
    }


    // --- (NEW) PROVIDER FUNCTION: Handle Delete Service ---
    function setupDeleteButtons(token) {
        const listEl = document.getElementById('my-services-list');
        if (!listEl) return; 

        listEl.addEventListener('click', async (event) => {
            if (event.target.classList.contains('btn-delete')) {
                const serviceId = event.target.dataset.id;
                if (confirm('Are you sure you want to delete this service? This cannot be undone.')) {
                    try {
                        const response = await fetch(`http://localhost:3000/api/services/${serviceId}`, {
                            method: 'DELETE',
                            headers: { 'Authorization': `Bearer ${token}` }
                        });
                        const result = await response.json();
                        if (!response.ok) {
                            throw new Error(result.error || 'Failed to delete');
                        }
                        alert('Service deleted successfully!');
                        fetchMyServices(token);
                    } catch (err) {
                        alert(`Error: ${err.message}`);
                    }
                }
            }
        });
    }

    // --- (NEW) PROVIDER FUNCTIONS: Handle Edit Service ---
    
    // 1. This function sets up all the click listeners
    function setupEditButtons(token) {
        const listEl = document.getElementById('my-services-list');
        const modal = document.getElementById('edit-modal');
        const backdrop = document.getElementById('edit-modal-backdrop');
        const closeBtn = document.getElementById('modal-close-btn');
        const editForm = document.getElementById('edit-service-form');
        const editCategoryDropdown = document.getElementById('edit-category'); 

        if (!listEl || !modal || !backdrop || !closeBtn || !editForm || !editCategoryDropdown) {
            console.error("Modal elements not found. Can't set up edit feature.");
            return;
        }

        listEl.addEventListener('click', (event) => {
            if (event.target.classList.contains('btn-edit')) {
                const serviceId = event.target.dataset.id;
                const serviceToEdit = myServicesCache.find(s => s.id == serviceId);
                if (serviceToEdit) {
                    openEditModal(serviceToEdit);
                }
            }
        });

        editForm.addEventListener('submit', (event) => {
            event.preventDefault();
            handleUpdateService(token);
        });

        closeBtn.addEventListener('click', closeEditModal);
        backdrop.addEventListener('click', closeEditModal);

        editCategoryDropdown.addEventListener('change', () => {
            populateServiceTypes(editCategoryDropdown.value, 'edit-service-type');
        });
    }

    // 2. This function opens the modal and fills the form
    function openEditModal(service) {
        document.getElementById('edit-service-id').value = service.id;
        document.getElementById('edit-service-name').value = service.service_name;
        document.getElementById('edit-description').value = service.description;
        document.getElementById('edit-price').value = service.price;
        document.getElementById('edit-category').value = service.category;
        document.getElementById('edit-phone-number').value = service.phone_number; 
        
        populateServiceTypes(service.category, 'edit-service-type');
        document.getElementById('edit-service-type').value = service.service_type; 
        
        document.getElementById('edit-service-message').textContent = '';
        document.getElementById('edit-modal-backdrop').style.display = 'block';
        document.getElementById('edit-modal').style.display = 'block';
    }

    // 3. This function closes the modal
    function closeEditModal() {
        document.getElementById('edit-modal-backdrop').style.display = 'none';
        document.getElementById('edit-modal').style.display = 'none';
    }

    // 4. This function sends the data to the backend
    async function handleUpdateService(token) {
        const serviceId = document.getElementById('edit-service-id').value;
        const messageEl = document.getElementById('edit-service-message');
        
        const updatedData = {
            service_name: document.getElementById('edit-service-name').value,
            description: document.getElementById('edit-description').value,
            price: document.getElementById('edit-price').value,
            category: document.getElementById('edit-category').value,
            service_type: document.getElementById('edit-service-type').value,
            phone_number: document.getElementById('edit-phone-number').value 
        };

        messageEl.textContent = 'Saving...';
        messageEl.style.color = 'black';

        try {
            const response = await fetch(`http://localhost:3000/api/services/${serviceId}`, {
                method: 'PUT', 
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updatedData)
            });

            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.error || 'Failed to update service');
            }

            messageEl.textContent = 'Changes saved successfully!';
            messageEl.style.color = 'green';
            fetchMyServices(token);
            setTimeout(closeEditModal, 1000);

        } catch (err) {
            messageEl.textContent = `Error: ${err.message}`;
            messageEl.style.color = 'red';
        }
    }

    // --- (NEW) PROVIDER FUNCTION: Fetch Provider's Bookings ---
    async function fetchMyProviderBookings(token) {
        const tbody = document.getElementById('provider-bookings-tbody');
        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="6">Loading bookings...</td></tr>';

        try {
            const response = await fetch('http://localhost:3000/api/bookings/provider', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                throw new Error('Failed to fetch bookings');
            }
            const bookings = await response.json();
            
            if (bookings.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6">No bookings received yet.</td></tr>';
                return;
            }
            
            tbody.innerHTML = ''; // Clear loading message
            
            bookings.forEach(booking => {
                const row = document.createElement('tr');
                const bookingDate = new Date(booking.booking_time).toLocaleString();
                
                // Create action buttons only if status is 'pending'
                let actionButtons = '-';
                if (booking.status === 'pending') {
                    actionButtons = `
                        <div class="action-buttons">
                            <button class="btn-small btn-confirm" data-id="${booking.id}" data-baseprice="${booking.price}">Confirm</button>
                            <button class="btn-small btn-cancel" data-id="${booking.id}">Cancel</button>
                        </div>
                    `;
                }

                row.innerHTML = `
                    <td>
    <strong>${booking.service_name}</strong><br>
    <small>${booking.agreed_price ? 'Agreed: Rs' + booking.agreed_price : 'Base: Rs' + booking.base_price}</small>
</td>
                    <td>
                        ${booking.customer_name}<br>
                        <small>📞 ${booking.customer_phone || 'N/A'}</small><br>
                        <small>✉️ ${booking.customer_email}</small>
                    </td>
                    <td>${bookingDate}</td>
                    <td>${booking.booking_details || 'No details provided'}</td>
                    <td><span class="status-badge status-${booking.status}">${booking.status.replace('_', ' ')}</span></td>
                    <td>${actionButtons}</td>
                `;
                tbody.appendChild(row);
            });
        } catch (err) {
            tbody.innerHTML = `<tr><td colspan="6" style="color:red;">Error: ${err.message}</td></tr>`;
        }
    }

    // --- (NEW) PROVIDER FUNCTION: Handle Confirm/Cancel Bookings ---
    // --- PROVIDER FUNCTION: Handle Confirm/Cancel Actions (Dynamic Pricing) ---
    function setupBookingActions(token) {
        const tbody = document.getElementById('provider-bookings-tbody');
        if (!tbody) return;

        tbody.addEventListener('click', async (event) => {
            const button = event.target;
            // Only react if it's one of our action buttons
            if (!button.classList.contains('btn-small')) return;
            
            const bookingId = button.dataset.id;
            let status = '';
            let agreed_price = null;
            
            // 1. Handle Confirmation with Price Prompt
            if (button.classList.contains('btn-confirm')) {
                status = 'confirmed';
                // Get the base price we stored in the button's data attribute
                const basePrice = button.dataset.baseprice;
                
                // Ask provider for the final price
                const inputPrice = prompt("Enter the final agreed price for this service:", basePrice);
                
                // If they clicked "Cancel" on the prompt, stop here
                if (inputPrice === null) return;

                // Validate the price
                agreed_price = parseFloat(inputPrice);
                if (isNaN(agreed_price) || agreed_price < 0) {
                    alert("Invalid price entered. Confirmation cancelled.");
                    return;
                }
            } 
            // 2. Handle Cancellation
            else if (button.classList.contains('btn-cancel')) {
                status = 'cancelled';
                if (!confirm("Are you sure you want to cancel this booking?")) return;
            } else {
                return; 
            }

            // 3. Send to Server
            try {
                const response = await fetch(`http://localhost:3000/api/bookings/status/${bookingId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    // Send both status and the new agreed_price
                    body: JSON.stringify({ status, agreed_price })
                });
                
                if (!response.ok) {
                    throw new Error('Failed to update status');
                }
                
                alert('Booking status updated!');
                fetchMyProviderBookings(token); // Refresh the table to show new status
            } catch (err) {
                alert(`Error: ${err.message}`);
            }
        });
    }

}); // --- End of DOMContentLoaded listener ---
function closeBookingDetails() {
    document.getElementById("detailsModal").style.display = "none";
}
window.onclick = function(event) {
    const modal = document.getElementById("detailsModal");
    if (event.target === modal) {
        modal.style.display = "none";
    }
};

function downloadReceipt(bookingId) {
    const token = localStorage.getItem("token");

    fetch(`http://localhost:3000/api/payment/receipt/${bookingId}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    })
    .then(res => {
        if (!res.ok) throw new Error("Failed to download receipt");
        return res.blob();  // PDF file
    })
    .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Receipt_${bookingId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
    })
    .catch(err => {
        alert("Error: " + err.message);
    });
}
