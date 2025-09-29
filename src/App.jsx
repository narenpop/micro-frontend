import React, { createContext, useContext, useState, useMemo, Suspense } from 'react';
import './index.css'

// --- 1. SHARED STATE (Simulating Cross-App Communication) ---

// Define the User Context types
const initialUserState = {
    isLoggedIn: false,
    username: null,
    userId: null,
};

const UserContext = createContext({
    user: initialUserState,
    login: () => {},
    logout: () => {},
});

// Provider to manage global state
const UserProvider = ({ children }) => {
    const [user, setUser] = useState(initialUserState);

    const login = (username) => {
        // Simulate successful authentication and fetching userId
        setUser({ isLoggedIn: true, username, userId: 'user-' + Math.floor(Math.random() * 1000) });
    };

    const logout = () => {
        setUser(initialUserState);
    };

    const value = useMemo(() => ({ user, login, logout }), [user]);

    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    );
};

const useUser = () => useContext(UserContext);

// --- 2. MICRO-FRONTEND COMPONENTS (Simulated Remotes) ---

// ==========================================================
// AUTH-APP (Exposes Login and UserProfile)
// ==========================================================
const AuthLogin = () => {
    const { login, user } = useUser();
    const [name, setName] = useState('');

    if (user.isLoggedIn) {
        return (
            <div className="p-6 bg-green-50 rounded-xl shadow-md">
                <p className="text-lg font-semibold text-green-700">Logged in as: {user.username}</p>
                <UserProfile />
            </div>
        );
    }

    const handleLogin = (e) => {
        e.preventDefault();
        if (name) {
            login(name);
        }
    };

    return (
        <form onSubmit={handleLogin} className="p-6 bg-white rounded-xl shadow-lg space-y-4">
            <h3 className="text-xl font-bold text-gray-800">Auth Module: Login</h3>
            <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter username"
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                required
            />
            <button
                type="submit"
                className="w-full py-2 px-4 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition duration-150"
            >
                Log In
            </button>
        </form>
    );
};

const UserProfile = () => {
    const { user, logout } = useUser();
    return (
        <div className="mt-4 p-4 border-t border-green-200 space-y-2">
            <p className="text-sm text-gray-600">User ID: <code className="bg-gray-200 p-1 rounded text-xs">{user.userId}</code></p>
            <p className="text-sm text-gray-600">Session Status: <span className="text-green-600 font-medium">Active</span></p>
            <button
                onClick={logout}
                className="py-1 px-3 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition duration-150"
            >
                Log Out
            </button>
        </div>
    );
};


// ==========================================================
// BOOKING-APP (Exposes BookingList and BookingForm)
// ==========================================================
const BookingList = () => {
    const { user } = useUser();
    if (!user.isLoggedIn) return <p className="text-red-500">Please log in to view bookings.</p>;

    return (
        <div className="p-6 bg-blue-50 rounded-xl shadow-md space-y-4">
            <h3 className="text-xl font-bold text-gray-800 border-b pb-2">Booking Module: List</h3>
            <p className="text-sm text-blue-700">Hello {user.username}, here are your booked facilities:</p>
            <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>Conference Room A (Tomorrow 10:00 - 12:00)</li>
                <li>Tennis Court (Today 17:00 - 18:00)</li>
                <li>Vehicle: Van 3 (Next Week)</li>
            </ul>
            <BookingForm />
        </div>
    );
};

const BookingForm = () => {
    const [facility, setFacility] = useState('Room B');
    const [time, setTime] = useState('14:00');

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log(`Booking submitted for ${facility} at ${time}`);
        alert(`Booking requested for ${facility} at ${time}.`); // Using alert only for simulation feedback.
    };

    return (
        <form onSubmit={handleSubmit} className="mt-4 p-4 bg-blue-100 rounded-lg space-y-3">
            <h4 className="font-semibold text-blue-800">New Booking</h4>
            <select value={facility} onChange={(e) => setFacility(e.target.value)} className="w-full p-2 border rounded-lg">
                <option>Room A</option>
                <option>Room B</option>
                <option>Court 1</option>
            </select>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full p-2 border rounded-lg" required />
            <button
                type="submit"
                className="w-full py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-150"
            >
                Confirm Booking
            </button>
        </form>
    );
};


