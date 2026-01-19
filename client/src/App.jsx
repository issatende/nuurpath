import React, { createContext, useState, useEffect, useContext } from 'react';
import { HashRouter as Router, Routes, Route, Link, useNavigate, useParams, Navigate } from 'react-router-dom';
import axios from 'axios';

// --- Global Configuration ---
const CONFIG = {
    LOGO_URL: "nuurpath-logo.png",
    PRIMARY_COLOR: "rgba(16, 25, 196, 0.81)", // Deep Navy
    ACCENT_COLOR: "#0a8ebabd",  // Gold
    SECONDARY_COLOR: "#ecd106eb",
    API_BASE_URL: "http://localhost:5001",
    WHATSAPP: "255764770939",
    SOCIAL: {
        facebook: "https://facebook.com/nuurpath",
        instagram: "https://instagram.com/nuurpath",
        twitter: "https://twitter.com/nuurpath",
        linkedin: "https://linkedin.com/company/nuurpath"
    },
    USE_MOCK: false // Set to false when your real backend is running
};

axios.defaults.baseURL = CONFIG.API_BASE_URL;

// --- Mock Data ---
const MOCK_PACKAGES = [
    {
        _id: '1',
        title: 'Premium Umrah Holiday Package 24th Dec 2025 - 3rd Jan 2026',
        destination: 'Makkah & Madinah',
        duration: '10 Days',
        type: 'umrah',
        price: 2600,
        images: ['https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=800'],
        description: 'Experience a deeply spiritual Ramadan journey with luxury 5-star hotel stays. Includes visa processing, guided tours, and premium transportation.'
    },
    {
        _id: '2',
        title: 'Umrah January 2026 15th Jan - 26th Jan 2026',
        destination: 'Makkah & Madinah',
        duration: '10 Days',
        type: 'umrah',
        price: 1800,
        images: ['https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=800'],
        description: 'Experience a deeply spiritual Ramadan journey with luxury 5-star hotel stays. Includes visa processing, guided tours, and premium transportation.'
    },
    {
        _id: '3',
        title: 'Premium Umrah 1st Ramadan - 11th Ramadan 2026 ',
        destination: 'Makkah & Madinah',
        duration: '10 Days',
        type: 'umrah',
        price: 2000,
        images: ['https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=800'],
        description: 'Experience a deeply spiritual Ramadan journey with luxury 5-star hotel stays. Includes visa processing, guided tours, and premium transportation.'
    },
    {
        _id: '4',
        title: 'Premium Umrah 20th Ramadan - 2nd Shawwal 2026 ',
        destination: 'Makkah & Madinah',
        duration: '10 Days',
        type: 'umrah',
        price: 3400,
        images: ['https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=800'],
        description: 'Experience a deeply spiritual Ramadan journey with luxury 5-star hotel stays. Includes visa processing, guided tours, and premium transportation.'
    },
    {
        _id: '5',
        title: 'Luxury Dubai City Escape',
        destination: 'United Arab Emirates',
        duration: '7 Days',
        type: 'leisure',
        price: 1800,
        images: ['https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=800'],
        description: 'Discover the future in the heart of the desert with private tours, yacht experiences, and desert safaris.'
    },
    {
        _id: '6',
        title: 'Standard Hajj 2024',
        destination: 'Saudi Arabia',
        duration: '21 Days',
        type: 'hajj',
        price: 6200,
        images: ['https://images.unsplash.com/photo-1565552115943-262c9f71d50b?auto=format&fit=crop&q=80&w=800'],
        description: 'Complete your 5th pillar of Islam with a reliable and experienced team offering 24/7 support.'
    }
    
];

