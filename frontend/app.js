// This will run when the DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
    
    // This cache will hold service data for the edit modal
    let myServicesCache = []; 

    // === THIS IS YOUR NEW DATA MAP ===
    // This map provides images for your service types.
    // You can update this object whenever you want.
    const serviceTypeMap = {
        'Purohit': 'https://images.unsplash.com/photo-1625072290979-cac544181be8?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8cG9vamF8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600',
        'Photography': 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Videography': 'https://images.unsplash.com/photo-1575424911295-3c12a7647c21?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Catering': 'https://images.unsplash.com/photo-1485962398705-ef6a13c41e8f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTF8fGZvb2R8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600',
        'DJ Services': 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'House Cleaning': 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Childcare': 'https://images.unsplash.com/photo-1509062522240-9d5a148d23b8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Security Guard': 'https://images.unsplash.com/photo-1596496093408-5f04a8e411b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Pet Sitting': 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Personal Chef': 'https://images.unsplash.com/photo-1620921098691-04e8d8938e3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'House Relocation Service': 'https://images.unsplash.com/photo-1593697909683-de8f5018f48b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Junk Removal': 'https://images.unsplash.com/photo-1604116068223-f3d9a9d7b409?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Furniture Delivery': 'https://images.unsplash.com/photo-1587588787426-520e5a6f3b69?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Packing Services': 'https://images.unsplash.com/photo-1566576721346-d4a3b4d30954?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Math Tutoring': 'https://images.unsplash.com/photo-1509228468518-180dd4864904?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Language Lessons': 'https://images.unsplash.com/photo-1524578271613-d550eace3c96?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Music Lessons': 'https://images.unsplash.com/photo-1520523839592-bd5ba6a94356?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Fitness Training': 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Coding Lessons': 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Plumbing': 'https://images.unsplash.com/photo-1542013936693-884638332A61?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Electrical': 'https://images.unsplash.com/photo-1590327813360-fdbca9ec1cc6?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjN8fGVsZWN0cmljaWFsfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=600',
        'Gardening': 'https://images.unsplash.com/photo-1556911220-bff31c812DB9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        'Painting': 'https://images.unsplash.com/photo-1519632397705-412b0056193e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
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

            const fullName = document.getElementById("full_name").value;
            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;
            const role = document.querySelector('input[name="role"]:checked').value;

            const formData = { full_name: fullName, email: email, password: password, role: role };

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
    // --- Reusable function for auth check and logout ---
function setupDashboardCommon() {
    const token = localStorage.getItem('token');
    const userString = localStorage.getItem('user');
    let user = null; // Default to null

    // 1. Safely try to parse the user string
    try {
        // This will correctly parse valid JSON
        // or turn the string "null" into the value null
        user = JSON.parse(userString); 
    } catch (e) {
        // This will catch errors if userString is "undefined" or malformed JSON
        console.error("Failed to parse user data from localStorage:", e);
        // User remains null
    }

    // 2. Auth Check (Route Guard)
    // This check now correctly handles:
    // - No token (token is null)
    // - No user (user is null because it was "null" in storage)
    // - Bad user (user is null because JSON.parse failed)
    if (!token || !user) {
        // Clear any bad data to prevent loops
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
    // === UPDATED SECTION ===
    if (document.getElementById('customer-dashboard-page')) {
        const auth = setupDashboardCommon();
        if (auth) { // Only run if auth check passed
            fetchMyBookings(auth.token);
            // 'fetchAllServices' and 'showAllBtn' logic has been removed
            // as the "Browse & Book" section was removed from the HTML.
        }
    }
    // === END OF UPDATED SECTION ===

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

    // --- (NEW) HELPER FUNCTION: Populate Service Types (for Provider Forms) ---
    function populateServiceTypes(category, serviceTypeDropdownId) {
        const dropdown = document.getElementById(serviceTypeDropdownId);
        dropdown.innerHTML = ''; // Clear old options
        
        const types = providerServiceTypeMap[category]; // Get the list of types from our map
        
        if (types && types.length > 0) {
            dropdown.disabled = false;
            // Add a default "select" option
            dropdown.innerHTML = '<option value="">-- Select Service Type --</option>';
            
            // Add the new options
            types.forEach(type => {
                const option = document.createElement('option');
                option.value = type; 
                option.textContent = type;
                dropdown.appendChild(option);
            });
        } else {
            // If no category is selected, or category has no types
            dropdown.disabled = true;
            dropdown.innerHTML = '<option value="">-- Select a category first --</option>';
        }
    }

    // --- PROVIDER FUNCTION: Fetch Provider's Own Services ---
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
                
                // === IMAGE LOGIC UPDATED ===
                const imageUrl = serviceTypeMap[service.service_type] || serviceTypeMap['General'];

                serviceEl.innerHTML = `
                    <img src="${imageUrl}" alt="${service.service_name}" class="service-card-img">
                    <div class="service-card-body">
                        <h4>${service.service_name}</h4>
                        <p><strong>Service Type:</strong> ${service.service_type}</p>
                        <p><strong>Price:</strong> Rs${service.price}</p>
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


    // --- PROVIDER FUNCTION: Handle "Create Service" Form ---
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

            // === UPDATED THIS OBJECT ===
            const serviceData = {
                service_name: document.getElementById('service_name').value,
                description: document.getElementById('description').value,
                price: document.getElementById('price').value,
                category: document.getElementById('category').value,
                service_type: document.getElementById('service_type').value,
                phone_number: document.getElementById('phone_number').value // <-- ADDED
            };
            // === END OF UPDATE ===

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

    // --- CUSTOMER FUNCTION: Fetch ALL Services ---
    // --- UPDATED ---
    async function fetchAllServices(token, category = null) {
        const listEl = document.getElementById('all-services-list');
        if (!listEl) return; 
        listEl.innerHTML = '<p>Loading available services...</p>';
        try {
            let url = 'http://localhost:3000/api/services';
            if (category) {
                url += `?category=${category}`;
            }
            const response = await fetch(url); 
            if (!response.ok) throw new Error('Failed to fetch services');
            const services = await response.json();
            if (services.length === 0) {
                if (category) {
                    listEl.innerHTML = `<p>No services found for <b>${category}</b>.</p>`;
                } else {
                    listEl.innerHTML = '<p>No services are available at this time.</p>';
                }
                return;
            }
            listEl.innerHTML = ''; 
            services.forEach(service => {
                const serviceEl = document.createElement('div');
                serviceEl.className = 'service-item';

                // === IMAGE LOGIC UPDATED ===
                const imageUrl = serviceTypeMap[service.service_type] || serviceTypeMap['General'];
                
                serviceEl.innerHTML = `
                    <img src="${imageUrl}" alt="${service.service_name}" class="service-card-img">
                    <div class="service-card-body">
                        <h4>${service.service_name}</h4>
                        <p><b>Provider:</b> ${service.provider_name}</p>
                        <p><b>Price:</b> Rs${service.price}</p>
                        <p><b>Category:</b> ${service.category}</p>
                        <p><b>Phone:</b> ${service.phone_number || 'N/A'}</p>
                        <p>${service.description || ''}</p>
                        <div class="booking-form">
                            <input type="datetime-local" id="book-time-${service.id}" required>
                            <input type="tel" id="book-phone-${service.id}" placeholder="Your Phone (e.g. +1...)" style="margin-top: 5px;">
                            <textarea id="book-details-${service.id}" placeholder="Booking Details (e.g., 'back door')" rows="2" style="margin-top: 5px;"></textarea>
                            <button class="book-btn" data-service-id="${service.id}" style="margin-top: 5px;">Book Now</button>
                        </div>
                    </div>
                `;
                listEl.appendChild(serviceEl);
            });
            document.querySelectorAll('.book-btn').forEach(button => {
                button.addEventListener('click', () => {
                    const serviceId = button.dataset.serviceId;
                    const timeInput = document.getElementById(`book-time-${serviceId}`);
                    const phoneInput = document.getElementById(`book-phone-${service.id}`);
                    const detailsInput = document.getElementById(`book-details-${service.id}`);

                    const bookingTime = timeInput.value;
                    const customerPhone = phoneInput.value;
                    const bookingDetails = detailsInput.value;

                    if (!bookingTime) {
                        alert('Please select a date and time.');
                        return;
                    }
                    bookService(token, serviceId, bookingTime, customerPhone, bookingDetails);
                });
            });
        } catch (err) {
            listEl.innerHTML = `<p style="color: red;">Error: ${err.message}</p>`;
        }
    }


    // --- CUSTOMER FUNCTION: Handle "Book Service" Action ---
    // --- UPDATED ---
    async function bookService(token, serviceId, bookingTime, customerPhone, bookingDetails) {
        let messageEl = document.getElementById('booking-message'); 
        if (!messageEl) {
             messageEl = document.getElementById('booking-message-dashboard'); 
        }
        if (!messageEl) return;
        
        messageEl.textContent = 'Booking in progress...';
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
                    booking_time: bookingTime,
                    customer_phone: customerPhone,
                    booking_details: bookingDetails
                })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error);
            
            messageEl.textContent = 'Booking successful!';
            messageEl.style.color = 'green';
            
            const bookingsList = document.getElementById('my-bookings-list');
            if (bookingsList) {
                fetchMyBookings(token);
            }
            
            // Clear all inputs
            const timeInput = document.getElementById(`book-time-${serviceId}`) || document.getElementById('book-time');
            const phoneInput = document.getElementById(`book-phone-${serviceId}`) || document.getElementById('book-phone');
            const detailsInput = document.getElementById(`book-details-${serviceId}`) || document.getElementById('book-details');
            
            if (timeInput) timeInput.value = '';
            if (phoneInput) phoneInput.value = '';
            if (detailsInput) detailsInput.value = '';

        } catch (err) {
            messageEl.textContent = `Error: ${err.message}`;
            messageEl.style.color = 'red';
        }
    }

    // --- CUSTOMER FUNCTION: Fetch Customer's Own Bookings ---
    async function fetchMyBookings(token) {
        const listEl = document.getElementById('my-bookings-list');
        if (!listEl) return; 
        listEl.innerHTML = '<p>Loading your bookings...</p>';
        try {
            const response = await fetch('http://localhost:3000/api/bookings/my-bookings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch bookings');
            const bookings = await response.json();
            if (bookings.length === 0) {
                listEl.innerHTML = '<p>You have no bookings.</p>';
                return;
            }
            listEl.innerHTML = ''; 
            bookings.forEach(booking => {
                const bookingEl = document.createElement('div');
                bookingEl.className = 'service-item';
                const bookingDate = new Date(booking.booking_time).toLocaleString();
                bookingEl.innerHTML = `
                    <h4>${booking.service_name}</h4>
                    <p><b>Provider:</b> ${booking.provider_name}</p>
                    <p><b>Status:</b> ${booking.status}</p>
                    <p><b>Time:</b> ${bookingDate}</p>
                    <p><b>Price:</b> Rs${booking.price}</p>
                `;
                listEl.appendChild(bookingEl);
            });
        } catch (err) {
            listEl.innerHTML = `<p style="color: red;">Error: ${err.message}</p>`;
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
            // 1. Fetch all services for this category
            const response = await fetch(`http://localhost:3000/api/services?category=${category}`);
            if (!response.ok) throw new Error('Failed to fetch services');
            
            const services = await response.json();

            if (services.length === 0) {
                listContainer.innerHTML = "<p>Sorry, no services found for this category yet.</p>";
                return;
            }

            // 2. Get a *unique* list of service types from the results
            const uniqueServiceTypes = [...new Set(services.map(service => service.service_type))];

            listContainer.innerHTML = ''; // Clear "loading" message

            // 3. Create a card for each unique service type
            uniqueServiceTypes.forEach(serviceType => {
                const card = document.createElement('a');
                card.className = 'provider-card'; // Re-use the same style
                
                // 4. Create the new link for providers.html, passing BOTH params
                card.href = `providers.html?category=${category}&servicetype=${encodeURIComponent(serviceType)}`; 
                
                // Use a placeholder image from our map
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
        // 1. Get BOTH parameters from the URL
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
            // 2. Fetch services filtered by BOTH category AND service type
            const response = await fetch(`http://localhost:3000/api/services?category=${category}&servicetype=${encodeURIComponent(servicetype)}`);
            if (!response.ok) throw new Error('Failed to fetch services');
            
            const services = await response.json();

            if (services.length === 0) {
                listContainer.innerHTML = `<p>Sorry, no services found for ${servicetype}.</p>`;
                return;
            }

            listContainer.innerHTML = ''; // Clear "loading" message

            // 3. This is now a simple list, not grouped
            services.forEach(service => {
                const card = document.createElement('a');
                card.className = 'provider-card';
                card.href = `details.html?id=${service.id}`; 
                
                // === IMAGE LOGIC UPDATED ===
                const imageUrl = serviceTypeMap[service.service_type] || serviceTypeMap['General'];

                card.innerHTML = `
                    <img src="${imageUrl}" alt="${service.service_name}">
                    <h3>${service.service_name}</h3>
                    <div class="rating">Provider: ${service.provider_name}</div>
                    <div class="rating">Price: Rs${service.price}</div>
                `; 
                listContainer.appendChild(card);
            });

        } catch (err) {
            listContainer.innerHTML = `<p style="color:red;">Error loading services: ${err.message}</p>`;
        }
    }
    
    // --- (NEW) BROWSE HELPER FUNCTION: Load Details Page ---
    // === UPDATED SECTION ===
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
            container.innerHTML = '<h1>Please Log In</h1><p>You must be logged in to book a service. <a href="login.html">Login here</a>.</p>';
            return;
        }

        container.innerHTML = '<p>Loading service details...</p>';

        try {
            // NOTE: Fetching all services to find one by ID. 
            // A dedicated /api/services/:id endpoint would be more efficient.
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
                        <button id="book-now-btn" class="btn btn-primary">Book Now</button>
                    </div>
                    <p id="booking-message"></p> 
                </div>
            `;
            // === END OF HTML UPDATE ===

            document.getElementById('book-now-btn').addEventListener('click', () => {
                const bookingTime = document.getElementById('book-time').value;
                const customerPhone = document.getElementById('book-phone').value;
                const bookingDetails = document.getElementById('book-details').value;

                if (!bookingTime) {
                    alert('Please select a date and time.');
                    return;
                }
                bookService(token, service.id, bookingTime, customerPhone, bookingDetails);
            });

        } catch (err) {
            container.innerHTML = `<h1 style="color:red;">Error: ${err.message}</h1>`;
        }
    }
    // === END OF UPDATED SECTION ===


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
        // === UPDATED THIS FUNCTION ===
        document.getElementById('edit-service-id').value = service.id;
        document.getElementById('edit-service-name').value = service.service_name;
        document.getElementById('edit-description').value = service.description;
        document.getElementById('edit-price').value = service.price;
        document.getElementById('edit-category').value = service.category;
        document.getElementById('edit-phone-number').value = service.phone_number; // <-- ADDED
        
        populateServiceTypes(service.category, 'edit-service-type');
        document.getElementById('edit-service-type').value = service.service_type; 
        // === END OF UPDATE ===
        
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
        
        // === UPDATED THIS OBJECT ===
        const updatedData = {
            service_name: document.getElementById('edit-service-name').value,
            description: document.getElementById('edit-description').value,
            price: document.getElementById('edit-price').value,
            category: document.getElementById('edit-category').value,
            service_type: document.getElementById('edit-service-type').value,
            phone_number: document.getElementById('edit-phone-number').value // <-- ADDED
        };
        // === END OF UPDATE ===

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
    // --- UPDATED ---
    async function fetchMyProviderBookings(token) {
        const listEl = document.getElementById('provider-bookings-list');
        if (!listEl) return;
        listEl.innerHTML = '<p>Loading your bookings...</p>';
        try {
            const response = await fetch('http://localhost:3000/api/bookings/provider', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || 'Failed to fetch bookings');
            }
            const bookings = await response.json();
            if (bookings.length === 0) {
                listEl.innerHTML = '<p>You have no bookings yet.</p>';
                return;
            }
            listEl.innerHTML = ''; 
            bookings.forEach(booking => {
                const bookingEl = document.createElement('div');
                bookingEl.className = 'service-item'; 
                const bookingDate = new Date(booking.booking_time).toLocaleString();

                // Display new booking data
                bookingEl.innerHTML = `
                    <div class="service-card-body">
                        <h4>${booking.service_name}</h4>
                        <p><strong>Customer:</strong> ${booking.customer_name} (${booking.customer_email})</p>
                        <p><strong>Customer Phone:</strong> ${booking.customer_phone || 'Not provided'}</p>
                        <p><strong>Time:</strong> ${bookingDate}</p>
                        <p><strong>Status:</strong> <span class="status-${booking.status}">${booking.status}</span></p>
                        <p><strong>Details:</strong> ${booking.booking_details || 'No details'}</p>
                        
                        ${booking.status === 'pending' ? `
                        <div class="service-card-actions">
                            <button class="btn-icon btn-confirm" data-id="${booking.id}">Confirm</button>
                            <button class="btn-icon btn-cancel" data-id="${booking.id}">Cancel</button>
                        </div>
                        ` : ''}
                    </div>
                `;
                listEl.appendChild(bookingEl);
            });
        } catch (err) {
            listEl.innerHTML = `<p style="color:red;">Error: ${err.message}</p>`;
        }
    }

    // --- (NEW) PROVIDER FUNCTION: Handle Confirm/Cancel Bookings ---
    function setupBookingActions(token) {
        const listEl = document.getElementById('provider-bookings-list');
        if (!listEl) return;

        listEl.addEventListener('click', async (event) => {
            const button = event.target;
            let newStatus = '';
            if (button.classList.contains('btn-confirm')) {
                newStatus = 'confirmed';
            } else if (button.classList.contains('btn-cancel')) {
                newStatus = 'cancelled';
            } else {
                return; 
            }

            const bookingId = button.dataset.id;
            if (confirm(`Are you sure you want to ${newStatus} this booking?`)) {
                try {
                    const response = await fetch(`http://localhost:3000/api/bookings/status/${bookingId}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({ status: newStatus })
                    });
                    const result = await response.json();
                    if (!response.ok) {
                        throw new Error(result.error || 'Failed to update status');
                    }
                    alert(`Booking ${newStatus} successfully!`);
                    fetchMyProviderBookings(token);
                } catch (err) {
                    alert(`Error: ${err.message}`);
                }
            }
        });
    }

}); // --- End of DOMContentLoaded listener ---