// This will run when the DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
    
    // This cache will hold service data for the edit modal
    let myServicesCache = []; 

    // --- (NEW) MOCK DATABASE for browse/providers/details pages ---
    // In a real app, this data would come from your backend (like Node.js + MySQL)
    const allProviders = {
        1: { name: "Alice Smith", category: "cleaning", rating: 4.5, image: "https://i.imgur.com/user-female-1.jpg", description: "With over 10 years of experience, Alice provides top-notch residential and commercial cleaning services." },
        2: { name: "Bob Johnson", category: "cleaning", rating: 4.8, image: "https://i.imgur.com/user-male-1.jpg", description: "Bob's Clean Co. is known for its reliability and eco-friendly products. Satisfaction guaranteed." },
        3: { name: "Charlie Lee", category: "plumbing", rating: 4.2, image: "https://i.imgur.com/user-male-2.jpg", description: "24/7 emergency plumbing. Leaks, clogs, and installations. No job is too small for Charlie." },
        4: { name: "David Kim", category: "plumbing", rating: 5.0, image: "https://i.imgur.com/user-male-3.jpg", description: "Master plumber with 20 years of experience. Specializes in new construction and bathroom remodels." },
        5: { name: "Eve Davis", category: "design", rating: 4.9, image: "https://i.imgur.com/user-female-2.jpg", description: "Full-stack web developer specializing in React and Node.js. Let's build your dream project together." },
        6: { name: "Frank White", category: "gardening", rating: 4.6, image: "https://i.imgur.com/user-male-4.jpg", description: "From landscape design to weekly maintenance, Frank's Green Thumb will make your garden flourish." },
        7: { name: "Grace Han", category: "tutoring", rating: 4.7, image: "https://i.imgur.com/user-female-3.jpg", description: "Certified math and science tutor for all grade levels. SAT/ACT prep available." }
        // Add more providers for all categories...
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
    function setupDashboardCommon() {
        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');
        const welcomeMessage = document.getElementById("welcome-message");
        const logoutButton = document.getElementById("logout-btn");

        // 1. Auth Check (Route Guard)
        if (!token || !user) {
            window.location.href = 'login.html';
            return null; // Stop execution if not logged in
        }

        // 2. User is logged in, welcome them
        if (welcomeMessage) {
            welcomeMessage.textContent = `Hi, ${user.full_name}!`;
        }

        // 3. Logout Button Logic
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
        if (auth) { // Only run if auth check passed
            fetchAllServices(auth.token); // Show all services by default
            fetchMyBookings(auth.token);
            
            // Add click listener to the "Show All" button
            const showAllBtn = document.getElementById('show-all-services');
            if (showAllBtn) {
                showAllBtn.addEventListener('click', () => {
                    fetchAllServices(auth.token, null); // Fetch all services (pass null for category)
                });
            }
        }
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
            
            // --- THIS IS THE NEW LINE ---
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
    
    // --- PART 6: (NEW) BROWSE/PROVIDERS/DETAILS PAGE LOGIC ---
    // This checks if we are on the new pages and runs their logic
    const path = window.location.pathname;
    if (path.endsWith('providers.html')) {
        loadProvidersPage();
    } else if (path.endsWith('details.html')) {
        loadDetailsPage();
    }


    //
    // --- ALL HELPER FUNCTIONS ---
    //

    // --- PROVIDER FUNCTION: Fetch Provider's Own Services ---
    async function fetchMyServices(token) {
        const listEl = document.getElementById('my-services-list');
        if (!listEl) return; // Exit if element isn't on this page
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

            // This saves the data for the edit form
            myServicesCache = services; 

            if (services.length === 0) {
                listEl.innerHTML = '<p>You have not created any services yet.</p>';
                return;
            }
            listEl.innerHTML = ''; 
            services.forEach(service => {
                const serviceEl = document.createElement('div');
                serviceEl.className = 'service-item'; // This class is styled by your CSS
                
                serviceEl.innerHTML = `
                    <img src="https://i.imgur.com/example-coding.jpg" alt="${service.service_name}" class="service-card-img">
                    <div class="service-card-body">
                        <h4>${service.service_name}</h4>
                        <p><strong>Price:</strong> $${service.price}</p>
                        <p><strong>Category:</strong> ${service.category}</p>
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
        if (!form) return; // Exit if element isn't on this page

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            messageEl.textContent = '';
            const serviceData = {
                service_name: document.getElementById('service_name').value,
                description: document.getElementById('description').value,
                price: document.getElementById('price').value,
                category: document.getElementById('category').value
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
                fetchMyServices(token); 
            } catch (err) {
                messageEl.textContent = `Error: ${err.message}`;
                messageEl.style.color = 'red';
            }
        });
    }

    // --- CUSTOMER FUNCTION: Fetch ALL Services ---
    async function fetchAllServices(token, category = null) {
        const listEl = document.getElementById('all-services-list');
        if (!listEl) return; // Exit if element isn't on this page
        listEl.innerHTML = '<p>Loading available services...</p>';
        try {
            // Build the URL with filter if it exists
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
                
                serviceEl.innerHTML = `
                    <img src="https://i.imgur.com/example-coding.jpg" alt="${service.service_name}" class="service-card-img">
                    <div class="service-card-body">
                        <h4>${service.service_name}</h4>
                        <p><b>Provider:</b> ${service.provider_name}</p>
                        <p><b>Price:</b> $${service.price}</p>
                        <p><b>Category:</b> ${service.category}</p>
                        <p>${service.description || ''}</p>
                        <div class="booking-form">
                            <input type="datetime-local" id="book-time-${service.id}" required>
                            <button class="book-btn" data-service-id="${service.id}">Book Now</button>
                        </div>
                    </div>
                `;
                
                listEl.appendChild(serviceEl);
            });
            // Add listeners to all new "Book Now" buttons
            document.querySelectorAll('.book-btn').forEach(button => {
                button.addEventListener('click', () => {
                    const serviceId = button.dataset.serviceId;
                    const timeInput = document.getElementById(`book-time-${serviceId}`);
                    const bookingTime = timeInput.value;
                    if (!bookingTime) {
                        alert('Please select a date and time.');
                        return;
                    }
                    bookService(token, serviceId, bookingTime);
                });
            });
        } catch (err) {
            listEl.innerHTML = `<p style="color: red;">Error: ${err.message}</p>`;
        }
    }


    // --- CUSTOMER FUNCTION: Handle "Book Service" Action ---
    async function bookService(token, serviceId, bookingTime) {
        // Find the correct message element, whether on details page or dashboard
        let messageEl = document.getElementById('booking-message'); 
        if (!messageEl) {
             messageEl = document.getElementById('booking-message-dashboard'); // Fallback for dashboard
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
                    booking_time: bookingTime
                })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error);
            
            messageEl.textContent = 'Booking successful!';
            messageEl.style.color = 'green';
            
            // Only refresh the bookings list if it exists (i.e., we are on the dashboard)
            const bookingsList = document.getElementById('my-bookings-list');
            if (bookingsList) {
                fetchMyBookings(token);
            }
            
            // Clear the time input
            const timeInput = document.getElementById(`book-time-${serviceId}`) || document.getElementById('book-time');
            if (timeInput) {
                timeInput.value = '';
            }

        } catch (err) {
            messageEl.textContent = `Error: ${err.message}`;
            messageEl.style.color = 'red';
        }
    }

    // --- CUSTOMER FUNCTION: Fetch Customer's Own Bookings ---
    async function fetchMyBookings(token) {
        const listEl = document.getElementById('my-bookings-list');
        if (!listEl) return; // Exit if element isn't on this page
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
                    <p><b>Price:</b> $${booking.price}</p>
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
        if (!listEl) return; // Exit if element isn't on this page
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
        if (!listEl) return; // Exit if element isn't on this page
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


    // --- (NEW) BROWSE HELPER FUNCTION: Load Providers Page ---
    async function loadProvidersPage() {
        // 1. Get the category from the URL (e.g., "?category=cleaning")
        const params = new URLSearchParams(window.location.search);
        const category = params.get('category');

        // 2. Find the container elements
        const titleElement = document.getElementById('provider-page-title');
        const listContainer = document.getElementById('provider-list-container');

        if (!titleElement || !listContainer) return;

        if (!category) {
            titleElement.textContent = "No Category Selected";
            listContainer.innerHTML = "<p>Please select a category from the home page.</p>";
            return;
        }

        const title = category.charAt(0).toUpperCase() + category.slice(1);
        titleElement.textContent = `${title} Services`;
        listContainer.innerHTML = '<p>Loading services...</p>';

        try {
            // 3. Fetch REAL services from your backend
            const response = await fetch(`http://localhost:3000/api/services?category=${category}`);
            if (!response.ok) throw new Error('Failed to fetch services');
            
            const services = await response.json();

            if (services.length === 0) {
                listContainer.innerHTML = "<p>Sorry, no services found for this category yet.</p>";
                return;
            }

            listContainer.innerHTML = ''; // Clear "loading" message

            // 4. Loop through real services and create cards
            services.forEach(service => {
                const card = document.createElement('a');
                card.className = 'provider-card'; // We can reuse the same style
                
                // 5. Link to details.html WITH THE REAL SERVICE ID
                card.href = `details.html?id=${service.id}`; 
                
                // We'll use a placeholder image if services don't have one
                card.innerHTML = `
                    <img src="https://i.imgur.com/example-coding.jpg" alt="${service.service_name}">
                    <h3>${service.service_name}</h3>
                    <div class="rating">Provider: ${service.provider_name}</div>
                    <div class="rating">Price: $${service.price}</div>
                `; 
                
                listContainer.appendChild(card);
            });

        } catch (err) {
            listContainer.innerHTML = `<p style="color:red;">Error loading services: ${err.message}</p>`;
        }
    }
    
    // --- (NEW) BROWSE HELPER FUNCTION: Load Details Page ---
    async function loadDetailsPage() {
        // 1. Get the Service ID from the URL (e.g., "?id=1")
        const params = new URLSearchParams(window.location.search);
        const serviceId = params.get('id');

        // 2. Find the container
        const container = document.getElementById('service-details-container');
        if (!container) return;

        if (!serviceId) {
            container.innerHTML = "<h1>Service not found</h1><p>No ID provided.</p>";
            return;
        }

        // 3. Get the user's token for booking
        const token = localStorage.getItem('token');
        if (!token) {
            // User must be logged in to book.
            container.innerHTML = '<h1>Please Log In</h1><p>You must be logged in to book a service. <a href="login.html">Login here</a>.</p>';
            return;
        }

        container.innerHTML = '<p>Loading service details...</p>';

        try {
            // 4. Fetch ALL services (to find the one we need)
            // (This is a workaround because you don't have a GET /api/services/:id route)
            const response = await fetch('http://localhost:3000/api/services');
            if (!response.ok) throw new Error('Failed to fetch service data');
            
            const services = await response.json();
            
            // Find the specific service from the list
            const service = services.find(s => s.id == serviceId); // Use == for string/number comparison

            if (!service) {
                throw new Error('Service not found in the database.');
            }

            // 5. Populate the details.html page with REAL data
            container.innerHTML = `
                <img src="https://i.imgur.com/example-coding.jpg" alt="${service.service_name}" class="details-img">
                <div class="details-info">
                    <h1>${service.service_name}</h1>
                    <p><b>Provider:</b> ${service.provider_name}</p>
                    <p><b>Category:</b> ${service.category}</p>
                    <p><b>Price:</b> $${service.price}</p>
                    <p>${service.description || 'No description available.'}</p>
                    
                    <hr>
                    <h3>Book This Service</h3>
                    <div class="booking-form-simple">
                        <input type="datetime-local" id="book-time" required>
                        <button id="book-now-btn" class="btn">Book Now</button>
                    </div>
                    <p id="booking-message"></p> 
                </div>
            `;

            // 6. Add event listener to the NEW "Book Now" button
            document.getElementById('book-now-btn').addEventListener('click', () => {
                const bookingTime = document.getElementById('book-time').value;
                if (!bookingTime) {
                    alert('Please select a date and time.');
                    return;
                }
                // Call your existing booking function!
                bookService(token, service.id, bookingTime);
            });

        } catch (err) {
            container.innerHTML = `<h1 style="color:red;">Error: ${err.message}</h1>`;
        }
    }

    // --- (NEW) PROVIDER FUNCTION: Handle Delete Service ---
    function setupDeleteButtons(token) {
        // We add the listener to the list, not each button
        const listEl = document.getElementById('my-services-list');
        if (!listEl) return; // Add a check

        listEl.addEventListener('click', async (event) => {
            // Check if a delete button was clicked
            if (event.target.classList.contains('btn-delete')) {
                const serviceId = event.target.dataset.id;
                
                // Show a confirmation pop-up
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

                        // On success, refresh the services list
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

        if (!listEl || !modal || !backdrop || !closeBtn || !editForm) {
            console.error("Modal elements not found. Can't set up edit feature.");
            return;
        }

        // --- Event Listener for "Edit" buttons ---
        listEl.addEventListener('click', (event) => {
            if (event.target.classList.contains('btn-edit')) {
                const serviceId = event.target.dataset.id;
                // Find the service data from our cache
                const serviceToEdit = myServicesCache.find(s => s.id == serviceId);
                if (serviceToEdit) {
                    openEditModal(serviceToEdit);
                }
            }
        });

        // --- Event Listener for "Save Changes" button ---
        editForm.addEventListener('submit', (event) => {
            event.preventDefault();
            handleUpdateService(token);
        });

        // --- Event Listeners to CLOSE the modal ---
        closeBtn.addEventListener('click', closeEditModal);
        backdrop.addEventListener('click', closeEditModal);
    }

    // 2. This function opens the modal and fills the form
    function openEditModal(service) {
        // Fill the form fields with the service data
        document.getElementById('edit-service-id').value = service.id;
        document.getElementById('edit-service-name').value = service.service_name;
        document.getElementById('edit-description').value = service.description;
        document.getElementById('edit-price').value = service.price;
        document.getElementById('edit-category').value = service.category;
        document.getElementById('edit-service-message').textContent = '';

        // Show the modal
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
            category: document.getElementById('edit-category').value
        };

        messageEl.textContent = 'Saving...';
        messageEl.style.color = 'black';

        try {
            const response = await fetch(`http://localhost:3000/api/services/${serviceId}`, {
                method: 'PUT', // PUT is used for updating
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

            // Refresh the services list and close the modal after 1 second
            fetchMyServices(token);
            setTimeout(closeEditModal, 1000);

        } catch (err) {
            messageEl.textContent = `Error: ${err.message}`;
            messageEl.style.color = 'red';
        }
    }

    // --- (NEW) PROVIDER FUNCTION: Fetch Provider's Bookings ---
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

            listEl.innerHTML = ''; // Clear loading message
            bookings.forEach(booking => {
                const bookingEl = document.createElement('div');
                bookingEl.className = 'service-item'; // Reuse the service-item style
                const bookingDate = new Date(booking.booking_time).toLocaleString();

                bookingEl.innerHTML = `
                    <div class="service-card-body">
                        <h4>${booking.service_name}</h4>
                        <p><strong>Customer:</strong> ${booking.customer_name} (${booking.customer_email})</p>
                        <p><strong>Time:</strong> ${bookingDate}</p>
                        <p><strong>Status:</strong> <span class="status-${booking.status}">${booking.status}</span></p>
                        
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

        // Add one listener to the whole list
        listEl.addEventListener('click', async (event) => {
            const button = event.target;
            let newStatus = '';

            // Check which button was clicked
            if (button.classList.contains('btn-confirm')) {
                newStatus = 'confirmed';
            } else if (button.classList.contains('btn-cancel')) {
                newStatus = 'cancelled';
            } else {
                return; // Not a button we care about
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
                    // Refresh the list to show the change
                    fetchMyProviderBookings(token);

                } catch (err) {
                    alert(`Error: ${err.message}`);
                }
            }
        });
    }

}); // --- End of DOMContentLoaded listener ---