// --- Auth Context API ---
const AuthContext = createContext();

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                if (CONFIG.USE_MOCK) {
                    setUser({ name: 'Guest Traveler', email: 'traveler@nuurpath.com', role: 'admin' });
                    setLoading(false);
                    return;
                }
                axios.defaults.headers.common['x-auth-token'] = token;
                try {
                    const res = await axios.get('/api/auth/me');
                    setUser(res.data);
                } catch (err) {
                    localStorage.removeItem('token');
                    delete axios.defaults.headers.common['x-auth-token'];
                }
            }
            setLoading(false);
        };
        checkUser();
    }, []);

    const login = async (email, password) => {
        if (CONFIG.USE_MOCK) {
            setUser({ name: 'Guest Traveler', email, role: email.includes('admin') ? 'admin' : 'user' });
            localStorage.setItem('token', 'mock_token');
            return;
        }
        const res = await axios.post('/api/auth/login', { email, password });
        localStorage.setItem('token', res.data.token);
        axios.defaults.headers.common['x-auth-token'] = res.data.token;
        const userRes = await axios.get('/api/auth/me');
        setUser(userRes.data);
    };

    const register = async (name, email, password) => {
        if (CONFIG.USE_MOCK) {
            setUser({ name, email, role: 'user' });
            localStorage.setItem('token', 'mock_token');
            return;
        }
        const res = await axios.post('/api/auth/register', { name, email, password });
        localStorage.setItem('token', res.data.token);
        axios.defaults.headers.common['x-auth-token'] = res.data.token;
        setUser(res.data.user || res.data);
    };

    const logout = () => {
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['x-auth-token'];
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

const useAuth = () => useContext(AuthContext);

// --- Route Protectors ---

const PrivateRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    if (loading) return <div className="p-20 text-center font-bold">Verifying Session...</div>;
    return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
    const { isAuthenticated, user, loading } = useAuth();
    if (loading) return <div className="p-20 text-center font-bold">Verifying Permissions...</div>;
    if (isAuthenticated && user && user.role === 'admin') return children;
    return <Navigate to="/dashboard" replace />;
};

// --- Reusable Layout Components ---

const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setIsMenuOpen(false);
        navigate('/');
    };

    return (
        <nav className="sticky top-0 z-50 shadow-xl transition-all duration-300" style={{ backgroundColor: CONFIG.PRIMARY_COLOR, color: '#fff' }}>
            <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
                    <div className="bg-white p-1 rounded-full overflow-hidden h-10 w-10 flex items-center justify-center">
                        <img src={CONFIG.LOGO_URL} alt="Logo" className="h-full w-auto" onError={(e) => { e.target.style.display = 'none'; e.target.parentNode.innerHTML = '<span style="color:#0c1b33; font-weight:bold; font-size:10px">NP</span>'; }} />
                    </div>
                    <div>
                        <h1 className="text-lg font-black tracking-tighter leading-none uppercase">NUURPATH</h1>
                        <p style={{ color: CONFIG.ACCENT_COLOR }} className="text-[9px] font-bold uppercase tracking-[3px]">Travels</p>
                    </div>
                </div>

                <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden p-2 text-white">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16m-7 6h7"} /></svg>
                </button>

                <ul className="hidden lg:flex items-center space-x-8 text-[11px] font-bold uppercase tracking-widest list-none m-0">
                    <li><Link to="/" className="hover:text-yellow-500 transition-colors">Home</Link></li>
                    <li><Link to="/hajj" className="hover:text-yellow-500 transition-colors">Hajj</Link></li>
                    <li><Link to="/umrah" className="hover:text-yellow-500 transition-colors">Umrah</Link></li>
                    <li><Link to="/packages" className="hover:text-yellow-500 transition-colors">Packages</Link></li>
                    <li><Link to="/contact" className="hover:text-yellow-500 transition-colors">Contact</Link></li>
                    {isAuthenticated ? (
                        <>
                            <li><Link to="/dashboard" className="text-yellow-500">Account</Link></li>
                            {user?.role === 'admin' && <li><Link to="/admin" className="text-yellow-500">Admin</Link></li>}
                            <li><button onClick={handleLogout} className="px-5 py-2 rounded-full border border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-white transition-all">Logout</button></li>
                        </>
                    ) : (
                        <li><Link to="/login" className="px-6 py-2 rounded-full font-bold shadow-lg" style={{ backgroundColor: CONFIG.ACCENT_COLOR, color: CONFIG.PRIMARY_COLOR }}>Login</Link></li>
                    )}
                </ul>
            </div>
            {/* Mobile Drawer */}
            <div className={`lg:hidden overflow-hidden transition-all duration-300 ${isMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'} bg-white/5 backdrop-blur-md`}>
                <ul className="px-4 py-6 space-y-4 text-sm font-bold uppercase tracking-widest list-none">
                    <li><Link to="/" onClick={() => setIsMenuOpen(false)} className="block py-2">Home</Link></li>
                    <li><Link to="/hajj" onClick={() => setIsMenuOpen(false)} className="block py-2">Hajj</Link></li>
                    <li><Link to="/umrah" onClick={() => setIsMenuOpen(false)} className="block py-2">Umrah</Link></li>
                    <li><Link to="/packages" onClick={() => setIsMenuOpen(false)} className="block py-2">Packages</Link></li>
                    <li><Link to="/contact" onClick={() => setIsMenuOpen(false)} className="block py-2">Contact</Link></li>
                    {isAuthenticated ? (
                        <>
                            <li><Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="block py-2">Dashboard</Link></li>
                            <li><button onClick={handleLogout} className="text-yellow-500 block py-2 text-left w-full">Logout</button></li>
                        </>
                    ) : (
                        <li><Link to="/login" onClick={() => setIsMenuOpen(false)} className="text-yellow-500 block py-2">Login</Link></li>
                    )}
                </ul>
            </div>
        </nav>
    );
};

