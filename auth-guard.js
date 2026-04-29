(async function() {
    // 1. Ensure Supabase library is loaded
    if (typeof window.supabase === 'undefined') {
        const sc1 = document.createElement('script');
        sc1.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
        document.head.appendChild(sc1);
        await new Promise(r => sc1.onload = r);
    }
    
    // 2. Wait for the client to be initialized (it might be the library still)
    // We expect window.sb.auth to be present on our custom instance
    let retryCount = 0;
    while ((!window.sb || !window.sb.auth) && retryCount < 50) {
        await new Promise(r => setTimeout(r, 100)); // Wait 100ms
        retryCount++;
    }

    if (!window.sb || !window.sb.auth) {
        console.error("Supabase client instance (sb) not found.");
        return;
    }
    
    const { data: { session }, error } = await window.sb.auth.getSession();

    if (!session) {
        if (!window.location.pathname.includes('auth.html')) {
            console.log("No session found, redirecting to auth.html");
            window.location.href = 'auth.html';
        }
    } else {
        window.user = session.user;
        console.log("Session found for user:", session.user.email);

        // Sync profile for admin tracking
        try {
            await window.sb.from('profiles').upsert({
                id: session.user.id,
                email: session.user.email,
                last_active: new Date()
            });
        } catch (e) { console.error("Profile sync failed:", e); }
        
        // Don't redirect if we are already on the dashboard or other pages
        if (window.location.pathname.includes('auth.html')) {
            window.location.href = 'index.html';
            return;
        }

        // Add a logout button to the page
        const nav = document.querySelector('.nav');
        const logoutBtn = document.createElement('button');
        logoutBtn.className = 'nav-btn logout-btn';
        logoutBtn.style.background = '#C0392B';
        logoutBtn.style.color = 'white';
        logoutBtn.style.border = 'none';
        logoutBtn.style.padding = '8px 16px';
        logoutBtn.style.borderRadius = '8px';
        logoutBtn.style.fontWeight = '700';
        logoutBtn.style.cursor = 'pointer';
        logoutBtn.innerHTML = '🚪 Sign Out (' + session.user.email.split('@')[0] + ')';
        logoutBtn.onclick = async () => {
            await window.sb.auth.signOut();
            window.location.href = 'auth.html';
        };

        if (nav) {
            logoutBtn.style.marginLeft = 'auto'; // Push to right in flex nav
            nav.appendChild(logoutBtn);
        } else {
            // Floating logout for pages without nav (like index.html)
            logoutBtn.style.position = 'fixed';
            logoutBtn.style.top = '20px';
            logoutBtn.style.right = '20px';
            logoutBtn.style.zIndex = '9999';
            logoutBtn.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
            document.body.appendChild(logoutBtn);
        }
        
        // Handle hero name if possible
        const h1 = document.querySelector('.hero h1');
        if (h1 && window.location.pathname.includes('index.html')) {
             h1.innerHTML += ` <span style="font-size: 16px; opacity: 0.6; font-weight: 400;">— Welcome, ${session.user.email.split('@')[0]}</span>`;
        }
    }
})();