// ==========================================================
// REPORTING-APP (Exposes ReportDashboard)
// ==========================================================
const ReportDashboard = () => {
    const { user } = useUser();
    if (!user.isLoggedIn) return <p className="text-red-500">Please log in to view reports.</p>;

    // Simulate chart data
    const data = [120, 150, 90, 200, 180, 250];

    return (
        <div className="p-6 bg-purple-50 rounded-xl shadow-md space-y-4">
            <h3 className="text-xl font-bold text-gray-800 border-b pb-2">Reporting Module: Analytics</h3>
            <p className="text-sm text-purple-700">Welcome {user.username}, here is your facility usage data.</p>

            <div className="h-40 w-full bg-purple-100 p-4 rounded-lg flex items-end justify-around">
                {data.map((h, i) => (
                    <div
                        key={i}
                        className="w-1/6 mx-1 bg-purple-500 rounded-t-lg transition-all duration-500 hover:bg-purple-700"
                        style={{ height: `${h / 2.5}px` }}
                    ></div>
                ))}
            </div>
            <p className="text-center text-xs text-gray-500">Usage Trends (Simulated Bar Chart)</p>
        </div>
    );
};

// ==========================================================
// MOCK REMOTE CONFIG & RESOLUTION MAP
// ==========================================================

// This simulates the configuration that the Host App would fetch at runtime,
// containing the remote entry points (URLs) and exposed components.
const REMOTE_CONFIG = {
    'auth-app': {
        url: 'http://localhost:8081/remoteEntry.js', // Simulated URL
        exposedComponents: ['Login', 'UserProfile'],
    },
    'booking-app': {
        url: 'http://localhost:8082/remoteEntry.js', // Simulated URL
        exposedComponents: ['BookingList', 'BookingForm'],
    },
    'reporting-app': {
        url: 'http://localhost:8083/remoteEntry.js', // Simulated URL
        exposedComponents: ['ReportDashboard'],
    },
    // Example of a new, dynamically added module (without Host rebuild)
    'new-feature-app': {
        url: 'http://localhost:8084/remoteEntry.js',
        exposedComponents: ['NewFeaturePanel'],
    }
};

// This map simulates the successful *resolution* of the remote chunks/components
// within the single file environment. In a real MF setup, these would be loaded
// dynamically by Webpack's runtime.
const ComponentResolutionMap = {
    'auth-app': {
        Login: AuthLogin,
        UserProfile: UserProfile,
    },
    'booking-app': {
        BookingList: BookingList,
        BookingForm: BookingForm,
    },
    'reporting-app': {
        ReportDashboard: ReportDashboard,
    },
    // Simulating a component for the new module
    'new-feature-app': {
        NewFeaturePanel: () => (
            <div className="p-6 bg-yellow-50 border-4 border-yellow-300 rounded-xl text-yellow-800">
                <h3 className="text-xl font-bold">New Feature App (Dynamic Load Success!)</h3>
                <p>This module was added without rebuilding the host container.</p>
            </div>
        )
    }
};

// ==========================================================
// 3. ERROR BOUNDARY
// ==========================================================

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        // You could log the error here
        console.error("ErrorBoundary caught an error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                    <p className="font-bold">Module Load Failure</p>
                    <p>{this.props.fallbackMessage || "An unexpected error occurred while loading this module."}</p>
                    <p className="text-xs mt-2">Check the console for details.</p>
                </div>
            );
        }
        return this.props.children;
    }
}

// ==========================================================
// 4. DYNAMIC MODULE LOADER (Simulating Webpack MF Runtime)
// ==========================================================

// Utility function to simulate dynamic import resolution
const getRemoteComponent = (moduleName, componentName) => {
    const moduleScope = ComponentResolutionMap[moduleName];

    // Simulate failure of the remote scope/chunk loading (e.g., 404)
    if (!moduleScope) {
        throw new Error(`Remote module '${moduleName}' failed to load or is not configured.`);
    }

    const Component = moduleScope[componentName];

    // Simulate failure to find the exposed component
    if (!Component) {
        throw new Error(`Component '${componentName}' not exposed by module '${moduleName}'.`);
    }

    // Wrap the component in React.lazy to simulate async loading
    return React.lazy(() => new Promise(resolve => {
        // Simulate network latency of loading the remote chunk
        setTimeout(() => resolve({ default: Component }), 300);
    }));
};


