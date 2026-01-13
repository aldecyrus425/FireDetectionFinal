import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import Graphcard from '@/components/custom/graph-card';
import { useEffect, useState } from 'react';
import axios from 'axios';
import DashboardCard from '@/components/custom/dashboard-card';
import sensor from '../assets/motion-sensor.png'
import user from '../assets/working.png'
import offline from '../assets/offline.png'
import history from '../assets/history-alert.png'
import map from '../assets/sample-map.jpg'
import MapPreview from '@/components/custom/map-preview';
import MapAlert from '@/components/custom/map-alert';
import { toast } from 'react-toastify';
import message from './message';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

type Sensor = {
    sensorID: number;
    sensor_name: string;
    isAlert: number;
    readings: any;
}

type Coordinate = {
    sensor: string;
    top: number;
    left: number;
};

type User = {
    id: number
    name: string
    email: string
    role: string
}

export default function Dashboard() {
    const [counts, setCounts] = useState<{
        users: number
        sensors: number
        offlineSensors: number
        fireIncidents: number
        latestUsers: User[]
    }>({
        users: 0,
        sensors: 0,
        offlineSensors: 0,
        fireIncidents: 0,
        latestUsers: [],
    });
    const [sensorData, setSensorData] = useState<Sensor[]>([]);
    const [alertModal, setAlertModal] = useState(true);

    // useEffect(() => {
    //     fetchSensorData();
    // }, [])

    // Temporary
    useEffect(() => {
        const fetchData = async () => {
            await fetchSensorData();
        };
    
        // Run immediately
        fetchData();
    
        // Then run every 2s
        const interval = setInterval(fetchData, 2000);
    
        // Cleanup interval on unmount
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        fetchDashboardWidgets();
    }, []);


    const fetchSensorData = async () => {
        try {
            const response = await axios.post<Sensor[]>(route('fetch.sensor.data'));


            const limitedData = response.data.map(sensor => ({
                ...sensor,
                readings: Array.isArray(sensor.readings) ? sensor.readings.slice(-10) : []
            }));

            limitedData.forEach(sensor => {
                if (sensor.isAlert === 1) {
                    // IF SENSOR WAS ALERT OR ACTIVE
                }
            });

            setSensorData(limitedData);

        } catch (e) {
            console.error("Failed to fetch sensor data: ", e);
        }
    };

    // useEffect(() => {
    //     window.Echo.channel("graph")
    //         .listen(".graph.update", (payload: { sensorID: number, reading: any }) => {
    //             console.log("📡 New graph data:", payload);

    //             setSensorData(prev =>
    //                 prev.map(sensor => {
    //                     if (sensor.sensorID === payload.sensorID) {
    //                         return {
    //                             ...sensor,
    //                             readings: [...sensor.readings, payload.reading].slice(-10)
    //                         };
    //                     }
    //                     return sensor;
    //                 })
    //             );
    //         });
    // }, []);

    
    

    const fetchDashboardWidgets = async () => {
        try {
            const response = await fetch(route('fetch-dashboards-widgets'));
            const data = await response.json();
            setCounts(data);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            toast.error(errorMessage);
        }
    };


    return (
        <>
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Dashboard" />
                <div className="flex flex-col flex-1 gap-4 rounded-xl p-4 max-h-[90vh]">
                    {/* Dashboard cards */}
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        <DashboardCard name="Users" value={counts.users} image={user} />
                        <DashboardCard name="Sensors" value={counts.sensors} image={sensor} />
                        <DashboardCard name="Offline Sensors" value={counts.offlineSensors} image={offline} />
                        <DashboardCard name="History Alerts" value={counts.fireIncidents} image={history} />
                    </div>

                    {/* Main content */}
                    <div className="flex flex-col lg:flex-row w-full gap-4 p-2 flex-1">
                        {/* Graph section */}
                        <div className="w-full lg:w-3/4 border rounded-xl p-2">
                            <Graphcard
                                sensors={sensorData.map(sensor => ({
                                    ...sensor,
                                    data: sensor.readings,
                                }))}
                            />
                        </div>

                        {/* Users list */}
                        <div className="w-full lg:w-1/4 border rounded-xl p-2 flex flex-col">
                            <div className="flex justify-between h-10 border-b">
                                <span className="p-2">Users List</span>
                                <a
                                    href="/users"
                                    className="p-2 pe-5 text-blue-700 cursor-pointer text-sm font-bold"
                                >
                                    View All
                                </a>
                            </div>
                            <div className="flex-1 flex flex-col overflow-y-auto gap-2">
                                {counts.latestUsers.map(user => (
                                    <div
                                        key={user.id}
                                        className="w-full flex justify-between items-center px-5 p-2 hover:bg-slate-100 cursor-pointer"
                                    >
                                        <div>
                                            <div className="font-bold">{user.name}</div>
                                            <div className="font-extralight text-slate-500 text-sm italic">
                                                {user.email}
                                            </div>
                                        </div>
                                        <div
                                            className={`font-bold ${user.role === "admin" ? "text-green-500" : "text-blue-500"
                                                }`}
                                        >
                                            {user.role}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

            </AppLayout>
            {/* <MapAlert
                isVisible={alertModal}
                onclose={() => setAlertModal(false)}
                coordinates={[
                    { sensor: "Sensor A", top: 20, left: 30, level: "High" },
                    { sensor: "Sensor B", top: 40, left: 50, level: "Moderate" },
                    { sensor: "Sensor C", top: 70, left: 80, level: "Low" },
                ]}
                src={null}
            /> */}
        </>
    );
}