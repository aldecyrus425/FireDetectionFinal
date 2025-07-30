import AppLayout from '@/layouts/app-layout'
import { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Fire Logs',
        href: '/logs'
    }
];
type sensorData = {
    id: number,
    sensor_name: string,
    sensor_location: string,
    lpg_value: number,
    co_value: number,
    smoke_value: number,
    fire_value: number,
    date: string,
    time: string,
}

type sensorThreshold = {
    lpg_value: number,
    co_value: number,
    smoke_value: number,
    fire_value: number,
}

const logs = () => {

    const [sensor, setSensor] = useState<sensorData[]>([]);
    const [threshold, setThreshold] = useState<sensorThreshold[]>([]);
    useEffect(() => {
        fetchReadings();
    }, []);

    useEffect(() => {
        fetchThresholds();
    }, [])

    const fetchReadings = async () => {
        try {
            const response = await fetch(route('fetch-readings'));
            const data = await response.json();
            setSensor(data);
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : String(e);
            toast.error(errorMessage);
        }
    }

    const fetchThresholds = async () => {
        try {
            const response = await fetch(route('fetch-threshold'));
            const data = await response.json();
            setThreshold(data);
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : String(e);
            toast.error(errorMessage);
        }
    }
    return (
        <>
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title='Fire Logs' />
                <div className='h-full w-full p-6'>
                    <div className='flex justify-between'>
                        <div>
                            <h1 className='text-2xl font-semibold'>Fire Logs</h1>
                            <p className='text-sm'>Sample Description of this page</p>
                        </div>
                    </div>
                    <hr className='mt-2 mb-5 border-slate-600' />
                    <div className='overflow-x-auto rounded-xl shadow-sm'>
                        <table className='min-w-full divide-y divide-gray-200 bg-white dark:bg-gray-900'>
                            <thead className='bg-gray-50 dark:bg-gray-800'>
                                <tr>
                                    <th className='px-6 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>#</th>
                                    <th className='px-6 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>Sensor Name</th>
                                    <th className='px-6 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>Location</th>
                                    <th className='px-6 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>Level</th>
                                    <th className='px-6 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>Time & Date Activated</th>
                                </tr>
                            </thead>
                            <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                                {sensor.map((sensor) => {
                                    let chemicalLevel = 'Normal';
                                    const t = threshold[0];

                                    const getLevel = (excess: number) => {
                                        if (excess > 20) return 'HIGH';
                                        if (excess > 10) return 'MEDIUM';
                                        return 'LOW';
                                    };

                                    const chemicals = [
                                        { name: 'CO', value: sensor.co_value, threshold: t.co_value },
                                        { name: 'LPG', value: sensor.lpg_value, threshold: t.lpg_value },
                                        { name: 'SMOKE', value: sensor.smoke_value, threshold: t.smoke_value },
                                        { name: 'FIRE', value: sensor.fire_value, threshold: t.fire_value },
                                    ];

                                    for (const chem of chemicals) {
                                        const excess = chem.value - chem.threshold;
                                        if (excess > 0) {
                                            chemicalLevel = `${chem.name} ${getLevel(excess)}`;
                                            break;
                                        }
                                    }
                                    return (
                                        <tr key={sensor.id} className='hover:bg-gray-100 dark:hover:bg-gray-800 transition'>
                                            <td className='px-6 py-4 text-center whitespace-nowrap text-sm text-gray-900 dark:text-gray-100'>{sensor.id}</td>
                                            <td className='px-6 py-4 text-center whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white'>{sensor.sensor_name}</td>
                                            <td className='px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500 dark:text-gray-300'>{sensor.sensor_location}</td>
                                            <td className='px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500 dark:text-gray-300'>
                                                {chemicalLevel}
                                            </td>
                                            <td className='px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500 dark:text-gray-300'>{sensor.time} {sensor.date}</td>
                                        </tr>
                                    )
                                })}

                            </tbody>
                        </table>
                    </div>
                </div>
            </AppLayout>

        </>
    )
}

export default logs