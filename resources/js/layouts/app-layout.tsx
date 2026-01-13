import { useEffect, useState, type ReactNode } from 'react';
import MapAlert from '@/components/custom/map-alert';
import Modal from '@/components/custom/universal-modal';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { type BreadcrumbItem } from '@/types';
import { Slide, toast, ToastContainer } from 'react-toastify';

interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

type Components = {
    sensor: string;
    top: number;
    left: number;
    level: string;
}

export default function AppLayout({ children, breadcrumbs, ...props }: AppLayoutProps) {
    const [alertModal, setAlertModal] = useState(false);

    const [sensor, setSensor] = useState<Components[]>([]);

    // useEffect(() => {
    //     fetchSensorActive();

    //     window.Echo.channel('public-alert')
    //     .listen('AssignToClassEvent', () => {
    //         console.log("📡 Trigger received → refreshing active sensors");
    //         fetchSensorActive();
    //     });
    // }, []);

    useEffect(() => {
        const fetchData = async () => {
            await fetchSensorActive();
        };
    
        // Run immediately
        fetchData();
    
        // Then run every 2s
        const interval = setInterval(fetchData, 2000);
    
        // Cleanup interval on unmount
        return () => clearInterval(interval);
    }, []);

    const fetchSensorActive = async () => {
        try {
            const response = await fetch(route('fetch-sensors-active'));
            const data = await response.json();
            if (data && data.length > 0) {
                setSensor(data);
                setAlertModal(true); 
            } else {
                setSensor([]);
                setAlertModal(false);
            }
        }
        catch (e) {
            const errorMessage = e instanceof Error ? e.message : String(e);
            toast.error(errorMessage);
        }
    }



    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs} {...props}>
            {children}

            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick={false}
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme='dark'
                transition={Slide}
            />

            <MapAlert
                isVisible={alertModal}
                onclose={() => setAlertModal(false)}
                coordinates={sensor}
                src={null}
            />
        </AppLayoutTemplate>
    );
}
