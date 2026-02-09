import { useState, useEffect } from 'react';
import axios from 'axios';
import { Check, X, Users, RefreshCw } from 'lucide-react';

const AdminDashboard = () => {
    const [rooms, setRooms] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        await Promise.all([fetchRooms(), fetchRequests()]);
        setLoading(false);
    };

    const fetchRooms = async () => {
        try {
            // Fetch all rooms (no gender filter for admin)
            const boysRes = await axios.get('http://localhost:5000/api/rooms?gender=Male');
            const girlsRes = await axios.get('http://localhost:5000/api/rooms?gender=Female');
            setRooms([...boysRes.data, ...girlsRes.data]);
        } catch (error) {
            console.error("Error fetching rooms", error);
        }
    };

    const fetchRequests = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/admin/requests');
            // Only show pending requests
            const pending = res.data.filter(r => r.status === 'pending');
            setRequests(pending);
        } catch (error) {
            console.error("Error fetching requests", error);
        }
    };

    const handleAction = async (id, action) => {
        try {
            const res = await axios.post(`http://localhost:5000/api/admin/requests/${id}`, { action });
            alert(res.data.message);
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Action failed');
        }
    };

    if (loading) return <div className="text-center p-10">Loading...</div>;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-slate-800">Admin Dashboard</h1>
                <button onClick={fetchData} className="flex items-center gap-2 bg-slate-200 px-4 py-2 rounded hover:bg-slate-300 transition">
                    <RefreshCw size={16} /> Refresh
                </button>
            </div>

            {/* Requests Section */}
            <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 text-slate-700 border-b pb-2">Pending Requests ({requests.length})</h2>
                {requests.length === 0 ? (
                    <p className="text-slate-500 italic bg-slate-50 p-4 rounded">No pending requests at the moment.</p>
                ) : (
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">User</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Room</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {requests.map(req => (
                                    <tr key={req.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 whitespace-nowrap font-mono text-sm">#{req.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap font-semibold">{req.userName || `User #${req.userId}`}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{req.roomName || `Room #${req.roomId}`}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700">
                                                {req.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap flex gap-2">
                                            <button
                                                onClick={() => handleAction(req.id, 'approve')}
                                                className="bg-green-100 text-green-700 px-3 py-1 rounded flex items-center gap-1 hover:bg-green-200 transition"
                                            >
                                                <Check size={16} /> Approve
                                            </button>
                                            <button
                                                onClick={() => handleAction(req.id, 'reject')}
                                                className="bg-red-100 text-red-700 px-3 py-1 rounded flex items-center gap-1 hover:bg-red-200 transition"
                                            >
                                                <X size={16} /> Reject
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Rooms Management Section */}
            <div>
                <h2 className="text-2xl font-bold mb-4 text-slate-700 border-b pb-2">Room Occupancy Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {rooms.map(room => {
                        const isFull = room.current_occupants >= room.capacity;
                        const occupancyPercent = (room.current_occupants / room.capacity) * 100;
                        return (
                            <div key={room.id} className="bg-white p-6 rounded-lg shadow border hover:shadow-lg transition">
                                <div className="flex justify-between items-center mb-2">
                                    <h3 className="text-xl font-bold text-slate-800">{room.name}</h3>
                                    <Users size={20} className="text-slate-400" />
                                </div>
                                <p className="text-slate-500 text-sm mb-1">Type: {room.type}</p>
                                <p className="text-slate-500 text-sm mb-4">Capacity: {room.capacity}</p>

                                <div className="w-full bg-slate-200 rounded-full h-3 mb-2">
                                    <div
                                        className={`h-3 rounded-full transition-all ${isFull ? 'bg-red-500' : 'bg-green-500'}`}
                                        style={{ width: `${occupancyPercent}%` }}
                                    ></div>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Occupied: {room.current_occupants}/{room.capacity}</span>
                                    <span className={`font-bold ${isFull ? 'text-red-600' : 'text-green-600'}`}>
                                        {isFull ? 'Full' : 'Available'}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
