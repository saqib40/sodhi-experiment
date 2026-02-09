import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { CheckCircle, Clock, XCircle } from 'lucide-react';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [rooms, setRooms] = useState([]);
    const [status, setStatus] = useState({ status: 'None' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchRooms();
            fetchStatus();
        }
    }, [user]);

    const fetchRooms = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/rooms?gender=${user.gender}`);
            setRooms(res.data);
        } catch (error) {
            console.error("Error fetching rooms", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStatus = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/users/${user.id}/status`);
            setStatus(res.data);
        } catch (error) {
            console.error("Error fetching status", error);
        }
    };

    const handleBook = async (roomId) => {
        try {
            const res = await axios.post('http://localhost:5000/api/rooms/book', {
                userId: user.id,
                roomId
            });
            alert(res.data.message);
            fetchStatus();
            fetchRooms();
        } catch (error) {
            alert(error.response?.data?.message || 'Booking failed');
        }
    };

    const getStatusBadge = () => {
        switch (status.status) {
            case 'Allocated':
                return <span className="flex items-center gap-2 text-green-600 font-bold"><CheckCircle size={18} /> Allocated to {status.roomName}</span>;
            case 'pending':
                return <span className="flex items-center gap-2 text-yellow-600 font-bold"><Clock size={18} /> Request Pending for {status.roomName}</span>;
            case 'rejected':
                return <span className="flex items-center gap-2 text-red-600 font-bold"><XCircle size={18} /> Request Rejected for {status.roomName}</span>;
            case 'approved':
                return <span className="flex items-center gap-2 text-green-600 font-bold"><CheckCircle size={18} /> Approved for {status.roomName}</span>;
            default:
                return <span className="text-slate-500">No room allocated or pending.</span>;
        }
    };

    const isUserBlocked = status.status === 'Allocated' || status.status === 'pending' || status.status === 'approved';

    if (loading) return <div className="text-center p-10">Loading...</div>;

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6 text-slate-800">Student Dashboard</h1>

            {/* Status Section */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-8 border-l-4 border-blue-500">
                <h2 className="text-xl font-semibold mb-2 text-slate-700">My Booking Status</h2>
                {getStatusBadge()}
            </div>

            {/* Rooms Grid */}
            <h2 className="text-2xl font-bold mb-4 text-slate-700">
                Available Rooms ({user.gender === 'Male' ? 'Boys' : 'Girls'} Hostel)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rooms.map(room => {
                    const isFull = room.current_occupants >= room.capacity;
                    return (
                        <div key={room.id} className="bg-white p-6 rounded-lg shadow-md border hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-xl font-bold text-slate-800">{room.name}</h3>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${isFull ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                                    }`}>
                                    {room.current_occupants}/{room.capacity}
                                </span>
                            </div>
                            <p className="text-slate-500 mb-4">Type: {room.type}</p>

                            {isUserBlocked ? (
                                <button disabled className="w-full bg-slate-200 text-slate-400 p-2 rounded cursor-not-allowed">
                                    {status.status === 'pending' ? 'Request Pending' : 'Already Allocated'}
                                </button>
                            ) : isFull ? (
                                <button
                                    onClick={() => handleBook(room.id)}
                                    className="w-full bg-yellow-500 text-white p-2 rounded hover:bg-yellow-600 transition font-semibold"
                                >
                                    Request Room (Waitlist)
                                </button>
                            ) : (
                                <button
                                    onClick={() => handleBook(room.id)}
                                    className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition font-semibold"
                                >
                                    Book Now (Instant)
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default StudentDashboard;
