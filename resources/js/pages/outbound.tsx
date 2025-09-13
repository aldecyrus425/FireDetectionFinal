import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types'
import { Head } from '@inertiajs/react';
import React, { useEffect, useState } from 'react'
import { MdCircle } from 'react-icons/md';
import { toast } from 'react-toastify';

const breadcrumbs: BreadcrumbItem[] =
    [
        {
            title: 'Outbound Message',
            href: '/outbound-message'
        }
    ];

type Recipient = {
    id: number;
    name: string;
    phone: string;
    email: string;
    priority_level: string;
};

type Template = {
    id: number;
    title: string;
    content: string;
    priority: string;
};

type Sensor = {
    sensorID: number;
    sensor_name: string;
    sensor_location: string;
};

type History = {
    id: number;
    level: string;
    dateTime: string;
    sensor: Sensor;
};

type Message = {
    id: number;
    recipientID: number;
    messageID: number;
    historyID: number;
    status: string;
    created_at: string;
    updated_at: string;
    recipient?: Recipient;
    template?: Template;
    history?: History;
};

const OutboundMessage = () => {

    const [messages, setMessages] = useState<Message[]>([]);

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        try {
            const response = await fetch(route('fetch-messages'));
            const data = await response.json();
            console.log(data);
            setMessages(data);
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : String(e);
            toast.error(errorMessage);
        }
    };


    return (
        <>
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title='Outbound Message' />
                <div className='h-full w-full p-6'>
                    <div className='flex justify-between'>
                        <div>
                            <h1 className='text-2xl font-semibold'>Outbound Message List</h1>
                            <p className='text-sm'> Sample Description of this page</p>
                        </div>

                    </div>
                    <hr className='mt-2 mb-5 border-slate-600' />
                    <div className='overflow-x-auto rounded-xl shadow-sm'>
                        <table className='min-w-full divide-y divide-gray-200 bg-white dark:bg-gray-900'>
                            <thead className='bg-gray-50 dark:bg-gray-800'>
                                <tr>
                                    <th className='px-6 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>#</th>
                                    <th className='px-6 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>Message Title</th>
                                    <th className='px-6 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>Recipient Number</th>
                                    <th className='px-6 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>Sensor Name</th>
                                    <th className='px-6 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>Status</th>
                                    <th className='px-6 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {messages.map((message, index) => (
                                <tr
                                    key={message.id}
                                    className="hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                                >
                                    {/* Row Number */}
                                    <td className="px-6 py-4 text-center">{index + 1}</td>

                                    {/* Message Title */}
                                    <td className="px-6 py-4 text-center">
                                        {message.template?.title ?? 'N/A'}
                                    </td>

                                    {/* Recipient Number */}
                                    <td className="px-6 py-4 text-center">
                                        {message.recipient?.phone ?? 'N/A'}
                                    </td>

                                    {/* Sensor Name */}
                                    <td className="px-6 py-4 text-center">
                                        {message.history?.sensor?.sensor_name ?? 'N/A'}
                                    </td>

                                    {/* Status */}
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <MdCircle
                                                className={
                                                    message.status === 'Sent'
                                                        ? 'text-green-500'
                                                        : 'text-red-500'
                                                }
                                            />
                                            {message.status}
                                        </div>
                                    </td>

                                    {/* Date */}
                                    <td className="px-6 py-4 text-center">
                                        {new Date(message.created_at).toLocaleDateString()}
                                    </td>

                                    {/* Actions */}
                                    
                                </tr>
                            ))}
                        </tbody>
                        </table>
                    </div>
                </div>
            </AppLayout>
        </>
    )
}

export default OutboundMessage