const WhatsAppButton = () => (
    <a 
        href={`https://wa.me/${CONFIG.WHATSAPP}`} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="fixed bottom-6 right-6 z-[100] bg-green-500 text-white p-4 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center justify-center group"
    >
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 0-3.187-2.59-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217s.231.001.332.005c.109.004.258-.041.404.314.159.386.541 1.32.586 1.413.045.093.076.202.015.332-.06.13-.09.202-.181.303-.09.101-.188.225-.269.303-.09.087-.184.181-.079.361.104.181.465.766.997 1.239.686.61 1.265.799 1.446.887.181.087.286.072.391-.043.105-.116.448-.521.568-.694.121-.173.242-.144.404-.087.162.058 1.025.484 1.203.573.177.087.295.13.338.202.043.072.043.419-.101.824z" />
        </svg>
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 whitespace-nowrap px-0 group-hover:px-2 text-[10px] font-black uppercase">Chat Support</span>
    </a>
);

const Footer = () => (
    <footer className="pt-20 pb-10 text-white" style={{ backgroundColor: CONFIG.PRIMARY_COLOR }}>
        <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-white/5 pb-16">
                <div className="space-y-6">
                    <div className="flex items-center space-x-3">
                        <div className="bg-white p-1 rounded-full h-8 w-8 flex items-center justify-center text-[#0c1b33] font-bold">NP</div>
                        <h2 className="text-xl font-black tracking-tighter uppercase">NuurPath Travels</h2>
                    </div>
                    <p className="text-gray-400 text-sm font-medium leading-relaxed">Redefining luxury and spiritual travel with integrity and excellence. Your global partner in discovery.</p>
                    <div className="flex space-x-4">
                        {Object.entries(CONFIG.SOCIAL).map(([key, url]) => (
                            <a key={key} href={url} target="_blank" rel="noreferrer" className="bg-white/5 p-2 rounded-lg hover:bg-yellow-500 hover:text-[#0c1b33] transition-all duration-300 capitalize text-[10px] font-bold">
                                {key}
                            </a>
                        ))}
                    </div>
                </div>
                <div>
                    <h3 className="text-xs font-black uppercase tracking-[3px] mb-8 text-yellow-500">Contact Details</h3>
                    <ul className="space-y-4 text-sm font-medium text-gray-400 list-none p-0">
                        <li>📍 Dar Es Salaam, Tanzania</li>
                        <li>📞 +255 764 770 939</li>
                        <li>✉️ contact@nuurpathtravels.com</li>
                        <li>🕒 Mon - Sat: 9:00 AM - 6:00 PM</li>
                    </ul>
                </div>
                <div>
                    <h3 className="text-xs font-black uppercase tracking-[3px] mb-8 text-yellow-500">Quick Links</h3>
                    <ul className="space-y-4 text-sm font-medium text-gray-400 list-none p-0">
                        <li><Link to="/hajj" className="hover:text-white">Hajj Services</Link></li>
                        <li><Link to="/umrah" className="hover:text-white">Umrah Portfolios</Link></li>
                        <li><Link to="/packages" className="hover:text-white">Travel Packages</Link></li>
                        <li><Link to="/contact" className="hover:text-white">Global Support</Link></li>
                    </ul>
                </div>
                <div>
                    <h3 className="text-xs font-black uppercase tracking-[3px] mb-8 text-yellow-500">Newsletter</h3>
                    <p className="text-gray-400 text-xs mb-4 font-bold">Get exclusive offers in your inbox.</p>
                    <div className="flex">
                        <input type="email" placeholder="Email" className="bg-white/5 border border-white/10 p-3 rounded-l-xl w-full text-xs focus:outline-none" />
                        <button className="bg-yellow-500 text-[#0c1b33] px-4 rounded-r-xl font-black text-[10px] uppercase">Join</button>
                    </div>
                </div>
            </div>
            <div className="mt-10 flex flex-col md:flex-row justify-between items-center text-[10px] font-bold uppercase tracking-[4px] text-gray-500 gap-6">
                <p>© 2025 NuurPath Travels. All Rights Reserved.</p>
                <div className="flex space-x-8">
                    <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                    <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                </div>
            </div>
        </div>
    </footer>
);

// --- Page Components ---