const DynamicModuleLoader = ({ moduleName, componentName, fallbackMessage }) => {
    const Component = useMemo(() => {
        try {
            return getRemoteComponent(moduleName, componentName);
        } catch (error) {
            // Force the ErrorBoundary to catch the configuration/load error
            console.error(error.message);
            return null; // Return null to fall through to the ErrorBoundary fallback
        }
    }, [moduleName, componentName]);

    // Handle initial module/component configuration failure
    if (!Component) {
         return (
             <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                 <p className="font-bold">Configuration Error</p>
                 <p>{fallbackMessage || "The module could not be found or resolved."}</p>
             </div>
         );
    }

    return (
        <ErrorBoundary fallbackMessage={fallbackMessage}>
            <Suspense fallback={
                <div className="flex justify-center items-center h-48">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <p className="ml-3 text-indigo-600">Loading {componentName}...</p>
                </div>
            }>
                {/* The Component here is the React.lazy wrapper */}
                <Component />
            </Suspense>
        </ErrorBoundary>
    );
};


// ==========================================================
// 5. HOST CONTAINER APP (Main App Shell)
// ==========================================================

const Navigation = ({ setCurrentView }) => {
    const { user } = useUser();
    const navItems = [
        { id: 'auth', label: 'Auth & Profile', module: 'auth-app', component: user.isLoggedIn ? 'UserProfile' : 'Login' },
        { id: 'booking', label: 'Booking', module: 'booking-app', component: 'BookingList' },
        { id: 'reports', label: 'Reporting', module: 'reporting-app', component: 'ReportDashboard' },
        { id: 'new-feature', label: 'Dynamic Feature', module: 'new-feature-app', component: 'NewFeaturePanel' }
    ];

    return (
        <nav className="flex space-x-4 p-4 bg-gray-100 rounded-xl shadow-inner mb-8">
            {navItems.map((item) => (
                <button
                    key={item.id}
                    onClick={() => setCurrentView(item)}
                    className="py-2 px-4 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-indigo-50 hover:text-indigo-600 transition-all shadow-md"
                >
                    {item.label}
                </button>
            ))}
        </nav>
    );
};

const HostAppShell = () => {
    const { user } = useUser();
    const [currentView, setCurrentView] = useState({
        id: 'auth',
        label: 'Auth & Profile',
        module: 'auth-app',
        component: 'Login'
    });

    // Update the component to show UserProfile when logged in
    React.useEffect(() => {
        if (currentView.id === 'auth') {
             const newComponent = user.isLoggedIn ? 'UserProfile' : 'Login';
             if (currentView.component !== newComponent) {
                 setCurrentView(prev => ({ ...prev, component: newComponent }));
             }
        }
    }, [user.isLoggedIn]);


    // Determine the fallback message dynamically
    const fallbackMsg = `The ${currentView.label} module (Module: ${currentView.module}) is currently unavailable. Please check the network configuration.`;

    return (
        <div className="min-h-screen bg-gray-50 p-8 font-sans">
            <header className="text-center mb-10">
                <h1 className="text-4xl font-extrabold text-indigo-800">
                    Micro-Frontend Host Container
                </h1>
                <p className="text-gray-600 mt-2">
                    Current User: <span className={`font-semibold ${user.isLoggedIn ? 'text-green-500' : 'text-red-500'}`}>
                        {user.isLoggedIn ? user.username : 'Guest'}
                    </span>
                </p>
            </header>

            <div className="max-w-4xl mx-auto">
                <Navigation setCurrentView={setCurrentView} />

                <main className="mt-8 p-6 bg-white rounded-2xl shadow-2xl">
                    <h2 className="text-2xl font-bold mb-4 text-indigo-600 border-b pb-2">
                        Displaying: {currentView.label} ({currentView.component})
                    </h2>
                    <div className="min-h-72">
                        {/* Core demonstration of dynamic loading */}
                        <DynamicModuleLoader
                            moduleName={currentView.module}
                            componentName={currentView.component}
                            fallbackMessage={fallbackMsg}
                        />
                    </div>
                </main>
            </div>
            <footer className="text-center mt-12 text-gray-500 text-sm">
                <p>Architecture: Webpack Module Federation (Simulated) | State: Shared React Context</p>
                <p>Current Remote Configuration contains modules: {Object.keys(REMOTE_CONFIG).join(', ')}</p>
            </footer>
        </div>
    );
};

// Main application wrapper
const App = () => (
    <UserProvider>
        <HostAppShell />
    </UserProvider>
);

export default App;
