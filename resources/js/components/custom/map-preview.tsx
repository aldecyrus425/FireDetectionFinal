import React, { useEffect, useState } from 'react'
import map from '../../assets/sample-map.jpg'
import MapImage from './map-image';
import { MdClose } from 'react-icons/md';
import { toast } from 'react-toastify';

interface MapPreviewProps {
    topcoordination: string | null;
    leftcoordination: string | null;
    isVisible: boolean;
    onclose: () => void;
    src: string | null;
    showGrid: boolean;
    showPin: boolean;
}

const MapPreview = ({ topcoordination, leftcoordination, isVisible, onclose, src, showGrid, showPin }: MapPreviewProps) => {

    const [imageSrc, setImageSrc] = useState<string | null>(null);

    const fetchMapImage = async () => {
        try {
            const response = await fetch(route('image.fetch'));
            const data = await response.json();
            setImageSrc(data.src);
        }
        catch (e) {
            const errorMessage = e instanceof Error ? e.message : String(e);
            toast.error(errorMessage);
        }
    }

    useEffect(() => {
        if (isVisible && !src) { // Only fetch from DB if no manual src is passed
            fetchMapImage();
        } else {
            setImageSrc(src); // Use provided blob URL directly
        }
    }, [isVisible, src]);

    if (!isVisible || !imageSrc) return null;
    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-40 py-20">
                <div className="bg-white p-6 rounded-lg shadow-lg w-full h-full relative">
                    <button className='absolute top-4 right-5 hover:text-red-400 cursor-pointer text-black text-xl place-self-end' onClick={() => onclose()}><MdClose /></button>
                    <h2 className="text-xl font-semibold mb-4 text-black">Map Plotting Preview</h2>
                    <div className="h-[calc(100%-28px)] relative">
                        {/* Map */}
                        <MapImage src={imageSrc} />

                        {/* Grid overlay */}
                        {showGrid && (
                            <div className="absolute inset-0 grid grid-cols-10 grid-rows-10 pointer-events-none text-red-600 font-bold text-2xl">
                                {Array.from({ length: 100 }).map((_, i) => {
                                    const row = Math.floor(i / 10);
                                    const col = i % 10;
                                    return (
                                        <div
                                            key={i}
                                            className="border border-black-600 text-[10px] flex items-start justify-start p-0.5"
                                        >
                                            <p className='bg-white p-1 rounded'>{`${row * 10}% x ${col * 10}%`}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Example pins */}
                        {showPin && (
                            <span className="absolute w-4 h-4 rounded-full bg-red-500 opacity-75 animate-ping text-black"
                                style={{
                                    top: topcoordination ?? '0px',
                                    left: leftcoordination ?? '0px'
                                }} />
                        )}

                    </div>
                </div>
            </div>

        </>
    )
}

export default MapPreview