const Hero = () => (
    <section className="relative h-[650px] flex items-center justify-center overflow-hidden" style={{ backgroundColor: CONFIG.PRIMARY_COLOR }}>
        <div className="absolute inset-0 opacity-10 flex items-center justify-center pointer-events-none">
            <h1 className="text-[20vw] font-black text-white whitespace-nowrap select-none">NUURPATH</h1>
        </div>
        <div className="relative z-10 text-center px-6 max-w-4xl animate-fade-in">
            <h2 className="text-yellow-500 font-bold tracking-[8px] uppercase mb-4 text-[10px]">Journey to Excellence</h2>
            <h1 className="text-white text-5xl md:text-7xl font-black mb-6 leading-tight tracking-tighter uppercase">Your Sacred & Luxury <br/><span style={{ color: CONFIG.ACCENT_COLOR }}>Travel Partner</span></h1>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 mt-12">
                <Link to="/packages" className="px-10 py-5 bg-yellow-500 text-[#0c1b33] rounded-2xl font-black uppercase text-[11px] tracking-[4px] shadow-2xl hover:scale-105 transition-all">Explore Packages</Link>
                <a href={`https://wa.me/${CONFIG.WHATSAPP}`} className="px-10 py-5 bg-white/5 border border-white/20 text-white rounded-2xl font-black uppercase text-[11px] tracking-[4px] hover:bg-white/10 transition-all">Speak to Expert</a>
            </div>
        </div>
    </section>
);

const MissionVision = () => (
    <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                <div className="bg-gray-50 p-12 rounded-[3rem] border border-gray-100 hover:shadow-xl transition-shadow duration-500 group">
                    <div className="text-5xl mb-6 grayscale group-hover:grayscale-0 transition-all duration-500">🦅</div>
                    <h2 className="text-3xl font-black uppercase tracking-tighter text-[#0c1b33] mb-4 leading-none">Our Mission</h2>
                    <div className="h-1 w-12 bg-yellow-500 rounded-full mb-6"></div>
                    <p className="text-gray-500 text-lg leading-relaxed font-medium">
                        To redefine the standard of international travel by providing seamless, spiritual, and luxury experiences. We are committed to meticulous planning and personalized care, ensuring every client's journey connects their soul to the world with integrity and excellence.
                    </p>
                </div>
                <div className="bg-gray-50 p-12 rounded-[3rem] border border-gray-100 hover:shadow-xl transition-shadow duration-500 group">
                    <div className="text-5xl mb-6 grayscale group-hover:grayscale-0 transition-all duration-500">🌐</div>
                    <h2 className="text-3xl font-black uppercase tracking-tighter text-[#0c1b33] mb-4 leading-none">Our Vision</h2>
                    <div className="h-1 w-12 bg-yellow-500 rounded-full mb-6"></div>
                    <p className="text-gray-500 text-lg leading-relaxed font-medium">
                        To be the leading global partner for sacred and leisure travel, recognized for our ability to bridge cultural boundaries. We aim to inspire a world where high-end exploration and spiritual fulfillment coexist, becoming the first choice for travelers seeking meaningful transformation.
                    </p>
                </div>
            </div>
        </div>
    </section>
);

const SocialWall = () => (
    <section className="py-24 bg-gray-50">
        <div className="container mx-auto px-4">
            <div className="text-center mb-16">
                <h2 className="text-3xl font-black uppercase tracking-tighter text-[#0c1b33] leading-none">Social Engagement</h2>
                <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-2">Follow our traveler stories @NuurPath</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="relative aspect-square group overflow-hidden bg-gray-200">
                        <img src={`https://picsum.photos/seed/${i + 50}/400/400`} alt="Feed" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                        <div className="absolute inset-0 bg-[#0c1b33]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white text-xl">❤️</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </section>
);

