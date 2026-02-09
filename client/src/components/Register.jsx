import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: 'student', // Default
        gender: 'Male' // Default
    });
    const { register, login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const res = await register(formData);
        if (res.success) {
            // Auto login
            await login(formData.username, formData.password);
            const user = JSON.parse(localStorage.getItem('user'));
            if (user.role === 'admin') navigate('/admin');
            else navigate('/dashboard');
        } else {
            setError(res.message);
        }
    };

    return (
        <div className="flex justify-center items-center h-[80vh]">
            <div className="bg-white p-8 rounded-lg shadow-xl w-96">
                <h2 className="text-2xl font-bold mb-6 text-center text-slate-800">Register</h2>
                {error && <div className="bg-red-100 text-red-700 p-2 mb-4 rounded">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Username</label>
                        <input
                            type="text"
                            name="username"
                            className="w-full p-2 border border-slate-300 rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.username}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Password</label>
                        <input
                            type="password"
                            name="password"
                            className="w-full p-2 border border-slate-300 rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Role</label>
                        <select
                            name="role"
                            className="w-full p-2 border border-slate-300 rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.role}
                            onChange={handleChange}
                        >
                            <option value="student">Student</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    {formData.role === 'student' && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Gender</label>
                            <select
                                name="gender"
                                className="w-full p-2 border border-slate-300 rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.gender}
                                onChange={handleChange}
                            >
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                        </div>
                    )}
                    <button type="submit" className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700 transition">
                        Register
                    </button>
                </form>
                <div className="mt-4 text-center text-sm">
                    Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Login</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
