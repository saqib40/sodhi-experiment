import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-slate-900 text-white p-4 shadow-lg">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-xl font-bold flex items-center gap-2">
                    Hostel Management
                </Link>
                <div className="flex gap-4 items-center">
                    {user ? (
                        <>
                            <span className="text-slate-300">Welcome, {user.username} ({user.role})</span>
                            {user.role === 'student' && <Link to="/dashboard" className="hover:text-blue-400">Dashboard</Link>}
                            {user.role === 'admin' && <Link to="/admin" className="hover:text-blue-400">Dashboard</Link>}
                            <button onClick={handleLogout} className="flex items-center gap-1 hover:text-red-400">
                                <LogOut size={18} /> Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="hover:text-blue-400">Login</Link>
                            <Link to="/register" className="hover:text-blue-400">Register</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