const HomePage = () => {
    const [featured, setFeatured] = useState([]);
    useEffect(() => {
        setFeatured(MOCK_PACKAGES);
    }, []);

    return (
        <div className="bg-white">
            <Hero />
            <section className="container mx-auto px-4 -mt-20 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-10 rounded-3xl shadow-2xl border border-gray-100 flex flex-col items-center text-center">
                        <span className="text-4xl mb-6">🕋</span>
                        <h3 className="font-black uppercase tracking-widest text-xs text-[#0c1b33]">Sacred Portfolios</h3>
                        <p className="text-[10px] text-gray-400 font-bold mt-2 uppercase">Dedicated Hajj & Umrah Teams</p>
                    </div>
                    <div className="bg-white p-10 rounded-3xl shadow-2xl border border-gray-100 flex flex-col items-center text-center">
                        <span className="text-4xl mb-6">✈️</span>
                        <h3 className="font-black uppercase tracking-widest text-xs text-[#0c1b33]">Global Mobility</h3>
                        <p className="text-[10px] text-gray-400 font-bold mt-2 uppercase">IATA Certified Flight Booking</p>
                    </div>
                    <div className="bg-white p-10 rounded-3xl shadow-2xl border border-gray-100 flex flex-col items-center text-center">
                        <span className="text-4xl mb-6">🏨</span>
                        <h3 className="font-black uppercase tracking-widest text-xs text-[#0c1b33]">Premium Stays</h3>
                        <p className="text-[10px] text-gray-400 font-bold mt-2 uppercase">Handpicked Luxury Partners</p>
                    </div>
                </div>
            </section>
            
            <MissionVision />

            <section className="container mx-auto px-4 py-24">
                <div className="flex justify-between items-end mb-16">
                    <div>
                        <h2 className="text-4xl font-black tracking-tighter uppercase text-[#0c1b33] leading-none">Active Itineraries</h2>
                        <div className="h-1 w-16 bg-yellow-500 mt-2"></div>
                    </div>
                    <Link to="/packages" className="text-[10px] font-black uppercase tracking-[3px] text-gray-400 hover:text-[#0c1b33] transition-all">View Full Inventory →</Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {featured.map(pkg => (
                        <div key={pkg._id} className="bg-white rounded-3xl overflow-hidden border border-gray-100 hover:shadow-2xl transition-all duration-500 group">
                            <div className="h-64 relative overflow-hidden">
                                <img src={pkg.images[0]} alt={pkg.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                <div className="absolute top-4 right-4 bg-white/90 px-4 py-1 rounded-full text-[9px] font-black uppercase shadow-sm">{pkg.type}</div>
                            </div>
                            <div className="p-8">
                                <h3 className="text-xl font-black uppercase tracking-tighter text-[#0c1b33] mb-4">{pkg.title}</h3>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-6">📍 {pkg.destination} • 🕒 {pkg.duration}</p>
                                <div className="flex justify-between items-center pt-6 border-t border-gray-50">
                                    <span className="text-2xl font-black text-[#0c1b33] tracking-tighter">${pkg.price.toLocaleString()}</span>
                                    <Link to={`/packages/${pkg._id}`} className="px-6 py-3 bg-[#0c1b33] text-white rounded-xl text-[10px] font-black uppercase tracking-widest">Details</Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <SocialWall />
        </div>
    );
};

const UserDashboard = () => {
    const { user } = useAuth();
    return (
        <div className="bg-gray-50 min-h-screen py-20 animate-fade-in">
            <div className="container mx-auto px-4">
                <div className="bg-white p-12 rounded-[3rem] shadow-xl mb-12 border border-gray-100 flex items-center gap-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 opacity-5 font-black text-8xl uppercase">Traveler</div>
                    <div className="w-24 h-24 bg-yellow-500 rounded-3xl flex items-center justify-center text-[#0c1b33] text-4xl font-black shadow-xl relative z-10">{user?.name?.[0]}</div>
                    <div className="relative z-10">
                        <h2 className="text-4xl font-black uppercase tracking-tighter text-[#0c1b33]">Marhaba, {user?.name}</h2>
                        <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-1">{user?.email} • Verified Member</p>
                    </div>
                </div>
                <div className="p-20 text-center bg-white rounded-[3rem] border border-gray-100 shadow-sm italic text-gray-400 font-bold uppercase tracking-widest">
                    Your itinerary is currently clear. Ready for a new journey?
                    <div className="mt-8">
                        <Link to="/packages" className="px-8 py-4 bg-[#0c1b33] text-white rounded-2xl font-black uppercase text-[10px] tracking-widest">Browse Packages</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

const BookNowPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [pkg, setPkg] = useState(null);
    const [step, setStep] = useState(1);
    const [form, setForm] = useState({
        passengers: 1,
        locationFrom: '',
        locationTo: '',
        contactName: user?.name || '',
        contactEmail: user?.email || '',
        contactPhone: '',
        travelDate: '',
        prefClass: 'Economy',
        notes: ''
    });

    useEffect(() => {
        const found = MOCK_PACKAGES.find(p => p._id === id);
        setPkg(found);
        if (found) setForm(prev => ({ ...prev, locationTo: found.destination }));
    }, [id]);

    const handleSubmit = (e) => {
        e.preventDefault();
        alert("Reservation Request Sent Successfully!");
        navigate('/dashboard');
    };

    return (
        <div className="bg-gray-50 min-h-screen py-20 animate-fade-in">
            <div className="container mx-auto px-4 max-w-6xl">
                <div className="flex flex-col lg:flex-row gap-12">
                    <div className="lg:w-1/3 space-y-6">
                        <div className="bg-[#0c1b33] text-white p-10 rounded-[2.5rem] shadow-2xl sticky top-28 border border-white/5 overflow-hidden">
                            <h2 className="text-2xl font-black uppercase tracking-tighter mb-4">Inquiry Summary</h2>
                            <div className="h-1 w-12 bg-yellow-500 rounded-full mb-10"></div>
                            <div className="space-y-8">
                                <div>
                                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Selected Experience</p>
                                    <p className="font-bold text-lg">{pkg?.title}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Regional Focus</p>
                                    <p className="font-bold text-lg">{pkg?.destination}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Rate per Traveler</p>
                                    <p className="font-bold text-lg text-yellow-500">${pkg?.price?.toLocaleString()}</p>
                                </div>
                                <div className="pt-8 border-t border-white/10 mt-8">
                                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2 text-center">Total Investment</p>
                                    <p className="font-black text-5xl text-center tracking-tighter">${(pkg?.price * form.passengers)?.toLocaleString()}</p>
                                    <p className="text-center text-[9px] text-white/40 uppercase tracking-[3px] mt-4">Professional Handling Included</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="lg:w-2/3">
                        <div className="bg-white p-10 md:p-16 rounded-[2.5rem] shadow-xl border border-gray-100">
                            <div className="flex justify-between items-center mb-12">
                                <h2 className="text-3xl font-black text-[#0c1b33] tracking-tighter uppercase leading-none">Reservation</h2>
                                <div className="bg-[#0c1b33] text-white px-5 py-2 rounded-full font-black text-[10px] uppercase">Step {step} / 2</div>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-12">
                                {step === 1 ? (
                                    <div className="space-y-10 animate-fade-in">
                                        <div>
                                            <h3 className="text-[11px] font-black uppercase text-[#0c1b33] tracking-[4px] border-b pb-3 mb-8">01. Travel Logistics</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="flex flex-col">
                                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Departing From</label>
                                                    <input type="text" required value={form.locationFrom} onChange={e => setForm({...form, locationFrom: e.target.value})} placeholder="City or Airport" className="p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-[#0c1b33]" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Travel Date</label>
                                                    <input type="date" required value={form.travelDate} onChange={e => setForm({...form, travelDate: e.target.value})} className="p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Number of Travelers</label>
                                                    <input type="number" min="1" required value={form.passengers} onChange={e => setForm({...form, passengers: parseInt(e.target.value) || 1})} className="p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold" />
                                                </div>
                                            </div>
                                        </div>
                                        <button type="button" onClick={() => setStep(2)} className="w-full py-6 rounded-2xl bg-[#0c1b33] text-white text-[11px] font-black uppercase tracking-[5px] shadow-2xl hover:brightness-110 transition-all">Continue Reservation →</button>
                                    </div>
                                ) : (
                                    <div className="space-y-10 animate-fade-in">
                                        <div>
                                            <h3 className="text-[11px] font-black uppercase text-[#0c1b33] tracking-[4px] border-b pb-3 mb-8">02. Primary Contact</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <input type="text" required placeholder="Legal Full Name" value={form.contactName} onChange={e => setForm({...form, contactName: e.target.value})} className="p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold" />
                                                <input type="email" required placeholder="Email Address" value={form.contactEmail} onChange={e => setForm({...form, contactEmail: e.target.value})} className="p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold" />
                                                <input type="text" required placeholder="Phone / WhatsApp" value={form.contactPhone} onChange={e => setForm({...form, contactPhone: e.target.value})} className="md:col-span-2 p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold" />
                                                <textarea rows="4" placeholder="Special requirements or notes..." value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="md:col-span-2 p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none"></textarea>
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            <button type="button" onClick={() => setStep(1)} className="w-1/3 py-6 rounded-2xl border-2 border-[#0c1b33] text-[#0c1b33] font-black uppercase tracking-[3px]">Back</button>
                                            <button type="submit" className="w-2/3 py-6 rounded-2xl bg-yellow-500 text-[#0c1b33] text-[11px] font-black uppercase tracking-[5px] shadow-2xl transition-all">Confirm Inquiry</button>
                                        </div>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const LegalPage = ({ title }) => (
    <div className="bg-gray-50 min-h-screen py-24">
        <div className="container mx-auto px-4 max-w-3xl">
            <h1 className="text-4xl font-black uppercase tracking-tighter text-[#0c1b33] mb-8 leading-none">{title}</h1>
            <div className="h-1 w-16 bg-yellow-500 mb-12"></div>
            <div className="bg-white p-12 rounded-[2.5rem] shadow-xl border border-gray-100">
                <p className="font-bold text-gray-800">Effective Date: January 2024</p>
                <p className="mt-6 text-gray-600 leading-relaxed font-medium">NuurPath Travels operates with full transparency and commitment to the safety and spiritual satisfaction of our clients. These {title.toLowerCase()} govern the use of our services, website, and physical offices in Dar Es Salaam and global branches.</p>
                <h3 className="mt-10 font-black text-[#0c1b33] uppercase text-sm tracking-widest">Section 1. Identity & Data</h3>
                <p className="text-gray-600 leading-relaxed font-medium">We prioritize the security of traveler data as required by international aviation and tourism standards. All identity information provided for Hajj/Umrah or leisure travel is handled with strict confidentiality.</p>
                <h3 className="mt-10 font-black text-[#0c1b33] uppercase text-sm tracking-widest">Section 2. Reservation & Logistics</h3>
                <p className="text-gray-600 leading-relaxed font-medium">All reservation inquiries initiated through this portal are subject to verification and availability. NuurPath Travels acts as a primary coordinator between travelers and global service partners.</p>
            </div>
        </div>
    </div>
);

const PackagesPage = ({ title, defaultType }) => {
    const packages = MOCK_PACKAGES.filter(p => !defaultType || p.type === defaultType);
    return (
        <div className="bg-gray-50 min-h-screen py-24">
            <div className="container mx-auto px-4">
                <h1 className="text-4xl font-black uppercase tracking-tighter text-[#0c1b33] mb-16 leading-none">{title}</h1>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {packages.map(pkg => (
                        <div key={pkg._id} className="bg-white rounded-3xl overflow-hidden border border-gray-100 hover:shadow-2xl transition-all duration-500 group">
                            <div className="h-64 relative overflow-hidden">
                                <img src={pkg.images[0]} alt={pkg.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                <div className="absolute top-4 right-4 bg-white/90 px-4 py-1 rounded-full text-[9px] font-black uppercase shadow-sm">{pkg.type}</div>
                            </div>
                            <div className="p-8">
                                <h3 className="text-xl font-black uppercase tracking-tighter text-[#0c1b33] mb-4">{pkg.title}</h3>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-6">📍 {pkg.destination} • 🕒 {pkg.duration}</p>
                                <Link to={`/packages/${pkg._id}`} className="block text-center py-4 bg-[#0c1b33] text-white rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-yellow-500 transition-all">Details</Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const PackageDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const pkg = MOCK_PACKAGES.find(p => p._id === id);
    if (!pkg) return <div className="p-40 text-center font-bold">Package Not Found</div>;
    return (
        <div className="bg-gray-50 min-h-screen py-24">
            <div className="container mx-auto px-4 max-w-4xl">
                <img src={pkg.images[0]} className="w-full h-[500px] object-cover rounded-[3rem] shadow-2xl mb-12" alt={pkg.title} />
                <h1 className="text-5xl font-black uppercase tracking-tighter text-[#0c1b33] mb-4 leading-none">{pkg.title}</h1>
                <p className="text-xl text-gray-500 font-bold mb-8 uppercase tracking-widest">{pkg.destination} • {pkg.duration}</p>
                <div className="bg-white p-12 rounded-[2.5rem] shadow-xl border border-gray-100 mb-12">
                    <h2 className="text-2xl font-black uppercase tracking-tighter mb-6 text-[#0c1b33]">Itinerary Overview</h2>
                    <p className="text-gray-600 leading-relaxed font-medium text-lg">{pkg.description}</p>
                </div>
                <button onClick={() => navigate(`/book-now/${pkg._id}`)} className="w-full py-6 bg-[#0c1b33] text-white rounded-[2rem] font-black uppercase tracking-[5px] shadow-2xl hover:scale-105 transition-all">Start Reservation Inquiry</button>
            </div>
        </div>
    );
};

const ContactPage = () => (
    <div className="bg-gray-50 min-h-screen py-24 animate-fade-in">
        <div className="container mx-auto px-4 max-w-4xl">
            <div className="bg-white p-16 rounded-[3rem] shadow-2xl border border-gray-100">
                <h1 className="text-4xl font-black uppercase tracking-tighter text-[#0c1b33] mb-4 leading-none">Global Support</h1>
                <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mb-12 tracking-[3px]">NuurPath HQ • Dar Es Salaam</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <input type="text" placeholder="Full Name" className="p-4 bg-gray-50 border rounded-2xl outline-none font-bold" />
                    <input type="email" placeholder="Email Address" className="p-4 bg-gray-50 border rounded-2xl outline-none font-bold" />
                    <textarea rows="5" placeholder="Your Inquiry Message" className="md:col-span-2 p-4 bg-gray-50 border rounded-2xl outline-none"></textarea>
                    <button className="md:col-span-2 py-5 bg-[#0c1b33] text-white rounded-2xl font-black uppercase tracking-widest shadow-xl hover:brightness-110 transition-all">Send Inquiry</button>
                </div>
            </div>
        </div>
    </div>
);

const LoginPage = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="bg-white p-12 rounded-[3rem] shadow-2xl w-full max-w-md border-t-8 border-yellow-500">
                <h2 className="text-3xl font-black text-[#0c1b33] uppercase text-center mb-10 tracking-tighter">Client Access</h2>
                <form onSubmit={(e) => { e.preventDefault(); login(form.email, form.password); navigate('/dashboard'); }} className="space-y-6">
                    <input type="email" required placeholder="Identity Email" className="w-full p-4 bg-gray-50 border rounded-2xl outline-none font-bold" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                    <input type="password" required placeholder="Digital Key" className="w-full p-4 bg-gray-50 border rounded-2xl outline-none font-bold" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                    <button type="submit" className="w-full py-5 bg-[#0c1b33] text-white rounded-2xl font-black uppercase tracking-[3px] shadow-xl">Verify & Enter</button>
                    <p className="text-center text-[10px] text-gray-400 font-black uppercase tracking-widest mt-6">New Traveler? <Link to="/register" className="text-yellow-600 border-b border-yellow-600/30">Apply for Access</Link></p>
                </form>
            </div>
        </div>
    );
};

const RegisterPage = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="bg-white p-12 rounded-[3rem] shadow-2xl w-full max-w-md border-t-8 border-yellow-500">
                <h2 className="text-3xl font-black text-[#0c1b33] uppercase text-center mb-10 tracking-tighter">Registration</h2>
                <form onSubmit={(e) => { e.preventDefault(); register(form.name, form.email, form.password); navigate('/dashboard'); }} className="space-y-4">
                    <input type="text" required placeholder="Full Legal Name" className="w-full p-4 bg-gray-50 border rounded-2xl outline-none font-bold" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                    <input type="email" required placeholder="Primary Email" className="w-full p-4 bg-gray-50 border rounded-2xl outline-none font-bold" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                    <input type="password" required placeholder="Security Password" className="w-full p-4 bg-gray-50 border rounded-2xl outline-none font-bold" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                    <button type="submit" className="w-full py-5 bg-[#0c1b33] text-white rounded-2xl font-black uppercase tracking-[3px] mt-4 shadow-xl">Create Account</button>
                    <p className="text-center text-[10px] text-gray-400 font-black uppercase tracking-widest mt-4">Existing Member? <Link to="/login" className="text-yellow-600">Access Portal</Link></p>
                </form>
            </div>
        </div>
    );
};

// --- Main App ---
function App() {
    return (
        <AuthProvider>
            <Router>
                <style>
                    {`
                        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800;900&display=swap');
                        body { font-family: 'Plus Jakarta Sans', sans-serif; margin: 0; background-color: #f4f7f6; color: #0c1b33; overflow-x: hidden; }
                        .animate-fade-in { animation: fadeIn 0.8s ease-out forwards; }
                        @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
                        .scrollbar-hide::-webkit-scrollbar { display: none; }
                    `}
                </style>
                <div className="min-h-screen flex flex-col relative">
                    <Navbar />
                    <main className="flex-grow">
                        <Routes>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/packages" element={<PackagesPage title="All Packages" />} />
                            <Route path="/hajj" element={<PackagesPage title="Hajj Portfolios" defaultType="hajj" />} />
                            <Route path="/umrah" element={<PackagesPage title="Umrah Spiritual Journeys" defaultType="umrah" />} />
                            <Route path="/contact" element={<ContactPage />} />
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            <Route path="/dashboard" element={<PrivateRoute><UserDashboard /></PrivateRoute>} />
                            <Route path="/admin" element={<AdminRoute><div className="p-20 text-center font-bold uppercase tracking-widest">Admin Command Center</div></AdminRoute>} />
                            <Route path="/packages/:id" element={<PackageDetailsPage />} />
                            <Route path="/book-now/:id" element={<PrivateRoute><BookNowPage /></PrivateRoute>} />
                            <Route path="/privacy" element={<LegalPage title="Privacy Policy" />} />
                            <Route path="/terms" element={<LegalPage title="Terms of Service" />} />
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </main>
                    <WhatsAppButton />
                    <Footer />
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
